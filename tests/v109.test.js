import test from 'node:test';
import assert from 'node:assert/strict';
import {rotate101} from '../src/core/mobile101.js';
test('V109 prefixed fullscreen fallback preserves receiver and locks orientation',async()=>{const calls=[];const root={webkitRequestFullscreen(){assert.equal(this,root);calls.push('fullscreen');}};assert.equal(await rotate101({landscape:false,root,fullscreen:false,orientation:{lock:async v=>calls.push(v)},notify:()=>assert.fail()}),true);assert.deepEqual(calls,['fullscreen','landscape-primary']);});
