import test from 'node:test';
import assert from 'node:assert/strict';
import { weatherAt, repairCost, wear, conditionFactor, driverRank } from '../src/core/advanced.js';
test('weather cycles and rain reduces grip',()=>{assert.equal(weatherAt(90).name,'Monsoon rain');assert.ok(weatherAt(90).grip<weatherAt(0).grip);assert.equal(weatherAt(180).name,'Clear')});
test('wear and repair',()=>{assert.equal(wear(4,8),0);assert.equal(repairCost(80),60);assert.ok(conditionFactor(20)<conditionFactor(100))});
test('rank progression',()=>assert.equal(driverRank({rides:20,perfect:5,earned:5000}),'Professional'));
test('save migration and separate banks',async()=>{globalThis.localStorage={getItem:()=>JSON.stringify({wallet:900,missionsDone:{m1:true},police:{points:50}}),setItem:()=>{}};const {store}=await import('../src/core/state.js');assert.equal(store.data.missionsDone.m1,true);assert.equal(store.data.condition,100);store.policeEarn(100);assert.equal(store.data.wallet,900);assert.equal(store.data.police.wallet,600);assert.equal(store.policeSpend(700),false);assert.equal(store.policeSpend(100),true);assert.equal(store.data.police.wallet,500);});
