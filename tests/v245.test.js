import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeVehicle,Traffic} from '../src/game/traffic.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
import {carShell245} from '../src/game/vehicleShape245.js';
import {wheelAnchors245,fitFlyover245,fitTrafficDeck245,deckHeight245} from '../src/game/surfacePose245.js';
import {FLYOVERS136,flyoverLane130,flyoverHeight130} from '../src/core/flyover130.js';
import {yaw,center} from '../src/core/roadplay.js';
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
test('V245 car sedan and SUV use identical curved shell/cabin geometry, paint and actual wheel geometry at both LODs',()=>{
 for(const suv of [false,true]){
  const g=makeVehicle('car',{id:4,paint:0x28695b,suv}),body=g.children.find(o=>o.geometry===carShell245(1.8,suv,false)),cabin=g.children.find(o=>o.geometry===carShell245(1.55,suv,true));
  assert(body&&cabin);const wheels=wheelAnchors245(g).map(v=>v.clone());
  updateTrafficLOD50(g,'car',160,'low',true);const proxy=g.userData.proxy50;
  assert.equal(proxy.getObjectByName('matching-car-shell245').geometry,body.geometry);
  assert.equal(proxy.getObjectByName('matching-car-shell245').material,body.material);
  assert(proxy.getObjectByName('matching-car-cabin245').geometry===cabin.geometry);
  assert(proxy.getObjectByName('matching-car-cabin245').material===cabin.material);
  assert.deepEqual(wheelAnchors245(g),wheels);
  updateTrafficLOD50(g,'car',0,'low',true);assert.equal(body.parent,g);assert.equal(cabin.parent,g);
 }
});
test('V245 all four motorbike variants and bicycle maintain silhouette and contain true open wheels; far body is one draw call',()=>{
 const random=Math.random;
 try{
  for(const [kind,variant] of [...[0,1,2,3].map(i=>['bike',i]),['bicycle',0]]){
   Math.random=()=> (variant+.1)/4;
   const g=makeVehicle(kind),near=new THREE.Box3();for(const o of g.children)if(o.name!=='soft-contact-shadow')near.expandByObject(o);
   assert.equal(g.userData.wheels.length,2);
   for(const w of g.userData.wheels){assert.equal(w.axle.name,'open-wheel245');assert.ok(w.axle.children.some(o=>o.geometry?.type==='TorusGeometry'));}
   updateTrafficLOD50(g,kind,160,'low',true);
   const proxy=g.userData.proxy50,far=new THREE.Box3().setFromObject(proxy);
   assert(proxy.userData.baked245);assert.equal(proxy.children.length,1);assert(proxy.children[0].geometry.attributes.color);
   for(const axis of ['x','y','z'])assert(Math.abs((far.max[axis]-far.min[axis])-(near.max[axis]-near.min[axis]))<.12,kind+' '+variant+' '+axis);
   assert(far.min.y<=.012,'tires must reach surface');
   updateTrafficLOD50(g,kind,0,'low',true);assert(g.userData.wheels.every(w=>w.axle.parent===g));
  }
 }finally{Math.random=random;}
});
test('V245 actual car, CNG, auto and bicycle wheel contacts track every ramp, both travel directions and diagonal headings',()=>{
 for(const kind of ['car','cng','erickshaw','bike','bicycle']){
  const g=makeVehicle(kind),anchors=wheelAnchors245(g);
  let max=0;
  for(const bridge of FLYOVERS136)for(const dir of [-1,1])for(const offset of [0,.22,-.22])for(let z=bridge.lo;z<=bridge.hi;z+=.75){
   const heading=yaw(z)+(dir>0?Math.PI:0)+offset;g.position.set(center(z)+flyoverLane130(dir,bridge),0,z);
   fitFlyover245(g,z,heading,anchors);
   for(const a of anchors){const q=a.clone().applyQuaternion(g.quaternion).add(g.position);max=Math.max(max,Math.abs(q.y-deckHeight245(q.z)));}
   const f=new THREE.Vector3(0,0,-1).applyQuaternion(g.quaternion);assert(f.z*dir>.5);
  }
  assert(max<.025,kind+' maximum gap '+max);
 }
});
test('V245 actual AI bridge update fits both directions and preserves grounded state on exit',()=>{
 for(const dir of [-1,1]){
  const f=FLYOVERS136[1],z=dir<0?f.hi-18:f.lo+18,t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');t.flyoverEnabled130=true;
  assert(t.spawnBridge141(f,dir,z,'car'));const e=t.list[0],mesh=e.mesh,anchors=wheelAnchors245(mesh);
  const p={x:20,z:z+30,yaw:0,width:1.35,length:2.6,speed:0};
  for(let i=0;i<80;i++){t.update(.05,p);assert(e.flyover130);for(const a of anchors){const q=a.clone().applyQuaternion(mesh.quaternion).add(mesh.position);assert(Math.abs(q.y-deckHeight245(q.z))<.025);}}
  e.flyover130=false;e.turn=null;e.z=f.hi+30;mesh.position.z=e.z;fitTrafficDeck245(e);
  assert.equal(mesh.position.y,0);assert.equal(mesh.rotation.x,0);assert.equal(mesh.rotation.z,0);t.clear();
 }
});
