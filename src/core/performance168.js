// Resolution and world simulation/detail are independent. Display metrics
// specify the available pixels, never a claim about GPU processing speed.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const positive=(v,fallback)=>Number.isFinite(v)&&v>0?v:fallback;
const round=v=>Math.round(v*100)/100;
export function deviceProfile168({mobile=true,memory,cores,maxTexture}={}){
 // 4 GB alone is not a reliable GPU/CPU performance classification.
 const weak=(Number.isFinite(memory)&&memory<=2)||(Number.isFinite(cores)&&cores<=4)||(Number.isFinite(maxTexture)&&maxTexture<4096);
 const strong=memory>=8&&cores>=8&&maxTexture>=8192;
 if(mobile){
  if(weak)return {mobile,tier:'compact',quality:'low',scale:.48,pixelScale:1,fps:30};
  if(strong)return {mobile,tier:'fast',quality:'high',scale:.76,pixelScale:1,fps:60};
  return {mobile,tier:'balanced',quality:'medium',scale:.58,pixelScale:1,fps:30};
 }
 if(weak)return {mobile,tier:'compact',quality:'medium',scale:.61,pixelScale:1,fps:30};
 return {mobile,tier:strong?'fast':'balanced',quality:'high',scale:.85,pixelScale:1,fps:60};
}
export function displayMetrics168({width,height,dpr,screenWidth,screenHeight}={}){
 const w=positive(width,1),h=positive(height,1),pixelRatio=clamp(positive(dpr,1),.1,8);
 const sw=positive(screenWidth,w),sh=positive(screenHeight,h);
 return {width:w,height:h,dpr:pixelRatio,nativeWidth:Math.round(w*pixelRatio),nativeHeight:Math.round(h*pixelRatio),
  screenWidth:Math.round(sw*pixelRatio),screenHeight:Math.round(sh*pixelRatio)};
}
// Same caps as manual quality are used for its selected preset. Auto ignores
// low/medium mesh quality when choosing the framebuffer. Never supersample the
// display or exceed actual WebGL framebuffer/viewport limits.
export function resolutionPlan168(options={}){
 const {width:w,height:h,dpr}=displayMetrics168(options);
 const {mobile=true,tier='balanced',quality='medium',auto=true,showroom=false}=options;
 const idx=Math.max(0,['low','medium','high','ultra'].indexOf(quality));
 const cap=auto?(mobile?({compact:1.65,balanced:1.90,fast:2.5}[tier]??1.9):({compact:1.25,balanced:1.85,fast:2.5}[tier]??1.85)):(mobile?[1.15,1.4,1.65,2]:[1,1.5,1.85,2.2])[idx];
 const area=auto?(mobile?({compact:800000,balanced:1150000,fast:2000000}[tier]??1150000):({compact:1600000,balanced:4200000,fast:6500000}[tier]??4200000)):(mobile?[400000,650000,1000000,1600000]:[1200000,2600000,4200000,6500000])[idx];
 const limit=positive(options.maxTexture,4096),buffer=positive(options.maxRenderbuffer,limit);
 const maxW=Math.min(limit,buffer,positive(options.maxViewportWidth,limit)),maxH=Math.min(limit,buffer,positive(options.maxViewportHeight,limit));
 const target=Math.min(dpr,cap,Math.sqrt(area/(w*h)),maxW/w,maxH/h);
 // Normal operation protects CSS-pixel clarity and ~80% of startup quality.
 // Emergency mode is allowed only after sustained overload at minimum detail.
 const normalFloor=Math.min(target,Math.max(1,target*.78)),emergencyFloor=Math.min(target,Math.max(.65,target*.55));
 // Showroom uses the same clarity policy; fewer scene objects already reduce load.
 const floor=options.emergency?emergencyFloor:normalFloor;
 const requested=clamp(target*clamp(positive(options.pixelScale,1),.55,1),floor,target);
 // Quantize down, excluding fractional DPR=1 so a normal 1x display remains full resolution.
 const quantized=requested>=.1?Math.floor((requested+1e-9)*20)/20:requested;
 return {ratio:Math.min(target,Math.max(floor,quantized)),target,normalFloor,emergencyFloor,area,showroom};
}
export const renderResolution168=options=>resolutionPlan168(options).ratio;
export function displayKey168(options={}){
 const d=displayMetrics168(options);
 // Rotation does not invalidate the learned budget; different panels/DPR do.
 return [options.mobile?'mobile':'desktop',options.tier??'balanced',Math.min(d.screenWidth,d.screenHeight),Math.max(d.screenWidth,d.screenHeight),round(d.dpr)].join(':');
}
const LEARN_KEY='dcd.graphics168.calibration';
const MAX_AGE=7*24*60*60*1000;
export function readCalibration168(storage,key,now=Date.now()){
 try{
  const v=JSON.parse(storage?.getItem(LEARN_KEY)??'null');
  if(v?.key!==key||!Number.isFinite(v.at)||v.at>now||now-v.at>MAX_AGE||!Number.isFinite(v.scale)||!Number.isFinite(v.pixelScale))return null;
  if(v.scale<.38||v.scale>1||v.pixelScale<.78||v.pixelScale>1)return null;
  return {scale:v.scale,pixelScale:v.pixelScale,fpsCap:v.fpsCap===30?30:Infinity};
 }catch(_){return null;}
}
export function writeCalibration168(storage,key,governor,now=Date.now()){
 if(!governor?.calibrated||governor.emergency||governor.pixelScale<.78)return false;
 try{storage?.setItem(LEARN_KEY,JSON.stringify({key,at:now,scale:governor.scale,pixelScale:governor.pixelScale,fpsCap:governor.fpsCap===30?30:null}));return !!storage;}catch(_){return false;}
}
export class PerformanceGovernor168{
 constructor(profile,learned=null){this.configure(profile,learned);}
 configure(profile,learned=null){
  this.profile=profile;this.scale=learned?clamp(learned.scale,.38,1):profile.scale;
  // Reuse measured clarity only above the normal floor; never boot in emergency resolution.
  this.pixelScale=learned?clamp(learned.pixelScale,.78,1):1;
  this.fpsCap=learned?.fpsCap===30?30:Infinity;this.emergency=false;this.calibrated=false;this.resetWindow();
 }
 resetWindow(){this.n=this.wall=this.cpu=this.bad=this.good=this.pressure=this.critical=this.stalls=0;}
 sample(wall,cpu,budget){
  if(!Number.isFinite(wall)||!Number.isFinite(cpu)||!Number.isFinite(budget)||wall<=0||cpu<0||budget<=0)return false;
  // A shader compile, scene streaming spike or isolated OS interruption cannot blur the image.
  if(wall>=250){
   this.n=this.wall=this.cpu=this.good=this.bad=0;
   if(++this.stalls<3)return false;
   this.stalls=0;this.calibrated=false;
   if(budget<25)this.fpsCap=30;
   if(this.scale>.38){this.scale=round(Math.max(.38,this.scale-.12));return false;}
   const old=this.pixelScale;
   if(old>.78){this.pixelScale=round(Math.max(.78,old-.06));this.critical=0;}
   else if(++this.critical>=3){this.emergency=true;this.pixelScale=round(Math.max(.55,old-.06));this.critical=0;}
   return this.pixelScale!==old;
  }
  this.stalls=0;this.n++;this.wall+=Math.min(wall/budget,5);this.cpu+=Math.min(cpu/budget,5);
  if(this.n<12)return false;
  const w=this.wall/this.n,c=this.cpu/this.n;
  this.n=this.wall=this.cpu=0;
  if(w>1.22||c>.90){
   this.good=0;this.bad++;this.calibrated=false;
   // First pick a sustainable frame target rather than sacrificing clarity
   // to an unsupported high refresh rate.
   if(budget<25&&++this.pressure>=2){this.fpsCap=30;this.pressure=0;this.bad=0;return false;}
   if(this.bad<2&&w<1.75&&c<1.25)return false;
   this.bad=0;
   const old=this.pixelScale;
   if(this.scale>.38){this.scale=round(Math.max(.38,this.scale-(w>1.75||c>1.25?.12:.08)));this.critical=0;return false;}
   // If CPU is the bottleneck, reducing pixels cannot improve it. Only the
   // measured frame interval with headroom in JS submission triggers pixels.
   const gpuPressure=w>1.25&&c<1.05;
   // Very poor frame pacing may still be GPU driver stalls inside submission.
   const severe=w>1.9;
   if(!gpuPressure&&!severe){this.critical=0;return false;}
   if(this.pixelScale>.78){this.pixelScale=round(Math.max(.78,this.pixelScale-.06));this.critical=0;}
   else if(severe&&++this.critical>=5){this.emergency=true;this.pixelScale=round(Math.max(.55,this.pixelScale-.06));this.critical=0;}
   else if(!severe)this.critical=0;
   return this.pixelScale!==old;
  }
  this.bad=this.pressure=this.critical=0;
  if(w<=1.12&&c<.75){
   if(++this.good>=10)this.calibrated=true;
   // Pixels recover in small steps before distant geometry; avoid oscillation.
   if(this.good%5!==0)return false;
   const old=this.pixelScale,wasEmergency=this.emergency;
   if(this.pixelScale<1){this.pixelScale=round(Math.min(1,this.pixelScale+.04));if(this.pixelScale>=.78)this.emergency=false;}
   else if(this.good%10===0)this.scale=round(Math.min(1,this.scale+.04));
   return this.pixelScale!==old||wasEmergency!==this.emergency;
  }
  this.good=0;return false;
 }
}
