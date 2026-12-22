import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AdaptiveBudget93} from '../src/core/performance93.js';
import {FrameMeter75} from '../src/core/render75.js';
test('V95 sustained visible stalls trigger adaptive scaling, isolated hitches do not',()=>{
 const g=new AdaptiveBudget93();
 g.sample(400,200,16.7);g.sample(16.7,4,16.7);g.sample(400,200,16.7);
 assert.equal(g.scale,1);
 g.sample(300,80,16.7);assert.equal(g.scale,1);
 assert.equal(g.sample(300,80,16.7),true);assert.equal(g.scale,.91);
 for(let i=0;i<100;i++)g.sample(350,150,16.7);
 assert.equal(g.scale,.58);
 g.reset();assert.equal(g.stalls,0);
});
test('V95 FPS reports severe visible frame drops, excludes inactive time after reset',()=>{
 const m=new FrameMeter75();
 for(const t of [100,500,900,1300])m.frame(t);
 assert.equal(m.fps,3);
 m.reset();
 for(let i=1;i<60;i++)m.frame(10000+i*16.667);
 assert.equal(m.fps,60);
});
test('V95 default world weather never spontaneously rains',()=>{
 const w=readFileSync(new URL('../src/game/world.js',import.meta.url),'utf8');
 assert.doesNotMatch(w,/weatherClock|Monsoon rain/);
 assert.match(w,/weather\|\|\{name:'Clear',rain:0,visibility:240\}/);
});
