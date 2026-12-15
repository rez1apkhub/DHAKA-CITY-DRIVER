import {test} from 'node:test';import assert from 'node:assert/strict';import {navigationFrame,signalPhase} from '../src/core/smartNav.js';import {center} from '../src/core/roadplay.js';
test('player centered and far destination visible',()=>{const p={z:100,x:-4};const f=navigationFrame(p,-3000);assert.deepEqual(f.project(center(p.z)+p.x,p.z),{x:75,y:75});const q=f.project(center(-3000)-6.5,-3000);assert.ok(q.y>=17-1e-9&&q.y<75);});
test('destination behind player stays behind',()=>{const f=navigationFrame({z:-200,x:0},0);assert.ok(f.project(center(0)-6.5,0).y>75);});
test('signal cycles',()=>{assert.equal(signalPhase(0,0),'green');assert.equal(signalPhase(19,0),'amber');assert.equal(signalPhase(25,0),'red');});
