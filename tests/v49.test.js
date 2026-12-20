import test from 'node:test';
import assert from 'node:assert/strict';
import {hornAhead,hornLane,pedestrianPath,ResolutionGovernor} from '../src/core/traffic49.js';
import {speedForLevel} from '../src/core/driving44.js';
import {Traffic,makeVehicle} from '../src/game/traffic.js';
import * as THREE from 'three';
const p={x:-4.5,z:0,yaw:0,speed:0,width:1.3,length:2.6};
const car={type:'veh',kind:'car',x:-4.5,z:-12,speed:0,w:1.8,l:4.2,dir:-1};
test('horn selects clear same direction lanes only, not rear traffic or emergency vehicles',()=>{
 assert.ok(hornAhead(p,car));assert.ok(!hornAhead(p,{...car,z:12}));
 assert.ok([-7.5,-1.5].includes(hornLane(car,[car],p,45)));
 assert.equal(hornLane(car,[car,{...car,x:-7.5},{...car,x:-1.5}],p,45),null);
 assert.equal(hornLane({...car,kind:'ambulance'},[],p,45),null);
 assert.equal(hornLane(car,[],p,5),null);
 assert.equal(hornLane({...car,dir:1},[],p,45),null);
});
test('pedestrian advances in traffic gaps, responds to horn toward safe curb and waits if blocked',()=>{
 const e={type:'ped',x:-3,z:-10,vx:1.3,w:.6,l:.6};
 assert.ok(pedestrianPath(e,[],p,.05,false)>0);
 assert.ok(pedestrianPath(e,[],p,.05,true)<0);
 const block=[{...car,x:-3,z:-10}];
 assert.equal(pedestrianPath(e,block,p,.05,true),0);
 assert.ok(pedestrianPath({...e,x:-6},[{...car,x:4,z:-10}],p,.05,false)>0);
});
test('adaptive resolution reduces quality under load, recovers gradually, and respects floor',()=>{
 const g=new ResolutionGovernor();
 for(let i=0;i<45*12;i++)g.sample(35,16.7);
 assert.equal(g.scale,.58);
 for(let i=0;i<45*4;i++)g.sample(16.7,16.7);
 assert.ok(g.scale>.58&&g.scale<.8);
});
test('game speed caps and turbo base upgraded',()=>{assert.equal(Math.round(speedForLevel(0)*3.6),82);assert.equal(Math.round(speedForLevel(5)*3.6),102);});
test('actual traffic horn yields and moves pedestrian without teleport',()=>{
 const t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');
 const v={...car,z:-40,cruise:5,mesh:new THREE.Group(),wantTurn:false};const pl={...p,z:-30};
 t.list=[v];t.update(.05,pl,true);
 assert.ok(v.laneTarget!==null);assert.ok(Math.abs(v.x-car.x)<.2);assert.ok(t.hornResponse>0);
 const ped={type:'ped',kind:'ped',x:-3,z:-12,vx:1.3,w:.6,l:.6,t:0,mesh:new THREE.Group(),speed:0};
 t.list=[ped];t.update(.05,p,true);assert.ok(ped.x<-3&&ped.x>-3.2);
});
test('new 3D vehicle types construct with expected wheels and four motorcycle styles',()=>{
 const old=globalThis.document;const gradient={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{const a=makeVehicle('ambulance');assert.equal(a.userData.beacons.length,2);assert.equal(a.userData.wheels.length,4);assert.equal(a.userData.realistic49,'ambulance');for(const k of ['rickshaw','erickshaw','cng'])assert.equal(makeVehicle(k).userData.wheels.length,3);
 const variants=new Set(),random=Math.random;try{for(let i=0;i<4;i++){Math.random=()=> (i+.1)/4;const b=makeVehicle('bike');variants.add(b.userData.bikeVariant);assert.equal(b.userData.wheels.length,2);}}finally{Math.random=random;}assert.equal(variants.size,4);
 }finally{globalThis.document=old;}
});
