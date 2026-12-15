import test from 'node:test';import assert from 'node:assert/strict';import {pickupReady,faceToward,BUS_STYLES} from '../src/core/pickup.js';
test('pickup requires stopped vehicle inside zone',()=>{assert.ok(pickupReady({x:-7.85,z:100,speed:0},100));assert.ok(!pickupReady({x:-4.5,z:100,speed:0},100));assert.ok(!pickupReady({x:-7.85,z:100,speed:1},100));assert.ok(!pickupReady({x:-7.85,z:103,speed:0},100));});
test('negative Z face turns toward road',()=>assert.equal(faceToward(-10,0,-7,0),-Math.PI/2));
test('six distinct bus names',()=>assert.equal(new Set(BUS_STYLES.map(x=>x[0])).size,6));
