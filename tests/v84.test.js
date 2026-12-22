import test from 'node:test';
import assert from 'node:assert/strict';
import {Store, recoveryQuote84, garageCharge84} from '../src/core/state.js';
import {canPickup} from '../src/core/charging41.js';
import {buyVehicle} from '../src/core/career41.js';
import {screens} from '../src/ui/screens.js';

function fixture(t, overrides={}){
 const before=globalThis.localStorage, map=new Map();
 globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 t.after(()=>{if(before===undefined)delete globalThis.localStorage;else globalThis.localStorage=before;});
 const s=new Store();Object.assign(s.data,{wallet:0,battery:8,condition:100,driverEnergy:100,...overrides});s.save();return s;
}

test('V84 screenshot scenario: zero wallet and 8% charge recovers through credit, persists and earns repayment',t=>{
 const s=fixture(t);assert.equal(canPickup(s.data.battery),false);
 assert.equal(recoveryQuote84(s.data,'battery').cost,25);
 assert.equal(s.emergency84('battery').target,35);assert.equal(s.data.wallet,0);assert.equal(canPickup(s.data.battery),true);
 assert.equal(s.emergency84('battery'),false);
 const next=new Store();assert.equal(next.data.recovery84.debt,25);assert.equal(next.data.battery,35);
 next.earn(100,'Passenger');assert.equal(next.data.wallet,75);assert.equal(next.data.recovery84.debt,0);
});

test('V84 partial charging with small cash and full charging use exact costs',t=>{
 const s=fixture(t,{wallet:3});
 assert.deepEqual(garageCharge84(s.data,25),{gain:5,target:13,cost:3});
 assert.equal(s.rechargeGarage84(25).target,13);assert.equal(s.data.wallet,0);assert.equal(s.rechargeGarage84(),false);
 s.data.wallet=100;assert.equal(s.rechargeGarage84().target,100);assert.equal(s.data.wallet,47);
 assert.equal(s.rechargeGarage84(),false);
});

test('V84 daily login reward persists once per Dhaka day and rejects earlier dates',t=>{
 const s=fixture(t);assert.equal(s.dailyLogin84('2026-12-22'),true);assert.equal(s.data.wallet,50);
 const r=new Store();assert.equal(r.dailyLogin84('2026-12-22'),false);assert.equal(r.dailyLogin84('2026-12-21'),false);
 assert.equal(r.dailyLogin84('2026-12-23'),true);assert.equal(r.data.wallet,100);
});

test('V84 combined stranded state has sequential timed service without repeated debt or cash rewards',t=>{
 const s=fixture(t,{condition:0,driverEnergy:0,battery:0});
 assert.equal(s.emergency84('battery').target,35);assert.equal(s.data.recovery84.debt,25);
 assert.equal(s.emergency84('repair'),false);assert.equal(s.startRecoveryWork84('repair',1000).readyAt,36000);
 assert.equal(s.startRecoveryWork84('food',1000),false);assert.equal(s.finishRecoveryWork84(35999),false);
 const r=new Store();assert.equal(r.finishRecoveryWork84(36000).target,40);assert.equal(r.finishRecoveryWork84(36000),false);
 assert.equal(r.startRecoveryWork84('food',36000).readyAt,56000);assert.equal(r.finishRecoveryWork84(56000).target,55);
 assert.equal(r.data.wallet,0);assert.equal(r.data.recovery84.debt,25);
 assert.equal(r.startRecoveryWork84('food',56000),false);
 r.data.battery=0;assert.equal(r.startRecoveryWork84('battery',56000).readyAt,81000);assert.equal(r.finishRecoveryWork84(81000).target,35);
});

test('V84 repayment coexists with medical and traffic liabilities, and never takes more than earnings',t=>{
 const s=fixture(t);s.emergency84('battery');s.data.medical.debt=20;s.data.medical.trafficDebt=20;
 s.earn(100,'Passenger');assert.equal(s.data.wallet,60);assert.equal(s.data.medical.debt,5);assert.equal(s.data.medical.trafficDebt,20);assert.equal(s.data.recovery84.debt,0);
});

test('V84 cash services, repayment, and owned/new vehicle restrictions',t=>{
 const s=fixture(t,{wallet:100,condition:15,driverEnergy:15});
 assert.equal(s.emergency84('battery').mode,'cash');assert.equal(s.data.wallet,83);
 assert.equal(s.emergency84('food').target,55);assert.equal(s.data.wallet,58);
 assert.equal(s.garageMeal84(),35);assert.equal(s.data.driverEnergy,90);
 s.data.wallet=0;s.emergency84('repair');assert.equal(s.data.recovery84.debt,60);
 s.data.wallet=4000;s.data.career.xp=500;assert.equal(buyVehicle(s.data,'premium'),false);assert.equal(buyVehicle(s.data,'rickshaw'),true);
 assert.equal(s.repayRecovery84(),60);assert.equal(buyVehicle(s.data,'premium'),true);
});

test('V84 garage renders real action controls for screenshot case and timed recovery',t=>{
 const s=fixture(t);const html=screens.garage({d:s.data,p:{tab:'charge'},app:{}});
 assert.match(html,/Emergency charging/);assert.match(html,/8% → 35%/);assert.match(html,/data-act="emergency84"/);assert.match(html,/৳25/);
 s.emergency84('battery');s.data.battery=0;s.startRecoveryWork84('battery',Date.now());
 const rec=screens.garage({d:s.data,p:{tab:'recovery'},app:{}});
 assert.match(rec,/id="recovery-count84"/);assert.match(rec,/data-act="finishRecovery84" disabled/);
});
