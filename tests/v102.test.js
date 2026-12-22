import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {skylineGeometry102,detailBatch102,syncDetail102,skylineDetailVisible102,roundNeedsUpdate102} from '../src/game/optimization102.js';

test('V102 two material draws preserve exactly the six original face triangles, normals and UVs',()=>{
 const original=new THREE.BoxGeometry(), optimized=skylineGeometry102(),before=Array.from(original.index.array),after=Array.from(optimized.index.array);
 assert.deepEqual(optimized.groups,[{start:0,count:24,materialIndex:0},{start:24,count:12,materialIndex:1}]);
 assert.deepEqual(after,[0,1,4,5,2,3].flatMap(i=>before.slice(i*6,i*6+6)));
 for(const key of ['position','normal','uv'])assert.deepEqual(optimized.attributes[key].array,original.attributes[key].array);
});
test('V102 repeated skyline details batch exact nested transforms and recycle buffers',()=>{
 const geo=new THREE.BoxGeometry(),mat=new THREE.MeshStandardMaterial(),b=detailBatch102(geo,mat,mat);
 assert.equal(b.root.children.length,2);const r=b.roofs.instanceMatrix,t=b.trims.instanceMatrix;
 b.roof.position.set(0,9,1);b.tank.visible=false;
 b.balconies[0].position.set(4,2,3);b.balconies[0].children[0].scale.set(1,.16,3);b.balconies[0].children[1].position.set(-.5,.39,0);
 for(const g of b.balconies.slice(1))g.visible=false;
 for(const band of b.bands)band.visible=false;
 syncDetail102(b);assert.equal(b.roofs.count,2);assert.equal(b.trims.count,1);
 const m=new THREE.Matrix4();b.trims.getMatrixAt(0,m);
 const pos=new THREE.Vector3().setFromMatrixPosition(m);
 assert.ok(pos.distanceTo(new THREE.Vector3(3.5,2.39,3))<1e-6);
 b.tank.visible=true;for(const g of b.balconies)g.visible=true;for(const band of b.bands)band.visible=true;
 syncDetail102(b);assert.equal(b.roofs.count,6);assert.equal(b.trims.count,9);
 assert.equal(b.roofs.instanceMatrix,r);assert.equal(b.trims.instanceMatrix,t);assert.ok(b.roofs.boundingSphere.radius>0);
 b.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});geo.dispose();mat.dispose();
});
test('V102 mobile skyline LOD hysteresis keeps nearby and desktop detail intact',()=>{
 assert.equal(skylineDetailVisible102(false,0,true,.6,true),false);
 assert.equal(skylineDetailVisible102(true,1000,false,.6,false),true);
 assert.equal(skylineDetailVisible102(true,200,true,1,false),true);
 assert.equal(skylineDetailVisible102(true,20,true,.58,false),true);
 assert.equal(skylineDetailVisible102(true,100,true,.68,true),true);
 assert.equal(skylineDetailVisible102(true,100,true,.68,false),false);
 assert.equal(skylineDetailVisible102(true,113,true,.68,true),false);
});
test('V102 stationary roundabout geometry is not rebuilt on intervening road recycles',()=>{
 const g=new THREE.Group();assert.equal(roundNeedsUpdate102(g,0),true);assert.equal(roundNeedsUpdate102(g,0),false);
 assert.equal(roundNeedsUpdate102(g,180),true);assert.equal(roundNeedsUpdate102(g,180),false);assert.equal(roundNeedsUpdate102(g,0),true);
});
import {World} from '../src/game/world.js';
test('V102 actual Three world recycles skyline and roundabouts without changing near geometry',()=>{
 const previous=globalThis.document,grad={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:s.length*22})},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement(){return {width:0,height:0,getContext:()=>ctx};}};
 try{
  const scene=new THREE.Scene(),world=new World(scene,{quality:'low'});
  assert.equal(world.chunks.flatMap(c=>c.blds).length,64);assert.equal(world.smats,undefined);
  const round=world.roundabouts[2],geom=round.children[0].geometry,positions=geom.attributes.position.array.slice(),version=geom.attributes.position.version;
  world.mobile96=true;world.renderScale81=.6;world.update(-48,.016,{name:'Clear',rain:0,visibility:240});
  assert.equal(geom.attributes.position.version,version);assert.deepEqual(geom.attributes.position.array,positions);
  for(const z of [-96,-180,-400,0,180]){
   world.update(z,.016,{name:'Clear',rain:0,visibility:240});scene.updateMatrixWorld(true);
   for(const c of world.chunks)for(const b of c.blds){
    assert.equal(b.details.children.length,2);assert.ok(b.roofs.count<=6&&b.trims.count<=9);
    if(b.m.visible&&Math.abs(c.z+b.m.position.z-z)<80)assert.equal(b.details.visible,true);
    if(!b.m.visible)assert.equal(b.details.visible,false);
   }
  }
  world.mobile96=false;world.update(180,.016,{name:'Clear',rain:0,visibility:240});
  assert.ok(world.chunks.flatMap(c=>c.blds).every(b=>b.m.visible===b.details.visible));
  const b=world.chunks[0].blds[0];let released=0;b.roofs.addEventListener('dispose',()=>released++);
  world.disposeSkyline102();world.disposeSkyline102();assert.equal(released,1);
 }finally{globalThis.document=previous;}
});
