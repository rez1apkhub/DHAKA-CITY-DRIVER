import {shortcutCenters} from '../src/core/urban46.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {diagonalSites79,diagonalAt79} from '../src/core/diagonal79.js';
import {roadAllowed,networkRoute,routeWorld} from '../src/core/network.js';
import {onSidewalk76} from '../src/core/sidewalk76.js';
import {center} from '../src/core/roadplay.js';
import {diagonalGeometry79} from '../src/game/road50.js';
import {localTurn66} from '../src/core/trafficNetwork.js';
import {repairQuote80} from '../src/core/workshop80.js';
import {handling80,cappedYaw80,surfaceRide80} from '../src/core/handling80.js';
import {Store} from '../src/core/state.js';
test('V79 diagonal branches actually shorten routes, and both directions stay on asphalt',()=>{
 for(const a of diagonalSites79(-550,550)){
  const start={x:a.x0,z:a.start},end={x:a.x1,z:a.end};
  for(const [p,q] of [[start,end],[end,start]]){
   const r=networkRoute(p,q.z,()=>0,q.x);
   assert.ok(r.distance<205&&r.path.some(v=>v.z===a.start)&&r.path.some(v=>v.z===a.end));
   for(const v of routeWorld(r.path))assert.ok(roadAllowed(v.z,v.x-center(v.z)));
  }
  for(let z=a.start;z<=a.end;z+=.5){const b=diagonalAt79(z);assert.ok(roadAllowed(z,b.x));assert.equal(onSidewalk76(z,b.x),false);}
 }
 const g=diagonalGeometry79(0);assert.ok(g.index.count>100);assert.ok([...g.attributes.position.array].every(Number.isFinite));g.dispose();
});
test('V79 AI can enter and exit narrow connector between bypass and local road',()=>{
 for(const j of shortcutCenters(-1250,1250))for(const dir of [-1,1])for(const local65 of [false,true]){
  const t=localTurn66({dir,local65},j);assert.ok(t&&t.length>0);assert.equal(t.localExit,!local65);
  for(const p of t.points)assert.ok(roadAllowed(p.z,p.x));
 }
});
test('V80 partial and full repair with validated quotes, atomic wallet and condition',()=>{
 assert.equal(repairQuote80(40,74,25),null);assert.equal(repairQuote80(100,100,25),null);assert.equal(repairQuote80(40,100,-1),null);
 assert.deepEqual(repairQuote80(40,75,25),{start:40,gain:25,target:65,cost:75,seconds:7});
 const old=globalThis.localStorage;globalThis.localStorage={getItem:()=>null,setItem(){}};
 try{const s=new Store();s.data.wallet=180;s.data.condition=40;
  const q=s.repair80(25,40);assert.equal(q.target,65);assert.equal(s.data.wallet,105);assert.equal(s.data.condition,65);
  assert.equal(s.repair80(25,40),false);assert.equal(s.data.wallet,105);assert.equal(s.repair80(100,65).target,100);assert.equal(s.data.wallet,0);
 }finally{globalThis.localStorage=old;}
});
test('V80 vehicle-specific steering radius and surface motion',()=>{
 assert.ok(handling80('car').radius>handling80('rickshaw').radius);
 assert.equal(cappedYaw80(2,0,'car'),0);assert.ok(cappedYaw80(5,2,'car')<cappedYaw80(5,2,'rickshaw'));
 assert.ok(cappedYaw80(-5,-2,'car')<0);
 let normal=0,rough=0;for(let i=0;i<200;i++){const z=i*.41;normal+=Math.abs(surfaceRide80(z,12,false,.05));rough+=Math.abs(surfaceRide80(z,12,true,.05));}
 assert.ok(rough>normal*2);
});
