import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {THREE_FLEET154,THREE_WHEELS154} from '../src/core/threeFleet154.js';
import {buildThree154,artMaterial154} from '../src/game/threeWheeler154.js';
import {makeVehicle,KINDS,Traffic} from '../src/game/traffic.js';
import {makePerson} from '../src/game/rickshawModel.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
import {BridgeFleet155,bridgeFeed155,bridgeExit155} from '../src/core/flyover155.js';
import {FLYOVERS136,FLYOVER130,flyoverPortal130,flyoverExit130,flyoverLane130,groundLanes138} from '../src/core/flyover130.js';
import {coordinatedPhase} from '../src/core/trafficNetwork.js';
import {stableSlots155,slots155} from '../src/core/stream155.js';
import {UrbanStreet46} from '../src/game/street46.js';
const gradient={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:t=>({width:String(t).length*10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
function mats(g){const a=new Set();g.traverse(o=>{if(o.isMesh)a.add(o.material);});return a;}
test('V154 eight CNG/electric styles preserve body paint, art, wheels and collision dimensions at both LODs',()=>{
 assert.equal(THREE_FLEET154.length,8);
 for(const d of THREE_FLEET154){
  const g=makeVehicle(d.kind,d.id),a=artMaterial154(d);
  assert.equal(g.userData.three154,d.id);assert.equal(g.userData.paint62,d.paint);assert.equal(g.userData.roof154,d.roof);
  assert.equal(g.userData.w,KINDS[d.kind].w);assert.equal(g.userData.l,KINDS[d.kind].l);
  assert.equal(g.userData.wheels.length,3);assert(mats(g).has(a));
  updateTrafficLOD50(g,d.kind,200,'low',true);assert(g.userData.far50);
  assert(mats(g).has(a));assert([...mats(g)].some(m=>m.color?.getHex()===d.paint));
  let n=0;g.traverse(o=>{if(o.isMesh&&o.geometry.type==='CylinderGeometry')n+=o.isInstancedMesh?o.count:1;});
  assert.equal(n,3);
  updateTrafficLOD50(g,d.kind,0,'low',true);assert(!g.userData.far50);assert(mats(g).has(a));
 }
});
test('V154 fitted handlebar touches both forward-facing posed hands',()=>{
 const g=new THREE.Group();buildThree154(g,()=>{},makePerson,THREE_FLEET154[0]);g.updateMatrixWorld(true);
 const driver=g.getObjectByName('seated traffic rider'),bar=g.getObjectByName('handlebar'),p=driver.userData.walkParts;
 const a=p.hands72[0].getWorldPosition(new THREE.Vector3()),b=p.hands72[1].getWorldPosition(new THREE.Vector3());
 assert(bar.position.distanceTo(a.clone().add(b).multiplyScalar(.5))<1e-5);
 for(let i=0;i<2;i++)assert(p.hands72[i].getWorldPosition(new THREE.Vector3()).z<p.arms[i].getWorldPosition(new THREE.Vector3()).z);
 assert(Math.abs(a.x-b.x)>.15);assert(Math.abs(a.y-b.y)<.01);assert.equal(THREE_WHEELS154.cng.length,3);
});
test('V155 shuffled bridge feed uses all six kinds without adjacent repeats; no live spawn on deck',()=>{
 const fleet=new BridgeFleet155(()=>.5),kinds=Array.from({length:36},()=>fleet.next());
 for(let i=0;i<kinds.length;i+=6)assert.equal(new Set(kinds.slice(i,i+6)).size,6);
 for(let i=1;i<kinds.length;i++)assert.notEqual(kinds[i],kinds[i-1]);
 const p={z:165,x:20},q=bridgeFeed155([FLYOVER130],[],p,()=>.5);assert(q);assert(q.distance>=205&&q.distance<=288);
 assert((flyoverPortal130(q.dir,q.f)-q.z)*q.dir>=42);
 assert.equal(bridgeFeed155([q.f],[{...q,type:'veh',bridgeIntent155:q.f.id}],p,()=>.5),null);
});
const actor=(x,z,dir,kind='car')=>({x,z,dir,kind,w:KINDS[kind].w,l:KINDS[kind].l,type:'veh',mesh:new THREE.Group(),speed:0,cruise:5,flyoverEnabled130:true,wantTurn:false});
const pFar={x:20,z:10000,speed:0,yaw:0,width:1.3,length:2.6};
test('V155 all six exits can choose outer lane; red or two blocked lanes stop safely',()=>{
 for(const f of FLYOVERS136)for(const dir of [-1,1]){
  const j=flyoverExit130(dir,f),e=actor(flyoverLane130(dir,f),j-dir*5.7,dir,'cng');
  e.flyover130=true;const [inner,outer]=groundLanes138(dir),b=actor(inner,j+dir*10,dir),b2=actor(outer,j+dir*10,dir);
  let green=0,red=0;while(coordinatedPhase(green,j,'cross')!=='green')green++;while(coordinatedPhase(red,j,'cross')!=='red')red++;
  assert.equal(bridgeExit155(e,f,[e,b],pFar,green)?.to,outer);
  assert.equal(bridgeExit155(e,f,[e,b,b2],pFar,green),null);
  assert.equal(bridgeExit155(e,f,[e],pFar,red),null);
 }
});
test('V155 real traffic update moves same actor through all six exits past stationary inner-lane blocker',()=>{
 for(const f of FLYOVERS136)for(const dir of [-1,1]){
  const j=flyoverExit130(dir,f),e=actor(flyoverLane130(dir,f),j-dir*21,dir,'cng');e.flyover130=true;e.speed=3;
  const old=e.mesh,[inner]=groundLanes138(dir),b=actor(inner,j+dir*10,dir);b.cruise=0;
  const t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');
  t.flyoverEnabled130=true;t.spawnVehicle=()=>false;t.spawnPed=()=>false;t.spawnObstacle=()=>false;t.list.push(e,b);
  let exited=false;const p={...pFar,z:j+80};
  for(let i=0;i<2300;i++){t.update(.04,p);if(!e.flyover130&&!e.turn&&(e.z-j)*dir>5){exited=true;break;}}
  assert(exited,'stuck '+f.id+' '+dir+' '+e.z+' '+e.x);assert.equal(e.mesh,old);assert.equal(e.kind,'cng');t.clear();
 }
});
test('V155 slots preserve identity across 5000 forward, reverse and jump reconciliations',()=>{
 const items=Array.from({length:7},()=>({z:Infinity}));let last=new Map();
 for(let i=0;i<5000;i++){
  const wanted=slots155((i%101-50)*60*(i%2?1:-1),7,60);
  for(const [o,z] of stableSlots155(items,wanted,o=>o.z)){if(last.has(z))assert.equal(o,last.get(z));o.z=z;}
  last=new Map(items.map(o=>[o.z,o]));assert.equal(last.size,7);assert(wanted.every(z=>last.has(z)));
 }
});
test('V155 actual streets preserve overlapping chunk, link and bridge instances during repeated route changes',()=>{
 const scene=new THREE.Scene(),s=new UrbanStreet46(scene,'low',true);s.prepare155(0);const count=scene.children.length;
 for(let i=-30;i<=30;i++){
  const prev=new Map(s.chunks.map(c=>[c.z,c])),links=new Map(s.links.map(g=>[g.userData.z59,g.children[0].geometry]));
  s.prepare155(i*60);assert.equal(scene.children.length,count);
  for(const c of s.chunks)if(prev.has(c.z))assert.equal(c,prev.get(c.z));
  for(const g of s.links)if(links.has(g.userData.z59))assert.equal(g.children[0].geometry,links.get(g.userData.z59));
  assert.equal(new Set(s.chunks.map(c=>c.z)).size,7);
 }
});
