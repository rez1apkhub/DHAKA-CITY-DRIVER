import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DISTRICTS163,district163,spawn163} from '../src/core/district163.js';
import {TOURS170,ExplorerRun170,normalizeExplorer170,launchTour170,tourDestination170,stableDistrict170} from '../src/core/explorer170.js';
import {cloudData170,cloudTexture170,skyFragment170,architecture170,cinematicTime170} from '../src/game/cinematic170.js';
import {marketFacade170,marketGoods170} from '../src/game/market170.js';
import {StreetLife169} from '../src/game/streetLife169.js';
import {explorerScreen170} from '../src/ui/explorer170.js';
import {Store} from '../src/core/state.js';
import {World} from '../src/game/world.js';
const weather={name:'Clear',rain:0,visibility:240};
const grad={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(t,k)=>t[k]??(()=>{})});
const setup=()=>{const old=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};return ()=>{globalThis.document=old;};};
test('V170 five original tours cover all 25 real game districts and resume in sequence',()=>{
 assert.equal(TOURS170.length,5);assert.equal(new Set(TOURS170.flatMap(t=>t.places)).size,25);
 for(const t of TOURS170){const cfg=launchTour170(t.id,{});assert.equal(cfg.kind,'free');assert.equal(cfg.pickup.id,t.places[0]);assert.equal(cfg.tour170,t.id);
  for(let i=1;i<t.places.length;i++){const state={tours:{[t.id]:i}};assert.equal(launchTour170(t.id,state).pickup.id,t.places[i-1]);assert.equal(tourDestination170(t.id,state).id,t.places[i]);}
  const s={tours:{[t.id]:t.places.length}};assert.equal(tourDestination170(t.id,s),null);assert(launchTour170(t.id,s).replay170);
 }
 assert.equal(launchTour170('invalid',{}),null);
});
test('V170 actual driven distance awards a single district stamp and sequential tour checkpoints; no cash or idle rewards',()=>{
 const t=TOURS170[2],r=new ExplorerRun170({},t.id);let events=[];
 for(const id of t.places){const z=district163(id).z;
  for(let i=0;i<20;i++)assert.equal(r.step({x:-6,z},{x:-6,z},.1),null);
  for(let i=0;i<80;i++){const a={x:-6,z:z+45-i*.8},b={x:-6,z:a.z-.8};events.push(...(r.step(a,b,.1)??[]));}
 }
 const s=r.snapshot();assert.equal(s.tours[t.id],t.places.length);assert.equal(s.stamps.length,t.places.length);assert(s.travel>=t.places.length*60);
 assert.equal(events.filter(e=>e.kind==='complete').length,1);assert.equal(events.filter(e=>e.kind==='stamp').length,t.places.length);
 assert(!Object.hasOwn(s,'wallet'));assert(!Object.hasOwn(s,'xp'));
 const replay=new ExplorerRun170(s,t.id,true);assert.equal(replay.target().id,t.places[0]);
 assert.equal(replay.step({x:0,z:0},{x:0,z:100},.1),null);assert.equal(replay.state.tours[t.id],t.places.length);
});
test('V170 collision resets clean distance; invalid save entries are bounded',()=>{
 const r=new ExplorerRun170({stamps:['shyamoli','shyamoli','bogus'],tours:{river:999,whatever:999},bestClean:-1,travel:'bad'});
 assert.deepEqual(r.state.stamps,['shyamoli']);assert.equal(r.state.tours.river,TOURS170[0].places.length);assert.equal(r.state.bestClean,0);
 for(let i=0;i<50;i++)r.step({x:-6,z:i*.8},{x:-6,z:i*.8+.8},.1);
 assert(r.clean>39);r.step({x:-6,z:40},{x:-6,z:40.8},.1,1,0);assert.equal(r.clean,0);
 assert(r.snapshot().bestClean>=39);assert(!Object.hasOwn(normalizeExplorer170(null).tours,'whatever'));
});
test('V170 existing saves migrate with wallet and progression intact; Passport shows tours',()=>{
 const old=globalThis.localStorage;let raw=JSON.stringify({wallet:4321,stats:{rides:15},career:{xp:99},explorer170:{stamps:['shyamoli','unknown'],tours:{civic:2}}});
 globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v;}};
 try{const store=new Store();assert.equal(store.data.wallet,4321);assert.equal(store.data.stats.rides,15);assert.deepEqual(store.data.explorer170.stamps,['shyamoli']);
  const html=explorerScreen170({d:store.data});assert.match(html,/City Passport/);assert.equal((html.match(/data-act="startTour170"/g)||[]).length,5);assert.match(html,/Continue tour/);store.save();assert.equal(JSON.parse(raw).wallet,4321);
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});
test('V170 real city boundary changes use hysteresis, not a random location each loop',()=>{
 assert.equal(stableDistrict170('shyamoli',91),'shyamoli');assert.equal(stableDistrict170('shyamoli',105),'mohammadpur');assert.equal(stableDistrict170('mohammadpur',89),'mohammadpur');assert.equal(stableDistrict170('mohammadpur',75),'shyamoli');
});
test('V170 sky uses bounded deterministic cloud texture, one shader pass and correct twilight timing',()=>{
 const c=cloudData170();assert.equal(c.length,128*128*4);assert.deepEqual(c,cloudData170());assert(new Set(c.filter((_,i)=>i%4===0)).size>100);
 const t=cloudTexture170();assert.equal(t.image.width,128);assert.equal(t.wrapS,THREE.RepeatWrapping);t.dispose();assert.match(skyFragment170,/texture2D\(cloudMap170/);assert(!skyFragment170.includes('hash44'));
 assert(cinematicTime170(.25).twilight>.99);assert(cinematicTime170(.75).twilight>.99);assert.equal(cinematicTime170(.5).twilight,0);
});
test('V170 district architecture uses profile-specific existing material set, variable roof shapes and safe dimensions',()=>{
 const a=new Set(),b=new Set(),roofs=new Set();for(let n=0;n<64;n++){const m=architecture170(-1440,n,20),r=architecture170(360,n,20);a.add(m.facade);b.add(r.facade);roofs.add(m.roof);roofs.add(r.roof);assert(m.height>=17&&m.height<=29);assert(r.width<13&&r.depth<=16);}
 assert(a.has(9));assert(!b.has(9));assert(roofs.size>=3);
});
test('V170 market shop fronts draw original product families and labels; instance batches remain bounded (four new V181–V182 shared batches)',()=>{
 const labels=[];const c=new Proxy({fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
 for(const name of Object.keys(marketGoods170))marketFacade170(c,name,['বাংলা',name,0x448844]);assert.equal(labels.length,16);assert(labels.includes('pharmacy'));
 const restore=setup(),scene=new THREE.Scene(),life=new StreetLife169(scene,true);
 try{life.setNight170(.8);for(const mesh of life.signs.values()){assert(mesh.material.emissiveIntensity>.5);assert.equal(mesh.material.map.image.width,512);assert.equal(mesh.material.map.image.height,384);}
  life.setNight170(0);for(const mesh of life.signs.values())assert.equal(mesh.material.emissiveIntensity,0);
  let batches=0;life.root.traverse(o=>{if(o.isInstancedMesh)batches++;});assert.equal(batches,22);
 }finally{life.dispose();restore();}
});
test('V170 integrated scene uses cinematic shader, city materials and market night lighting',()=>{
 const restore=setup(),scene=new THREE.Scene();let w;
 try{const p=spawn163('gulshan-1',true);w=new World(scene,{quality:'low',mobile:true,flyover130:true,scale167:.48,startZ:p.z});w.setTime(.75);w.update(p.z,.033,weather,p.x);
  assert.equal(w.sky.material.fragmentShader,skyFragment170);assert(w.skyU.twilight170.value>.9);assert(w.streetLife169.shops.length>20);
  w.setTime(.02);assert(w.streetLife169.signs.get('tea').material.emissiveIntensity>.5);
  assert(w.chunks.flatMap(c=>c.blds).some(b=>b.m.material===w.wallFaces58[9]));
  const version=w.streetLife169.models.body.instanceMatrix.version;w.streetLife169.update(p.z,p.x,0,w.walkGrid98,w.walkCache99,null,w.crowd125);
  // Matrix updates may still be needed for a near walker. The bound never rises.
  assert(w.streetLife169.models.body.instanceMatrix.version<=version+1);
 }finally{w?.disposeRemaining125();restore();}
});

test('V170 route guidance is heading-relative and uses the active route, with no new search',async()=>{
 const {routeHint170}=await import('../src/core/navigation170.js');const {center,yaw}=await import('../src/core/roadplay.js');
 const z=0,x=center(z)-6,p={x:-6,z,yaw:-yaw(z)};
 assert.equal(routeHint170([{x,z},{x,z:-60}],p,60).kind,'straight');
 assert.equal(routeHint170([{x,z},{x:x+30,z}],p,30).kind,'right');
 assert.equal(routeHint170([{x,z},{x:x-30,z}],p,30).kind,'left');
 assert.equal(routeHint170([{x,z},{x,z:60}],p,60).kind,'reverse');
 assert.equal(routeHint170([{x,z},{x,z:-7}],p,7).kind,'arrive');
 assert.equal(routeHint170([],p,0),null);
});

test('V170 launch and HUD integrate optional tour weather and prioritize real charging over the blue route',async(t)=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window,localStorage:globalThis.localStorage};t.after(()=>Object.assign(globalThis,prev));
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 const {DriveGame}=await import('../src/game/driveGame.js');const store=new Store(),cfg=launchTour170('market',store.data.explorer170);
 const g=new DriveGame(store.data,{...cfg,mobile96:true,quality167:'low',scale167:.48},{toast(){}},el());
 try{
  assert.equal(g.weather.name,'Monsoon rain');assert.equal(g.explorer170.active,'market');
  assert.equal(g.routeCache.target,g.explorer170.target().z);assert.match(g.$('h-near').textContent,/1\/5/);
  g.battery=17;g.updateHud();assert(g.charger68);assert.equal(g.routeCache.target,g.charger68.z);
  g.battery=100;g.updateHud();assert.equal(g.routeCache.target,g.explorer170.target().z);
  g.stepFrame(1/30);assert(Number.isFinite(g.p.z));
 }finally{g.dispose();}
});
