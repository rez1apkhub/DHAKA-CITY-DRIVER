import test from 'node:test';import assert from 'node:assert/strict';
import {WalkCache99,clearWalk99,walkStep99} from '../src/core/walk99.js';
import {assignActivities99} from '../src/core/activity99.js';
import {onSidewalk76} from '../src/core/sidewalk76.js';
import {center} from '../src/core/roadplay.js';
import {buildPerson45,crowdDetail61} from '../src/game/human45.js';
test('V99 bounded pavement cache is reused across frames and conservative on sampled road sections',()=>{
 const cache=new WalkCache99(100);
 for(let z=-180;z<180;z+=.17)for(const x of [-34,-24,-12,-11,11,12,18])if(clearWalk99(z,x,[],cache))assert.ok(onSidewalk76(z,x,.24));
 assert.ok(cache.cells.size<=100); const before=cache.misses;for(let i=0;i<200;i++)cache.at(63.12);assert.equal(cache.misses,before+1);
});
test('V99 nearby walker follows bounded progress, avoids obstruction, waits before reversal',()=>{
 const cache=new WalkCache99(),g=new Map(),z=25,a={walkZ:z,x99:11.5,dir99:1},obs={wx:center(z+1)+11.5,z:z+1,hx:2,hz:.18};
 for(let i=4;i<=6;i++)g.set(i,[obs]);let turns=0;
 for(let i=0;i<120;i++){const old=a.walkZ,d=a.dir99;const v=walkStep99(a,1/60,1,()=>11.5,g,cache);if(v){assert.ok(clearWalk99(a.walkZ,a.x99,g.get(Math.floor(a.walkZ/5))??[],cache));assert.ok(Math.abs(old-a.walkZ)<=.017);}if(d!==a.dir99)turns++;}
 assert.ok(turns<=3);
});
test('V99 activities keep valid assignments across nearest-lot reorder and use capacity limits',()=>{
 const types=[{kind:'market'},{kind:'playground'}],lot=(z,v)=>({slot:{position:{z}},s:1,variant:v}),a=lot(10,0),b=lot(15,0),c=lot(20,1),actors=[{kid:false},{kid:false},{kid:false},{kid:true}];
 assignActivities99(actors,[a,b,c],types,0);const keys=actors.map(a=>a.key99);assignActivities99(actors,[b,a,c],types,10);assert.deepEqual(actors.map(a=>a.key99),keys);assert.equal(actors[3].lot99,c);assert.equal(actors.filter(o=>o.lot99===a).length,2);
});
test('V99 distant pedestrian mesh has fewer triangles and restores detailed articulation',()=>{
 const a=buildPerson45(0x336677,true,{seed:4});const sum=g=>{let n=0;g.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});return n;};
 const near=sum(a);crowdDetail61(a,85,'medium');assert.ok(sum(a)<near*.35);crowdDetail61(a,5,'medium');assert.equal(sum(a),near);
});
