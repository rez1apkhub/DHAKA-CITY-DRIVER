import test from 'node:test';
import assert from 'node:assert/strict';
import {resolution101} from '../src/core/mobile101.js';
test('mobile resolution continues to adapt below .76 under load',()=>{
 const o={width:360,height:800,dpr:2,quality:'medium',desktop:false};
 assert.ok(resolution101({...o,scale:.58})<resolution101({...o,scale:.76}));
 assert.ok(resolution101({...o,scale:1})>resolution101({...o,scale:.58}));
});
