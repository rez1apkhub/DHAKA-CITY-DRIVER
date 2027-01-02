import {InputTimeline232} from './input232.js';
export const inputTimeline232=new InputTimeline232();
// Multiple keys/fingers may hold the same action; releasing one must not release the other.
export const input={left:0,right:0,gas:0,brake:0,rev:0,horn:0,turbo:0};
const held=Object.fromEntries(Object.keys(input).map(k=>[k,new Set()]));
const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'rev',KeyS:'rev',KeyC:'cam',ShiftLeft:'turbo',ShiftRight:'turbo',Space:'brake',KeyH:'horn'};
// A full press/release between two slow rendered frames must still be
// recognized once. Never latch a held button or replay a stale reversal.
const unseen223={left:false,right:false};let tap223=0;
const touchResets224=new Set();
const clock233=()=>globalThis.performance?.now?.()??Date.now();
// DOM event timestamps preserve real finger-hold duration even if a busy
// frame delays delivery. Normalize older epoch-based event timestamps.
export function eventTime233(event,now=clock233(),origin=globalThis.performance?.timeOrigin??Date.now()-now){
 const raw=Number(event?.timeStamp);
 if(!Number.isFinite(raw)||raw<=0)return now;
 const t=raw>1e12?raw-origin:raw;
 return t<0||now-t>5000?now:Math.min(now,t);
}
export function setControl(k,id,active,cancelled=false,at=clock233()){
 if(!held[k])return;
 const steering=k==='left'||k==='right',was=held[k].size>0;
 if(active)held[k].add(id);else held[k].delete(id);
 const has=held[k].size>0;input[k]=Number(has);
 if(steering){const time=Math.max(inputTimeline232.last??-Infinity,at);if(cancelled)inputTimeline232.clear(time);inputTimeline232.change(input.left-input.right,time);}
 if(steering&&active&&!was&&has){unseen223[k]=true;tap223=0;if(input.left&&input.right)unseen223.left=unseen223.right=false;}
 if(steering&&!active&&was&&!has){if(cancelled){tap223=0;}else if(unseen223[k]&&!input.left&&!input.right)tap223=k==='left'?1:-1;unseen223[k]=false;}
}
// Steering wheel is analog, with keyboard preference and a single active pointer.
export const normalizeSteering82=mode=>mode==='wheel'?'wheel':'arrows';
export const WHEEL_LIMIT82=120;
let wheelAngle82=0, resetWheel82=null;
export const wheelDemand82=()=>wheelAngle82===0?0:-wheelAngle82/WHEEL_LIMIT82;
export function steeringDemand82(){return input.left||input.right?input.left-input.right:wheelDemand82();}
export function steeringDemand223(dt){
 if(input.left||input.right){unseen223.left=unseen223.right=false;tap223=0;return steeringDemand82();}
 const wheel=wheelDemand82();if(wheel){tap223=0;return wheel;}
 const tap=tap223;tap223=0;
 return tap*Math.min(1,.035/Math.max(.001,dt||.035));
}
export const wheelDelta82=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))*180/Math.PI;
export function wheelAngleAfter82(angle,from,to){return Math.max(-WHEEL_LIMIT82,Math.min(WHEEL_LIMIT82,angle+wheelDelta82(from,to)));}
export function bindWheel82(root){
 const ring=root.querySelector('[data-wheel82]');if(!ring?.addEventListener)return ()=>{};
 resetWheel82?.();
 let pointer=null,last=null;
 const render=()=>{ring.style.setProperty('--wheel-angle',Math.round(wheelAngle82*100)/100+'deg');ring.classList.toggle('dragging82',pointer!==null);};
 const angle=e=>{const b=ring.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;return Math.hypot(x,y)<Math.min(b.width,b.height)*.20?null:Math.atan2(y,x);};
 const reset=()=>{const id=pointer;pointer=null;last=null;wheelAngle82=0;render();if(id!==null)try{if(ring.hasPointerCapture(id))ring.releasePointerCapture(id);}catch(_){}};
 const down=e=>{if(pointer!==null||normalizeSteering82(root.dataset.steering)!=='wheel'||(e.button!==undefined&&e.button!==0))return;const a=angle(e);if(a===null)return;e.preventDefault();pointer=e.pointerId;last=a;wheelAngle82=0;try{ring.setPointerCapture(pointer);}catch(_){}render();};
 const move=e=>{if(e.pointerId!==pointer)return;e.preventDefault();const a=angle(e);if(a!==null&&last!==null)wheelAngle82=wheelAngleAfter82(wheelAngle82,last,a);last=a;render();};
 const up=e=>{if(e.pointerId!==pointer)return;e.preventDefault();reset();};
 const menu=e=>e.preventDefault();
 const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,contextmenu:menu};
 for(const [type,fn] of Object.entries(handlers))ring.addEventListener(type,fn);
 resetWheel82=reset;reset();
 return ()=>{if(resetWheel82===reset){reset();resetWheel82=null;}for(const [type,fn] of Object.entries(handlers))ring.removeEventListener(type,fn);};
}
export function haptic117(root,ms=18){if(root.dataset?.vibration==='off')return false;try{return globalThis.navigator?.vibrate?.(ms)===true;}catch(_){return false;}}
let bound=false;
export function bindKeyboard(onPause,canControl=()=>true,canDrive=canControl){
 if(bound)return;bound=true;
 addEventListener('keydown',e=>{
  if(!canControl())return;
  if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)onPause?.();return;}
  const k=KEYS[e.code];if(k==='cam'){if(!e.repeat)document.getElementById('h-cam')?.click();return;}
  if(k&&canDrive()){if(!e.repeat)setControl(k,'key:'+e.code,true,false,eventTime233(e));if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();}
 });
 addEventListener('keyup',e=>setControl(KEYS[e.code],'key:'+e.code,false,false,eventTime233(e)));
 addEventListener('blur',releaseAll);
 addEventListener('pagehide',releaseAll);
 globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.hidden)releaseAll();});
}
export function releaseAll(){inputTimeline232.clear(globalThis.performance?.now?.()??Date.now());for(const reset of touchResets224)reset();resetWheel82?.();wheelAngle82=0;tap223=0;unseen223.left=unseen223.right=false;for(const k in input){held[k].clear();input[k]=0;}globalThis.document?.querySelectorAll('[data-ctl].on').forEach(b=>b.classList.remove('on'));}
export function bindTouch(root,canDrive=()=>true,steerGuardMs=0){
 // Delegate haptics for dynamically inserted HUD buttons. First attempt on
 // press, then fall back on pointerup when Android grants activation only then.
 if(root.addEventListener&&!root.__haptic119){
  root.__haptic119=true;const pressed=new Set();root.__clearHaptic224=()=>pressed.clear();
  const pulse=e=>{const b=e.target?.closest?.('button,[role="button"]');return b&&!b.disabled&&!b.hidden&&haptic117(root,['brake','horn','turbo'].includes(b.dataset?.ctl)?28:18);};
  root.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&pulse(e))pressed.add(e.pointerId);},true);
  root.addEventListener('pointerup',e=>{const done=pressed.delete(e.pointerId);if(e.pointerType!=='mouse'&&!done)pulse(e);},true);
  root.addEventListener('pointercancel',e=>pressed.delete(e.pointerId),true);
  root.addEventListener('click',e=>{if(e.detail===0)pulse(e);},true);
 }

 // Track one owner per finger. Pointer capture stays on the pressed
 // element; a deliberate slide over the opposite arrow transfers only
 // that finger, not accelerator, brake or turbo.
 const buttons=Array.from(root.querySelectorAll('[data-ctl]'));
 const active=new Map(),listeners=[];
 const steer=b=>b?.dataset?.ctl==='left'||b?.dataset?.ctl==='right';
 const sync=btn=>btn.classList.toggle('on',[...active.values()].some(v=>v.btn===btn&&v.started));
 const arm=(id,v,at)=>{if(active.get(id)!==v||v.started||!canDrive())return;v.started=true;setControl(v.btn.dataset.ctl,'pointer:'+id,true,false,at);sync(v.btn);};
 const finish=(id,cancel=false,at=clock233())=>{
  const v=active.get(id);if(!v)return;
  if(v.timer)clearTimeout(v.timer);
  if(!v.started&&!cancel&&at-v.downAt>=v.guard)arm(id,v,v.downAt+v.guard);
  active.delete(id);if(v.started)setControl(v.btn.dataset.ctl,'pointer:'+id,false,cancel,at);sync(v.btn);
  try{if(cancel&&v.capture.hasPointerCapture?.(id))v.capture.releasePointerCapture(id);}catch(_){}
 };
 const reset=()=>{for(const id of [...active.keys()])finish(id,true);root.__clearHaptic224?.();};
 const listen=(target,type,fn,capture=false)=>{target?.addEventListener?.(type,fn,capture);listeners.push([target,type,fn,capture]);};
 for(const btn of buttons){
  const down=e=>{
   if(!canDrive()||btn.disabled||(e.button!==undefined&&e.button!==0)||active.has(e.pointerId))return;
   e.preventDefault();const k=btn.dataset.ctl;
   if(e.pointerType==='mouse')haptic117(root,['brake','horn','turbo'].includes(k)?28:18);
   const downAt=eventTime233(e),guard=steer(btn)&&e.pointerType!=='mouse'?steerGuardMs:0;
   const v={btn,capture:btn,downAt,guard,started:false,timer:null};active.set(e.pointerId,v);
   if(guard>0)v.timer=setTimeout(()=>arm(e.pointerId,v,downAt+guard),Math.max(0,downAt+guard-clock233()));else arm(e.pointerId,v,downAt);
   try{btn.setPointerCapture(e.pointerId);}catch(_){}
  };
  const move=e=>{
   const v=active.get(e.pointerId);if(!v||v.capture!==btn)return;
   if(!canDrive()){finish(e.pointerId,true,eventTime233(e));return;}
   if(!steer(v.btn)||e.pointerType==='mouse')return;
   const next=globalThis.document?.elementFromPoint?.(e.clientX,e.clientY)?.closest?.('[data-ctl]');
   if(steerGuardMs&&!v.started&&next!==v.btn){finish(e.pointerId,true,eventTime233(e));return;}
   if(steerGuardMs&&v.started&&!steer(next)){finish(e.pointerId,true,eventTime233(e));return;}
   if(!steer(next)||next===v.btn||!buttons.includes(next)||next.disabled)return;
   if(steerGuardMs&&next.getBoundingClientRect){const r=next.getBoundingClientRect(),inset=Math.min(6,r.width*.12);if(e.clientX<r.left+inset||e.clientX>r.right-inset||e.clientY<r.top+inset||e.clientY>r.bottom-inset)return;}
   e.preventDefault();const old=v.btn;setControl(old.dataset.ctl,'pointer:'+e.pointerId,false,true,eventTime233(e));
   v.btn=next;setControl(next.dataset.ctl,'pointer:'+e.pointerId,true,false,eventTime233(e));sync(old);sync(next);
  };
  listen(btn,'pointerdown',down);listen(btn,'pointermove',move);
  listen(btn,'pointerup',e=>{if(active.has(e.pointerId)){e.preventDefault();finish(e.pointerId,false,eventTime233(e));}});
  for(const type of ['pointercancel','lostpointercapture'])listen(btn,type,e=>finish(e.pointerId,true,eventTime233(e)));
  listen(btn,'contextmenu',e=>e.preventDefault());
 }
 if(buttons.length){
  // Capture failure and pointer-up outside the HUD must never latch a pedal.
  listen(globalThis.document,'pointerup',e=>finish(e.pointerId,false,eventTime233(e)),true);
  listen(globalThis.document,'pointercancel',e=>finish(e.pointerId,true,eventTime233(e)),true);
  touchResets224.add(reset);
 }
 return ()=>{reset();touchResets224.delete(reset);for(const [t,type,fn,capture] of listeners)t?.removeEventListener?.(type,fn,capture);};
}
