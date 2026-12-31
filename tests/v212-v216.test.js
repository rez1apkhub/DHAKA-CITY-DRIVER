import test from 'node:test';
import assert from 'node:assert/strict';
import {BYPASS_X,MAIN_LIMIT} from '../src/core/roadDimensions161.js';
import {center,localX65} from '../src/core/roadplay.js';
import {roadAllowed} from '../src/core/network.js';
import {laneX211} from '../src/core/lanes211.js';
import {laneRoute211} from '../src/core/laneRoute211.js';
import {spawn199} from '../src/core/spawn199.js';
import {DISTRICTS163} from '../src/core/district163.js';
import {infillPlan198,treePlan212,clearParcel212,CIVIC212} from '../src/core/density198.js';
import {personProfile213,activityStep213,blockedActivity213} from '../src/core/activity213.js';
import {driveEnvelope214} from '../src/core/drive214.js';
import {driveResponse} from '../src/core/physics50.js';
import {steeringStep203,steeringState203} from '../src/core/steering203.js';

test('V212 widened blocks are shared by road, navigation and randomized spawn',()=>{
 assert(Math.abs(BYPASS_X)>=50);assert(Math.abs(localX65(0)-BYPASS_X)>95);
 for(const d of DISTRICTS163)for(let i=1;i<=8;i++){
  const p=spawn199(d.id,true,i);assert(roadAllowed(p.z,p.x));
  const z=p.z-100,r=laneRoute211({...p,flyoverEnabled130:true},z,()=>0,laneX211('main',z,-1));assert(Number.isFinite(r.distance));
 }
 for(const z of [-1250,-370,20,100,400,1200])for(const road of ['main','parallel','local'])for(const dir of [-1,1])assert(roadAllowed(z,laneX211(road,z,dir)));
});
test('V212 civic and residential parcels persist across streaming in every district; terrain has multiple facility types',()=>{
 const kinds=new Set();for(const z of [-3000,-2100,-1440,-720,0,720,1440,2160,3000]){
  const a=infillPlan198(z),b=infillPlan198(z+60),m=new Map(a.map(v=>[v.key,v]));
  assert(a.length>=40);for(const p of a){kinds.add(p.kind);assert(clearParcel212(p.z,p.x,p.depth/2,p.width/2));}
  for(const p of b)if(m.has(p.key))assert.deepEqual(p,m.get(p.key));
 }assert(CIVIC212.every(k=>kinds.has(k))&&kinds.has('residential'));
});
test('V213 people have stable diverse profiles and goal-oriented pauses after arrivals/obstacles',()=>{
 const profiles=Array.from({length:100},(_,i)=>personProfile213(i));
 assert(new Set(profiles.map(p=>p.role)).size===4);assert(profiles.some(p=>p.longTop)&&profiles.some(p=>!p.longTop));
 const a={seed:11,walkZ:10,dir99:1,visible:true};assert.equal(activityStep213(a,.1),0);assert(a.goal213>=26);
 a.walkZ=a.goal213;assert(activityStep213(a,.1)>0);assert(a.dwell213>=5);
 const wait=a.dwell213;assert(activityStep213(a,.25)>0&&a.dwell213<wait);
 activityStep213(a,20);assert(a.goal213>a.walkZ);
 a.dir99=-1;blockedActivity213(a,1);assert(a.dwell213>=4);assert(a.goal213<a.walkZ);
});
test('V214 steering taps retain straight-road speed and only one gradual governor applies',()=>{
 for(const tier of ['rickshaw','premium','cng','car']){
  const p={x:-6.5,z:28,speed:8,yaw:0},max=tier==='rickshaw'?9.72:15,state=steeringState203(),steer=steeringStep203(state,1,.1,8,tier);
  assert.equal(driveEnvelope214(p,tier,steer,max,100).cap,driveEnvelope214(p,tier,0,max,100).cap);
  const e=driveEnvelope214(p,tier,1,max,100);
  const q=driveResponse({speed:8,gas:true,brake:false,reverse:false,accel:3,brakeRate:8,maxSpeed:e.cap,battery:90,dt:.033,previousTorque:1,overCapDecel:e.decel});assert(q.speed>=8-.15);
 }
 const round=driveEnvelope214({x:BYPASS_X+6,z:-30,speed:12},'cng',1,18,100);assert.equal(round.cap,5);assert(round.decel<=4.2);
 const p={x:-6.5,z:60,speed:20},e=driveEnvelope214(p,'cng',1,24,100);
 const a=driveResponse({speed:20,gas:true,brake:false,reverse:false,accel:3,brakeRate:8,maxSpeed:e.cap,battery:90,dt:.1,previousTorque:1,overCapDecel:e.decel});assert(a.speed>=19.55);
 assert(driveEnvelope214(p,'cng',0,24,0).cap<=1.2);
});
test('V216 many roadside trees are absolute, sparse enough to avoid buildings, and persist across chunks',()=>{
 const p=infillPlan198(0),a=treePlan212(0,p),b=treePlan212(60,infillPlan198(60));assert(a.length>100&&a.length<300);
 const map=new Map(a.map(t=>[t.key,t]));for(const t of b)if(map.has(t.key))assert.deepEqual(t,map.get(t.key));
 for(const t of a){assert(!roadAllowed(t.z,t.x-center(t.z)));assert(!p.some(v=>Math.abs(v.z-t.z)<v.width/2+2&&Math.abs(v.x-t.x)<v.depth/2+2));}
});
