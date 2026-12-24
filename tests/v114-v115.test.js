import test from 'node:test';
import assert from 'node:assert/strict';
import {pickMap114} from '../src/core/map114.js';
test('map hit uses CSS coordinates regardless of pixel density',()=>{const pin={px:75,py:75,kind:'food'};assert.equal(pickMap114([pin],110,120,{left:10,top:20,width:200,height:200}),pin);});
test('empty map and keyboard events preserve zoom fallback',()=>{assert.equal(pickMap114([],0,0,{left:0,top:0,width:150,height:150}),null);assert.equal(pickMap114([{px:0,py:0}],undefined,undefined,{width:150,height:150}),null);});
test('nearest marker wins',()=>{const a={px:30,py:30},b={px:34,py:34};assert.equal(pickMap114([a,b],34,34,{left:0,top:0,width:150,height:150}),b);});
