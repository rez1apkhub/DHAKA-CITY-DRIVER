import test from 'node:test';
import assert from 'node:assert/strict';
import {deviceProfile167,sceneQuality167,renderResolution167,frameTarget167,PerformanceGovernor167,trafficCap167,vehiclePoolLimit167,renderShadows167} from '../src/core/performance167.js';
import {crowdRange96,facadeRange96,trafficDraw96} from '../src/core/performance96.js';
import {compactCrowd126} from '../src/core/performance126.js';
import {readFileSync} from 'node:fs';
const low=deviceProfile167({mobile:true,memory:4,cores:8,maxTexture:4096});
const fast=deviceProfile167({mobile:true,memory:8,cores:8,maxTexture:8192});
const run=(g,n,w,c,b=1000/30)=>{for(let i=0;i<n;i++)g.sample(w,c,b);};
test('V164 conservative cross-device startup and explicit preset choice',()=>{
 assert.equal(low.quality,'low');assert.equal(fast.quality,'high');
 const unknown=deviceProfile167();assert.equal(unknown.quality,'medium');
 assert.equal(deviceProfile167({mobile:false,cores:2}).tier,'compact');
 assert.equal(sceneQuality167(low,{quality:'ultra'}),'low');
 assert.equal(sceneQuality167(low,{quality:'ultra',autoGraphics167:false}),'ultra');
 assert.equal(frameTarget167(120,low,'low'),30);assert.equal(frameTarget167(90,fast,'high'),60);
});
test('V165 area and GPU texture limits are respected in both orientations, including extreme displays',()=>{
 for(const [width,height] of [[360,800],[800,360],[1440,3200],[2900,2100],[20000,15000]]) for(const mobile of [true,false]){
  for(const quality of ['low','medium','high','ultra']){
   const x={width,height,dpr:3,maxTexture:4096,mobile,quality};
   const r=renderResolution167(x),lower=renderResolution167({...x,pixelScale:.52});
   assert(r>0&&r*width<=4096&&r*height<=4096);assert(lower<=r);
   assert(width*height*r*r<=(mobile?1600000:6500000)+1);
  }
 }
 const phone={width:360,height:800,dpr:2,quality:'medium'};
 assert(renderResolution167({...phone,pixelScale:.52})<.8);
 assert(renderResolution167({...phone,pixelScale:1})>1.2);
});
test('V165 repeated severe CPU and GPU frame delays reduce workload within a few frames',()=>{
 const cpu=new PerformanceGovernor167(fast),gpu=new PerformanceGovernor167(fast);
 run(cpu,5,80,45);assert(cpu.scale<fast.scale);
 run(gpu,5,80,5);assert(gpu.pixelScale<fast.pixelScale);assert.equal(gpu.scale,fast.scale);
 run(cpu,250,75,52);assert.equal(cpu.scale,.38);assert.equal(cpu.pixelScale,.52);
});
test('V165 recovery is slow and restores sharpness before extra detail; pause does not reset quality',()=>{
 const g=new PerformanceGovernor167(low);run(g,100,60,45);const scale=g.scale,pix=g.pixelScale;
 g.resetWindow();assert.equal(g.scale,scale);assert.equal(g.pixelScale,pix);
 run(g,15,33.4,10);assert.equal(g.pixelScale,pix);
 run(g,180,33.4,10);assert(g.pixelScale>pix);assert.equal(g.scale,scale);
 run(g,4800,33.4,10);assert.equal(g.pixelScale,1);assert.equal(g.scale,1);
});
test('V165 sustained pressure at 60 FPS permits a stable 30 FPS ceiling without losing the learned budget',()=>{
 const g=new PerformanceGovernor167(fast);run(g,20,42,30,1000/60);assert.equal(g.fpsCap,30);
 g.resetWindow();assert.equal(g.fpsCap,30);
 run(g,180,33.33,10);assert.equal(g.fpsCap,30);
});
test('V166 nearby world preserved and visual/density limits scale across weak and powerful devices',()=>{
 assert(crowdRange96(true,.38)>=50);assert(crowdRange96(true,.38)<crowdRange96(true,.8));
 assert(facadeRange96('high',true,.38)>=20);assert(trafficDraw96(35,true,.38));
 assert(!trafficDraw96(120,true,.38));assert(compactCrowd126(false,'ultra',.38));
 assert(trafficCap167(true,.38)<trafficCap167(true,.85));assert.equal(vehiclePoolLimit167(true,.38),8);
 assert(!renderShadows167('high',fast,.5));assert(renderShadows167('high',{mobile:false},.9));
});
test('V167 45-minute synthetic sessions and repeated interruptions keep budgets bounded',()=>{
 const g=new PerformanceGovernor167(fast);
 let previous=g.pixelScale;
 for(let i=0;i<45*60*30;i++){
  if(i%900===0){g.resetWindow();assert.equal(g.pixelScale,previous);}
  const heavy=i%1800<600;g.sample(heavy?70:33.33,heavy?38:11,33.33);
  assert(g.pixelScale>=.52&&g.pixelScale<=1&&g.scale>=.38&&g.scale<=1);
  previous=g.pixelScale;
 }
 g.sample(900,30,33);const p=g.pixelScale;g.resetWindow();assert.equal(g.pixelScale,p);
});
test('V167 actual pipeline uses startup scene profile, persistent governor, pool and budget controls',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.match(read('src/main.js'),/new PerformanceGovernor168/);
 assert.match(read('src/main.js'),/quality167:quality167\(\),scale167:governor.scale/);
 assert.doesNotMatch(read('src/main.js'),/governor\.reset\(/);
 assert.match(read('src/game/driveGame.js'),/this.traffic.renderScale93=cfg.scale167/);
 assert.match(read('src/game/traffic.js'),/trimPool167\(\)/);
 assert.match(read('src/core/state.js'),/autoGraphics167:true/);
});

test('V167 compact mobile DriveGame starts at selected district and applies adaptive scene budget before first update',async(t)=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window,localStorage:globalThis.localStorage};
 t.after(()=>Object.assign(globalThis,prev));
 const grad={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:v=>({width:String(v).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(a,k)=>a[k]??(()=>{})});
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 const {DriveGame}=await import('../src/game/driveGame.js');const {Store}=await import('../src/core/state.js');const {byId}=await import('../src/data/locations.js');
 const store=new Store();store.data.settings.quality='ultra';
 const game=new DriveGame(store.data,{kind:'free',pickup:byId.mohammadpur,tod:.5,diff:0,mobile96:true,quality167:'low',scale167:.48},{toast(){}},el());
 try{
  assert.equal(game.quality167,'low');assert.equal(game.world.quality,'low');assert.equal(game.world.renderScale81,.48);
  assert.equal(game.world.streetscape52.renderScale96,.48);assert.equal(game.traffic.renderScale93,.48);
  assert.equal(store.data.settings.quality,'ultra');assert(game.traffic.list.some(e=>e.type==='veh'));
  const original=game.p.z;game.stepFrame(1/30);assert(Number.isFinite(game.p.z));assert(Math.abs(game.p.z-original)<5);
  assert(game.world.chunks.some(c=>Math.abs(c.z-original)<60));
 }finally{game.dispose();}
});
