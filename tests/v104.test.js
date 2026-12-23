import test from 'node:test';
import assert from 'node:assert/strict';
import {rotate101} from '../src/core/mobile101.js';
test('generic orientation fallback after primary rejection',async()=>{const calls=[];assert.equal(await rotate101({landscape:false,fullscreen:true,orientation:{lock:async v=>{calls.push(v);if(v.endsWith('primary'))throw Error('unsupported');}},notify:()=>assert.fail('unexpected notice')}),true);assert.deepEqual(calls,['landscape-primary','landscape']);});
