import test from 'node:test';import assert from 'node:assert/strict';import {chooseLane,laneClear,laneStep} from '../src/core/laneAI.js';
const e={x:-4.5,z:0,dir:-1,w:1.8,l:4.2,speed:5,cruise:8};const p={x:-7.85,z:0,speed:0};
test('slow leader permits adjacent lane but not pickup lane',()=>assert.equal(chooseLane(e,[e],p,60,8,2),-1.5));
test('rear vehicle prevents lane change',()=>assert.equal(chooseLane(e,[e,{x:-1.5,z:8,w:2,l:4,speed:9}],p,60,8,2),null));
test('junction and bypass prohibit lane changes',()=>{assert.equal(chooseLane(e,[],p,20,8,2),null);assert.equal(chooseLane({...e,x:-30.5},[],p,60,8,2),null);});
test('player blocks destination lane',()=>assert.equal(laneClear(e,-1.5,[],{x:-1.5,z:-5,speed:0}),false));
test('lane movement is gradual and does not overshoot',()=>{assert.equal(laneStep(-4.5,-1.5,1),-3.1);assert.equal(laneStep(-1.6,-1.5,1),-1.5);});
