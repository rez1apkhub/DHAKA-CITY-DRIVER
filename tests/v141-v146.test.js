import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {portalStop141,exitClear141,bridgeVehicleCandidate141} from '../src/core/flyover141.js';
import {FLYOVERS136,flyoverExit130,flyoverLane130,groundLanes138} from '../src/core/flyover130.js';
import {makeTurn55} from '../src/core/trafficNetwork.js';
import {Traffic} from '../src/game/traffic.js';
import {QUICK_JOBS142,CITY_EVENTS144,contractConfig142,fareMultiplier143,scaledFare143,goalState144,progressGoal144} from '../src/core/career146.js';
import {fairFare,createPassenger} from '../src/game/negotiate.js';
import {evaluateObjectives,DriveGame} from '../src/game/driveGame.js';
import {contractsScreen146} from '../src/ui/contracts146.js';
import {Store} from '../src/core/state.js';
import {Flyovers136} from '../src/game/flyover130.js';
import {TrafficGrid137} from '../src/core/traffic137.js';
const actor=(x,z,dir,kind='car',w=1.8,l=4.2)=>({x,z,dir,kind,w,l,type:'veh',mesh:new THREE.Group(),speed:0,cruise:5,flyoverEnabled130:true});
const pFar={x:20,z:10000,speed:0,yaw:0,width:1.3,length:2.6};
test('V141 exit accepts separated red-light bus queues but rejects a real vehicle in merge path',()=>{
 for(const f of FLYOVERS136)for(const dir of [-1,1]){
  const j=flyoverExit130(dir,f),x=flyoverLane130(dir,f),e=actor(x,j-dir*5.7,dir);e.flyover130=true;
  const to=groundLanes138(dir)[0],t=makeTurn55(e,j,'flyover-exit',to),bus=actor(to,j-dir*15.5,dir,'bus',2.5,10);
  assert.equal(portalStop141(j),15);assert(exitClear141(e,t,[e,bus],pFar));
  const blocker=actor(to,j+dir*5.5,dir);assert(!exitClear141(e,t,[e,blocker],pFar));
 }
});
test('V141 moving flyover actors exit in both directions with real red queues nearby',()=>{
 for(const f of FLYOVERS136)for(const dir of [-1,1]){
  const j=flyoverExit130(dir,f),e=actor(flyoverLane130(dir,f),j-dir*21,dir,'cng',1.35,2.7);e.flyover130=true;e.speed=3;
  const t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');t.flyoverEnabled130=true;t.spawnVehicle=()=>false;t.spawnPed=()=>false;t.spawnObstacle=()=>false;
  const b=actor(groundLanes138(-dir)[0],j+dir*15.5,-dir,'bus',2.5,10);b.cruise=0;b.wantTurn=false;
  t.list.push(e,b);const p={...pFar,z:j+80};let exited=false;
  for(let i=0;i<2300;i++){t.update(.04,p);if(!e.flyover130&&!e.turn&&((e.z-j)*dir)>5){exited=true;break;}}
  assert(exited,'flyover stuck: '+f.id+' direction '+dir+' at '+e.z);t.clear();
 }
});
test('V141 bridge supply is far from player and never duplicates a direction already on bridge',()=>{
 const p={z:0,x:0};const q=bridgeVehicleCandidate141(FLYOVERS136,[],p,()=>.5);assert(q);assert(q.distance>=135&&q.distance<=275);
 const e={z:q.z,x:flyoverLane130(q.dir,q.f),dir:q.dir,flyover130:true};const next=bridgeVehicleCandidate141(FLYOVERS136,[e],p,()=>.5);
 assert(!next||next.f!==q.f||next.dir!==q.dir);
});
test('V142 and V143 six playable deliveries, tier/upgrade-scaled fare and rewards, no red-light payout',()=>{
 const d={career:{active:'rickshaw'},upgrades:{}};assert.equal(QUICK_JOBS142.length,3);assert.equal(CITY_EVENTS144.length,5);
 for(const j of [...QUICK_JOBS142,...CITY_EVENTS144]){const cfg=contractConfig142(j.id,d);assert(cfg.pickup&&cfg.dest&&cfg.cargo142);assert.equal(cfg.meters,j.meters);assert.equal(cfg.kind,'challenge');assert(evaluateObjectives(cfg.obj,{collisions:0,violations:0}).every(o=>o.ok));assert(!evaluateObjectives(cfg.obj,{collisions:0,violations:1}).every(o=>o.ok));}
 assert.equal(fairFare(1),65);assert.equal(fareMultiplier143('premium'),1.25);assert.equal(fareMultiplier143('cng'),1.6);assert.equal(fareMultiplier143('car'),2.1);
 assert(fairFare(2,'car')>fairFare(2,'cng'));assert(fairFare(2,'rickshaw',{motor:5})>fairFare(2));
 assert.equal(createPassenger(2,'cng').fair,fairFare(2,'cng'));assert(contractConfig142('q-market',{career:{active:'car'}}).reward>fairFare(97/220,'car'));
});
test('V144 goals award only at 2, 4, 6, reset on later day, no duplicate from clock reversal',()=>{
 const d={};let r=[];for(let i=0;i<8;i++)r.push(progressGoal144(d,'2026-12-28').reward);
 assert.deepEqual(r,[0,150,0,250,0,400,0,0]);assert.equal(progressGoal144(d,'2026-12-27').reward,0);assert.equal(goalState144(d,'2026-12-29').safe,0);
 const store=new Store();store.data.wallet=500;const q=store.finishContract142(150,'Bazaar delivery');assert.equal(q.net,150);assert.equal(store.data.wallet,650);assert.equal(store.data.contracts142.done,1);assert.equal(store.data.career.xp,45);assert.equal(store.finishContract142(0,'Failed'),false);
 const html=contractsScreen146({d:store.data,p:{tab:'quick'}});assert.match(html,/q-market/);assert.match(html,/Complete 5 more local ride/);assert.match(html,/ACTIVE GAME DAY/);assert.match(contractsScreen146({d:store.data,p:{tab:'events'}}),/Monsoon Courier/);
});
test('V145 visual fixtures are instanced and outside driving lane; all bridge objects disposed',()=>{
 const old=globalThis.document,grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{const scene=new THREE.Scene(),bridges=new Flyovers136(scene);bridges.update(-200);const b=bridges.active.get('city-link');assert(b.fixtures145.isInstancedMesh&&b.reflectors145.isInstancedMesh);assert(b.fixtures145.count<30&&b.reflectors145.count<60);bridges.dispose();assert.equal(scene.children.length,0);}
 finally{globalThis.document=old;}
});
test('V146 traffic bucket reuse preserves live candidates and does not leak old actors',()=>{
 const g=new TrafficGrid137();const a={z:0},b={z:50};g.rebuild([a,b]);g.rebuild([b]);assert.deepEqual(g.near(0),[b]);g.rebuild([a]);assert.deepEqual(g.near(0),[a]);assert(g.bucketPool146.length<=2);
});
test('V142 actual delivery scene launches, guides to red destination and settles exactly once',()=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window};
 const grad={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=1280;globalThis.innerHeight=720;
 let game;
 try{
  const s=new Store();s.data.settings.quality='low';const cfg=contractConfig142('q-market',s.data);
  let settled=0,result=null;game=new DriveGame(s.data,cfg,{toast(){},onEnergy(){},onDriverEnergy(){},onFinish:r=>{settled++;result=r;},onFail:r=>{throw Error(r);}},el());
  assert.equal(game.phase,'drive');assert.equal(game.model.passenger.visible,false);assert(game.model.group.getObjectByName('delivery-cargo142'));
  assert.equal(Number(game.$('h-fare').textContent),cfg.reward);assert.equal(game.routeCache.target,game.destination54.z);
  game.traffic.clear();game.traffic.update=()=>{};game.p.x=-7.25;game.p.z=game.destination54.z;game.p.speed=0;
  for(let i=0;i<40&&!game.done;i++)game.update(.04);
  assert.equal(settled,1);assert.equal(result.payout,cfg.reward);assert(result.allOk);game.finish();assert.equal(settled,1);
 }finally{game?.dispose();Object.assign(globalThis,prev);}
});
