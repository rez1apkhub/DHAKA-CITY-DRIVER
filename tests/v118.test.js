import test from 'node:test';import assert from 'node:assert/strict';import {crowdGrid118,steeringResponse118} from '../src/core/stability118.js';
test('crowd grid rejects overlapping positions across cell boundaries',()=>{const g=crowdGrid118();assert.equal(g.claim(.79,0),true);assert.equal(g.claim(.81,0),false);assert.equal(g.claim(1.6,0),true);});
test('steering response is bounded and independent of subdivision',()=>{const a=steeringResponse118(0,1,.1,5);const b=steeringResponse118(steeringResponse118(0,1,.05,5),1,.05,5);assert.ok(a>0&&a<1);assert.ok(Math.abs(a-b)<1e-9);});
