// Separate scene complexity from pixel density on touch devices.
// The detail budget absorbs CPU/draw-call pressure before the framebuffer shrinks.
const round=n=>Math.round(n*100)/100;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export class MobileClarity120 {
 constructor(quality='medium'){this.reset(quality);}
 reset(quality=this.quality){
  this.quality=quality;this.scale=quality==='ultra'?1:.74;
  this.pixelScale=quality==='ultra'?1:.9;this.stalls=0;this.resetWindow();
 }
 resetWindow(){this.n=this.wall=this.cpu=this.good=this.bad=this.stalls=0;}
 sample(wall,cpu,budget){
  if(!Number.isFinite(wall)||!Number.isFinite(cpu)||!Number.isFinite(budget)||wall<=0||cpu<0||budget<=0)return false;
  const previous=this.pixelScale;
  // A tab switch or isolated chunk-streaming hitch must not punish clarity.
  if(wall>=250){
   this.n=this.wall=this.cpu=this.good=this.bad=0;
   if(++this.stalls>=3){this.stalls=0;this.lowerDetail();}
   return false;
  }
  this.stalls=0;this.n++;this.wall+=Math.min(wall,150)/budget;this.cpu+=cpu/budget;
  if(this.n<30)return false;
  const w=this.wall/this.n,c=this.cpu/this.n;
  this.n=this.wall=this.cpu=0;
  if(w>1.18||c>.90){
   this.good=0;
   if(++this.bad>=2||w>1.6||c>1.18){
    this.bad=0;
    // Lower geometry/animation work first. Pixel changes are rare and bounded.
    if(this.scale>.58)this.lowerDetail();
    else if(c<.85||w>1.45)this.pixelScale=round(Math.max(.84,this.pixelScale-.03));
   }
  }else if(w<=1.12&&c<.82){
   this.bad=0;
   // Restore sharpness first, then cautiously reintroduce distant detail.
   if(++this.good>=3){
    this.good=0;
    if(this.pixelScale<1)this.pixelScale=round(Math.min(1,this.pixelScale+.03));
    else this.scale=round(Math.min(1,this.scale+.06));
   }
  }else{this.good=this.bad=0;}
  return previous!==this.pixelScale;
 }
 lowerDetail(){this.scale=round(Math.max(.58,this.scale-.08));}
}
export function mobileResolution120({width=1,height=1,dpr=1,quality='medium',pixelScale=1,maxTexture=4096}){
 const w=Math.max(1,width),h=Math.max(1,height);
 const cap=({low:1.15,medium:1.65,high:1.9,ultra:2.25})[quality]??1.65;
 const target=Math.min(Math.max(1,dpr),cap);
 // Never deliberately go below one CSS pixel per pixel unless the hardware/area cap requires it.
 return Math.max(.1,Math.min(Math.max(1,target*clamp(pixelScale,.84,1)),Math.sqrt(3_000_000/(w*h)),maxTexture/w,maxTexture/h));
}
// Fit the entire cockpit in camera space. Scaling Z as well as X/Y preserves
// proportions; translation pins the handlebar and instruments to the lower view.
export function cockpitPose120(aspect,fov=72,tier='rickshaw'){
 const a=clamp(aspect,.2,4),tan=Math.tan(fov*Math.PI/360),s=clamp(a*.82,.22,.90)*Math.max(1,Math.min(1.55,tan/Math.tan(80*Math.PI/360)));
 const z=-1.16*(1-s);
 const anchor=tier==='car'?.43:.46;
 const screenAnchor=a<1?.49:.67; // portrait: above the stacked touch controls
 return {scale:s,y:-screenAnchor*tan*1.12+anchor*s,z};
}
