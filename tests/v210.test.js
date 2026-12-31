import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeVehicle,KINDS} from '../src/game/traffic.js';
import {THREE_FLEET154,THREE_WHEELS154} from '../src/core/threeFleet154.js';
import {buildThree154,buildCngProxy210,bindThreePlayerLights183} from '../src/game/threeWheeler154.js';
import {cngCowl210,cngCanopy210,cngFender210} from '../src/game/traditionalCng210.js';
import {makePerson} from '../src/game/rickshawModel.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*11}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const count=(g,p)=>{let n=0;g.traverse(o=>{if(p(o))n+=o.isInstancedMesh?o.count:1;});return n;};
test('V210 traditional CNG has a curved cowl, rounded canvas top, two lights and factory door grille, at both model detail levels',()=>{
 for(const d of THREE_FLEET154.filter(d=>d.kind==='cng')){
  const g=new THREE.Group();buildThree154(g,()=>{},makePerson,d,true);
  const p=new THREE.Group();buildCngProxy210(p,d);
  for(const o of [g,p]){
   assert(o.userData.traditionalCng210);
   for(const name of ['sculpted traditional CNG apron210','twin-light black fascia210','arched front mudguard210','canopy','rounded canvas rear210','windscreen','rear window','CNG diamond badge210','passenger half door210','CNG vertical safety grille210'])assert(o.getObjectByName(name),name);
   assert.equal(o.userData.headlamps210.length,2);assert(o.userData.headlamps210[0].position.x<0);assert(o.userData.headlamps210[1].position.x>0);
   assert.equal(o.getObjectByName('sculpted traditional CNG apron210').material.color.getHex(),d.paint);
   assert(count(o,m=>m.name==='CNG vertical safety grille210')>=8);
  }
  assert(count(p,o=>o.isMesh)<count(g,o=>o.isMesh));
  assert.equal(g.personalSource194.body,g.getObjectByName('sculpted traditional CNG apron210').material);
 }
});
test('V210 curved geometries are shared, outward-facing and compact LOD reduces triangles',()=>{
 for(const make of [cngCowl210,cngCanopy210,cngFender210]){
  const a=make(false),b=make(true);
  assert.equal(a,make(false));assert(a.index.count>b.index.count);assert(a.attributes.normal.array.every(Number.isFinite));
 }
 const c=cngCowl210(false),r=cngCanopy210(false),f=cngFender210(false);
 assert(c.attributes.normal.getZ(2*17+8)<-.85);
 assert(r.attributes.normal.getY(3*17+8)>.90);
 assert(f.attributes.normal.getY(6*5+2)>.90);
});
test('V210 traffic preserves CNG identity, three-wheel footprint and twin lamps across LOD swaps; erickshaw remains distinct',()=>{
 const a=makeVehicle('cng','cng-classic'),b=makeVehicle('cng','cng-classic'),e=makeVehicle('erickshaw');
 assert.equal(a.userData.w,KINDS.cng.w);assert.equal(a.userData.l,KINDS.cng.l);
 assert.equal(a.userData.wheels.length,THREE_WHEELS154.cng.length);
 assert(!e.userData.traditionalCng210);assert.equal(e.userData.wheels.length,3);
 const lamps=a.userData.headlamps210;assert.equal(lamps.length,2);
 const original=b.userData.headlamps210[0].material;const set=bindThreePlayerLights183(a);
 set(true);for(const l of lamps)assert.equal(l.material.emissiveIntensity,1.22);assert.equal(original.emissiveIntensity,.08);
 set(false);assert.equal(lamps[1].material.emissiveIntensity,.08);
 updateTrafficLOD50(a,'cng',200,'low',true);
 assert(a.userData.far50);assert(a.userData.proxy50.userData.traditionalCng210);
 assert.equal(a.userData.proxy50.userData.headlamps210.length,2);
 assert(a.userData.proxy50.getObjectByName('headlamp-lens183'));assert(a.userData.proxy50.getObjectByName('headlamp-lens210-right'));
 assert(a.userData.proxy50.getObjectByName('proxy-paint129'));
 updateTrafficLOD50(a,'cng',0,'low',true);assert(!a.userData.far50);assert.equal(a.userData.headlamps210,lamps);
});
