import test from 'node:test';
import assert from 'node:assert/strict';
import {blockPlan196,riverSites196,riverReserved196,riverEnd196,proxyChunkSites196,damageLimit196} from '../src/core/urban196.js';
import {roadAllowed,networkRoute} from '../src/core/network.js';
import {diagonalSites79,diagonalAt79} from '../src/core/diagonal79.js';
import {localX65,center} from '../src/core/roadplay.js';
import {worldTop155,slots155} from '../src/core/stream155.js';
import {steeringState185,steeringStep185,limitSteeringYaw185} from '../src/core/steering185.js';
test('V196 dense blocks are stable across streaming, water exclusions and bounded instance counts',()=>{
 const a=blockPlan196(0),b=blockPlan196(60),indexed=new Map(a.map(v=>[v.key,v]));
 let overlap=0;for(const p of b){if(indexed.has(p.key)){assert.deepEqual(p,indexed.get(p.key));overlap++;}assert(!riverReserved196(p.z,p.x-center(p.z),p.depth/2,p.width/2));}
 assert(a.length>280&&a.length<400);assert(overlap>250);
 for(const z of [-900,0,900]){
  const live=new Set(slots155(worldTop155(z),8,60));assert([...live].every(x=>Math.abs(x-z)<=300));
  assert(proxyChunkSites196(z,live).every(x=>!live.has(x)));
 }
});
test('V196 riverfront termini stay beyond legal carriageway, no drive through water',()=>{
 for(const z of riverSites196(-900,900)){assert(roadAllowed(z,28.5));assert(!roadAllowed(z,32));assert(riverEnd196(z,29.2));assert(riverReserved196(z,33));}
 assert(!riverEnd196(60,29.2));assert(!riverReserved196(60,60));
});
test('V196 fewer diagonals and wider local corridor retain topology',()=>{
 assert(localX65(0)<-79);
 const diagonals=diagonalSites79(-1200,1200);assert(diagonals.length>=3);
 assert(diagonals.every((v,i)=>!i||v.start-diagonals[i-1].start===720));
 for(const a of diagonals){const z=(a.start+a.end)/2;assert(roadAllowed(z,diagonalAt79(z).x));}
 const route=networkRoute({x:localX65(0),z:0},-500,()=>0,-6.5);assert(Number.isFinite(route.distance)&&route.path.length>2);
});
test('V196 repeated steering taps ramp gently, full low-speed hold retained',()=>{
 const s=steeringState185();assert(steeringStep185(s,1,.05,8,'cng')<.025);
 steeringStep185(s,1,.8,8,'cng');assert.equal(s.effort,1);
 steeringStep185(s,0,.2,8,'cng');assert.equal(s.effort,0);
 assert(Math.abs(limitSteeringYaw185(50,8))<Math.abs(limitSteeringYaw185(50,4)));
 assert.equal(damageLimit196(0),1.2);assert(damageLimit196(15)>1.2);assert.equal(damageLimit196(100),Infinity);
});
test('V196 scene backdrop builds finite instance matrices, reuses batches, and disposes',async()=>{
 const THREE=await import('three'),{UrbanBackdrop196}=await import('../src/game/urbanBackdrop196.js');
 const prev=globalThis.document;
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},scale(){},beginPath(){},ellipse(){},fill(){}})})};
 const scene=new THREE.Scene(),mats=Array.from({length:10},()=>new THREE.MeshStandardMaterial()),world={bmats:mats,chunkTop155:240,chunks:slots155(240,8,60).map(z=>({z})),shyamoli:{layout:null},street46:{parliamentZ:null}};
 try{
  const model=new UrbanBackdrop196(scene,world);model.update(0);
  const batch=[...model.batches.values()],count=batch.reduce((n,b)=>n+b.count,0);
  assert(count>300&&count<540);assert(model.water.geometry.index.count>0);assert(model.canopy.count>0);assert.equal(model.branches221.count,model.canopy.count);assert(model.canopy.count<=420);
  const matrix=new THREE.Matrix4();for(const b of batch)for(let i=0;i<b.count;i++){b.getMatrixAt(i,matrix);assert(matrix.elements.every(Number.isFinite));}
  const water=model.water.geometry;model.update(2);assert.equal(model.water.geometry,water);
  world.chunkTop155=300;world.chunks=slots155(300,8,60).map(z=>({z}));model.update(60);assert.equal([...model.batches.values()][0],batch[0]);
  assert.equal(model.water.geometry,water);assert(model.banks.count>0&&model.rails.count>0);
  model.dispose();assert.equal(model.root.parent,null);
 }finally{mats.forEach(m=>m.dispose());globalThis.document=prev;}
});
