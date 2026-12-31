import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {coordinatedPhase,coordinatedSignal127,signalHUD89} from '../src/core/trafficNetwork.js';
import {createSignalAtlas127,createSignalDisplay127,updateSignalDisplay127} from '../src/game/signalCountdown127.js';

test('V127 main traffic countdown follows exact 18/3/23 second phase boundaries',()=>{
 for(const [t,phase,count] of [[0,'green',18],[.1,'green',18],[1,'green',17],[17.99,'green',1],[18,'amber',3],[20.99,'amber',1],[21,'red',23],[22,'red',22],[43.99,'red',1],[44,'green',18],[-1,'red',1]]){
  const state=coordinatedSignal127(t,0);assert.equal(state.phase,phase);assert.equal(state.countdown,count);
 }
});
test('V127 cross-axis red countdown stays continuous across 44-second wrap',()=>{
 for(const [t,phase,count] of [[0,'red',23],[22.99,'red',1],[23,'green',16],[38.99,'green',1],[39,'amber',3],[41.99,'amber',1],[42,'red',25],[43,'red',24],[44,'red',23],[67,'green',16]]){
  const state=coordinatedSignal127(t,0,'cross');assert.equal(state.phase,phase);assert.equal(state.countdown,count);
 }
});
test('V127 countdown and AI lights agree for staggered junctions, negative clocks, and both travel directions',()=>{
 for(const z of [-480,-300,-120,60,240,420])for(const axis of ['main','cross'])for(let t=-2;t<90;t+=.17){
  const state=coordinatedSignal127(t,z,axis);assert.equal(state.phase,coordinatedPhase(t,z,axis));assert.ok(state.countdown>=1&&state.countdown<=25);assert.ok(state.remaining>0);
 }
 for(const p of [{x:-4.5,z:-50,yaw:0,speed:5},{x:4.5,z:-180,yaw:Math.PI,speed:5}]){
  const h=signalHUD89(p,32);assert.equal(h.junction,-120);assert.deepEqual({phase:h.phase,remaining:h.remaining,countdown:h.countdown},coordinatedSignal127(32,h.junction));
 }
 assert.equal(signalHUD89({x:-29,z:-50,yaw:0,speed:5},0),null);
});
test('V127 one baked texture is shared by the physical countdown boards; only UVs change per second',()=>{
 const old=globalThis.document,drawn=[];
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(s){drawn.push(s);}})})};
 try{
  const atlas=createSignalAtlas127(),a=createSignalDisplay127(atlas),b=createSignalDisplay127(atlas),v=atlas.version;
  assert.equal(drawn.length,26);assert.equal(a.material.map,b.material.map);assert.equal(a.material.map,atlas);
  const uv=a.geometry.attributes.uv;
  updateSignalDisplay127(a,{phase:'red',countdown:23});assert.equal(a.visible,true);assert.equal(a.userData.number127,23);assert.equal(a.material.color.getHex(),0xff4b4b);
  const before=uv.version,arr=Array.from(uv.array);updateSignalDisplay127(a,{phase:'red',countdown:23});
  assert.equal(uv.version,before);
  updateSignalDisplay127(a,{phase:'red',countdown:22});
  assert.ok(uv.version>before);assert.notDeepEqual(Array.from(uv.array),arr);assert.equal(atlas.version,v);assert.equal(drawn.length,26);
  for(const x of uv.array)assert.ok(x>=0&&x<=1);
  updateSignalDisplay127(a,{phase:'green',countdown:18},false);assert.equal(a.visible,false);
  updateSignalDisplay127(a,{phase:'green',countdown:18});assert.equal(a.material.color.getHex(),0x42ff85);assert.equal(a.userData.number127,18);
  for(const m of [a,b]){m.geometry.dispose();m.material.dispose();}atlas.dispose();
 }finally{globalThis.document=old;}
});
test('V127 HUD uses the exact clock, refreshes seconds and phase, and hides away from the relevant approach',async()=>{
 const {DriveGame}=await import('../src/game/driveGame.js');
 const nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,{dataset:{},hidden:true,textContent:'',setAttribute(k,v){this[k]=v;}});return nodes.get(id);};
 const stub={$:el,p:{x:-4.5,z:-50,yaw:0,speed:5},traffic:{signalClock:7}};
 const update=DriveGame.prototype.updateSignalHUD127;
 update.call(stub);const sig=signalHUD89(stub.p,7);
 assert.equal(el('h-signal89').hidden,false);assert.equal(el('h-signal89').dataset.phase,sig.phase);
 assert.equal(el('h-signal-count127').textContent,String(sig.countdown).padStart(2,'0')+'s');assert.equal(el('h-signal-distance127').textContent,Math.round(sig.stopDistance)+'m');assert.equal(Math.round(sig.stopDistance),61);
 stub.traffic.signalClock=25;update.call(stub);assert.equal(el('h-signal89').dataset.phase,signalHUD89(stub.p,25).phase);
 stub.p.x=-29;update.call(stub);assert.equal(el('h-signal89').hidden,true);
 stub.p.x=-4.5;update.call(stub);assert.equal(el('h-signal89').hidden,false);
});
