import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Store} from '../src/core/state.js';
import {buyVehicle,vehicleTier} from '../src/core/career41.js';
import {contractConfig142,extraReward156} from '../src/core/career146.js';
import {business160,normalizeBusiness160,activeCar160,level160,extraLock156,startExtra156,endExtra156,localRide160,driveCredit160,tickBusiness160,settleDay160,clock160,CAR_PRICE,GAME_DAY_SECONDS} from '../src/core/business160.js';
import {fleetScreen160} from '../src/ui/fleet160.js';
import {contractsScreen146} from '../src/ui/contracts146.js';
import {makeVehicle,Traffic} from '../src/game/traffic.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
function fixture(t){
 const old=globalThis.localStorage,m=new Map();globalThis.localStorage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};t.after(()=>{globalThis.localStorage=old;});return new Store();
}
function qualify(s){s.data.wallet=300000;s.data.career.xp=10000;s.data.stats.reputation=85;s.data.business160.localTotal=100;}
test('V156 economy gates all extra jobs by 5 local rides, three starts, 10 active-minute cooldown; V172 increased but capped reward',t=>{
 const s=fixture(t),d=s.data,b=business160(d);
 assert.match(extraLock156(d),/5 more/);assert(!s.startExtra156());
 for(let i=0;i<5;i++)s.localRide160(150,true);
 assert.equal(b.localTotal,5);assert.equal(b.localToday,5);assert.equal(d.wallet,650);s.localRide160(150,true);assert.equal(d.wallet,650);
 assert.equal(extraLock156(d),'');assert(s.startExtra156());assert(!s.startExtra156());
 b.seconds=601;s.endExtra156();assert.match(extraLock156(d),/Cooldown/);b.seconds=1201;assert(s.startExtra156());
 b.seconds=1801;assert(s.startExtra156());b.seconds=2401;assert.match(extraLock156(d),/limit reached/);
 assert.equal(extraReward156(300,'rickshaw'),215);assert(contractConfig142('q-market',d).reward>=325);
 assert(extraReward156(850,'car')<850);assert.equal(vehicleTier('car').cost,23000);
 // Side job or dispatch completion must not unlock new side jobs.
 const local=b.localToday;s.finishContract142(100,'Test');s.finishDispatch150(100,'Test',true);assert.equal(b.localToday,local);
});
test('V157 legacy car migrated once, progress preserved; distinct cars, cap, switching condition and free reselection',t=>{
 const s=fixture(t),d=s.data;qualify(s);d.career.owned=['rickshaw','car'];d.career.active='car';d.condition=56;d.battery=73;
 delete d.business160;const b=normalizeBusiness160(d,true);assert.equal(b.cars.length,1);assert.equal(activeCar160(d).condition,56);s.save();
 const migrated=new Store();assert.equal(migrated.data.business160.cars.length,1);assert.equal(migrated.data.wallet,300000);
 qualify(migrated);const d2=migrated.data;const c=migrated.buyCar160();assert(c);assert.equal(d2.wallet,277000);
 assert(migrated.hireCar160(c.id,true));assert(!migrated.hireCar160(1,true));
 assert(migrated.selectCar160(c.id));assert.equal(d2.condition,100);assert.equal(d2.battery,100);assert.equal(c.hired,false);
 d2.condition=88;d2.battery=50;migrated.save();assert(migrated.selectCar160(1));assert.equal(d2.condition,56);assert.equal(d2.battery,73);
 assert(buyVehicle(d2,'rickshaw'));d2.condition=62;migrated.save();assert(buyVehicle(d2,'car'));assert.equal(d2.condition,56);
 assert.equal(d2.wallet,277000);assert(buyVehicle(d2,'rickshaw'));assert.equal(d2.condition,62);
 assert.equal(level160(d2).max,4);assert(migrated.buyCar160());assert(migrated.buyCar160());assert(!migrated.buyCar160());
});
test('V158 credit counts movement and bounded red waits, excludes menu, idle, pause, services, dialog, invalid delta',t=>{
 const s=fixture(t),d=s.data,b=business160(d),base={dt:.05,distance:.1,phase:'drive',paused:false,dialog:false};
 assert(driveCredit160(base));for(const v of [{paused:true},{phase:'charging'},{phase:'resting58'},{dialog:true},{distance:0},{dt:6},{distance:100}])assert.equal(driveCredit160({...base,...v}),null);
 b.waitToday=179.975;tickBusiness160(d,{dt:.05,waiting:true});assert(Math.abs(b.seconds-.025)<1e-7);tickBusiness160(d,{dt:.05,waiting:true});assert(Math.abs(b.seconds-.025)<1e-7);
 b.seconds=3599.96;const r=s.tickBusiness160({dt:.05,waiting:false});assert.equal(r.day,1);assert.equal(b.day,2);assert(Math.abs(b.seconds-.01)<1e-6);
 const restored=new Store();assert.equal(restored.data.business160.day,2);assert.equal(restored.data.business160.statements.length,1);assert(Math.abs(restored.data.business160.seconds-.01)<1e-6);
});
test('V159 full 60-minute simulated ledger, two AI drivers, 50% local receipts cap, deductions, once-only settlement',t=>{
 const s=fixture(t),d=s.data;qualify(s);assert(s.buyCar160());const a=s.buyCar160(),c=s.buyCar160();assert(s.hireCar160(a.id,true));assert(s.hireCar160(c.id,true));
 const b=business160(d);for(let i=0;i<5;i++)localRide160(d,300,true);
 const startWallet=d.wallet;
 let report=null;for(let i=0;i<72000;i++){const r=tickBusiness160(d,{dt:.05,waiting:false});if(r){assert.equal(report,null);report=r;}}
 assert(report);assert.equal(report.potential,1300);assert.equal(report.net,750);assert.equal(report.rows.length,2);assert.equal(report.rows.reduce((n,r)=>n+r.net,0),750);
 assert.equal(report.rows[0].gross,1800);assert.equal(report.rows[0].driver,600);assert.equal(report.rows[0].fuel,400);assert.equal(report.rows[0].maintenance,150);
 assert(Math.abs(a.condition-92)<.001);assert.equal(b.cars[0].work,0);assert.equal(b.localToday,0);assert.equal(b.extraToday,0);
 // Settle an actual Store boundary and persist wallet exactly once.
 b.seconds=3599.96;b.localToday=5;b.localIncome=3000;a.work=3600;c.work=0;
 const receipt=s.tickBusiness160({dt:.05,waiting:false});assert.equal(receipt.net,650);assert.equal(d.wallet,startWallet+650);
 const restored=new Store();assert.equal(restored.data.wallet,startWallet+650);assert.equal(restored.data.business160.day,3);
 assert.equal(restored.tickBusiness160({dt:.05,waiting:false}),null);assert.equal(restored.data.wallet,startWallet+650);
});
test('V159 no local rides means zero AI cash; partial assignment prorated and service/sale restrictions',t=>{
 const s=fixture(t),d=s.data;qualify(s);s.buyCar160();const c=s.buyCar160();s.hireCar160(c.id,true);
 c.work=1800;const first=settleDay160(d);assert.equal(first.potential,325);assert.equal(first.net,0);
 assert(!s.sellCar160(c.id));s.hireCar160(c.id,false);c.condition=30;assert(!s.hireCar160(c.id,true));assert.equal(s.serviceCar160(c.id),560);assert.equal(c.condition,100);
 assert(!s.sellCar160(activeCar160(d).id));assert.equal(s.sellCar160(c.id),14950);assert.equal(business160(d).cars.length,1);
});
test('V160 screens provide actionable fleet management and blocked contracts',t=>{
 const s=fixture(t),d=s.data;qualify(s);s.buyCar160();const c=s.buyCar160();s.hireCar160(c.id,true);
 const html=fleetScreen160({d});assert.match(html,/AI DRIVING/);assert.match(html,/Personal car/i);assert.match(html,/fleetHire160/);assert.match(html,/fleetBuy160/);assert.match(html,/60:00/);
 const job=contractsScreen146({d,p:{tab:'quick'}});assert.match(job,/Complete 5 more local ride/);assert.match(job,/disabled/);
});
test('V160 owned car uses same paint and shape in near/far rendering; AI spawn stays within normal traffic actors',t=>{
 const old=globalThis.document;const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});globalThis.document={createElement:()=>({getContext:()=>ctx})};t.after(()=>globalThis.document=old);
 const car={id:4,paint:0x28695b,suv:true},mesh=makeVehicle('car',car);assert.equal(mesh.userData.paint62,car.paint);assert.equal(mesh.userData.fleetCar160,car.id);assert.equal(mesh.userData.suv62,true);
 updateTrafficLOD50(mesh,'car',150,'low',true);assert(mesh.userData.far50);updateTrafficLOD50(mesh,'car',0,'low',true);assert(!mesh.userData.far50);assert.equal(mesh.userData.fleetCar160,4);
 const traffic=new Traffic(new THREE.Scene(),{vehicles:5,obstacles:0,ped:0,speedMul:1},'low');traffic.fleetCars160=()=>[car];
 const orig=Math.random;try{Math.random=()=>.4;for(let i=0;i<20&&!traffic.list.some(e=>e.mesh.userData.fleetCar160);i++)traffic.spawnVehicle(i*50,false,false,'car');assert(traffic.list.some(e=>e.kind==='car'&&e.mesh.userData.fleetCar160===4));
 for(let i=0;i<10;i++)traffic.spawnVehicle(2000+i*50,false,false,'car');assert.equal(traffic.list.filter(e=>e.mesh.userData.fleetCar160).length,1);
 }finally{Math.random=orig;traffic.clear();}
});
test('V158 actual DriveGame physics credits active driving, not pause, stationary garage-style rest or open dialog',async t=>{
 const {DriveGame}=await import('../src/game/driveGame.js'),{input,releaseAll}=await import('../src/core/controls.js'),{byId}=await import('../src/data/locations.js');
 const old={document:globalThis.document,window:globalThis.window,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight};
 const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:x=>({width:String(x).length*10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>o[k]??(()=>{})});
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 Object.assign(globalThis,{document:{createElement:el,querySelectorAll:()=>[]},window:{},innerWidth:1280,innerHeight:720});
 const s=fixture(t);s.data.settings.quality='low';let game;
 try{
  game=new DriveGame(s.data,{kind:'free',title:'Clock test',pickup:byId.shyamoli,diff:0,tod:.5,obj:[]},{toast(){},onEnergy(){},onDriverEnergy(){},onActivePlay160:c=>s.tickBusiness160(c),onFail:r=>{throw Error(r);}},el());
  game.traffic.clear();game.traffic.update=()=>{};game.p.x=-5.25;game.p.z=-30;game.p.speed=0;
  for(let i=0;i<8;i++)game.update(.04,false);assert.equal(business160(s.data).seconds,0);
  input.gas=1;for(let i=0;i<80;i++)game.update(.04,false);const moving=business160(s.data).seconds;assert(moving>0&&moving<=3.2);
  game.paused=true;for(let i=0;i<10;i++)game.update(.04,false);assert.equal(business160(s.data).seconds,moving);
  game.paused=false;game.dialogOpen=true;for(let i=0;i<10;i++)game.update(.04,false);assert.equal(business160(s.data).seconds,moving);
 }finally{releaseAll();game?.dispose();Object.assign(globalThis,old);}
});
