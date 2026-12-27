// Multiple keys/fingers may hold the same action; releasing one must not release the other.
export const input={left:0,right:0,gas:0,brake:0,rev:0,horn:0,turbo:0};
const held=Object.fromEntries(Object.keys(input).map(k=>[k,new Set()]));
const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'rev',KeyS:'rev',KeyC:'cam',ShiftLeft:'turbo',ShiftRight:'turbo',Space:'brake',KeyH:'horn'};
export function setControl(k,id,active){if(!held[k])return;if(active)held[k].add(id);else held[k].delete(id);input[k]=Number(held[k].size>0);}
// Steering wheel is analog, with keyboard preference and a single active pointer.
export const normalizeSteering82=mode=>mode==='wheel'?'wheel':'arrows';
export const WHEEL_LIMIT82=120;
let wheelAngle82=0, resetWheel82=null;
export const wheelDemand82=()=>wheelAngle82===0?0:-wheelAngle82/WHEEL_LIMIT82;
export function steeringDemand82(){return input.left||input.right?input.left-input.right:wheelDemand82();}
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
export function bindKeyboard(onPause,canControl=()=>true){
 if(bound)return;bound=true;
 addEventListener('keydown',e=>{
  if(!canControl())return;
  if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)onPause?.();return;}
  const k=KEYS[e.code];if(k==='cam'){if(!e.repeat)document.getElementById('h-cam')?.click();return;}
  if(k){if(!e.repeat)setControl(k,'key:'+e.code,true);if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();}
 });
 addEventListener('keyup',e=>setControl(KEYS[e.code],'key:'+e.code,false));
 addEventListener('blur',releaseAll);
 addEventListener('pagehide',releaseAll);
 globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.hidden)releaseAll();});
}
export function releaseAll(){resetWheel82?.();wheelAngle82=0;for(const k in input){held[k].clear();input[k]=0;}globalThis.document?.querySelectorAll('[data-ctl].on').forEach(b=>b.classList.remove('on'));}
export function bindTouch(root){
 // Delegate haptics for dynamically inserted HUD buttons. First attempt on
 // press, then fall back on pointerup when Android grants activation only then.
 if(root.addEventListener&&!root.__haptic119){
  root.__haptic119=true;const pressed=new Set();
  const pulse=e=>{const b=e.target?.closest?.('button,[role="button"]');return b&&!b.disabled&&!b.hidden&&haptic117(root,['brake','horn','turbo'].includes(b.dataset?.ctl)?28:18);};
  root.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&pulse(e))pressed.add(e.pointerId);},true);
  root.addEventListener('pointerup',e=>{const done=pressed.delete(e.pointerId);if(e.pointerType!=='mouse'&&!done)pulse(e);},true);
  root.addEventListener('pointercancel',e=>pressed.delete(e.pointerId),true);
  root.addEventListener('click',e=>{if(e.detail===0)pulse(e);},true);
 }

 root.querySelectorAll('[data-ctl]').forEach(btn=>{
  const k=btn.dataset.ctl, fingers=new Set();
  const down=e=>{e.preventDefault();if(!fingers.size&&e.pointerType!=='touch')haptic117(root,['brake','horn','turbo'].includes(k)?28:18);fingers.add(e.pointerId);setControl(k,'pointer:'+e.pointerId,true);btn.classList.add('on');try{btn.setPointerCapture(e.pointerId);}catch(_){}};
  const up=e=>{e.preventDefault();fingers.delete(e.pointerId);setControl(k,'pointer:'+e.pointerId,false);if(!input[k]||!fingers.size)btn.classList.remove('on');};
  btn.addEventListener('pointerdown',down);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,up);
  btn.addEventListener('contextmenu',e=>e.preventDefault());
 });
}
