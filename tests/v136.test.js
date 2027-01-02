import {wheelAnchors245,deckHeight245} from '../src/game/surfacePose245.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FLYOVERS136,flyoverHeight130,flyoverLane130,flyoverPortal130,flyoverExit130,flyoverCorridor130,flyoverGroundBlocked136,flyoverApproach136,flyoverAt136,surfaceHeight130,nextPortal136} from '../src/core/flyover130.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {center,yaw} from '../src/core/roadplay.js';
import {networkRoute,routeWorld} from '../src/core/network.js';
import {flyoverGeometry130,flyoverPiers130} from '../src/game/flyover130.js';
import {steerResponse136,rickshawYaw136,turnPace136} from '../src/core/driving136.js';
import {clearSegment136,addObstacle136,walkerMotion136} from '../src/core/walk136.js';
import {CrowdFlow124} from '../src/core/crowd124.js';
import {laneClear} from '../src/core/laneAI.js';
import {bridgeSite89} from '../src/core/sidewalk76.js';
import {Traffic} from '../src/game/traffic.js';
import {makeTurn55,sampleTurn55} from '../src/core/trafficNetwork.js';
const close=(a,b,t=.01)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('V136 all three decks align to main road; central supports cannot enter side lanes',()=>{
 assert.equal(FLYOVERS136.length,3);
 for(const f of FLYOVERS136){
  const meshes=flyoverGeometry130(f),a=meshes.surface.attributes.position;
  for(let i=0;i<a.count;i++){assert.ok(Math.abs(a.getX(i)-center(a.getZ(i)))<=f.half+.002);close(a.getY(i),flyoverHeight130(a.getZ(i))+.035);}
  for(const q of flyoverPiers130(f)){assert.equal(q.x,0);assert(flyoverGroundBlocked136(q.z,q.x));}
  for(let z=f.lo+7;z<f.hi-7;z+=2){assert(flyoverGroundBlocked136(z,0));assert(!flyoverGroundBlocked136(z,6.15,1.43));assert(!flyoverGroundBlocked136(z,-6.15,1.43));}
  assert(!flyoverGroundBlocked136(f.lo,0));assert(flyoverApproach136(f.lo));assert.equal(nextPortal136(f.hi+1,-1),f);
  for(const g of Object.values(meshes))g.dispose();
 }
});
test('V136 player can drive all three flyovers in both directions and exit flat',()=>{
 for(const f of FLYOVERS136)for(const dir of [-1,1]){
  const entry=flyoverPortal130(dir,f),exit=flyoverExit130(dir,f),lane=flyoverLane130(dir,f);
  const p={z:entry-dir*3,x:lane,yaw:dir<0?0:Math.PI,speed:7,width:1.3,flyoverEnabled130:true,flyover130:false};
  let high=0,finished=false;for(let i=0;i<1300;i++){
   const dz=dir*.85,t=p.z+dz,dx=center(t)+lane-center(p.z)-p.x;p.yaw=Math.atan2(-dx,-dz)-yaw(p.z);
   const q=advanceRoad(p,.04);assert.equal(q.hit,false,`${f.id} ${q.z} ${q.x}`);Object.assign(p,q);high=Math.max(high,surfaceHeight130(p));
   if((p.z-exit)*dir>2){finished=true;assert.equal(p.flyover130,false);break;}
  }assert(finished);close(high,7);
 }
});
test('V136 navigation exits the correct bridge; all routes maintain elevation',()=>{
 for(const f of FLYOVERS136){const p={x:-1.45,z:(f.lo+f.hi)/2,flyover130:true,flyoverEnabled130:true};const r=networkRoute(p,f.lo-210);assert(Number.isFinite(r.cost));assert(r.path[1].flyover130);assert([f.lo,f.hi].includes(r.path[1].z));close(routeWorld(r.path)[0].y,7);}
});
test('V136 ground traffic reserves outer lanes, and pedestrian bridges are outside elevated sections',()=>{
 assert(!laneClear({flyoverEnabled130:true,l:3,w:1.6,dir:-1,z:0,speed:4},-1.5,[],{z:100,x:0}));
 for(const f of FLYOVERS136){const z=bridgeSite89((f.lo+f.hi)/2,true);assert(z===null||!flyoverAt136(z,16));}
});
test('V136 both new flyovers carry actual traffic AI through entry/exit',()=>{
 for(const f of FLYOVERS136.filter(v=>v.id!=='city-link'))for(const dir of [-1,1]){
  const traffic=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');traffic.flyoverEnabled130=true;
  traffic.spawnVehicle=()=>{};traffic.spawnObstacle=()=>{};traffic.spawnPed=()=>{};
  const t=makeTurn55({x:dir*5.25,dir},flyoverPortal130(dir,f),'flyover-entry',flyoverLane130(dir,f)),q=sampleTurn55(t,0),mesh=new THREE.Group(),e={...q,type:'veh',kind:'cng',dir,l:2.7,w:1.35,mesh,cruise:6,speed:3,turn:t};traffic.list.push(e);
  let climbed=false,exited=false;const p={z:(f.lo+f.hi)/2,x:7,speed:0,yaw:0,width:1.3,length:2.6};
  for(let i=0;i<4300;i++){traffic.update(.04,p);if(e.flyover130){assert(flyoverCorridor130(e.z,e.x));for(const a of wheelAnchors245(mesh)){const q=a.clone().applyQuaternion(mesh.quaternion).add(mesh.position);close(q.y,deckHeight245(q.z),.025);}climbed||=mesh.position.y>6.9;}else if(climbed&&!e.turn){exited=true;break;}}
  assert(climbed&&exited,`${f.id} dir ${dir} at ${e.z}`);traffic.clear();
 }
});
test('V136 steering response fast, bounded, reversible and slower on strong high-speed turning',()=>{
 close(steerResponse136(0,1,.1),steerResponse136(steerResponse136(0,1,.05),1,.05),.00001);assert(steerResponse136(0,1,.1)>.85);assert(steerResponse136(1,-1,.1)<-.8);
 close(rickshawYaw136(0,1),0);assert(rickshawYaw136(3,1)>rickshawYaw136(9.5,1));assert(rickshawYaw136(-3,1)<0);assert(turnPace136(9.5,1,.1)<9.5);close(turnPace136(9.5,0,.1),9.5);
});
test('V136 swept object collision, shared pedestrian flow and gait ramp',()=>{
 const g=new Map();addObstacle136(g,center(0),0,.4,.15);
 assert(!clearSegment136(g,-1,0,1,0));assert(clearSegment136(g,-1,3,1,3));
 const crowd=new CrowdFlow124(.78);assert(crowd.reserve('standing',0,0));assert(crowd.reserve('walker',-2,0));assert(!crowd.move('walker',2,0));assert(crowd.move('walker',-2,1));
 const a={};let v=walkerMotion136(a,.1,.1,0);assert(v.gait>0&&v.gait<1);assert(v.phase>0);const stop=walkerMotion136(a,.1,0,0);assert(stop.gait<v.gait);close(stop.phase,v.phase);
});
test('V136 streamed bridge group and raised metro keep clear of the player deck and release resources',async()=>{
 const {Flyovers136}=await import('../src/game/flyover130.js'),{City3D}=await import('../src/game/city3d.js');
 const old=globalThis.document,grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{
  const scene=new THREE.Scene(),bridges=new Flyovers136(scene),metro=new City3D(scene,center,'low',true);
  for(const f of FLYOVERS136){const z=(f.lo+f.hi)/2;bridges.update(z);metro.update(z,.03,0);
   assert(bridges.active.has(f.id));assert(bridges.active.size<=2);
   assert(metro.sections.every(g=>g.position.y>=7.8));assert(metro.portals136.some(g=>g.visible));
   for(const g of metro.supports)if(g.visible)assert(!flyoverAt136(g.position.z,2));
   for(const g of metro.portals136)if(g.visible){assert(!flyoverApproach136(g.position.z,4));assert(g.children.filter(o=>o.position.y<10).every(o=>Math.abs(o.position.x)>10));}
  }
  bridges.update(2000);assert.equal(bridges.active.size,0);bridges.dispose();metro.dispose();assert.equal(scene.children.length,0);
 }finally{globalThis.document=old;}
});
