import {deviceProfile168,renderResolution168} from './performance168.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=x=>Math.round(x*100)/100;
export function gpuName173(gl){
 try{const ext=gl.getExtension('WEBGL_debug_renderer_info');return String((ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))||gl.getParameter(gl.RENDERER)||'');}catch{return '';}
}
export function deviceProfile173(hints={}){
 const profile=deviceProfile168(hints);
 // Renderer classification is only a startup hint, never a RAM-based guarantee.
 const weak=/Mali[- ]?G(?:31|51|52)\b|PowerVR.*(?:GE|SGX)|Adreno\s*\(?(?:[345]\d\d|610)\b|SwiftShader|llvmpipe|software raster/i.test(hints.renderer??'');
 if(profile.mobile&&(weak||profile.tier==='compact'))return {...profile,tier:'compact',quality:'low',scale:.36,fps:30,mode:1};
 return {...profile,mode:0};
}
export function renderResolution173(o={}){
 const base=renderResolution168(o);
 if(!o.mobile||!o.mode||o.showroom)return base;
 const area=o.mode===2?380000:800000,cap=o.mode===2?1.15:1.65;
 const target=Math.min(renderResolution168({...o,pixelScale:1}),cap,Math.sqrt(area/(Math.max(1,o.width)*Math.max(1,o.height))));
 const wanted=o.mode===2?target*clamp(o.pixelScale??1,.60,1):target;
 return Math.min(base,target,Math.max(Math.min(target,.65),Math.floor(wanted*20+1e-8)/20));
}
export class PerformanceGovernor173{
 constructor(profile,learned){this.configure(profile,learned);}
 configure(profile,learned){
  this.profile=profile;this.mode=Math.max(profile.mode??0,learned?.mode??0);this.scale=clamp(learned?.scale??profile.scale,.28,1);
  if(this.mode===1)this.scale=Math.min(this.scale,.36);
  if(this.mode===2)this.scale=Math.min(this.scale,.30);
  this.pixelScale=1;this.fpsCap=30;this.fpsCap=learned?.fpsCap===20?20:profile.fps===60&&!this.mode?Infinity:30;
  this.emergency=this.mode===2;this.calibrated=false;this.resetWindow();
 }
 resetWindow(){this.n=this.wall=this.cpu=this.bad=this.good=this.severe=this.stalls=0;}
 sample(wall,cpu,budget){
  if(!Number.isFinite(wall)||!Number.isFinite(cpu)||!Number.isFinite(budget)||wall<=0||cpu<0||budget<=0)return false;
  const w=wall/budget,c=cpu/budget;
  this.severe=w>1.65||c>1.04?this.severe+1:0;
  this.n++;this.wall+=Math.min(w,6);this.cpu+=Math.min(c,6);
  // One compile or background spike is not a reason to blur the scene.
  const urgent=this.severe>=4;
  if(!urgent&&this.n<10)return false;
  const mw=this.wall/this.n,mc=this.cpu/this.n;
  this.n=this.wall=this.cpu=this.severe=0;
  if(urgent||mw>1.23||mc>.90){
   this.good=0;this.calibrated=false;
   if(!urgent&&++this.bad<2)return false;
   this.bad=0;
   if(budget<25&&this.fpsCap!==30){this.fpsCap=30;return false;}
   if(this.mode===0){this.mode=1;this.scale=Math.min(.36,this.scale);return true;}
   if(this.mode===1){this.mode=2;this.scale=.28;this.emergency=true;return true;}
   if(this.fpsCap!==20){this.fpsCap=20;return false;}
   // Resolution is the last lever, and only when a frame misses its budget.
   if(mw>1.25&&(mc<1.05||urgent)){const old=this.pixelScale;this.pixelScale=round(Math.max(.60,old-.10));return this.pixelScale!==old;}
   return false;
  }
  this.bad=0;
  if(mw<=1.10&&mc<.68){
   if(++this.good>=12)this.calibrated=true;
   if(this.good%12===0&&this.pixelScale<1){this.pixelScale=round(Math.min(1,this.pixelScale+.08));return true;}
   if(this.good<30)return false;
   this.good=0;
   if(this.fpsCap===20){this.fpsCap=30;return false;}
   if(this.mode===2){this.mode=1;this.scale=.36;this.emergency=false;return true;}
   if(this.mode===1&&this.profile.mode!==1){this.mode=0;this.scale=.48;return true;}
   if(!this.mode)this.scale=round(Math.min(this.profile.scale,this.scale+.05));
  }else this.good=0;
  return false;
 }
}
const KEY='dcd.graphics173.calibration';
export function readCalibration173(storage,key,now=Date.now()){
 try{const v=JSON.parse(storage?.getItem(KEY)??'null');if(v?.key!==key||!Number.isFinite(v.at)||v.at>now||now-v.at>604800000||!Number.isFinite(v.scale)||v.scale<.28||v.scale>1||![0,1,2].includes(v.mode))return null;return {mode:v.mode,scale:v.scale,fpsCap:v.fpsCap===20?20:30};}catch{return null;}
}
export function writeCalibration173(storage,key,g,now=Date.now()){
 if(!g?.calibrated||!storage)return false;
 try{storage.setItem(KEY,JSON.stringify({key,at:now,mode:g.mode,scale:g.scale,fpsCap:g.fpsCap===20?20:30}));return true;}catch{return false;}
}
export function legacyPeople175(mobile,quality,scale=1){
 if(mobile&&quality!=='ultra')return scale<=.40?3:4;
 return ({low:8,medium:14,high:19,ultra:21}[quality]??7);
}
