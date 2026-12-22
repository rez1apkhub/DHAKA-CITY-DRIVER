import test from 'node:test';import assert from 'node:assert/strict';import {canCall,cashLabel,hornProfile,stamina58,fatigue58,staminaFactor58,restQuote58,restReady58} from '../src/core/streetLife.js';
test('only visible nearby unused passenger calls empty rickshaw after cooldown',()=>{const x={distance:12,occupied:false,visible:true,used:false,last:0,now:13};assert.equal(canCall(x),true);for(const change of [{occupied:true},{visible:false},{used:true},{distance:19},{now:4}])assert.equal(canCall({...x,...change}),false);});
test('cash shows current wallet',()=>{assert.equal(cashLabel(500),'৳ 500');assert.equal(cashLabel(620),'৳ 620');});
test('vehicle horns differ and attenuate',()=>{assert.notEqual(hornProfile('bus',5).f,hornProfile('cng',5).f);assert.ok(hornProfile('car',5).volume>hornProfile('car',25).volume);assert.equal(hornProfile('car',40).volume,0);});

test('V58 driver energy falls per moving second and trip; no loss while stopped; fatigue does not strand',()=>{
 assert.equal(stamina58(undefined),100);assert.equal(stamina58(145),100);assert.equal(stamina58(-4),0);
 assert.equal(fatigue58(100,0,0,true),88);assert.equal(fatigue58(100,100,6),96.5);assert.equal(fatigue58(10,100,0),10);
 assert.equal(staminaFactor58(25),1);assert.ok(staminaFactor58(0)>.5&&staminaFactor58(0)<1);
});
test('V58 rest pricing, wallet and shop type gates, capacity and safe stop',()=>{
 assert.equal(restQuote58('tea',60,17,'tea'),null);assert.equal(restQuote58('rice',60,100,'tea'),null);
 assert.equal(restQuote58('meal',85,120,'hotel').target,100);assert.equal(restQuote58('tea',100,500,'tea'),null);
 assert.equal(restQuote58('cigarette',50,500,'paan'),null);assert.equal(restQuote58('paan',50,15,'paan').gain,9);
 const lot={z:20,side:-1};const p={x:-7.9,z:20,speed:0};assert.ok(restReady58(p,lot));assert.ok(!restReady58({...p,speed:2},lot));assert.ok(!restReady58({...p,x:-4.5},lot));assert.ok(!restReady58({...p,z:29},lot));
});
test('V58 saved wallet transaction and energy changes atomically, insufficient balance is rejected',async()=>{
 const {store}=await import('../src/core/state.js');store.reset();store.data.driverEnergy=40;store.data.wallet=70;const q=store.buyRest58('rice','hotel',40);assert.equal(q.target,90);assert.equal(store.data.driverEnergy,90);assert.equal(store.data.wallet,15);assert.equal(store.data.log[0].amount,-55);
 assert.equal(store.buyRest58('tea','tea',90),false);assert.equal(store.data.driverEnergy,90);assert.equal(store.data.wallet,15);store.reset();
});

import {restStage59} from '../src/core/streetLife.js';
test('V59 break stages walk to door, eat, walk back and only then resume',()=>{
 assert.deepEqual(restStage59(0,4,12),{stage:'enter',progress:0});
 assert.deepEqual(restStage59(2,4,12),{stage:'enter',progress:.5});
 assert.equal(restStage59(4,4,12).stage,'eat');
 assert.deepEqual(restStage59(18,4,12),{stage:'return',progress:.5});
 assert.deepEqual(restStage59(20,4,12),{stage:'done',progress:0});
});
