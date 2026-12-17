import {test} from 'node:test';import assert from 'node:assert/strict';import {nextBusStop,busStopTarget,crossingClear,turnBlocked} from '../src/core/cityTraffic.js';
test('bus stops both directions',()=>{assert.equal(nextBusStop(0,-1),-60);assert.equal(nextBusStop(0,1),120)});
test('bus slows and dwells once',()=>{const e={kind:'bus',x:-4.5,z:-59.4,dir:-1,speed:.2};assert.equal(busStopTarget(e,.1),0);assert.equal(e.stopWait,5);assert.equal(busStopTarget(e,5),0);assert.equal(busStopTarget(e,.1),Infinity)});
test('nonbus and bypass excluded',()=>{assert.equal(busStopTarget({kind:'car'},1),Infinity);assert.equal(busStopTarget({kind:'bus',x:-29},1),Infinity)});
test('crossing waits for player',()=>{const e={x:0,z:0};assert.equal(crossingClear(e,[],{x:0,z:10,speed:8}),false);assert.equal(crossingClear(e,[],{x:10,z:10,speed:8}),true)});
test('turn detects player',()=>{const e={x:-4,z:0,w:2,l:4};assert.equal(turnBlocked(e,[],{x:-4,z:1}),true);assert.equal(turnBlocked(e,[],{x:20,z:1}),false)});
