import test from 'node:test';import assert from 'node:assert/strict';import {junctionAt,branchOpen,lateralLimit,accelerate,destinationPin} from '../src/core/junctions.js';
test('alternating junctions',()=>{assert.equal(junctionAt(-120).four,true);assert.equal(branchOpen(-300,1),false);assert.equal(branchOpen(-300,-1),true);assert.equal(lateralLimit(-120,1),27);assert.equal(lateralLimit(-140,1),10.05)});
test('held accelerator increases and caps speed',()=>{let s=0;for(let i=0;i<1000;i++){let n=accelerate(s,12,3,.05);assert.ok(n>=s&&n<=12);s=n;}assert.equal(s,12)});
test('destination pin stays visible',()=>{assert.equal(destinationPin(500).y,20);assert.equal(destinationPin(0).y,115)});
