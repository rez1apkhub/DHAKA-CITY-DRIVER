import test from 'node:test';
import assert from 'node:assert/strict';
import {RULES73,rulesPage73} from '../src/ui/rules73.js';
import {frameRate75,resolution75,FrameMeter75} from '../src/core/render75.js';
import {textureScale74} from '../src/game/textures.js';
test('rules cover seven topics in both languages, with direct language switch',()=>{
 assert.equal(RULES73.length,7);for(const r of RULES73)assert.equal(r.length,4);
 assert.match(rulesPage73('bn'),/গন্তব্যে পৌঁছান/);assert.match(rulesPage73('en'),/Complete rides/);
 assert.match(rulesPage73('bn'),/data-p='{"lang":"en"}'/);
});
test('desktop medium supersamples native DPR1, while mobile stays bounded',()=>{
 assert.equal(resolution75({width:1920,height:1080,desktop:true,quality:'medium'}),1.25);
 assert.equal(resolution75({width:390,height:844,dpr:1,quality:'ultra'}),1);
 const r=resolution75({width:3840,height:2160,desktop:true,quality:'ultra'});assert.ok(r*r*3840*2160<=6000001);
 assert.ok(resolution75({width:800,height:600,desktop:true,maxTexture:1024,quality:'ultra'})<=1.28);
});
test('frame limit validation and display budget',()=>{
 assert.equal(frameRate75('120'),120);assert.equal(frameRate75('99'),60);
 const m=new FrameMeter75();for(let i=1;i<=100;i++){m.tick(i*16.67);m.frame(i*16.67);}assert.equal(m.fps,60);assert.ok(m.budget(1000/120)>=16.6);
});
test('only key texture classes get upgraded, with a bounded size',()=>{
 assert.equal(textureScale74('road50-clean',1024,1024),2);
 assert.equal(textureScale74('fac0',512,512),1.5);
 assert.ok(textureScale74('shop52-label-0',768,148)*768<=1280);
 assert.equal(textureScale74('other',512,512),1);
});
test('wheel refinements batch repeated rim and spokes while retaining axle and radius',async()=>{
 const old=globalThis.document,ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{const {makeVehicle}=await import('../src/game/traffic.js');const bus=makeVehicle('bus');assert.ok(bus.userData.wheels.length>=4);for(const {axle,r} of bus.userData.wheels){assert.ok(r>0);assert.ok(axle.userData.savedDraws50>=4);assert.ok(axle.children.some(m=>m.isInstancedMesh));}}finally{globalThis.document=old;}
});
