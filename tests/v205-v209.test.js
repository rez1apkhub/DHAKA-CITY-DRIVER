import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {serviceFeedback205,recoverComfort205,recordTrip205,tripHistory205} from '../src/core/service205.js';
import {queuePace206,queueAdvance206,queueAcceleration206,corridorDistance206} from '../src/core/traffic206.js';
import {shopIndex207,streetActivity207} from '../src/core/activity207.js';
import {blockPlan196,riverReserved196} from '../src/core/urban196.js';
import {districtAt163} from '../src/core/district163.js';
import {center,localX65} from '../src/core/roadplay.js';
import {nearestRoad169,hash169,ROADS169,roadCenter169} from '../src/core/streetLife169.js';
import {StaticBounds176} from '../src/game/streaming176.js';
import {screens} from '../src/ui/screens.js';
import {Store} from '../src/core/state.js';

test('V205 ride feedback points to specific unmet requirements and fair fares',()=>{
 const good={sat:96,expected:100,elapsed:100,profile:'urgent'};
 assert.equal(serviceFeedback205(good).eligible,true);
 assert.equal(serviceFeedback205({...good,elapsed:130}).reason,'Late arrival');
 assert.equal(serviceFeedback205({...good,collisions:1}).reason,'Unsafe driving');
 assert.equal(serviceFeedback205({...good,profile:'vip',condition:40}).reason,'Vehicle condition');
 assert.equal(serviceFeedback205({...good,credibility:.7}).reason,'Unfair fare');
});
test('V205 comfort recovery capped, stationary and unsafe driving never farm points',()=>{
 let r={sat:80,initialSat205:95};
 for(let i=0;i<1000;i++)recoverComfort205(r,.1,{speed:0});
 assert.equal(r.sat,80);
 for(let i=0;i<1000;i++)recoverComfort205(r,.1,{speed:4});
 assert(Math.abs(r.sat-90)<1e-8);assert(r.recovered205<=10+1e-8);
 r.sat=70;for(let i=0;i<100;i++)recoverComfort205(r,.1,{speed:4,collisions:1});assert.equal(r.sat,70);
});
test('V205 completed trip history bounded, persisted by defaults, rendered safely',()=>{
 const d=new Store().data;
 for(let i=0;i<20;i++)recordTrip205(d,{to:'Area '+i,net:90,sat:96,stars:5,tip:10,safe:true});
 assert.equal(tripHistory205(d).length,12);assert.equal(tripHistory205(d)[0].to,'Area 8');
 recordTrip205(d,{to:'<img onerror=x>',net:12,stars:8});
 assert.equal(tripHistory205(d).at(-1).stars,5);
 const page=screens.profile({d});assert.match(page,/Recent passenger trips/);assert.match(page,/&lt;img/);assert.doesNotMatch(page,/<img onerror=x>/);
});
test('V206 stopped traffic queues retain bumper clearance, speeds rise with available space',()=>{
 for(const heavy of [false,true]){
  assert.equal(queuePace206(.5,0,10,5,heavy),0);
  assert(queuePace206(12,0,10,5,heavy)>queuePace206(4,0,10,5,heavy));
  assert.equal(queueAdvance206(.9,7,.1),.42000000000000004);
 }
 assert(queueAcceleration206('bus',8,1)<queueAcceleration206('car',8,1));
 const rush=corridorDistance206({mobile:true,rhythm:{id:'market'},roll:.5});
 const normal=corridorDistance206({mobile:true,rhythm:{id:'normal'},roll:.5});
 assert(rush>=30&&rush<normal);
});
test('V207 fitted-shop activity varies per person and pauses only near same-side shop',()=>{
 const s={key:'fruit1',road:'main',side:1,z:16,x:14,type:'fruit',seed:13};
 const index=shopIndex207([s]),seed=Array.from({length:50},(_,i)=>i).find(i=>hash169(i+s.seed,209)>=.48);
 const a={seed,road:'main',side:1,x99:12,walkZ:16,visible:true};
 assert.equal(streetActivity207({...a,side:-1},.1,index),0);
 assert.equal(streetActivity207({...a,walkZ:30},.1,index),0);
 assert.equal(streetActivity207(a,.1,index),1);assert(a.activityLeft207>2);
 assert.equal(streetActivity207(a,.1,index),1);
 assert.equal(streetActivity207(a,7,index),0);assert(a.activityCooldown207>0);
 assert.equal(streetActivity207(a,30,index),0);assert.equal(a.lastShop207,s.key);
});
test('V208 district shell variations stay deterministic and clear river boundaries',()=>{
 const p=blockPlan196(-1440),q=blockPlan196(-1380),byKey=new Map(p.map(b=>[b.key,b]));
 for(const b of q){if(byKey.has(b.key))assert.deepEqual(b,byKey.get(b.key));assert(!riverReserved196(b.z,b.x-center(b.z),b.depth/2,b.width/2));}
 const modern=p.filter(b=>districtAt163(b.z).profile==='modern');
 assert(modern.some(b=>b.roofStyle==='crown'));assert(modern.every(b=>[1,7,9].includes(b.facade)));
 assert(blockPlan196(2160).some(b=>b.roofStyle==='tank'));
});
test('V209 road nearest calculation identical across junctions and static shop bounds cache',()=>{
 for(let z=-500;z<=500;z+=4.5)for(let x=-140;x<=20;x+=4.5){
  const old=ROADS169.reduce((a,b)=>Math.abs(x-roadCenter169(b,z))<Math.abs(x-roadCenter169(a,z))?b:a,'main');
  assert.equal(nearestRoad169(z,x),old);
 }
 const root=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(2,3,4));root.add(mesh);
 const cache=new StaticBounds176();cache.get(root);root.position.set(7,0,4);const got=cache.get(root).clone(),want=new THREE.Box3().setFromObject(root);
 assert(got.equals(want));assert.equal(cache.hits,1);root.rotation.y=.5;assert(cache.get(root).equals(new THREE.Box3().setFromObject(root)));assert.equal(cache.misses,2);mesh.geometry.dispose();mesh.material.dispose();
});

test('V205 new event chains have distinct consecutive locations and real configs without removing existing events',async()=>{
 const {CITY_EVENTS144,contractConfig142}=await import('../src/core/career146.js');
 const {eventLegs200,eventLock200}=await import('../src/core/event200.js');
 const d={career:{active:'rickshaw'},upgrades:{}};
 assert.equal(CITY_EVENTS144.length,5);
 for(const id of ['event-campus','event-clinic']){
  const legs=eventLegs200(id);assert.equal(legs.length,3);assert(legs.every((r,i)=>r[0]!==r[1]&&(!i||legs[i-1][1]===r[0])));
  const cfg=contractConfig142(id,d);assert(cfg.event144&&cfg.cargo142&&cfg.reward>0&&cfg.pickup&&cfg.dest);
  assert(eventLock200(d,id));
 }
});

test('V209 collision snapshots reuse output memory without changing geometry or heading',async()=>{
 const {worldPose}=await import('../src/core/physics50.js');
 const actor={x:-6,z:3,type:'veh',kind:'bus',speed:4,w:2.4,l:8,dir:-1,heading:.1},out={};
 const a=worldPose(actor,true,out,.7);assert.equal(a,out);
 assert.deepEqual(a,worldPose({...actor,heading:.7},true));
 actor.z+=3;assert.equal(worldPose(actor,true,out,.7),out);assert.equal(out.z,6);
});
