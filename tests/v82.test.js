import test from 'node:test';import assert from 'node:assert/strict';
import {input,releaseAll,setControl,bindTouch,bindWheel82,steeringDemand82,wheelDemand82,wheelAngleAfter82,wheelDelta82,normalizeSteering82} from '../src/core/controls.js';
import {screens} from '../src/ui/screens.js';
const rad=d=>d*Math.PI/180;
function target(ctl){
 const events=new Map(),active=new Set(),style=new Map();let capture=null;
 return {dataset:{ctl},style:Object.assign(style,{setProperty:(k,v)=>style.set(k,v)}),classList:{add:k=>active.add(k),remove:k=>active.delete(k),toggle:(k,v)=>v?active.add(k):active.delete(k)},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener:(k,f)=>events.set(k,f),removeEventListener:(k)=>events.delete(k),setPointerCapture:id=>capture=id,hasPointerCapture:id=>capture===id,releasePointerCapture:id=>{capture=null;events.get('lostpointercapture')?.({pointerId:id,preventDefault(){}});},fire:(k,id,deg=0,r=44)=>events.get(k)?.({pointerId:id,button:0,clientX:50+r*Math.cos(rad(deg)),clientY:50+r*Math.sin(rad(deg)),preventDefault(){}}),events,active};
}
test('V82 angular rotation wraps correctly and is proportional, limited to ±120°',()=>{
 assert.ok(Math.abs(wheelDelta82(rad(170),rad(-170))-20)<1e-8);
 assert.equal(wheelAngleAfter82(110,0,rad(90)),120);
 assert.equal(wheelAngleAfter82(-110,0,rad(-90)),-120);
 assert.equal(normalizeSteering82('wheel'),'wheel');assert.equal(normalizeSteering82('unknown'),'arrows');
});
test('V82 wheel gesture, dead zone, recenter, second finger horn and accelerator independence',()=>{
 const ring=target(),horn=target('horn'),gas=target('gas'),root={dataset:{steering:'wheel'},querySelector:()=>ring,querySelectorAll:()=>[horn,gas]};
 const cleanup=bindWheel82(root);bindTouch(root);
 try{
 ring.fire('pointerdown',1,-90);ring.fire('pointermove',1,-30);assert.ok(Math.abs(wheelDemand82()+.5)<1e-8);assert.equal(ring.style.get('--wheel-angle'),'60deg');
 horn.fire('pointerdown',2);gas.fire('pointerdown',3);assert.equal(input.horn,1);assert.equal(input.gas,1);ring.fire('pointermove',2,100);assert.ok(Math.abs(wheelDemand82()+.5)<1e-8);
 horn.fire('pointerup',2);assert.equal(input.horn,0);assert.equal(input.gas,1);assert.ok(Math.abs(steeringDemand82()+.5)<1e-8);
 setControl('left','key:ArrowLeft',true);assert.equal(steeringDemand82(),1);setControl('left','key:ArrowLeft',false);
 ring.fire('pointermove',1,0,0);ring.fire('pointermove',1,150);assert.ok(Math.abs(wheelDemand82()+.5)<1e-8);
 ring.fire('pointerup',1);assert.equal(wheelDemand82(),0);assert.equal(ring.style.get('--wheel-angle'),'0deg');assert.equal(input.gas,1);
 ring.fire('pointerdown',5,-90);ring.fire('pointermove',5,-150);assert.ok(wheelDemand82()>.49);
 releaseAll();assert.equal(wheelDemand82(),0);assert.equal(input.gas,0);ring.fire('pointermove',5,90);assert.equal(wheelDemand82(),0);
 root.dataset.steering='arrows';ring.fire('pointerdown',6,-90);ring.fire('pointermove',6,0);assert.equal(wheelDemand82(),0);
 root.dataset.steering='wheel';ring.fire('pointerdown',7,-90);ring.fire('pointermove',7,0);ring.fire('pointercancel',7);assert.equal(wheelDemand82(),0);
 }finally{cleanup();releaseAll();}
 assert.equal(ring.events.size,0);
});
test('V82 pause offers both control types and retains the selected option',()=>{
 const html=screens.pause({app:{data:{settings:{sound:true,steeringMode:'wheel'}}}});
 assert.match(html,/value="wheel" selected/);assert.match(html,/value="arrows"/);assert.match(html,/setSteeringMode82/);
});
test('V82 saved preference migrates old saves and round-trips with wallet intact',async()=>{
 let saved=JSON.stringify({wallet:1234,settings:{quality:'high'}});const old=globalThis.localStorage;
 globalThis.localStorage={getItem:()=>saved,setItem:(_k,v)=>{saved=v;}};
 try{const {Store}=await import('../src/core/state.js');const a=new Store();assert.equal(a.data.settings.steeringMode,'arrows');assert.equal(a.data.wallet,1234);
 a.data.settings.steeringMode='wheel';a.save();const b=new Store();assert.equal(b.data.settings.steeringMode,'wheel');assert.equal(b.data.wallet,1234);
 }finally{globalThis.localStorage=old;}
});
