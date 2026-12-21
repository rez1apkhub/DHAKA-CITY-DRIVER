import test from 'node:test';
import assert from 'node:assert/strict';
import { weatherAt, repairCost, wear, conditionFactor, driverRank } from '../src/core/advanced.js';
test('weather cycles and rain reduces grip',()=>{assert.equal(weatherAt(90).name,'Monsoon rain');assert.ok(weatherAt(90).grip<weatherAt(0).grip);assert.equal(weatherAt(180).name,'Clear')});
test('wear and repair',()=>{assert.equal(wear(4,8),0);assert.equal(repairCost(80),60);assert.ok(conditionFactor(20)<conditionFactor(100))});
test('rank progression',()=>assert.equal(driverRank({rides:20,perfect:5,earned:5000}),'Professional'));
test('save migration preserves driving wallet and archives retired police career',async()=>{
 const values=new Map([['dhaka-traffic-save-v1',JSON.stringify({wallet:900,missionsDone:{m1:true},police:{points:50,wallet:600},achievements:{first:123,officer:456}})]]);
 globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const {store}=await import('../src/core/state.js');
 assert.equal(store.data.missionsDone.m1,true);
 assert.equal(store.data.condition,100);
 assert.equal(store.data.wallet,900);
 assert.equal(store.data.police,undefined);
 assert.deepEqual(store.data.achievements,{first:123});
 assert.equal(JSON.parse(values.get('dhaka-traffic-police-archive-v1')).police.wallet,600);
 store.save();
 assert.equal(JSON.parse(values.get('dhaka-traffic-save-v1')).police,undefined);
});
