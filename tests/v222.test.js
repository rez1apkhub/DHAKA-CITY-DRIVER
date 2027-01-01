import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PerformanceGovernor222,renderResolution222,readCalibration222,writeCalibration222,metroSnap222,metroBounds222,metroCovered222,METRO_HALF_SECTIONS222,ROAD_SPAN222,corridorQuota222,corridorSpawn222} from '../src/core/stability222.js';
import {deviceProfile173,writeCalibration173} from '../src/core/performance173.js';
import {stripSnap176} from '../src/game/streaming176.js';
import {City3D} from '../src/game/city3d.js';
import {UrbanBackdrop196} from '../src/game/urbanBackdrop196.js';
import {worldTop155,slots155} from '../src/core/stream155.js';
import {center} from '../src/core/roadplay.js';
import {trafficDraw96} from '../src/core/performance96.js';
const compact=deviceProfile173({mobile:true,memory:2,cores:4,maxTexture:4096});
const mid=deviceProfile173({mobile:true,memory:6,cores:8,maxTexture:4096});
const fast=deviceProfile173({mobile:true,memory:8,cores:8,maxTexture:8192});
const screen={mobile:true,width:393,height:851,dpr:2.75,tier:'balanced',quality:'medium',maxTexture:4096};
const run=(g,seconds,wall,cpu,budget=33.333)=>{let t=0;while(t<seconds*1000){g.sample(wall,cpu,budget);t+=wall;}};
test('V222 30-minute simulated session: isolated stream stalls do not trap graphic quality in rescue',()=>{
 for(const profile of [compact,mid,fast]){
  const g=new PerformanceGovernor222(profile);
  for(let i=0;i<30*60*30;i++){
   const spike=i%173===0;
   g.sample(spike?255:33.333,spike?180:8,33.333);
   const r=renderResolution222({...screen,mode:g.mode,pixelScale:g.pixelScale,emergency:g.emergency});
   assert(r>=1);
  }
  assert.notEqual(g.mode,2);assert.equal(g.pixelScale,1);
 }
});
test('V222 heavy CPU drops detail and frame target first, never wastes resolution; sustained GPU load has a strict floor',()=>{
 const c=new PerformanceGovernor222(mid);
 run(c,60,75,65);
 assert.equal(c.mode,2);assert.equal(c.fpsCap,20);assert.equal(c.pixelScale,1);
 const g=new PerformanceGovernor222(mid);
 run(g,18,75,12);assert.equal(g.mode,2);assert.equal(g.fpsCap,20);
 run(g,100,80,10,50);assert.equal(g.pixelScale,.82);
 const mode2=renderResolution222({...screen,mode:2,pixelScale:.82,emergency:true});
 assert(mode2>=1&&mode2<1.35);
 run(g,120,50,8,50);assert.equal(g.pixelScale,1);assert.equal(g.mode,0);assert.equal(g.fpsCap,30);
});
test('V222 framebuffer respects panel, area and WebGL maxima under unusually large surfaces and manual presets',()=>{
 for(const [width,height,dpr] of [[320,568,1],[393,851,3],[851,393,2.75],[1440,3200,3],[6000,8000,4]]){
  for(const mode of [0,1,2])for(const auto of [true,false]){
   const r=renderResolution222({width,height,dpr,mode,auto,mobile:true,tier:'balanced',quality:'high',maxTexture:4096,maxRenderbuffer:2048,maxViewportWidth:1500,maxViewportHeight:1600,pixelScale:.82});
   assert(r>0&&r<=dpr&&width*r<=1500.001&&height*r<=1600.001);
   assert(width*height*r*r<=(mode===2?520000:mode===1?800000:1150000)+.01);
   if(width*height<=390000)assert(r>=1);
  }
 }
 assert(renderResolution222({...screen,showroom:true,mode:2,pixelScale:.82})>renderResolution222({...screen,mode:2,pixelScale:.82}));
});
test('V222 transient rescue is never persisted or restored at startup',()=>{
 const storage={getItem(){return this.v;},setItem(k,v){this.v=v;}};
 const key='panel';const g=new PerformanceGovernor222(mid);
 assert(writeCalibration173(storage,key,{calibrated:true,mode:2,scale:.28,fpsCap:20},1000));
 assert.equal(readCalibration222(storage,key,1001),null);
 const newG=new PerformanceGovernor222(mid,{mode:2,scale:.28,fpsCap:20});
 assert.equal(newG.mode,0);assert.equal(newG.pixelScale,1);
 run(g,40,33.333,7);assert(writeCalibration222(storage,key,g,1001));
 assert(readCalibration222(storage,key,1002));
 g.mode=2;assert(!writeCalibration222(storage,key,g,1002));
});
const fakeCtx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:t=>({width:String(t).length*10})},{get:(t,k)=>t[k]??(()=>{})});
test('V222 30-minute-equivalent forward/reverse travel uses bounded complete track and covered station/train footprints',()=>{
 const old=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>fakeCtx})};
 try{
  const scene=new THREE.Scene(),city=new City3D(scene,center,'low',true);
  const initial=city.sections.slice(),batches=city.metroBatch126.batches.map(b=>b.m);
  let stations=0,trains=0;
  // 16.2km of travel, the equivalent of half an hour at 32.4 km/h.
  for(let i=0;i<=540;i++){
   const z=i<270?-30*i:-8100+30*(i-270);
   city.update(z,30/9,0);
   const snap=metroSnap222(z),{min,max}=metroBounds222(snap);
   assert(min<z-296&&max>z+296);
   assert.equal(city.sections.length,2*METRO_HALF_SECTIONS222+1);
   const trackZ=city.sections.map(s=>s.position.z).sort((a,b)=>a-b);
   assert(trackZ.every((v,k)=>!k||v-trackZ[k-1]===12));
   for(const s of city.stations)if(s.visible){stations++;assert(metroCovered222(snap,s.position.z-12,s.position.z+12));}
   if(city.train.visible){trains++;assert(metroCovered222(snap,city.trainZ-6,city.trainZ+30));}
   assert.deepEqual(city.sections,initial);assert.deepEqual(city.metroBatch126.batches.map(b=>b.m),batches);
   for(const m of batches){assert(m.count<=m.instanceMatrix.count);assert(Number.isFinite(m.boundingSphere?.radius??0));}
   for(const mobile of [true,false]){const s=stripSnap176(z,mobile,'low');assert(s-ROAD_SPAN222/2<z-296&&s+ROAD_SPAN222/2>z+296);}
  }
  assert(stations>100&&trains>10);
  city.dispose();assert.equal(scene.children.length,0);
 }finally{globalThis.document=old;}
});
test('V222 repeated district streaming keeps stable instancing and reuses compatible river buffers',()=>{
 const old=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>fakeCtx})};
 const scene=new THREE.Scene(),mats=Array.from({length:10},()=>new THREE.MeshStandardMaterial());
 const world={bmats:mats,chunks:[],shyamoli:{layout:null},street46:{parliamentZ:null},mobile96:true,renderScale81:.28,performance173:2};
 try{
  const city=new UrbanBackdrop196(scene,world),batches=[...city.batches.values()];
  let prev=null,prevCount=-1,retained=0;
  for(let i=0;i<96;i++){
   const z=(i<48?i:96-i)*60;
   world.chunkTop155=worldTop155(z);world.chunks=slots155(world.chunkTop155,8,60).map(z=>({z}));city.update(z);
   assert.deepEqual([...city.batches.values()],batches);
   const count=city.water.geometry.attributes.position.count;
   if(prevCount===count){assert.equal(city.water.geometry,prev);retained++;}
   for(const b of batches)assert(b.count<=b.instanceMatrix.count);
   prevCount=count;prev=city.water.geometry;
  }
  assert(retained>40);city.dispose();assert.equal(scene.children.length,0);
 }finally{mats.forEach(m=>m.dispose());globalThis.document=old;}
});
test('V222 reserve nearby traffic slots and keep compact proxies visible without raising AI actor caps',()=>{
 assert.equal(corridorQuota222(12),7);assert.equal(corridorQuota222(0),0);
 for(const scale of [.28,.36,.55]){
  const lo=corridorSpawn222({mobile:true,scale,roll:0}),hi=corridorSpawn222({mobile:true,scale,roll:1});
  assert(lo>=70&&hi<=110);assert(trafficDraw96(lo,true,scale));assert(!trafficDraw96(200,true,scale));
 }
});
