import {mobileResolution120} from './clarity120.js';
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const round=v=>Math.round(v*100)/100;
// Mobile orientation-specific fill budget. CSS HUD and canvas map remain at
// native layout size; only the WebGL framebuffer uses these limits.
export function mobileResolution134({width=1,height=1,dpr=1,quality='medium',pixelScale=1,maxTexture=4096,landscape=false}){
 if(quality==='ultra')return mobileResolution120({width,height,dpr,quality,pixelScale,maxTexture});
 const w=Math.max(1,width),h=Math.max(1,height);
 const cap=(landscape?{low:1,medium:1.08,high:1.28}:{low:1.05,medium:1.22,high:1.48})[quality]??(landscape?1.08:1.22);
 const wanted=Math.min(Math.max(1,dpr),cap),area=landscape?1_100_000:1_550_000;
 return Math.max(.1,Math.min(Math.max(.90,wanted*clamp(pixelScale,.9,1)),Math.sqrt(area/(w*h)),maxTexture/w,maxTexture/h));
}
// Landscape's very wide horizontal frustum previously drew extra peripherals.
// Bound it without changing steering, world positions or portrait camera.
export function drivingFov134(base,aspect,mobile,quality,driver=false){
 if(!mobile||quality==='ultra'||aspect<=1)return base;
 const cap=driver?100:91,min=driver?49:42;
 const narrowed=2*Math.atan(Math.tan(cap*Math.PI/360)/aspect)*180/Math.PI;
 return Math.min(base,Math.max(min,narrowed));
}
// Recover resolution above detail; do not chase an isolated hitch or repeatedly
// reallocate the framebuffer. Landscape recovers detail to a more conservative ceiling.
export class MobileBudget134{
 constructor(quality='medium',landscape=false){this.reset(quality,landscape);}
 reset(quality=this.quality,landscape=this.landscape){
  this.quality=quality;this.landscape=!!landscape;this.pixelScale=1;
  this.scale=quality==='ultra'?1:this.landscape?.62:.74;
  this.resetWindow();
 }
 resetWindow(){this.n=this.wall=this.cpu=this.good=this.bad=this.stalls=0;}
 sample(wall,cpu,budget){
  if(!Number.isFinite(wall)||!Number.isFinite(cpu)||!Number.isFinite(budget)||wall<=0||cpu<0||budget<=0)return false;
  if(wall>=250){this.n=this.wall=this.cpu=this.good=this.bad=0;if(++this.stalls>=3){this.stalls=0;this.scale=round(Math.max(.58,this.scale-.07));}return false;}
  this.stalls=0;this.n++;this.wall+=Math.min(wall,150)/budget;this.cpu+=cpu/budget;
  if(this.n<30)return false;
  const w=this.wall/this.n,c=this.cpu/this.n,old=this.pixelScale;this.n=this.wall=this.cpu=0;
  if(w>1.18||c>.90){
   this.good=0;
   if(++this.bad>=2||w>1.6||c>1.18){this.bad=0;
    if(this.scale>.58)this.scale=round(Math.max(.58,this.scale-.07));
    else if(c<.85||w>1.45)this.pixelScale=round(Math.max(.90,this.pixelScale-.025));
   }
  }else if(w<=1.10&&c<.75){
   this.bad=0;
   if(++this.good>=4){this.good=0;
    if(this.pixelScale<1)this.pixelScale=round(Math.min(1,this.pixelScale+.025));
    else this.scale=round(Math.min(this.quality==='ultra'?1:this.landscape?.82:1,this.scale+.05));
   }
  }else this.good=this.bad=0;
  return old!==this.pixelScale;
 }
}
