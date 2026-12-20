import test from 'node:test';
import assert from 'node:assert/strict';
import { weatherAt, repairCost, wear, conditionFactor, driverRank } from '../src/core/advanced.js';
test('weather cycles and rain reduces grip',()=>{assert.equal(weatherAt(90).name,'Monsoon rain');assert.ok(weatherAt(90).grip<weatherAt(0).grip);assert.equal(weatherAt(180).name,'Clear')});
test('wear and repair',()=>{assert.equal(wear(4,8),0);assert.equal(repairCost(80),60);assert.ok(conditionFactor(20)<conditionFactor(100))});
test('rank progression',()=>assert.equal(driverRank({rides:20,perfect:5,earned:5000}),'Professional'));
test('legacy save migration preserves driver progress and drops retired mode',async()=>{globalThis.localStorage={getItem:()=>JSON.stringify({wallet:900,missionsDone:{m1:true},police:{points:50}}),setItem:()=>{}};const {store}=await import('../src/core/state.js');assert.equal(store.data.missionsDone.m1,true);assert.equal(store.data.condition,100);assert.equal(store.data.wallet,900);assert.equal(store.data.police,undefined);});
