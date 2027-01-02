import test from 'node:test';
import assert from 'node:assert/strict';
import {steeringState197,steeringStep197,steeringYaw197,resetSteering197} from '../src/core/steering197.js';
import {infillPlan198} from '../src/core/density198.js';
import {center,localX65} from '../src/core/roadplay.js';
import {roadAllowed,networkRoute} from '../src/core/network.js';
import {DISTRICTS163} from '../src/core/district163.js';
import {spawn199,waiterSite199} from '../src/core/spawn199.js';
import {flyoverGroundBlocked136} from '../src/core/flyover130.js';
import {ratingSummary200,recordRating200,assessRide200,negotiation200} from '../src/core/rating200.js';
import {eventSession200,eventStart200,eventComplete200,eventLock200,eventAbort200,eventLegs200} from '../src/core/event200.js';
import {blankBusiness160,startExtra156,endExtra156,extraLock156} from '../src/core/business160.js';
import {contractConfig142} from '../src/core/career146.js';
import {fairFare} from '../src/game/negotiate.js';
import {policeState201,policeStep201,wrongWay201,legalYaw201,risk201} from '../src/core/police201.js';
import {screens} from '../src/ui/screens.js';
import {Store} from '../src/core/state.js';
test('V197 gradual steering taps and full low-speed authority, stable across simulation rates',()=>{
 for(const tier of ['rickshaw','premium','cng','car']){
  const s=steeringState197();const first=steeringStep197(s,1,.1,7,tier);
  assert(first<.015);assert(s.effort<.035);
  steeringStep197(s,1,1.5,1,tier);assert.equal(s.effort,1);
  steeringStep197(s,0,.25,5,tier);assert.equal(s.effort,0);
  assert.equal(resetSteering197(s),0);
  const area=n=>{const a=steeringState197();let sum=0;for(let i=0;i<n;i++)sum+=steeringStep197(a,1,1/n,1,tier)/n;return sum;};
  assert(Math.abs(area(30)-area(120))<1e-8);
 }
 assert(Math.abs(steeringYaw197(2,10,'soft'))<Math.abs(steeringYaw197(2,10,'responsive')));
 assert.equal(steeringYaw197(2,1,'soft'),steeringYaw197(2,1,'responsive'));
});
test('V198 enlarged residential blocks retain physical road connections and avoid carriageways',()=>{
 const a=infillPlan198(0),b=infillPlan198(60);assert(a.length>25&&a.length<170);
 const old=new Map(a.map(x=>[x.key,x]));for(const q of b)if(old.has(q.key))assert.deepEqual(q,old.get(q.key));
 for(const q of a)for(const dz of [-q.width/2,0,q.width/2])for(const dx of [-q.depth/2,0,q.depth/2])assert(!roadAllowed(q.z+dz,q.x+dx-center(q.z+dz)));
 assert(localX65(0)<-79);const route=networkRoute({x:localX65(0),z:0},-600,()=>0,-6.5);assert(Number.isFinite(route.cost));
});
test('V199 all districts have varied spawn points on legal ground road; last spawn avoided',()=>{
 for(const d of DISTRICTS163){
  const places=new Set();let previous;
  for(let seed=1;seed<=25;seed++){
   const s=spawn199(d.id,true,seed,previous);assert(roadAllowed(s.z,s.x),d.id);assert(!flyoverGroundBlocked136(s.z,s.x,1.1),d.id);assert(Math.abs(s.z-d.z)<90);
   if(previous!=null)assert(Math.abs(s.z-previous)>=15,d.id);previous=s.z;places.add(s.z);
  }
  assert(places.size>=3,d.id);
 }
 const waiter=new Set();for(let seed=1;seed<40;seed++){const z=waiterSite199(60,0,seed,-1,false);if(z!=null)waiter.add(z);}
 assert(waiter.size>1);
});
test('V200 rating, requirements and fare negotiation based on settled performance',()=>{
 const d={rating200:{recent:[],count:0}};
 const fine=assessRide200({sat:100,collisions:0,violations:0,elapsed:60,expected:75,profile:'commuter',fare:200});
 assert.deepEqual(fine,{stars:5,fulfilled:true,bonus:20});
 const late=assessRide200({sat:94,collisions:0,violations:0,elapsed:120,expected:60,profile:'commuter',fare:200});assert.equal(late.bonus,0);assert(late.stars<5);
 const p={offer:100,maxPay:130};for(let i=0;i<6;i++)recordRating200(d,5);assert(negotiation200(p,d).maxPay>130);recordRating200(d,1);assert(ratingSummary200(d).average>4);assert(ratingSummary200(d).average<5);
 const unsafe=assessRide200({sat:100,collisions:1,violations:0,elapsed:20,expected:60,profile:'elder',fare:200});assert.equal(unsafe.bonus,0);assert(unsafe.stars<5);
});
test('V200 event session consumes one eligibility slot, two-three legs, one capped completion award',()=>{
 const d={career:{active:'cng'},business160:blankBusiness160(),upgrades:{},stats:{rides:5}};d.business160.localToday=5;
 assert.equal(eventLock200(d,'event-rain'),'');
 assert(eventStart200(d,'event-rain'));assert(startExtra156(d));assert.equal(d.business160.extraToday,1);
 const n=eventLegs200('event-rain').length;assert.equal(n,3);
 for(let i=0;i<n;i++){
  const c=contractConfig142('event-rain',d);assert.equal(c.eventLeg200,i+1);assert(c.reward>2*fairFare(c.km,'cng'));
  const progress=eventComplete200(d,c.id,c.reward);assert.equal(progress.done,i===n-1);
  if(i<n-1){assert.equal(progress.bonus,0);endExtra156(d);assert(extraLock156(d));assert.equal(eventLock200(d,c.id),'');assert(eventStart200(d,c.id));}else assert(progress.bonus>0&&progress.bonus<=600);
 }
 assert.equal(eventSession200(d),null);assert.equal(d.business160.extraToday,1);assert.equal(eventComplete200(d,'event-rain',100).bonus,0);
 eventAbort200(d);
});
test('V201 enforcement is distance-based, non-guaranteed, avoids legal travel and turns',()=>{
 const p={x:6.8,z:20,yaw:0,speed:4},s=policeState201();let stop=null;
 for(let i=0;i<48;i++){const before={...p};p.z-=.5;stop=policeStep201(s,before,p,.125,()=>.06,false);if(stop)break;}
 assert(stop&&stop.fine===25);assert.equal(legalYaw201(stop.offset),Math.PI);
 const p2={x:6.8,z:20,yaw:0,speed:4},f=policeState201();
 for(let i=0;i<220;i++){const before={...p2};p2.z-=.5;assert.equal(policeStep201(f,before,p2,.125,()=>.99,false),null);}
 const legal={x:-6.8,z:20,yaw:0,speed:4};assert.equal(wrongWay201({...legal,z:21},legal),null);assert.equal(risk201(5),0);
});
test('V197 showroom identifies active vehicle and preserves install, navigation and settings',()=>{
 const d=new Store().data;d.career.active='cng';const home=screens.menu({d});assert.match(home,/hero197/);assert.match(home,/CNG/i);assert.match(home,/install108/);assert.match(home,/Quick Jobs/);assert.match(home,/City Events/);
 assert.doesNotMatch(screens.settings({d}),/setSteering197/);
});
test('V197 actual staged scene constructor yields per city block and reuses prepared world',async(t)=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window,localStorage:globalThis.localStorage};
 t.after(()=>Object.assign(globalThis,prev));
 const grad={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(o,k)=>o[k]??(()=>{})});
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 const {DriveGame}=await import('../src/game/driveGame.js'),{byId}=await import('../src/data/locations.js');const d=new Store().data,cfg={kind:'free',pickup:byId.shyamoli,diff:0,tod:.5,mobile96:true,quality167:'low',scale167:.48,sessionSeed199:555};const stages=[];let yielded=0;
 const prepared=await DriveGame.prepare197(d,cfg,(n)=>stages.push(n),async()=>{yielded++;});
 assert(stages.length>=9&&yielded>=9);assert(stages.every((n,i)=>i===0||n>=stages[i-1]));assert.equal(prepared.world.chunks.length,8);
 let fines=0,charged=0;const g=new DriveGame(d,cfg,{toast(){},onDamage(){},onCollisionFine(){return 0},onPoliceFine201(n){fines++;charged+=n;return n;}},el(),prepared);
 try{assert.equal(g.world,prepared.world);assert.equal(g.scene,prepared.scene);assert.equal(g.p.z,prepared.spawn.z);assert(g.world.chunks.every(c=>Number.isFinite(c.z)));
  g.p.x=6.8;g.p.speed=0;g.p.yaw=0;g.beginPolice201({offset:6.8,center:0,dir:-1,road:'main',fine:25});g.beginPolice201({offset:6.8,center:0,dir:-1,road:'main',fine:25});assert.equal(fines,1);assert.equal(charged,25);assert(g.enforcementOfficer201.visible);for(let i=0;i<50;i++)g.tickPolice201(.05);assert.equal(g.policeStop201,null);assert.equal(g.p.yaw,Math.PI);assert.equal(g.p.x,6.8);assert.equal(g.enforcementOfficer201.visible,false);
 }finally{g.dispose();}
});
