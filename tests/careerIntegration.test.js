import test from 'node:test';
import assert from 'node:assert/strict';
import {store} from '../src/core/state.js';
test('collision fine immediately deducts available cash and records remainder',()=>{store.reset();store.data.wallet=20;assert.equal(store.collisionFine(50),20);assert.equal(store.data.wallet,0);assert.equal(store.data.medical.trafficDebt,30);});
test('future earnings repay collision debt',()=>{store.reset();store.data.wallet=0;store.collisionFine(50);store.earn(100,'ride');assert.equal(store.data.wallet,70);assert.equal(store.data.medical.trafficDebt,20);});
