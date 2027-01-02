import test from 'node:test';
import assert from 'node:assert/strict';
import {bindTouch,bindKeyboard,input,releaseAll,steeringDemand223} from '../src/core/controls.js';
import {chaseHeading225,chaseBack218} from '../src/core/chase218.js';
import {overlap} from '../src/core/physics50.js';


function element(ctl){
 const events=new Map(),css=new Set(),captures=new Set();
 return {dataset:{ctl},events,css,captures,style:{},classList:{
  add:k=>css.add(k),remove:k=>css.delete(k),toggle:(k,v)=>v?css.add(k):css.delete(k)},
  addEventListener:(t,f)=>{if(!events.has(t))events.set(t,new Set());events.get(t).add(f);},
  removeEventListener:(t,f)=>events.get(t)?.delete(f),
  setPointerCapture:i=>captures.add(i),hasPointerCapture:i=>captures.has(i),releasePointerCapture:i=>captures.delete(i),
  closest:()=>null,
  emit(t,id,more={}){for(const f of [...events.get(t)??[]])f({pointerId:id,pointerType:'touch',button:0,preventDefault(){},...more});if(t==='pointerup'||t==='pointercancel'||t==='lostpointercapture')captures.delete(id);}
 };
}
test('V224 pointer cancel or lost capture never queues a phantom steering tap',()=>{
 const old=globalThis.document,left=element('left'),right=element('right'),root=element(),doc=element();
 root.querySelectorAll=()=>[left,right];doc.querySelectorAll=()=>[];
 globalThis.document=doc;let unbind;
 try{
  unbind=bindTouch(root);
  for(const event of ['pointercancel','lostpointercapture']){
   left.emit('pointerdown',1);assert.equal(input.left,1);
   left.emit(event,1);assert.equal(input.left,0);assert.equal(steeringDemand223(.05),0);assert(!left.css.has('on'));
  }
  right.emit('pointerdown',7);doc.emit('pointerup',7);right.captures.delete(7);
  assert(steeringDemand223(.05)<-.6);assert.equal(steeringDemand223(.05),0);
  left.emit('pointerdown',3);releaseAll();assert(!left.captures.size);assert(!left.css.has('on'));left.emit('pointerup',3);assert.equal(steeringDemand223(.05),0);
 }finally{unbind?.();releaseAll();globalThis.document=old;}
});
test('V224 sliding between steering arrows transfers the captured finger without disturbing turbo and accelerator',()=>{
 const old=globalThis.document,left=element('left'),right=element('right'),boost=element('turbo'),gas=element('gas'),root=element(),doc=element();
 root.querySelectorAll=()=>[left,right,boost,gas];doc.querySelectorAll=()=>[];doc.elementFromPoint=()=>({closest:()=>right});
 globalThis.document=doc;let unbind;
 try{
  unbind=bindTouch(root);
  left.emit('pointerdown',1);gas.emit('pointerdown',2);boost.emit('pointerdown',3);
  assert.equal(steeringDemand223(.033),1);
  left.emit('pointermove',1);assert.equal(input.left,0);assert.equal(input.right,1);assert.equal(input.gas,1);assert.equal(input.turbo,1);
  assert(right.css.has('on')&&!left.css.has('on'));assert.equal(steeringDemand223(.033),-1);
  left.emit('pointerup',1);assert.equal(steeringDemand223(.033),0);assert.equal(input.turbo,1);
  unbind();assert.equal(input.gas,0);assert.equal(input.turbo,0);assert.equal(doc.events.get('pointerup').size,0);
 }finally{unbind?.();releaseAll();globalThis.document=old;}
});
test('V224 inactive controls and non-primary mouse buttons cannot latch game input',()=>{
 const old=globalThis.document,left=element('left'),root=element(),doc=element();root.querySelectorAll=()=>[left];doc.querySelectorAll=()=>[];globalThis.document=doc;
 let can=false,unbind;
 try{unbind=bindTouch(root,()=>can);left.emit('pointerdown',1);assert.equal(input.left,0);
  can=true;left.emit('pointerdown',2,{pointerType:'mouse',button:2});assert.equal(input.left,0);
  left.emit('pointerdown',3);can=false;left.emit('pointermove',3);assert.equal(input.left,0);assert.equal(steeringDemand223(.05),0);
 }finally{unbind?.();releaseAll();globalThis.document=old;}
});
test('V225 world-space chase heading follows shortest arc, keeps fixed chase distance and is cadence independent',()=>{
 const start=3.1,end=-3.1,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let a=chaseHeading225(start,end,.2),b=start;
 for(let i=0;i<12;i++)b=chaseHeading225(b,end,.2/12);
 assert(Math.abs(wrap(a-b))<1e-9);assert(Math.abs(wrap(a-start))<.09);
 assert.equal(chaseHeading225(undefined,2.3,.01),2.3);
 assert(Math.abs(chaseHeading225(a,-1.2,.1,true)+1.2)<1e-12);
 assert(Math.abs(Math.hypot(Math.sin(a)*chaseBack218,Math.cos(a)*chaseBack218)-chaseBack218)<1e-10);
});
test('V226 conservative collision broad phase matches original oriented SAT for 20000 random rotated and elevated boxes',()=>{
 let seed=226;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const old=(a,b)=>{
  if(a.y+a.h<=b.y||b.y+b.h<=a.y)return false;
  const ac=Math.cos(a.yaw),as=Math.sin(a.yaw),bc=Math.cos(b.yaw),bs=Math.sin(b.yaw);
  const dx=a.x-b.x,dz=a.z-b.z,c=Math.abs(ac*bc+as*bs),q=Math.abs(ac*bs-as*bc),aw=a.w/2,al=a.l/2,bw=b.w/2,bl=b.l/2;
  return !(Math.abs(dx*ac-dz*as)>=Math.abs(ac*ac+as*as)*aw+c*bw+q*bl||Math.abs(dx*as+dz*ac)>=Math.abs(ac*ac+as*as)*al+q*bw+c*bl||Math.abs(dx*bc-dz*bs)>=c*aw+q*al+Math.abs(bc*bc+bs*bs)*bw||Math.abs(dx*bs+dz*bc)>=q*aw+c*al+Math.abs(bc*bc+bs*bs)*bl);
 };
 const pose=()=>({x:rand()*20-10,z:rand()*20-10,y:rand()*6,yaw:rand()*Math.PI*2,w:.4+rand()*3,l:.5+rand()*12,h:1+rand()*3});
 for(let i=0;i<20000;i++){const a=pose(),b=pose();assert.equal(overlap(a,b),old(a,b));}
});
test('V226 fast driving readout avoids redundant layout/route work and shows boost changes immediately',async()=>{
 const prior=globalThis.localStorage;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 let DriveGame;try{({DriveGame}=await import('../src/game/driveGame.js'));}finally{globalThis.localStorage=prior;}
 const speed={textContent:'0',parentElement:element()},turbo=element(),state={textContent:''};
 let changes=0;turbo.setAttribute=()=>changes++;
 const g={p:{speed:12,z:40,x:-6,yaw:0},battery:75,condition:100,phase:'drive',elapsed:0,refs:{speed},turboActive:true,$:id=>id==='h-turbo'?turbo:state};
 DriveGame.prototype.updateDriveReadout226.call(g);assert.equal(speed.textContent,'43');assert.equal(state.textContent,'BOOST');assert.equal(changes,1);
 g.p.speed=14;DriveGame.prototype.updateDriveReadout226.call(g);assert.equal(speed.textContent,'50');assert.equal(changes,1);
 g.turboActive=false;g.condition=10;DriveGame.prototype.updateDriveReadout226.call(g);assert.equal(state.textContent,'WAIT');assert(turbo.css.has('unavailable'));
});

test('V224 long-session/relaunch control lifecycle: 1000 attach, cancel, slide and dispose cycles leave no capture or document listeners',()=>{
 const old=globalThis.document,doc=element();doc.querySelectorAll=()=>[];globalThis.document=doc;
 try{
  for(let i=0;i<1000;i++){
   const root=element(),left=element('left'),right=element('right'),gas=element('gas');
   root.querySelectorAll=()=>[left,right,gas];doc.elementFromPoint=()=>({closest:()=>right});
   const dispose=bindTouch(root);
   left.emit('pointerdown',1);gas.emit('pointerdown',2);left.emit('pointermove',1);
   assert.equal(steeringDemand223(.033),-1);
   if(i%2===0)releaseAll();else doc.emit('pointercancel',1);
   dispose();
   assert.equal(input.left+input.right+input.gas,0);
   assert.equal(steeringDemand223(.033),0);
   assert.equal(doc.events.get('pointerup').size,0);assert.equal(doc.events.get('pointercancel').size,0);
   assert.equal(left.captures.size+right.captures.size+gas.captures.size,0);
  }
 }finally{releaseAll();globalThis.document=old;}
});
test('V224 keyboard pause remains available during charging, movement is gated outside live driving',()=>{
 const old=globalThis.addEventListener,doc=globalThis.document,events=new Map();globalThis.addEventListener=(k,f)=>events.set(k,f);globalThis.document={addEventListener(){},querySelectorAll:()=>[]};
 let active=true,driving=false,pauses=0;
 const key=(code,repeat=false)=>events.get('keydown')({code,repeat,preventDefault(){}});
 try{
  bindKeyboard(()=>pauses++,()=>active,()=>driving);
  key('KeyW');assert.equal(input.gas,0);key('Escape');assert.equal(pauses,1);
  driving=true;key('KeyW');assert.equal(input.gas,1);
  releaseAll();key('KeyW',true);assert.equal(input.gas,0);
  active=false;key('Escape');assert.equal(pauses,1);key('KeyW');assert.equal(input.gas,0);
 }finally{releaseAll();globalThis.addEventListener=old;globalThis.document=doc;}
});
