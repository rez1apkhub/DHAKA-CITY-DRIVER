import {wheelAnchors245,deckHeight245} from '../src/game/surfacePose245.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FLYOVER130 as F,flyoverHeight130 as h,flyoverGrade130 as grade,flyoverCorridor130,flyoverLane130,flyoverPortal130,flyoverExit130,nextFlyoverLayer130,surfaceHeight130,flyoverGroundBlocked136} from '../src/core/flyover130.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {center,yaw} from '../src/core/roadplay.js';
import {roadAllowed,networkRoute,routeWorld} from '../src/core/network.js';
import {Flyover130,flyoverGeometry130,flyoverPiers130} from '../src/game/flyover130.js';
import {roadBands76} from '../src/core/sidewalk76.js';
import {worldPose,sweptImpact} from '../src/core/physics50.js';
import {routeProgress68} from '../src/core/smartNav.js';
import {makeTurn55,sampleTurn55} from '../src/core/trafficNetwork.js';
import {Traffic} from '../src/game/traffic.js';
import {arrival54} from '../src/core/routes54.js';
import {roundLimit97} from '../src/core/roadContact97.js';
const close=(a,b,t=.005)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('V130/V136 continuous center-deck profile, underpass clearance and reserved central supports',()=>{
 for(const z of [F.lo,F.lo+F.flat,F.hi-F.flat,F.hi]){assert.equal(h(z),0);close(grade(z),0,.002);}
 assert.equal(h((F.lo+F.hi)/2),F.height);
 for(let z=F.lo;z<=F.hi;z+=.1){assert.ok(h(z)>=0&&h(z)<=F.height+1e-6);assert.ok(Math.abs(grade(z))<.168);}
 for(let z=-258.09;z<=-251.91;z+=.1){assert(flyoverGroundBlocked136(z,F.x));assert(h(z)-F.depth>=4.95);}
 const piers=flyoverPiers130();assert(piers.length>=6);for(const {x,z,height} of piers){assert(height>4.7);assert.equal(x,0);for(const q of [z-1.25,z,z+1.25])assert(flyoverGroundBlocked136(q,x+.75));}
 const meshes=flyoverGeometry130();const a=meshes.surface.attributes.position;assert.equal(a.count,180*4);assert.equal(meshes.surface.attributes.uv.count,a.count);
 for(let i=0;i<a.count;i++){close(a.getY(i),h(a.getZ(i))+.035);assert.ok(Math.abs(a.getX(i)-center(a.getZ(i))-F.x)<=F.half+.001);}
 Object.values(meshes).forEach(g=>g.dispose());
});
test('V131 actual swept player traversal from both flat portals retains layer until legal exit',()=>{
 for(const dir of [-1,1]){
  const entry=flyoverPortal130(dir),exit=flyoverExit130(dir);
  const p={z:entry-dir*3,x:flyoverLane130(dir),yaw:dir<0?0:Math.PI,speed:7,width:1.3,flyoverEnabled130:true,flyover130:false};
  let max=0,used=false,finished=false;
  for(let i=0;i<1700;i++){
   // Steer toward the actual curved centerline using the ordinary manual steering heading.
   const dz=dir*.85,targetZ=p.z+dz,dx=center(targetZ)+flyoverLane130(dir)-center(p.z)-p.x;
   p.yaw=Math.atan2(-dx,-dz)-yaw(p.z);
   const q=advanceRoad(p,.03);assert.equal(q.hit,false,`hit at ${q.z}, ${q.x}`);Object.assign(p,q);
   used||=p.flyover130;max=Math.max(max,surfaceHeight130(p));
   if((p.z-exit)*dir>2){finished=true;assert.equal(p.flyover130,false);break;}
  }
  assert(used&&finished);close(max,7,.01);
 }
});
test('V131 underpass cannot enter the bridge, elevated side cannot drive off, flat junction exit permitted',()=>{
 assert.equal(nextFlyoverLayer130({z:-255,x:F.x-1,flyover130:false},-255,F.x,true),false);
 assert.equal(nextFlyoverLayer130({z:-200,x:F.x,flyover130:true},-200,F.x+F.half+1,true),null);
 assert.equal(nextFlyoverLayer130({z:-120,x:F.x,flyover130:true},-120,-11,true),false);
 assert(flyoverGroundBlocked136(-200,F.x));assert(roadAllowed(-200,F.x,true));
 assert.equal(roundLimit97({x:F.x,z:-210,flyover130:true}),Infinity);
 assert.equal(arrival54({x:F.x,z:-255,flyover130:true},null,{x:F.x,z:-255},true),false);
});
test('V131 swept same-layer collision works; underpass bus and deck player do not collide',()=>{
 const p={x:F.x,z:-255,yaw:0,flyover130:true},a=worldPose(p),ground=worldPose({x:F.x,z:-255,kind:'bus',type:'veh',dir:1,w:2.5,l:10},true);
 assert(a.y>4.9);assert.equal(sweptImpact(a,a,ground,ground),null);
 const deck=worldPose({x:F.x,z:-255,kind:'car',type:'veh',flyover130:true,dir:1,w:1.5,l:4},true);
 assert(sweptImpact(a,a,deck,deck));
 const foot=worldPose({...p,flyover130:false});assert(sweptImpact(foot,foot,ground,ground));
});
test('V132 each portal is connected to ground, AI turns stay on flat junction and route preserves vertical layer',()=>{
 for(const dir of [-1,1]){
  for(const [j,from,to,mode] of [[flyoverPortal130(dir),dir<0?-4.5:4.5,flyoverLane130(dir),'flyover-entry'],[flyoverExit130(dir),flyoverLane130(dir),dir<0?-4.5:4.5,'flyover-exit']]){
   const t=makeTurn55({x:from,dir},j,mode,to);assert.equal(t.mode,mode);
   for(let s=0;s<=t.length;s+=.1){const q=sampleTurn55(t,s);assert(roadAllowed(q.z,q.x),JSON.stringify(q));assert.equal(h(q.z),0);}
  }
 }
 const p={x:F.x,z:-211,flyoverEnabled130:true,flyover130:true},r=networkRoute(p,-512);
 assert(Number.isFinite(r.cost));assert(r.path[0].flyover130);assert(r.path[1].flyover130);
 assert([F.lo,F.hi].includes(r.path[1].z));const w=routeWorld(r.path);close(w[0].y,7);assert.equal(w.at(-1).y??0,0);
 close(routeProgress68(w,p).error,0);assert(routeProgress68(w,{...p,flyover130:false}).error>3);
});
test('V132 actual AI completes both directions, follows slope and merges onto ground',()=>{
 for(const dir of [-1,1]){
  const traffic=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');traffic.flyoverEnabled130=true;
  traffic.spawnVehicle=()=>{};traffic.spawnObstacle=()=>{};traffic.spawnPed=()=>{};
  const t=makeTurn55({x:dir<0?-4.5:4.5,dir},flyoverPortal130(dir),'flyover-entry',flyoverLane130(dir)),q=sampleTurn55(t,0),mesh=new THREE.Group();
  const e={...q,type:'veh',kind:'cng',dir,l:2.7,w:1.35,mesh,cruise:6,speed:3,turn:t};traffic.list.push(e);
  let climbed=false,exited=false;const p={z:-200,x:7,speed:0,yaw:0,width:1.3,length:2.6};
  for(let i=0;i<4200;i++){
   traffic.update(.04,p);if(e.flyover130){assert(flyoverCorridor130(e.z,e.x));for(const a of wheelAnchors245(mesh)){const q=a.clone().applyQuaternion(mesh.quaternion).add(mesh.position);close(q.y,deckHeight245(q.z),.025);}climbed||=h(e.z)>6.9;}
   else if(climbed&&!e.turn){exited=true;close(mesh.position.y,0);break;}
  }
  assert(climbed&&exited,`AI stalled dir=${dir} at ${e.z}, turn ${e.turn?.mode}, clock ${traffic.signalClock}`);
  traffic.clear();
 }
});
test('V133 flyover render is static, bounded, signs use cached textures and all owned geometry releases',()=>{
 const old=globalThis.document,grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{
  const scene=new THREE.Scene(),bridge=new Flyover130(scene),owned=[...bridge.geometries];let disposed=0;
  owned.forEach(g=>g.addEventListener('dispose',()=>disposed++));
  let draws=0;bridge.root.traverse(o=>{if(o.isMesh)draws++;});assert(draws<=10);
  assert.equal(bridge.batch.count,flyoverPiers130().length*2);
  assert.equal(bridge.root.children.filter(o=>o.name==='flyover-entry-sign133').length,2);
  assert.equal(bridge.root.matrixAutoUpdate,false);
  bridge.update(-200);assert(bridge.root.visible);bridge.update(200);assert(!bridge.root.visible);
  bridge.dispose();assert.equal(disposed,owned.length);assert.equal(bridge.root.parent,null);
 }finally{globalThis.document=old;}
});
