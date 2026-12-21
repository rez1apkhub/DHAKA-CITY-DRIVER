// Multiple keys/fingers may hold the same action; releasing one must not release the other.
export const input={left:0,right:0,gas:0,brake:0,rev:0,horn:0,turbo:0};
const held=Object.fromEntries(Object.keys(input).map(k=>[k,new Set()]));
const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'rev',KeyS:'rev',KeyC:'cam',ShiftLeft:'turbo',ShiftRight:'turbo',Space:'brake',KeyH:'horn'};
export function setControl(k,id,active){if(!held[k])return;if(active)held[k].add(id);else held[k].delete(id);input[k]=Number(held[k].size>0);}
let bound=false;
export function bindKeyboard(onPause){
 if(bound)return;bound=true;
 addEventListener('keydown',e=>{
  if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)onPause?.();return;}
  const k=KEYS[e.code];if(k==='cam'){if(!e.repeat)document.getElementById('h-cam')?.click();return;}
  if(k){if(!e.repeat)setControl(k,'key:'+e.code,true);if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();}
 });
 addEventListener('keyup',e=>setControl(KEYS[e.code],'key:'+e.code,false));
 addEventListener('blur',releaseAll);
}
export function releaseAll(){for(const k in input){held[k].clear();input[k]=0;}globalThis.document?.querySelectorAll('[data-ctl].on').forEach(b=>b.classList.remove('on'));}
export function bindTouch(root){
 root.querySelectorAll('[data-ctl]').forEach(btn=>{
  const k=btn.dataset.ctl, fingers=new Set();
  const down=e=>{e.preventDefault();fingers.add(e.pointerId);setControl(k,'pointer:'+e.pointerId,true);btn.classList.add('on');try{btn.setPointerCapture(e.pointerId);}catch(_){}};
  const up=e=>{e.preventDefault();fingers.delete(e.pointerId);setControl(k,'pointer:'+e.pointerId,false);if(!input[k]||!fingers.size)btn.classList.remove('on');};
  btn.addEventListener('pointerdown',down);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,up);
  btn.addEventListener('contextmenu',e=>e.preventDefault());
 });
}
