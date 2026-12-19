import test from 'node:test';import assert from 'node:assert/strict';import {pickupReady,faceToward,BUS_STYLES} from '../src/core/pickup.js';
test('pickup activates when touching the expanded green zone',()=>{assert.ok(pickupReady({x:-7.85,z:100,speed:0},100));assert.ok(!pickupReady({x:-4.5,z:100,speed:0},100));assert.ok(pickupReady({x:-7.85,z:100,speed:12},100));assert.ok(pickupReady({x:-7.85,z:103,speed:0},100));assert.ok(!pickupReady({x:-7.85,z:105,speed:0},100));});
test('negative Z face turns toward road',()=>assert.equal(faceToward(-10,0,-7,0),-Math.PI/2));
test('twelve distinct bus names and office liveries',()=>assert.equal(new Set(BUS_STYLES.map(x=>x[0])).size,12));
