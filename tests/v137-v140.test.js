import test from 'node:test';
import assert from 'node:assert/strict';
import {TrafficGrid137,trafficBudget137} from '../src/core/traffic137.js';
import {FLYOVERS136,groundLanes138,flyoverGroundBlocked136,flyoverLane130} from '../src/core/flyover130.js';
import {laneClear} from '../src/core/laneAI.js';
import {lotVariant139,NEIGHBORHOODS139} from '../src/game/neighborhood139.js';
import {STREET_TYPES52,Streetscape52} from '../src/game/city52.js';
import {WalkOverlay140,mapInk140} from '../src/core/performance140.js';
import {clearSegment136,addObstacle136} from '../src/core/walk136.js';
import {center} from '../src/core/roadplay.js';
import * as THREE from 'three';
test('V137 denser budgets with capped mobile load and zero test traffic',()=>{
 assert.equal(trafficBudget137(9,false),27);
 assert.equal(trafficBudget137(30,true),34);assert.equal(trafficBudget137(30,true,.7),27);
 assert.equal(trafficBudget137(100,false),52);assert.equal(trafficBudget137(0,true),0);
});
test('V137 local traffic candidate set covers all near actors across cell edges and removal',()=>{
 const actors=Array.from({length:51},(_,i)=>({z:-300+i*12}));
 const g=new TrafficGrid137();g.rebuild(actors);let candidates=0;
 for(const e of actors){const near=g.near(e.z);assert.deepEqual(near,actors.filter(a=>Math.abs(a.z-e.z)<=100));candidates+=near.length;}
 assert(candidates<actors.length**2*.35);const moved=actors[19];moved.z+=5;
 assert(g.near(moved.z,1).includes(moved));g.remove(moved);assert(!g.near(moved.z,1).includes(moved));
});
test('V138 deck widens by 1.3m and full-size buses fit deck and outer lanes',()=>{
 for(const f of FLYOVERS136){assert.equal(f.half*2,7.4);const z=(f.lo+f.hi)/2;
  for(const dir of [-1,1]){
   assert(Math.abs(flyoverLane130(dir,f))+1.25<f.half);
   for(const x of groundLanes138(dir)){
    assert(!flyoverGroundBlocked136(z,x,1.43));assert(Math.abs(x)+1.25<10);
    assert(laneClear({flyoverEnabled130:true,x,z,w:2.5,l:10,speed:5,dir},x,[],{x:30,z:999}));
   }
  }
 }
});
test('V139 deterministic residential and market scenarios on both roadsides',()=>{
 assert.equal(NEIGHBORHOODS139.length,7);
 for(const side of [-1,1]){
  const types=Array.from({length:168},(_,i)=>STREET_TYPES52[lotVariant139(i-84,side,false,STREET_TYPES52)]);
  assert(types.every(Boolean));assert(types.filter(t=>t.residential).length>=44);
  for(const kind of ['market','mudi','foodcart','fruit','produce','tea','restaurant','hotel','paan'])assert(types.some(t=>t.kind===kind),kind);
  assert(types.filter(t=>t.kind==='workshop').length>0||side===1);
 }
});
test('V139 new models have low-detail variants inside a bounded recycled 72-lot scene',()=>{
 const old=globalThis.document,grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{const city=new Streetscape52(new THREE.Scene(),'low',true,true);
  city.update(0,null,null);for(let z=-300;z<=300;z+=30)city.update(z,null,null);
  assert.equal(city.root.children.length,72);assert(city.lots.every(l=>l.slot.children.length<=1));
  for(const type of NEIGHBORHOODS139){const i=STREET_TYPES52.indexOf(type);assert(city.templates[i].getObjectByName('building-shell58'));assert(city.farTemplates[i].getObjectByName('building-shell58'));assert(city.farTemplates[i].children.length<=5);}
  city.dispose();
 }finally{globalThis.document=old;}
});
test('V140 dynamic walk overlay never mutates the static grid and discards stale vehicles',()=>{
 const base=new Map();addObstacle136(base,center(0)+2,0,.5,.5);const grid=new WalkOverlay140();grid.reset(base);
 assert.equal(grid.get(0),base.get(0));assert(clearSegment136(grid,-1,0,1,0));
 grid.add({wx:center(0),z:0,hx:.4,hz:.4});assert(!clearSegment136(grid,-1,0,1,0));assert.equal(base.get(0).length,1);
 grid.reset(base);assert(clearSegment136(grid,-1,0,1,0));assert(!clearSegment136(grid,-1,2,1,2));
 assert.match(mapInk140.background,/0\.43/);
});
