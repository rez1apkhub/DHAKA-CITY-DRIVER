import {test} from 'node:test';import assert from 'node:assert/strict';import {clearanceReady,emergencyResult,dutyBonus} from '../src/core/policeDuty.js';
test('clearance waits for vehicles already in junction',()=>{assert.equal(clearanceReady([{crossed:true,s:2,l:4}],[]),false);assert.equal(clearanceReady([{crossed:true,s:12,l:4}],[]),true)});
test('clearance waits for crossing pedestrians',()=>assert.equal(clearanceReady([],[{state:'cross'}]),false));
test('emergency reward and deadline',()=>{assert.equal(emergencyResult(19).pay,150);assert.equal(emergencyResult(30).pay,80);assert.equal(emergencyResult(36).success,false);assert.equal(emergencyResult(10,true).success,false)});
test('emergency career scoring',()=>assert.equal(dutyBonus({emergencySaved:1,emergencyFailed:2}),-5));
