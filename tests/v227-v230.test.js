import test from 'node:test';
import assert from 'node:assert/strict';
import {BYPASS_X,LOCAL_X} from '../src/core/roadDimensions161.js';
import {center,localX65} from '../src/core/roadplay.js';
import {shortcutCenters,shortcutAt} from '../src/core/urban46.js';
import {diagonalAt79,diagonalSites79} from '../src/core/diagonal79.js';
import {roadAllowed,routeWorld} from '../src/core/network.js';
import {laneRoute211} from '../src/core/laneRoute211.js';
import {clearParcel212,infillPlan198} from '../src/core/density198.js';
import {arrival54,destination54} from '../src/core/routes54.js';
import {foodMarkerContact227} from '../src/core/release53.js';
import {steeringState223} from '../src/core/steering223.js';
import {byId} from '../src/data/locations.js';

test('V229 wider city blocks, sparse shortcuts and winding diagonal roads share legal navigation and parcel boundaries',()=>{
 assert(BYPASS_X<=-82);assert(LOCAL_X<=-222);
 const s=shortcutCenters(-1400,1400);assert(s.length>=4);assert(s.every((z,i)=>!i||z-s[i-1]>=90));assert(new Set(s.slice(1).map((z,i)=>z-s[i])).size>1);assert(!shortcutAt(105,-40));
 const xs=Array.from({length:240},(_,i)=>localX65(i*10-1200));assert(Math.max(...xs)-Math.min(...xs)>20);
 for(const d of diagonalSites79(-1600,1600)){
  const mid=d.start+(d.end-d.start)*.25;
  assert(Math.abs(diagonalAt79(mid).x-(d.x0+(d.x1-d.x0)*.25))>5);
  for(const [a,b] of [[{x:d.x0,z:d.start},{x:d.x1,z:d.end}],[{x:d.x1,z:d.end},{x:d.x0,z:d.start}]]){
   assert(routeWorld([a,b]).every(p=>roadAllowed(p.z,p.x-center(p.z))));
   const r=laneRoute211(a,b.z,()=>0,b.x);assert(Number.isFinite(r.distance));assert(r.world.every(p=>roadAllowed(p.z,p.x-center(p.z))));
  }
 }
 const parcels=infillPlan198(0);assert(parcels.length>75);assert(parcels.every(b=>clearParcel212(b.z,b.x,b.depth/2,b.width/2)));
});
test('V227 red service pads automatically capture even fast swept contact, but never adjacent lane or flyover',()=>{
 for(const mode of ['main','local','parallel','side']){
  const d=destination54(null,235,mode,1),p={...d,width:1.35,length:2.35,speed:24};
  const a={...p,z:p.z-16},b={...p,z:p.z+16};
  assert(arrival54(b,a,d,false));assert(arrival54(p,null,d,false));
  assert(!arrival54({...p,x:p.x+13},null,d,false));assert(!arrival54({...b,flyover130:true},a,d,false));assert(!arrival54(b,{...a,flyover130:true},d,false));
 }
});
test('Food offers only automatically below 30%, ignores repeat contact, no payment before selection',async()=>{
 const old=globalThis.localStorage;globalThis.localStorage={getItem:()=>null,setItem(){}};
 try{
  const {DriveGame}=await import('../src/game/driveGame.js'),lot={kind:'tea',side:-1,z:50,bayX:-7.85},p={x:-7.85,z:59,width:1.35,length:2.35,speed:22};
  assert(foodMarkerContact227(p,{...p,z:41},lot));
  assert(!foodMarkerContact227({...p,x:7.85},{...p,x:7.85,z:41},lot));
  assert(!foodMarkerContact227(p,{...p,z:41,flyover130:true},lot));
  let opened=0,parking=0;const g={p,driverEnergy:55,paused:false,data:{wallet:500},foodStops78:{activeLots227:[lot]},beginParking243(l,kind,action){parking++;action();return true;},openRest58(l){opened++;return true;}};
  const scan=prev=>DriveGame.prototype.scanFood227.call(g,prev);
  assert(!scan({...p,z:41}));assert.equal(parking,0); // above 30: no interruption
  g.driverEnergy=29;p.speed=6;assert(scan({...p,z:41}));assert.equal(opened,1);assert.equal(g.data.wallet,500);
  assert(!scan({...p}));p.z=68;assert(!scan({...p}));p.z=59;p.speed=6;assert(scan({...p,z:41}));assert.equal(opened,2);
  g.driverEnergy=100;g.foodLatch227=null;assert(!scan(p));
 }finally{globalThis.localStorage=old;}
});
test('V227 real passenger settlement automatically stops, completes exit and pays exactly once',async()=>{
 const {DriveGame}=await import('../src/game/driveGame.js');
 const target=destination54(null,20,'main',-1),origin=byId.shyamoli,dest=byId.agargaon,p={x:target.x,z:target.z+1,yaw:0,speed:22};
 let paid=0,amount=0;const label=()=>({textContent:'0'});
 const g={p,phase:'drive',torque50:2,steering171:steeringState223(),turboActive:true,elapsed:40,condition:100,driverEnergy:70,collisions:0,fines:0,violations:0,origin,freeTrips:0,model:{passenger:{visible:true}},refs:{passengers:label(),earned:label(),near:label()},cb:{onFarePaid(x){paid++;amount=x;}},msg(){},passengerRoute:{destination:dest,target,originId:origin.id,fare:150,fair:150,sat:100,trait:'gentle',startCollisions:0,startFines:0,startViolations:0,startZ:200,meters:180,elapsed:40,expected:60,profile187:'commuter'}};
 DriveGame.prototype.beginDropoff.call(g,target);
 assert.equal(g.phase,'dropoff');assert.equal(p.speed,0);assert(!g.turboActive);assert.equal(paid,0);
 DriveGame.prototype.updatePassengerTrip.call(g,.5);assert.equal(paid,0);
 DriveGame.prototype.updatePassengerTrip.call(g,1.2);assert.equal(paid,1);assert(amount>=150);assert.equal(g.passengerRoute,null);assert(!g.model.passenger.visible);
 DriveGame.prototype.updatePassengerTrip.call(g,2);assert.equal(paid,1);
});
