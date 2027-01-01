import {resolutionPlan168} from './performance168.js';
import {readCalibration173,writeCalibration173} from './performance173.js';
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const round=v=>Math.round(v*100)/100;

// The framebuffer never falls beneath its display-aware readability floor.
// On unusually large surfaces the actual texture/area limit wins.
export function renderResolution222(o={}){
 const base=resolutionPlan168(o);
 if(!o.mobile)return base.ratio;
 if(o.showroom)return resolutionPlan168({...o,pixelScale:1,emergency:false}).ratio;
 const mode=o.mode??0,w=Math.max(1,o.width??1),h=Math.max(1,o.height??1);
 const target=Math.min(base.target,mode===2?1.35:mode===1?1.65:Infinity,
  Math.sqrt((mode===2?520000:mode===1?800000:base.area)/(w*h)));
 const floor=Math.min(target,Math.max(1,target*.82));
 const wanted=mode===2?target*clamp(o.pixelScale??1,.82,1):target;
 return Math.min(target,Math.max(floor,Math.floor((wanted+1e-8)*20)/20));
}
export function readCalibration222(storage,key,now=Date.now()){
 const v=readCalibration173(storage,key,now);
 return v&&v.mode!==2&&v.fpsCap!==20?v:null;
}
export function writeCalibration222(storage,key,g,now=Date.now()){
 return g.mode!==2&&g.fpsCap!==20&&g.pixelScale===1&&writeCalibration173(storage,key,g,now);
}

// Measure sustained active-frame pressure rather than a single expensive
// shader compilation/streaming frame. Count misses, not one inflated mean.
export class PerformanceGovernor222{
 constructor(profile,learned){this.configure(profile,learned);}
 configure(profile,learned){
  this.profile=profile;
  this.mode=Math.max(profile.mode??0,learned?.mode===1?1:0);
  this.scale=this.mode?Math.min(.36,profile.scale):clamp(learned?.mode===0?learned.scale:profile.scale,.38,1);
  this.pixelScale=1;this.emergency=false;this.fpsCap=profile.fps===60&&!this.mode?Infinity:30;
  this.calibrated=false;this.resetWindow();
 }
 resetWindow(){this.elapsed=this.frames=this.misses=this.cpuHeavy=this.gpuMiss=this.cpuSum=this.bad=this.good=this.fastGood=0;}
 sample(wall,cpu,budget){
  if(!Number.isFinite(wall)||!Number.isFinite(cpu)||!Number.isFinite(budget)||wall<=0||cpu<0||budget<=0)return false;
  this.elapsed+=Math.min(wall,250);
  this.frames++;
  // At 60/90/120Hz the target cadence can naturally alternate by one
  // refresh tick. A missed frame must exceed a 30% margin.
  const miss=wall>budget*1.30,heavy=cpu>budget*.90;
  if(miss)this.misses++;
  if(heavy)this.cpuHeavy++;
  this.cpuSum+=Math.min(cpu/budget,3);
  if(miss&&cpu<budget*.90)this.gpuMiss++;
  if(this.elapsed<1500||this.frames<6)return false;
  const missRate=this.misses/this.frames,cpuRate=this.cpuHeavy/this.frames,gpuRate=this.gpuMiss/this.frames,cpuMean=this.cpuSum/this.frames;
  this.elapsed=this.frames=this.misses=this.cpuHeavy=this.gpuMiss=this.cpuSum=0;
  const pressure=missRate>=.45||cpuRate>=.60;
  if(pressure){
   this.good=this.fastGood=0;this.calibrated=false;
   if(++this.bad<2)return false;
   this.bad=0;
   if(budget<25&&this.fpsCap!==30){this.fpsCap=30;return false;}
   if(this.mode===0){this.mode=1;this.scale=.36;return true;}
   if(this.mode===1){this.mode=2;this.scale=.28;this.emergency=true;return true;}
   if(this.fpsCap!==20){this.fpsCap=20;return false;}
   // CPU saturation is addressed by the simulation/LOD budget, not by
   // wasting readability. Only missed frames with submission headroom
   // can spend the small remaining resolution budget.
   if(gpuRate>=.50){const old=this.pixelScale;this.pixelScale=round(Math.max(.82,old-.06));return old!==this.pixelScale;}
   return false;
  }
  this.bad=0;
  if(missRate<=.15&&cpuRate<=.12){
   this.good++;
   this.fastGood=cpuMean<.36?this.fastGood+1:0;
   if(this.good>=8)this.calibrated=true;
   if(this.pixelScale<1&&this.good>=6){this.good=0;this.pixelScale=round(Math.min(1,this.pixelScale+.06));return true;}
   if(this.good>=12){
    this.good=0;
    if(this.fpsCap===20){this.fpsCap=30;return false;}
    if(this.mode===2){this.mode=1;this.scale=.36;this.emergency=false;return true;}
    if(this.mode===1&&this.profile.mode!==1){this.mode=0;this.scale=Math.min(.48,this.profile.scale);return true;}
    if(!this.mode&&this.scale<this.profile.scale){this.scale=round(Math.min(this.profile.scale,this.scale+.05));return false;}
    if(!this.mode&&this.profile.fps===60&&this.fpsCap===30&&this.fastGood>=30){this.fastGood=0;this.fpsCap=Infinity;return false;}
   }
  }else this.good=this.fastGood=0;
  return false;
 }
}

// Symmetric fixed absolute rail corridor. Track ends sit beyond normal
// visibility in both driving directions, including stations and train tails.
export const METRO_HALF_SECTIONS222=28;
export const METRO_STEP222=12;
export const ROAD_SPAN222=720;
export const metroSnap222=z=>Math.round(z/METRO_STEP222)*METRO_STEP222;
export function metroBounds222(snap){
 const extent=(METRO_HALF_SECTIONS222+.5)*METRO_STEP222;
 return {min:snap-extent,max:snap+extent};
}
export function metroCovered222(snap,lo,hi){
 const b=metroBounds222(snap);
 return lo>=b.min&&hi<=b.max;
}

// Keep the existing traffic caps. Reserve a portion for the road presently
// driven on, with replacements drawn from truly distant/offscreen traffic.
export function corridorQuota222(target){return Math.min(8,Math.ceil(Math.max(0,target)*.52));}
export function corridorSpawn222({mobile=false,scale=1,roll=.5}={}){
 const r=clamp(roll,0,1);
 return mobile&&scale<.40?72+r*22:mobile?85+r*25:112+r*35;
}
