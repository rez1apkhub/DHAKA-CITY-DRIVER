import {resolution89} from './render75.js';
import {simulationSteps57} from './physics50.js';

// Keep desktop policy unchanged. Mobile spends more of its budget on visible sharpness.
export function resolution101(opts){
 if(opts.desktop)return resolution89(opts);
 const {width=1,height=1,dpr=1,quality='medium',scale=1,maxTexture=4096}=opts;
 const w=Math.max(1,width),h=Math.max(1,height);
 const cap=({low:1.15,medium:1.75,high:2,ultra:2.35})[quality]??1.75;
 const wanted=Math.min(Math.max(1,dpr),cap);
 return Math.max(.1,Math.min(wanted*Math.max(.58,Math.min(1,scale)),Math.sqrt(3_000_000/(w*h)),maxTexture/w,maxTexture/h));
}
export function frameSeconds101(seconds,mobile){
 return Math.max(0,Math.min(mobile?.25:.12,Number.isFinite(seconds)?seconds:0));
}
export function simulationSteps101(seconds,mobile){
 if(!mobile)return simulationSteps57(seconds);
 const total=frameSeconds101(seconds,true),n=Math.max(1,Math.ceil(total/(1/30)));
 return {total,n,dt:total/n};
}
export function cockpitFit101(aspect,mobile){
 if(!mobile)return {x:Math.min(1,aspect*.82),y:1,z:1,offset:0};
 const s=Math.min(1,Math.max(.28,aspect*.82));
 // Scale uniformly rather than stretching the instrument text in portrait.
 return {x:s,y:s,z:1,offset:-.1*(1-s)};
}
export async function rotate101({landscape,orientation,root,fullscreen,notify}){
 const target=landscape?'portrait-primary':'landscape-primary';
 if(typeof orientation?.lock!=='function'){notify('Auto-rotate চালু করে ফোন ঘোরান');return false;}
 try{
  // Fullscreen is often necessary in a regular browser. A standalone PWA may permit lock directly.
  if(!fullscreen){
   const request=root?.requestFullscreen??root?.webkitRequestFullscreen;
   if(typeof request==='function'){try{await request.call(root);}catch{}}
  }
  try{await orientation.lock(target);}catch(first){
   // Some browsers accept the generic orientation but reject the primary variant.
   await orientation.lock(landscape?'portrait':'landscape');
  }return true;
 }catch{notify('Auto-rotate চালু করে ফোন ঘোরান');return false;}
}
