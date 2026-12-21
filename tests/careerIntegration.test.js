import test from 'node:test';
import assert from 'node:assert/strict';
import {store} from '../src/core/state.js';
test('collision fine immediately deducts available cash and records remainder',()=>{store.reset();store.data.wallet=20;assert.equal(store.collisionFine(50),20);assert.equal(store.data.wallet,0);assert.equal(store.data.medical.trafficDebt,30);});
test('future earnings repay collision debt',()=>{store.reset();store.data.wallet=0;store.collisionFine(50);store.earn(100,'ride');assert.equal(store.data.wallet,85);assert.equal(store.data.medical.trafficDebt,35);});

import {Store} from '../src/core/state.js';
test('V63 interrupted roadside charging refunds unused credit once on reload',()=>{
 const old=globalThis.localStorage,db=new Map();globalThis.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 try{
  const a=new Store();a.data.wallet=200;a.data.battery=50;a.save();
  assert.equal(a.beginCharge63(25,50),true);assert.equal(a.data.wallet,175);
  assert.equal(a.beginCharge63(10,50),false);
  a.data.battery=60.2;a.save();
  const b=new Store();assert.equal(b.data.wallet,189);assert.equal(b.data.battery,60.2);assert.equal(b.data.chargeCredit63,null);
  const c=new Store();assert.equal(c.data.wallet,189);assert.equal(c.finishCharge63(60.2),0);
  assert.ok(c.beginCharge63(20,60.2));assert.equal(c.finishCharge63(80.2),0);assert.equal(c.data.wallet,169);
  assert.equal(new Store().data.wallet,169);
 }finally{globalThis.localStorage=old;}
});
test('V63 invalid charging debits and negative purchases cannot alter the wallet',()=>{
 const a=new Store();const w=a.data.wallet;
 for(const value of [-1,0,NaN,Infinity,101,1.5])assert.equal(a.beginCharge63(value,50),false);
 assert.equal(a.spend(-10,'invalid'),false);assert.equal(a.spend(NaN,'invalid'),false);assert.equal(a.data.wallet,w);
});
