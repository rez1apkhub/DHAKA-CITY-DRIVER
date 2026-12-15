import test from 'node:test';import assert from 'node:assert/strict';import {dropoffReady,exitProgress,journeyNotice} from '../src/core/journey.js';
test('dropoff requires curb and full stop',()=>{assert.equal(dropoffReady({x:-7,z:-100,speed:.1},-100),true);for(const p of [{x:-29,z:-100,speed:0},{x:-7,z:-100,speed:1},{x:-7,z:-104,speed:0}])assert.equal(dropoffReady(p,-100),false);});
test('exit duration bounded',()=>{assert.equal(exitProgress(.8),.5);assert.equal(exitProgress(2),1);});
test('arrival and missed stop notices only once',()=>{const f={};assert.ok(journeyNotice(-80,-100,f));assert.equal(journeyNotice(-85,-100,f),null);assert.ok(journeyNotice(-109,-100,f));assert.equal(journeyNotice(-110,-100,f),null);});
