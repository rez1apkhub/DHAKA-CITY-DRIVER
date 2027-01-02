import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DISTRICTS163,spawn163} from '../src/core/district163.js';
import {ROADS169,nearestRoad169,lifeBudget169,crowdCandidates169,shopCandidates169,shopClear169,fitShop169,CROWD_CAP169,SHOP_CAP169} from '../src/core/streetLife169.js';
import {onSidewalk76} from '../src/core/sidewalk76.js';
import {sidewalkAt246} from '../src/core/serviceBay246.js';
import {center} from '../src/core/roadplay.js';
import {addObstacle136} from '../src/core/walk136.js';
import {World} from '../src/game/world.js';
const grad={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(t,k)=>t[k]??(()=>{})});
const setup=()=>{const old=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};return ()=>{globalThis.document=old;};};
const weather={name:'Clear',rain:0,visibility:240};
test('V169 deterministic crowd covers both sidewalks of every selectable road and location, including the weakest mobile budget',()=>{
 for(const d of DISTRICTS163){const p=spawn163(d.id,true);assert.equal(nearestRoad169(p.z,p.x),p.road);
  const list=crowdCandidates169(p.z,p.x,true,.38);assert.deepEqual(list,crowdCandidates169(p.z,p.x,true,.38));
  for(const c of list)assert(onSidewalk76(c.z,c.x,.30));
  for(const side of [-1,1])assert(list.slice(0,lifeBudget169(true,.38).people).filter(c=>c.road===p.road&&c.side===side).length>=7,d.id+' '+side);
  assert(ROADS169.every(r=>list.some(c=>c.road===r)));
 }
});
test('V169 fitted roadside stalls avoid every pavement, junction and obstacle; styles differ by district',()=>{
 const types=new Set();
 for(const d of DISTRICTS163){const p=spawn163(d.id,true),grid=new Map(),sites=shopCandidates169(p.z,p.x,true,.38);let count=0;
  for(const s of sites){const f=fitShop169(s,grid);if(!f)continue;
   assert(shopClear169(f.wx,f.z,f.hx,f.hz,grid));types.add(f.type);addObstacle136(grid,f.wx,f.z,f.hx,f.hz);if(++count>=42)break;
  }assert(count>=24,d.id);
 }
 assert(types.size>=7);
});
test('V169 scene integration: every selectable district has actual visible people and stalls on both sides of its starting road',()=>{
 const restore=setup(),scene=new THREE.Scene();let world;
 try{
  world=new World(scene,{quality:'low',mobile:true,flyover130:true,scale167:.48});world.setTime(.5);
  for(const d of DISTRICTS163){const p=spawn163(d.id,true);world.reset(p.z);for(let i=0;i<3;i++)world.update(p.z,.033,weather,p.x);
   const life=world.streetLife169,b=lifeBudget169(true,.48);
   assert(life.visibleCount>=35&&life.visibleCount<=b.people,d.id+' visible='+life.visibleCount);
   assert(life.shops.length>=25&&life.shops.length<=b.shops,d.id+' shops='+life.shops.length);
   for(const side of [-1,1]){
    const people=[...life.actors.values()].filter(a=>a.visible&&a.road===p.road&&a.side===side&&Math.abs(a.walkZ-p.z)<57);
    assert(people.length>=8,d.id+' side '+side+' crowd '+people.length);
    assert(life.shops.some(s=>s.road===p.road&&s.side===side&&Math.abs(s.z-p.z)<80),d.id+' side '+side+' shops');
   }
   assert.equal(life.models.body.count,life.visibleCount);assert.equal(life.models.legs.count,life.visibleCount*2);
   for(const a of life.actors.values())if(a.visible){assert(sidewalkAt246(a.walkZ,world.serviceRegistry246.active.map(s=>s.bay246)).some(([lo,hi])=>a.x99>=lo+.28&&a.x99<=hi-.28));assert(world.crowd125.get(a));}
  }
 }finally{world?.disposeRemaining125();restore();}
});
test('V169 compact crowd/stall pools are bounded, split into shared draw batches and integrated into pedestrian contacts',()=>{
 const restore=setup(),scene=new THREE.Scene();let world;
 try{
  world=new World(scene,{quality:'low',mobile:true,flyover130:true,scale167:.38});const p=spawn163('mohammadpur',true);world.reset(p.z);
  for(let i=0;i<12;i++)world.update(p.z-i*1.4,.033,weather,p.x);
  const life=world.streetLife169;assert(life.actors.size<=lifeBudget169(true,.38).people);assert(life.shops.length<=lifeBudget169(true,.38).shops);
  const a=[...life.actors.values()].find(a=>a.visible&&a.road==='local');assert(a);assert(world.nearbyPedestrians97({z:a.walkZ,x:a.x99}).some(q=>q.id===a&&Math.abs(q.x-center(a.walkZ)-a.x99)<1e-6));
  const meshes=[];life.root.traverse(o=>{if(o.isInstancedMesh)meshes.push(o);});assert.equal(meshes.length,25);assert(life.models.sleeves.count<=120&&life.models.calves.count<=120&&life.models.shoes.count<=120);assert(meshes.every(m=>m.count<=m.instanceMatrix.count));
  assert(life.models.body.instanceMatrix.count===CROWD_CAP169);assert(life.stalls.wall.instanceMatrix.count===SHOP_CAP169);
  world.disposeRemaining125();assert.equal(life.root.parent,null);
 }finally{world?.disposeRemaining125();restore();}
});
