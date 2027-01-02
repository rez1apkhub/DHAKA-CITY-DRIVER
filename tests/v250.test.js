import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {greenPlan250} from '../src/core/greenCity250.js';
import {infillPlan198,treePlan212,clearParcel212} from '../src/core/density198.js';
import {urbanBlocks232} from '../src/core/urbanBlocks232.js';
import {blockPlan196,riverReserved196} from '../src/core/urban196.js';
import {center,localX65,localHalf65} from '../src/core/roadplay.js';
import {BYPASS_X,BYPASS_HALF,MAIN_HALF} from '../src/core/roadDimensions161.js';
import {UrbanBackdrop196} from '../src/game/urbanBackdrop196.js';
const inputs=z=>{const original=infillPlan198(z);return {original,parcels:[...original,...urbanBlocks232(z)],backdrop:blockPlan196(z)};};
const plan=z=>{const {parcels,backdrop}=inputs(z);return greenPlan250(z,parcels,backdrop);};
test('V250 a substantially greener city gains roadside, cross-road, field-border and empty-ground trees while reserving roads and buildings',()=>{
 for(const z of [-1800,-300,0,300,1800]){
  const {original,parcels,backdrop}=inputs(z),a=greenPlan250(z,parcels,backdrop);
  const old=treePlan212(z,original).filter(t=>!parcels.some(p=>Math.abs(t.z-p.z)<p.width/2+.8&&Math.abs(t.x-p.x)<p.depth/2+.8));
  assert(a.length>old.length*2.5);assert(a.length<900);
  assert(a.filter(t=>t.kind==='roadside'&&Math.abs(t.x-center(t.z))<26).length>=80);
  assert(a.filter(t=>t.kind==='cross').length>=20);assert(a.filter(t=>t.kind==='grove').length>=130);
  for(const t of a){
   const rel=t.x-center(t.z);
   assert(clearParcel212(t.z,t.x,.4,.4,.9));assert(!riverReserved196(t.z,rel,1.65,1.65));
   assert(Math.abs(rel)>MAIN_HALF+5.44);assert(Math.abs(rel-BYPASS_X)>BYPASS_HALF+5.09);assert(Math.abs(rel-localX65(t.z))>localHalf65+5.09);
   for(const b of [...parcels,...backdrop]){
    assert(Math.abs(t.x-b.x)>=b.depth/2||Math.abs(t.z-b.z)>=b.width/2,'tree trunk inside building or field interior');
   }
  }
 }
 const a=plan(0),fields=inputs(0).parcels.filter(b=>b.kind==='field'),around=a.filter(t=>t.kind==='field');
 assert(around.length>=18);for(const t of around){const f=fields.find(b=>b.key===t.fieldKey);assert(f);assert(Math.abs(t.x-f.x)>f.depth/2&&Math.abs(t.z-f.z)<=f.width/2);}
});
test('V250 absolute tree placements do not change across nearby streaming boundaries',()=>{
 for(const z of [-300,0,300,900]){
  const a=plan(z),b=new Map(plan(z+60).map(t=>[t.key,t]));
  for(const t of a.filter(t=>Math.abs(t.z-z)<200))assert.deepEqual(b.get(t.key),t);
 }
});
test('V250 builds all planned trees in four instanced foliage/trunk batches, retains density on low devices and skips unnecessary uploads',()=>{
 const ctx=new Proxy({}, {get:(_o,k)=>k==='measureText'?()=>({width:10}):()=>{}});
 const prev=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>ctx})};
 const world={bmats:Array.from({length:10},()=>new THREE.MeshStandardMaterial()),chunkTop155:240,chunks:[],quality:'high',mobile96:true,renderScale81:1,shyamoli:{layout:null},street46:{parliamentZ:null}};
 const scene=new THREE.Scene();let m;
 try{
  m=new UrbanBackdrop196(scene,world);m.update(0);const count=m.trees212.length;
  assert.equal(m.canopy.count+m.grove250.count,count);assert.equal(m.branches221.count+m.groveTrunks250.count,count);
  const oldHighTriangles=159*(1080+112);
  const triangles=o=>o.count*(o.geometry.index.count/3);
  const all=[m.canopy,m.branches221,m.grove250,m.groveTrunks250,m.grass250];
  assert(all.reduce((s,v)=>s+triangles(v),0)<oldHighTriangles);
  const versions=all.map(o=>o.instanceMatrix.version);world.chunkTop155+=60;m.update(1);
  assert.deepEqual(all.map(o=>o.instanceMatrix.version),versions);
  world.renderScale81=.65;m.update(2);assert.equal(m.canopy.count+m.grove250.count,count);
  assert(all.reduce((s,v)=>s+triangles(v),0)<50000);
  assert.deepEqual(all.map(o=>o.instanceMatrix.version),versions);
  m.update(60);assert.equal(m.canopy.count+m.grove250.count,m.trees212.length);
  assert(!all.some(o=>o.count>o.instanceMatrix.count));
 }finally{m?.dispose();world.bmats.forEach(m=>m.dispose());globalThis.document=prev;}
});
