import {test} from 'node:test';import assert from 'node:assert/strict';import {navigationFrame,signalPhase} from '../src/core/smartNav.js';import {center} from '../src/core/roadplay.js';
test('player centered and far destination visible',()=>{const p={z:100,x:-4};const f=navigationFrame(p,-3000);assert.deepEqual(f.project(center(p.z)+p.x,p.z),{x:75,y:75});const q=f.project(center(-3000)-6.5,-3000);assert.ok(q.y>=17-1e-9&&q.y<75);});
test('destination behind player stays behind',()=>{const f=navigationFrame({z:-200,x:0},0);assert.ok(f.project(center(0)-6.5,0).y>75);});
test('signal cycles',()=>{assert.equal(signalPhase(0,0),'green');assert.equal(signalPhase(19,0),'amber');assert.equal(signalPhase(25,0),'red');});

import {routeProgress68,nearestCharger68,edgePin68,thinRoute68} from '../src/core/smartNav.js';
import {roadAllowed,routeWorld} from '../src/core/network.js';
test('V68 true remaining distance from projected position and zoom pin direction',()=>{
 const p={x:-5,z:0},world=[{x:center(0)-5,z:0},{x:center(0)-5,z:-10},{x:center(0)+5,z:-10}];
 const q=routeProgress68(world,p);assert.equal(q.distance,20);assert.equal(q.error,0);
 const pin=edgePin68(280,-100);assert(pin.off&&pin.x>75&&pin.y<75);assert.equal(edgePin68(75,75).off,false);
 const f=navigationFrame(p,-3000,-7,world,true);assert(f.scale>.5);
 assert.equal(thinRoute68([{x:0,z:0},{x:.1,z:0},{x:2,z:0}],1).length,2);
});
test('V68 selects reachable station on the real road network from each road type',()=>{
 for(const p of [{x:7,z:-30},{x:-7,z:-20},{x:-30,z:-75},{x:-53,z:-120}]){
  const q=nearestCharger68(p);assert(q&&Number.isFinite(q.route.distance));assert.deepEqual(q.route.path.at(-1),{x:-7.4,z:q.z});
  for(const k of routeWorld(q.route.path))assert(roadAllowed(k.z,k.x-center(k.z)));
 }
});
import {reroute71,guidance71} from '../src/core/smartNav.js';
test('V71 long route projection, cache cadence and wrong-road deviation',()=>{
 const world=Array.from({length:121},(_,i)=>({x:0,z:-i})),p={x:-center(-100),z:-100};
 const progress=routeProgress68(world,p);assert.equal(progress.distance,20);assert.equal(progress.error,0);
 const cache={target:-120,targetX:-7,z:-95,x:p.x,t:1,route:{cost:140}};
 assert(!reroute71(cache,p,-120,-7,2,progress));assert(reroute71(cache,p,-120,-7,4,progress));assert(reroute71(cache,p,-120,-7,2,{error:4}));assert(reroute71(cache,p,-120,7,2,progress));
});
test('V71 approaching same lateral turn with opposite heading changes guidance',()=>{
 const path=[{x:-6.5,z:-120},{x:-29,z:-120}],progress={distance:25,error:0};
 assert.equal(guidance71(path,{z:-120,yaw:0},progress,25).side,'Left');
 assert.equal(guidance71(path,{z:-120,yaw:Math.PI},progress,25).side,'Right');
 assert.deepEqual(guidance71([{x:0,z:0}],{z:0}, {distance:5,error:0},5),{side:'Stop',distance:5});
});
