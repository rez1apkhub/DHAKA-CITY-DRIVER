import test from 'node:test';
import assert from 'node:assert/strict';
import {tripCharge85,tripFits85,chooseTrip85,chargerMode85,canPickup} from '../src/core/charging41.js';
import {spawnTraffic86,crossingEntry86,trafficCull86} from '../src/core/traffic49.js';
import {signalViolation,dhakaDay} from '../src/core/safetyCareer.js';
import {reroute87,routeEta87} from '../src/core/smartNav.js';
import {Store} from '../src/core/state.js';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('V85 trip energy rises with distance and load, and preserves the 10% pickup rule',()=>{
 assert.ok(tripCharge85(500)>tripCharge85(250));
 assert.ok(tripCharge85(500,1,true)>tripCharge85(500,1,false));
 assert.ok(tripCharge85(500,.6)<tripCharge85(500,1));
 assert.equal(canPickup(10),false);assert.equal(canPickup(10.01),true);
 assert.ok(tripFits85(35,280));assert.equal(tripFits85(11,1500),false);
});
test('V85 low battery selects feasible shorter trip, fallback still allows player to decide',()=>{
 const short={id:'short',distance:280},long={id:'long',distance:1500};
 assert.equal(chooseTrip85([long,short],11,1,()=>0),short);
 assert.equal(chooseTrip85([long,short],11,1,()=>.99),short);
 assert.equal(chooseTrip85([long,short],2,1,()=>0),short);
 assert.equal(chooseTrip85([long,short],100,1,()=>0),long);
 assert.equal(chooseTrip85([],100),null);
});
test('V85 occupied vehicle can finish close destination before charging; empty and distant divert',()=>{
 assert.equal(chargerMode85({battery:8,distance:50}),false);
 assert.equal(chargerMode85({battery:8,distance:500}),true);
 assert.equal(chargerMode85({battery:8,distance:null}),true);
 assert.equal(chargerMode85({battery:60,distance:50,requested:true}),true);
 assert.equal(chargerMode85({battery:60,distance:500}),false);
});
test('V86 new traffic spawns ahead and behind in either direction',()=>{
 assert.ok(spawnTraffic86(0,0,false,false,()=>.8).z<0);
 const rev=spawnTraffic86(0,Math.PI,false,false,()=>.8);assert.ok(rev.z>0);assert.equal(rev.dir,1);
 const behind=spawnTraffic86(0,Math.PI,true,false,()=>.8);assert.ok(behind.z<0);assert.equal(behind.dir,1);
 assert.equal(trafficCull86({z:-180,dir:-1},{z:0}),false);
 assert.equal(trafficCull86({z:320,dir:1},{z:0}),true);
});
test('V86 pedestrian entry only if enough red phase remains',()=>{
 // Junction zero avoids per-junction offset.
 assert.equal(crossingEntry86(12,0,1.2),false);
 assert.equal(crossingEntry86(22,0,1.2),true);
 assert.equal(crossingEntry86(42,0,1.2),false);
 assert.equal(crossingEntry86(22,0,.1),false);
});
test('V86 opposite direction red-light crossing obeys same rule without punishing wrong lane reversal',()=>{
 const a={x:4.5,z:-130,speed:3},b={...a,z:-128};
 assert.equal(signalViolation(a,b,35),-120);assert.equal(signalViolation(a,b,10),null);
 assert.equal(signalViolation({...a,x:-4.5},{...b,x:-4.5},35),null);
 assert.equal(signalViolation({...a,z:-132},{...b,z:-131},35),null);
});
test('V87 route cache is not rebuilt every HUD tick, but handles target and genuine deviation',()=>{
 const p={x:-6.5,z:0},c={target:-400,targetX:-7.4,z:0,x:-6.5,t:10,route:{cost:410}};
 assert.equal(reroute87(c,p,-400,-7.4,10.1,{error:0}),false);
 assert.equal(reroute87(c,p,-400,-7.4,10.2,{error:8}),false);
 assert.equal(reroute87(c,p,-400,-7.4,10.8,{error:8}),true);
 assert.equal(reroute87(c,p,-500,-7.4,10.1,{error:0}),true);
 assert.equal(reroute87(c,p,-400,-7.4,15.1,{error:0}),true);
 assert.equal(reroute87({...c,route:{cost:Infinity}},p,-400,-7.4,10.1,null),false);
 assert.equal(reroute87({...c,route:{cost:Infinity}},p,-400,-7.4,11.1,null),true);
 assert.equal(routeEta87(400),50);assert.equal(routeEta87(400,460),60);assert.equal(routeEta87(Infinity),null);
});
test('V88 gross/net breakdown matches all actual cash movements and Dhaka day',()=>{
 const old=globalThis.localStorage, map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 try{
 const s=new Store();s.data.wallet=0;s.data.medical.debt=5;s.data.medical.trafficDebt=20;s.data.recovery84.debt=25;
 const r=s.earn(100,'ride');assert.deepEqual(r,{gross:100,medical:5,traffic:10,recovery:25,net:60});assert.equal(s.data.wallet,60);assert.equal(s.todayIncome(),100);assert.equal(s.data.daily[dhakaDay()],100);
 assert.equal(s.earn(NaN,'invalid'),undefined);assert.equal(s.data.wallet,60);
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});
test('V85–V88 gameplay wiring uses live estimates, charger switch, receipt and shared resources',()=>{
 const s=read('src/game/driveGame.js'),t=read('src/game/traffic.js');
 assert.match(s,/this.dialog=\{destination,km,target,distance/);assert.match(s,/id="h-charge-nav87"/);
 assert.match(s,/chargerMode85\(\{battery:this.battery/);assert.match(s,/Object.assign\(this.receipt,\{net:receipt88.net/);assert.match(s,/stationResources88\?\.forEach/);
 assert.match(t,/spawnTraffic86\(pz,heading/);assert.match(t,/e.crossed86=true/);
 assert.match(read('src/main.js'),/return breakdown/);
});
