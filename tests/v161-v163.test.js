import {BYPASS_X} from '../src/core/roadDimensions161.js';
import {spawn199} from '../src/core/spawn199.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {MAIN_HALF,MAIN_LIMIT,BYPASS_HALF,LOCAL_HALF,JUNCTION_HALF,SHORTCUT_HALF,ROUND_RADIUS,ROUND_ISLAND} from '../src/core/roadDimensions161.js';
import {LOCATIONS,byId} from '../src/data/locations.js';
import {DISTRICTS163,districtAt163,spawn163,skylineHeight163} from '../src/core/district163.js';
import {speedLimit162,governedSpeed162} from '../src/core/driving162.js';
import {roadAllowed,networkRoute,routeWorld} from '../src/core/network.js';
import {roadBands76,onSidewalk76} from '../src/core/sidewalk76.js';
import {localX65,center,yaw} from '../src/core/roadplay.js';
import {roundDistance,bypassLane} from '../src/core/roundabout.js';
import {FLYOVERS136,flyoverGroundBlocked136,groundLanes138,flyoverLane130,flyoverAt136} from '../src/core/flyover130.js';
import {advanceRoad,signalPoles59} from '../src/core/roadSafety.js';
import {lotVariant139} from '../src/game/neighborhood139.js';
import {STREET_TYPES52} from '../src/game/city52.js';
test('V161 widened road widths are drivable and out of the footpath',()=>{
 assert.deepEqual([MAIN_HALF*2,BYPASS_HALF*2,LOCAL_HALF*2,JUNCTION_HALF*2,SHORTCUT_HALF*2,ROUND_RADIUS*2],[22,10.4,10.2,15,8.4,25]);
 for(const [z,x] of [[0,MAIN_LIMIT-.1],[0,BYPASS_X+BYPASS_HALF-.2],[0,localX65(0)+LOCAL_HALF-.2],[-120,-18],[-75,-18]]) {
  assert(roadAllowed(z,x));assert(!onSidewalk76(z,x));assert(roadBands76(z).some(([l,r])=>x>=l&&x<=r));
 }
 for(const f of FLYOVERS136)for(const dir of [-1,1]){
  assert.equal(f.half*2,9);assert(Math.abs(flyoverLane130(dir,f))+1.25<f.half);
  for(const x of groundLanes138(dir)){assert(!flyoverGroundBlocked136((f.lo+f.hi)/2,x,1.43));assert(Math.abs(x)+1.25<MAIN_HALF);}
 }
 assert(signalPoles59(0).every(p=>Math.abs(p.x)>MAIN_HALF+1));
});
test('V161 wider roundabout arcs and AI routes avoid the island in both directions',()=>{
 for(let z=-48;z<=-12;z+=.1)for(const dir of [-1,1]){
  const x=bypassLane(z,dir);assert(roadAllowed(z,x));assert(roundDistance(z,x)>=ROUND_ISLAND+.7);
 }
 const r=networkRoute({x:BYPASS_X,z:20},-85,()=>0,BYPASS_X);
 for(const p of routeWorld(r.path))assert(roadAllowed(p.z,p.x-center(p.z)),JSON.stringify(p));
 assert(!roadAllowed(-30,BYPASS_X));
});
test('V162 CNG context cap and progressive braking; other vehicle classes unchanged',()=>{
 const p={x:-6.15,z:0,yaw:0,speed:25};
 assert.equal(speedLimit162({...p,x:localX65(0)},'cng'),9.7);
 assert.equal(speedLimit162({...p,x:BYPASS_X-1.5},'cng'),10.6);
 assert.equal(speedLimit162({...p,x:BYPASS_X-8,z:-30},'cng'),6.2);
 assert.equal(speedLimit162({...p,flyover130:true,z:-210},'cng'),13.9);
 assert.equal(speedLimit162({...p,x:-18,z:-120},'cng'),7.5);
 assert(speedLimit162(p,'cng',1)<=8);
 assert.equal(speedLimit162(p,'rickshaw',1),Infinity);assert.equal(speedLimit162(p,'car',1),Infinity);
 assert(governedSpeed162(25,9.7,.1)<25);assert(governedSpeed162(25,9.7,.1)>9.7);assert.equal(governedSpeed162(-3,9.7,.1),-3);
});
test('V163 each selectable location has its own unique legal spawn, profile and road type',()=>{
 assert.equal(DISTRICTS163.length,LOCATIONS.length);const ids=new Set(DISTRICTS163.map(d=>d.id));
 assert(LOCATIONS.every(l=>ids.has(l.id)));
 const starts=LOCATIONS.map(l=>spawn163(l.id));
 assert.equal(new Set(starts.map(s=>s.z)).size,25);assert.equal(new Set(starts.map(s=>s.road)).size,3);assert(new Set(starts.map(s=>s.profile)).size>=7);
 assert(new Set(starts.map(s=>((s.z%180)+180)%180)).size>=15);
 for(const l of LOCATIONS)for(const free of [true,false]){
  const p=spawn163(l.id,free);assert.equal(districtAt163(p.z).id,l.id);assert(roadAllowed(p.z,p.x),l.id);assert(!flyoverGroundBlocked136(p.z,p.x),l.id);
  assert(!onSidewalk76(p.z,p.x));assert(Number.isFinite(p.yaw));assert(!free?p.road==='main':true);
  const next=advanceRoad({...p,speed:3,width:1.3,flyoverEnabled130:true},.1);assert(!next.hit,l.id);assert(next.z<p.z);
 }
});
test('V163 residential and commercial scenery have different deterministic mixes without new model allocations',()=>{
 const samples=profile=>Array.from({length:56},(_,n)=>STREET_TYPES52[lotVariant139(n,1,false,STREET_TYPES52,profile)].kind);
 assert.notDeepEqual(samples('residential'),samples('commercial'));assert.notDeepEqual(samples('market'),samples('modern'));
 assert(samples('residential').filter(k=>k.startsWith('home-')).length>samples('commercial').filter(k=>k.startsWith('home-')).length);
 assert.equal(skylineHeight163(180,20,3)<skylineHeight163(-1440,20,3),true);
});
test('V163 live scene starts at selected nonzero location for free ride and destination trip',async(t)=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window,localStorage:globalThis.localStorage};
 t.after(()=>Object.assign(globalThis,prev));
 const grad={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:v=>({width:String(v).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(a,k)=>a[k]??(()=>{})});
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 const {DriveGame}=await import('../src/game/driveGame.js');const {Store}=await import('../src/core/state.js');const store=new Store();store.data.settings.quality='low';
 for(const cfg of [{kind:'free',pickup:byId.mohammadpur},{kind:'challenge',pickup:byId.motijheel,dest:byId.nilkhet,meters:400,obj:[]}]){
  store.data.career.active=cfg.kind==='free'?'cng':'rickshaw';if(!store.data.career.owned.includes('cng'))store.data.career.owned.push('cng');
  const g=new DriveGame(store.data,{...cfg,tod:.5,diff:0,sessionSeed199:3},{toast(){}},el());
  try{
   const expected=spawn199(cfg.pickup.id,cfg.kind==='free',3);
   assert.equal(g.p.z,expected.z);assert.equal(g.p.x,expected.x);assert.equal(g.world.lastPz52,expected.z);assert(Math.abs(g.camera.position.z-expected.z)<30);
   assert(g.world.chunks.some(c=>Math.abs(c.z-expected.z)<60));assert(g.traffic.list.length>0);assert(g.traffic.list.every(v=>Math.abs(v.z-expected.z)<320));
   if(cfg.kind!=='free')assert(Math.abs(g.destination54.z-(expected.z-cfg.meters))<200);else{const {input,releaseAll}=await import('../src/core/controls.js');g.traffic.clear();g.traffic.update=()=>{};g.p.speed=20;input.gas=1;g.update(.05);assert(g.p.speed<20&&g.p.speed>9.7,'real CNG simulation must progressively regulate local road speed');releaseAll();}
  }finally{g.dispose();}
 }
});
