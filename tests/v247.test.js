import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Traffic,OBS} from '../src/game/traffic.js';
import {DIFFICULTIES} from '../src/data/missions.js';
import {center,yaw,localX65,wrapHeading65} from '../src/core/roadplay.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {steeringState223,steeringMove223} from '../src/core/steering223.js';
import {step233,rate233,yaw233} from '../src/core/steering233.js';
import {worldPose} from '../src/core/physics50.js';
import {BYPASS_X} from '../src/core/roadDimensions161.js';
const mids=(road,z)=>road==='local'?localX65(z):road==='parallel'?BYPASS_X:0;
function tangent(road,z){return road==='local'?Math.atan(center(z+.5)+localX65(z+.5)-center(z-.5)-localX65(z-.5)):yaw(z);}
function makePlayer(road,dir,speed,z=400){return {z,x:mids(road,z)+dir*(road==='main'?7.5:1.7),yaw:wrapHeading65(tangent(road,z)-yaw(z)+(dir>0?Math.PI:0)),speed,width:1.35,length:2.35};}
test('V247 no pothole spawns at any difficulty, no legacy non-solid hazard or collision effect',()=>{
 assert(DIFFICULTIES.every(d=>d.obstacles===0));assert.equal(OBS.pothole,undefined);
 const scene=new THREE.Scene(),t=new Traffic(scene,{vehicles:0,obstacles:999,ped:0,speedMul:1},'high');
 for(let i=0;i<100;i++)assert.equal(t.spawnObstacle(i*3),false);
 t.prime(400);assert.equal(t.list.length,0);
 const p=makePlayer('main',-1,5);const e={type:'obs',kind:'pothole',solid:false,mesh:new THREE.Group(),x:p.x,z:p.z,w:1.6,l:1.6};scene.add(e.mesh);t.list.push(e);
 assert.deepEqual(t.collide(p),[]);assert.equal(t.list.length,0);assert.equal(p.speed,5);assert.equal(scene.children.length,0);
 t.list.push({...e,mesh:new THREE.Group()});t.update(.016,p);assert.equal(t.list.length,0);
});
test('V247 neutral on curved roads preserves deliberately chosen lateral offset at different speeds and directions',()=>{
 for(const tier of ['rickshaw','premium','cng','car'])for(const road of ['main','local','parallel'])for(const dir of [-1,1])for(const speed of [1.5,5,10,18]){
  const p=makePlayer(road,dir,speed),s=steeringState223(),initial=p.x-mids(road,p.z);let max=0;
  // Parallel roundabout still requires a genuine steering input; test its
  // straight approach, not the intentionally blocked center island.
  const duration=road==='parallel'?Math.min(6,28/speed):12;
  for(let t=0;t<duration;t+=.025){
   const u=step233(s,0,.025,p.speed,tier),r=rate233(p,u,0,.025,tier,1,1,s),q=steeringMove223(p,r,.025,advanceRoad);
   assert(!q.hit,JSON.stringify({road,dir,speed,z:p.z}));assert.equal(s.effort,0);
   Object.assign(p,q);max=Math.max(max,Math.abs(p.x-mids(road,p.z)-initial));
  }
  assert(max<.025,JSON.stringify({tier,road,dir,speed,max}));
 }
});
test('V247 neutral heading damping settles small deflections without snapping to a lane center; manual turns unchanged',()=>{
 for(const tier of ['rickshaw','cng','car']){
  const p=makePlayer('main',-1,8,390);p.yaw+=.07;const s=steeringState223();
  const x0=p.x;
  for(let i=0;i<160;i++){const u=step233(s,0,.025,p.speed,tier);const r=rate233(p,u,0,.025,tier,1,1,s);const q=steeringMove223(p,r,.025,advanceRoad);assert(!q.hit);assert(Math.abs(q.x-p.x)<.04);Object.assign(p,q);}
  assert(Math.abs(p.yaw)<.003);assert(Math.abs(p.x-x0)<.50);
  assert.equal(rate233(p,.25,1,.025,tier),yaw233(p.speed,.25,tier));
  assert.equal(rate233(p,-.25,-1,.025,tier),yaw233(p.speed,-.25,tier));
  assert.equal(rate233({...p,speed:0},0,0,.025,tier),0);
 }
});
test('V247 AI side contact cannot shove a stopped or moving player sideways, but retreat from overlap remains possible',()=>{
 for(const side of [-1,1]){
  const p=makePlayer('main',-1,0,400),t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');
  const actor={type:'veh',kind:'car',dir:-1,x:p.x+side*.70,z:p.z,speed:4,w:1.8,l:4.2,mesh:new THREE.Group()};
  actor.mesh.rotation.y=yaw(actor.z);actor.previous50=worldPose({...actor,x:p.x+side*2.1},true);t.list=[actor];
  const before={...p};assert.equal(t.collide(p,before)[0].kind,'crash');assert.equal(p.x,before.x);assert.equal(p.z,before.z);assert.equal(p.yaw,before.yaw);
  for(let i=0;i<20;i++){t.collide(p,{...p});assert.equal(p.x,before.x);assert.equal(p.z,before.z);}
  actor.previous50=worldPose(actor,true);const move={...p,x:p.x-side*.12,speed:2};assert.deepEqual(t.collide(move,p),[]);assert.equal(move.x,p.x-side*.12);
 }
});
