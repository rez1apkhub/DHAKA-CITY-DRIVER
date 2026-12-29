import test from 'node:test';
import assert from 'node:assert/strict';
import {MobileClarity120,mobileResolution120,cockpitPose120} from '../src/core/clarity120.js';
import {readFileSync} from 'node:fs';
const frames=(g,n,wall,cpu,budget=1000/30)=>{for(let i=0;i<n;i++)g.sample(wall,cpu,budget);};
test('sustained pressure reduces detail before resolution; 30 minute synthetic load never crushes clarity',()=>{
 const g=new MobileClarity120('medium'),initial=g.pixelScale;
 frames(g,30,50,28);assert.ok(g.scale<=.74);assert.equal(g.pixelScale,initial);
 frames(g,30*60*30,55,25);assert.equal(g.scale,.58);assert.ok(g.pixelScale>=.84);
 const r=mobileResolution120({width:393,height:851,dpr:2,quality:'medium',pixelScale:g.pixelScale});
 assert.ok(r>=1.38);
});
test('recovery restores resolution before detail, and stalls do not continually degrade pixels',()=>{
 const g=new MobileClarity120('medium');
 frames(g,300,52,20);assert.equal(g.pixelScale,.84);
 const old=g.scale;frames(g,90,34,18);assert.ok(g.pixelScale>.84);assert.equal(g.scale,old);
 frames(g,1200,33.3,12);assert.equal(g.pixelScale,1);assert.equal(g.scale,1);
 for(let i=0;i<20;i++)g.sample(900,100,33.3);
 assert.equal(g.pixelScale,1);assert.ok(g.scale<1);
 g.reset('low');assert.equal(g.pixelScale,.9);
});
test('unusual display sizes remain within GPU and buffer limits',()=>{
 for(const [width,height] of [[320,568],[393,851],[851,393],[1080,2400],[6000,8000]]){
  const r=mobileResolution120({width,height,dpr:3,quality:'ultra',pixelScale:.84,maxTexture:4096});
  assert.ok(r*r*width*height<=3_000_000.01);assert.ok(r*height<=4096.01);
  if(width*height<=3_000_000)assert.ok(r>=1);
 }
});
test('mobile dashboard and hands project to bottom half in both orientations',()=>{
 for(const aspect of [.42,.55,1,1.8,2.4]){
  const fov=72,pose=cockpitPose120(aspect,fov),tan=Math.tan(fov*Math.PI/360);
  const project=(x,y,z)=>[x*pose.scale/(-(z*pose.scale+pose.z)*tan*aspect),(y*pose.scale+pose.y)/(-(z*pose.scale+pose.z)*tan)];
  const dash=project(0,-.48,-1.02),left=project(-.58,-.46,-1.065),right=project(.58,-.46,-1.065);
  assert.ok(dash[1]<-.45&&dash[1]>-.85);assert.ok(left[0]>-1&&right[0]<1);
  assert.ok(left[1]<-.45&&left[1]>-.85);
 }
});
test('release checks stay aligned and roadside location boards replace sightline gantries',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.match(read('index.html'),/V168/);assert.match(read('scripts/verify-build.mjs'),/V168/);
 assert.match(read('public/sw.js'),/v168/);assert.match(read('android/app/build.gradle'),/versionCode 168/);
 assert.match(read('src/game/world.js'),/if\(!zoneOn\)/);assert.match(read('src/game/world.js'),/board.position.x=roadOffset\?\?-12.65/);
 assert.match(read('src/main.js'),/new PerformanceGovernor168/);assert.match(read('src/game/driveGame.js'),/cockpitPose120\(this.camera.aspect/);
});
test('haptics try press then release fallback without double feedback',async()=>{
 const {bindTouch}=await import('../src/core/controls.js');
 const old=Object.getOwnPropertyDescriptor(globalThis,'navigator'),events={},calls=[];
 let accepted=true;
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{vibrate:n=>{calls.push(n);return accepted;}}});
 try{
  const root={dataset:{},addEventListener:(k,f)=>events[k]=f,querySelectorAll:()=>[]};
  bindTouch(root);const event={pointerType:'touch',pointerId:8,target:{closest:()=>({dataset:{ctl:'horn'}})}};
  events.pointerdown(event);events.pointerup(event);assert.deepEqual(calls,[28]);
  accepted=false;events.pointerdown(event);events.pointerup(event);assert.deepEqual(calls,[28,28,28]);
  root.dataset.vibration='off';events.pointerdown(event);events.pointerup(event);assert.equal(calls.length,3);
 }finally{if(old)Object.defineProperty(globalThis,'navigator',old);else delete globalThis.navigator;}
});
