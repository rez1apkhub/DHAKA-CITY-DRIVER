import {shortcutCenters} from '../src/core/urban46.js';
import {BYPASS_X} from '../src/core/roadDimensions161.js';
import test from 'node:test';import assert from 'node:assert/strict';import {coordinatedPhase,turnPlan,advanceTurn,trafficCost,nextJunction} from '../src/core/trafficNetwork.js';import {networkRoute,roadAllowed} from '../src/core/network.js';
test('conflicting approaches never green together',()=>{for(let t=0;t<100;t+=.25)assert(!(coordinatedPhase(t,-120)==='green'&&coordinatedPhase(t,-120,'cross')==='green'));});
test('AI turn remains on connector',()=>{const t=turnPlan({x:-4.5,dir:-1},-120);let q;for(let i=0;i<160;i++){q=advanceTurn(t,.5);assert(roadAllowed(q.z,q.x));}assert(q.done);assert.equal(q.x,BYPASS_X-1.5);});
test('next junction in direction',()=>{assert.equal(nextJunction(-80,-1),-120);assert.equal(nextJunction(-80,1),60);});
test('congestion penalizes main road and selects bypass',()=>{const list=Array.from({length:12},()=>({type:'veh',x:-4.5,z:-200,speed:0}));const r=networkRoute({x:-6.5,z:-120},-300,(a,b)=>trafficCost(list,a,b));assert(r.path.some(p=>p.x===BYPASS_X));assert(r.distance>180);});
import {trafficColor,turnGuidance} from '../src/core/trafficNetwork.js';
import {parkedAtCurb} from '../src/core/driveExperience.js';
test('bypass driving lane is not curb parking',()=>assert.equal(parkedAtCurb({x:BYPASS_X-1.5,speed:0}),false));
test('traffic color thresholds',()=>{assert.equal(trafficColor(0),'#35a568');assert.equal(trafficColor(3),'#e9a42c');assert.equal(trafficColor(6),'#e05247');});
test('turn guidance follows route direction',()=>{assert.deepEqual(turnGuidance([{x:-6.5,z:0},{x:-6.5,z:-120},{x:BYPASS_X,z:-120}]),{distance:120,side:'Left'});});
import {makeTurn55,sampleTurn55,nextTurnDistance55,turnEntry55,turnConflict55,queueSpeed55} from '../src/core/trafficNetwork.js';
import {junctionSurface55} from '../src/game/road50.js';
import {center} from '../src/core/roadplay.js';
test('V55 arc-length turns stay on roads and do not teleport across turn stages',()=>{
 for(const e of [{x:-4.5,dir:-1},{x:-1.5,dir:-1},{x:4.5,dir:1},{x:BYPASS_X-1.5,dir:-1},{x:BYPASS_X+1.5,dir:1}])for(const mode of ['connector','spur','alley']){
  const t=makeTurn55(e,mode==='alley'?-75:-120,mode);let prev=sampleTurn55(t,0);
  for(let s=.2;s<t.length;s+=.2){const q=sampleTurn55(t,s);assert.ok(roadAllowed(q.z,q.x));assert.ok(Math.hypot(q.x-prev.x,q.z-prev.z)<=.20001);prev=q;}
  const end=sampleTurn55(t,t.length);assert.ok(end.done);assert.equal(end.x,t.to);
 }
});
test('V55 right spur waits for cross phase then resumes',()=>{
 const t=makeTurn55({x:-4.5,dir:-1},-120,'spur');assert.equal(t.mode,'spur');assert.ok(t.points.some(p=>p.x>=25));t.distance=t.hold-.1;
 const red=Array.from({length:44},(_,i)=>i).find(i=>coordinatedPhase(i,t.z,'cross')==='red');
 const green=Array.from({length:44},(_,i)=>i).find(i=>coordinatedPhase(i,t.z,'cross')==='green');
 assert.equal(nextTurnDistance55(t,1,red),t.hold);t.distance=t.hold;assert.equal(nextTurnDistance55(t,1,red),t.hold);assert.ok(nextTurnDistance55(t,1,green)>t.hold);
 assert.equal(makeTurn55({x:-4.5,dir:-1},60,'spur').mode,'connector');
});
test('V55 turn entry and conflict exclude occupied junctions; queue stops for close lead',()=>{
 const e={x:-4.5,z:-114.3,dir:-1,l:2.7,w:1.35,type:'veh'},t=makeTurn55(e,-120);
 assert.equal(turnEntry55(e,t,[e],{x:8,z:80}),true);
 const o={x:-15,z:-120,dir:-1,type:'veh',l:4,w:1.8,turn:t};
 assert.equal(turnEntry55(e,t,[e,o],{x:8,z:80}),false);assert.equal(turnConflict55(e,[e,o],-120),true);
 assert.equal(queueSpeed55(.9,0,10,5),0);assert.ok(queueSpeed55(12,0,10,5)>queueSpeed55(3,0,10,5));
});
test('V55 junction road mesh matches curved road-local corridor',()=>{
 for(const four of [true,false]){const j=four?-120:60,g=junctionSurface55(j,four);const p=g.attributes.position;assert.ok(p.count>50);for(let i=0;i<50;i++){const z=j+p.getZ(i),x=p.getX(i)+center(j)-center(z);assert.ok(Math.abs(x-(i%2?(four?29:0):four?localX65(z)-localHalf65:BYPASS_X-5.2))<.0001);}g.dispose();}
});
import {Traffic} from '../src/game/traffic.js';
import {Scene,Group} from 'three';
test('V55 actual Traffic update completes a right spur and returns to the original lane',()=>{
 const scene=new Scene(),traffic=new Traffic(scene,{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');
 const t=makeTurn55({x:-4.5,dir:-1},-120,'spur'),start=sampleTurn55(t,0),mesh=new Group();
 scene.add(mesh);const e={...start,type:'veh',kind:'cng',dir:-1,l:2.7,w:1.35,cruise:5,speed:0,mesh,turn:t};
 traffic.list.push(e);traffic.spawnVehicle=()=>{};let observedSide=false;
 const p={x:-7.6,z:-65,speed:0,yaw:0,width:1.3,length:2.6};
 for(let i=0;i<1800&&e.turn;i++){traffic.update(.04,p);if(e.x>23)observedSide=true;assert.ok(roadAllowed(e.z,e.x));}
 assert.ok(observedSide);assert.equal(e.turn,null);assert.ok(Math.abs(e.x+4.5)<.01);assert.ok(e.z<-120);traffic.clear();
});

import {shortcutSurface59} from '../src/game/road50.js';
test('V59 shortcut mesh is flush, textured and follows the drivable corridor',()=>{
 for(const j of shortcutCenters(-1250,1250)){const g=shortcutSurface59(j),p=g.attributes.position;assert.ok(p.count>34);assert.equal(g.attributes.uv.count,p.count);for(let i=0;i<34;i++){const z=j+p.getZ(i),x=p.getX(i)+center(j)-center(z);assert.ok(Math.abs(x-(i%2?-8:localX65(z)-localHalf65))<.0001);assert.ok(p.getY(i)<.04);}g.dispose();}
});

import {localX65,localHalf65} from '../src/core/roadplay.js';

import {localTurn66} from '../src/core/trafficNetwork.js';
test('V66 local turns in both directions stay within road surface; exact entry/exit alignment',()=>{
 for(const j of [-480,-120,240])for(const dir of [-1,1])for(const local65 of [false,true]){
  const t=localTurn66({dir,local65},j);assert(t);assert.equal(t.localExit,!local65);
  for(let s=0;s<t.length;s+=.1){const p=sampleTurn55(t,s);assert(roadAllowed(p.z,p.x));}
  const q=sampleTurn55(t,t.length);assert(q.done);assert(Math.abs(q.x-(t.localExit?localX65(q.z)+dir*1.7:BYPASS_X+dir*1.5))<1e-6);
 }
 assert.equal(localTurn66({dir:-1},60),null);
});
test('V66 actual AI finishes outer road turn, retaining its new lane',()=>{
 const traffic=new Traffic(new Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');traffic.spawnVehicle=()=>{};
 const t=localTurn66({dir:-1,local65:true},-120),mesh=new Group(),q=sampleTurn55(t,0);
 const e={type:'veh',kind:'bike',mesh,...q,w:.8,l:1.7,dir:-1,cruise:4,speed:3,turn:t,local65:true};traffic.list.push(e);
 for(let i=0;i<2000&&e.turn;i++)traffic.update(.033,{x:6,z:60,speed:0,yaw:0});
 assert(!e.turn);assert.equal(e.local65,false);assert(Math.abs(e.x-BYPASS_X+1.5)<.01);
});
