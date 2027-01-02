import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {bindTouch,input,releaseAll,steeringDemand223} from '../src/core/controls.js';
import {fuelLabels236,consumption236,chargeQuote,refillSeconds236} from '../src/core/charging41.js';
import {leaveCar160,normalizeBusiness160,syncPersonal160} from '../src/core/business160.js';
import {buildCabin218,fitCabin218,disposeCabin218} from '../src/game/cabin218.js';
import {hornLane} from '../src/core/traffic49.js';
import {walkerMotion136} from '../src/core/walk136.js';
import {screens} from '../src/ui/screens.js';

function el(ctl){
 const events=new Map(),captures=new Set(),classes=new Set();
 return {dataset:{ctl},classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k),remove:k=>classes.delete(k)},addEventListener(t,f){if(!events.has(t))events.set(t,new Set());events.get(t).add(f)},removeEventListener(t,f){events.get(t)?.delete(f)},setPointerCapture:i=>captures.add(i),hasPointerCapture:i=>captures.has(i),releasePointerCapture:i=>captures.delete(i),emit(t,id,more={}){for(const f of events.get(t)??[])f({pointerId:id,pointerType:'touch',button:0,preventDefault(){},...more})}};
}
test('V236 arrow touch guard ignores accidental taps and off-button brushing, retains deliberate tap, multi-touch accelerator and mouse',async()=>{
 const old=globalThis.document,root=el(),doc=el(),left=el('left'),right=el('right'),gas=el('gas');
 root.querySelectorAll=()=>[left,right,gas];doc.querySelectorAll=()=>[];doc.elementFromPoint=()=>null;globalThis.document=doc;
 const off=bindTouch(root,()=>true,45);
 try{
  const now=performance.now();
  left.emit('pointerdown',1,{timeStamp:now-25});assert.equal(input.left,0);
  left.emit('pointerup',1,{timeStamp:now-5});assert.equal(steeringDemand223(.05),0);
  right.emit('pointerdown',2);right.emit('pointermove',2);assert.equal(input.right,0);
  gas.emit('pointerdown',3);assert.equal(input.gas,1);
  left.emit('pointerdown',4);await new Promise(r=>setTimeout(r,65));assert.equal(input.left,1);assert.equal(input.gas,1);
  left.emit('pointerup',4);assert.equal(input.left,0);gas.emit('pointerup',3);
  const t=performance.now();right.emit('pointerdown',5,{timeStamp:t-85});right.emit('pointerup',5,{timeStamp:t-5});
  assert(steeringDemand223(.05)<0);
  left.emit('pointerdown',6,{pointerType:'mouse'});assert.equal(input.left,1);left.emit('pointerup',6,{pointerType:'mouse'});
 }finally{off();releaseAll();globalThis.document=old;}
});
test('V236 old CNG save retains its energy and switching vehicles keeps independent gas and electric reserves',()=>{
 const d={career:{active:'cng',owned:['rickshaw','cng']},condition:75,battery:38};
 normalizeBusiness160(d,true);assert.equal(d.business160.personal.gas236,38);leaveCar160(d,'rickshaw');
 d.battery=71;leaveCar160(d,'cng');assert.equal(d.battery,38);
 d.battery=21;syncPersonal160(d);leaveCar160(d,'rickshaw');assert.equal(d.battery,71);
 leaveCar160(d,'cng');assert.equal(d.battery,21);
 assert.equal(fuelLabels236('cng').hud,'GAS');assert.equal(fuelLabels236('rickshaw').hud,'CHARGE');
 assert(consumption236('cng',.5,1)>0);assert(consumption236('cng',0,1)>0);assert.equal(consumption236('rickshaw',0,1),0);
 const q=chargeQuote(21,70,200);assert(refillSeconds236('cng',q)<refillSeconds236('rickshaw',q));assert.equal(q.target,70);
});
test('V236 transparent CNG windshield framing maintains geometry in portrait and landscape',()=>{
 const c=buildCabin218('cng'),r=buildCabin218('rickshaw');
 try{for(const aspect of [.45,1.9]){fitCabin218(c,aspect,62);fitCabin218(r,aspect,62);assert.equal(c.scale.x/c.scale.y,r.scale.x/r.scale.y);assert(c.children[1].material.opacity<.6);assert(c.children[2].material.opacity<.6);assert.equal(r.children[1].material.opacity,1);}}
 finally{disposeCabin218(c);disposeCabin218(r);}
});
test('V236 faster traffic can yield ahead but refuses occupied or opposite lanes',()=>{
 const p={x:-4.5,z:0,yaw:0,speed:9,width:1.35,length:2.35};
 const v={type:'veh',kind:'car',dir:-1,x:-4.5,z:-30,speed:8,w:1.8,l:4.2};
 assert([-7.5,-1.5].includes(hornLane(v,[v],p,50)));
 assert.equal(hornLane(v,[v,{...v,x:-7.5},{...v,x:-1.5}],p,50),null);
 assert.equal(hornLane(v,[v],p,4),null);
 assert.equal(hornLane({...v,dir:1},[],p,50),null);
});
test('V236 stationary walkers stop advancing gait and lateral avoidance keeps facing stable',()=>{
 const a={heading136:.7,gait136:1,phase136:1};const first=walkerMotion136(a,.05,.04,0);assert.equal(first.heading,.7);
 const phase=first.phase;
 for(let i=0;i<80;i++)walkerMotion136(a,.025,.0001,0);
 assert.equal(a.phase136,phase);assert(a.gait136<.001);assert.equal(a.heading136,.7);
});
test('V236 home wallet disclaimer uses selected language, source HUD uses guard and a gas-specific label',async()=>{
 const old=globalThis.localStorage;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 try{const {Store}=await import('../src/core/state.js'),d=new Store().data;d.career.active='cng';d.settings.language='bn';assert.match(screens.menu({d}),/এই টাকা আসল টাকা নয়, গেমের ব্যালান্স মাত্র/);
 d.settings.language='en';const s=screens.menu({d});assert.match(s,/Not real money — game balance only/);assert.match(s,/Gas 100%/);}
 finally{globalThis.localStorage=old;}
 assert.match(fs.readFileSync('src/game/driveGame.js','utf8'),/!this\.hudEl\.inert,45\)/);
});
