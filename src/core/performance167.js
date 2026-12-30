// Device-independent workload policy. Hardware hints choose only the initial
// budget; measured active driving frames determine the long-term budget.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const round=v=>Math.round(v*100)/100;
const levels=['low','medium','high','ultra'];
const validQuality=q=>levels.includes(q)?q:'medium';
export function deviceProfile167({mobile=true,memory,cores,maxTexture}={}){
 const weak=(Number.isFinite(memory)&&memory<=4)||(Number.isFinite(cores)&&cores<=4)||(Number.isFinite(maxTexture)&&maxTexture<=4096);
 const strong=memory>=8&&cores>=8&&maxTexture>=8192;
 if(mobile){
  if(weak)return {mobile,tier:'compact',quality:'low',scale:.48,pixelScale:.70,fps:30};
  if(strong)return {mobile,tier:'fast',quality:'high',scale:.76,pixelScale:.90,fps:60};
  return {mobile,tier:'balanced',quality:'medium',scale:.60,pixelScale:.80,fps:30};
 }
 if(weak)return {mobile,tier:'compact',quality:'medium',scale:.61,pixelScale:.77,fps:30};
 return {mobile,tier:strong?'fast':'balanced',quality:'high',scale:.85,pixelScale:.92,fps:60};
}
export function sceneQuality167(profile,settings={}){
 return settings.autoGraphics167!==false?profile.quality:validQuality(settings.quality);
}
export function renderResolution167({width=1,height=1,dpr=1,quality='medium',mobile=true,pixelScale=1,maxTexture=4096,showroom=false}={}){
 const w=Math.max(1,width),h=Math.max(1,height),i=levels.indexOf(validQuality(quality));
 const cap=(mobile?[1.15,1.40,1.65,2]:[1,1.5,1.85,2.2])[i];
 const area=(mobile?[400000,650000,1000000,1600000]:[1200000,2600000,4200000,6500000])[i];
 const wanted=Math.min(Math.max(1,dpr),cap);
 const limit=Math.min(wanted*clamp(pixelScale,.52,1),Math.sqrt(area*(showroom?.70:1)/(w*h)),maxTexture/w,maxTexture/h);
 // Quantize down, never exceed device limits. The CSS HUD is independent.
 return Math.max(.001,limit>=.1?Math.floor((limit+1e-9)*20)/20:limit);
}
export function frameTarget167(requested,profile,quality,auto=true){
 const max=profile.mobile?(profile.tier==='fast'&&quality!=='low'?60:30):Math.min(profile.fps===30?30:120,auto?60:120);
 return Math.min(requested,max);
}
export class PerformanceGovernor167{
 constructor(profile){this.configure(profile);}
 configure(profile){this.profile=profile;this.scale=profile.scale;this.pixelScale=profile.pixelScale;this.fpsCap=Infinity;this.resetWindow();}
 // Orientation, menu, pause, sleep: discard timing samples, not learned quality.
 resetWindow(){this.n=this.wall=this.cpu=this.good=this.stalls=this.slow=this.pressure=0;}
 sample(wall,cpu,budget){
  if(!Number.isFinite(wall)||!Number.isFinite(cpu)||!Number.isFinite(budget)||wall<=0||cpu<0||budget<=0)return false;
  if(wall>=250){
   this.n=this.wall=this.cpu=this.good=this.slow=0;
   if(++this.stalls<2)return false;
   this.stalls=0;return this.down(2, true);
  }
  this.stalls=0;
  const w=wall/budget,c=cpu/budget;
  this.n++;this.wall+=Math.min(w,5);this.cpu+=Math.min(c,5);
  // Severe repeated frames react before a full sampling window.
  this.slow=w>1.8||c>1.1?this.slow+1:0;
  if(this.slow>=5){this.n=this.wall=this.cpu=this.good=this.slow=0;this.notePressure(budget);return this.down(c>.85?2:1,true);}
  if(this.n<15)return false;
  const mw=this.wall/this.n,mc=this.cpu/this.n;
  this.n=this.wall=this.cpu=this.slow=0;
  if(mw>1.22||mc>.88){this.good=0;this.notePressure(budget);return this.down(mc>.80?2:1,mw>1.55);}
  this.pressure=0;
  // Recovery is deliberately slower than degradation and raises sharpness first.
  if(mw<=1.10&&mc<.67){
   if(++this.good<12)return false;
   this.good=0;
   const before=this.pixelScale;
   if(this.pixelScale<1)this.pixelScale=round(Math.min(1,this.pixelScale+.05));
   else this.scale=round(Math.min(1,this.scale+.05));
   return before!==this.pixelScale;
  }
  this.good=0;return false;
 }
 // A struggling 60+ FPS device is allowed to settle at 30 FPS instead of
 // repeatedly sacrificing image quality to an unreachable target. Keep this
 // learned ceiling until reload; resolution and detail can still recover.
 notePressure(budget){if(budget<25&&++this.pressure>=3){this.fpsCap=30;this.pressure=0;}}
 down(kind,severe=false){
  const old=this.pixelScale;
  if(kind===2&&this.scale>.38)this.scale=round(Math.max(.38,this.scale-(severe?.13:.08)));
  else this.pixelScale=round(Math.max(.52,this.pixelScale-(severe?.13:.08)));
  if(severe&&kind===2)this.pixelScale=round(Math.max(.52,this.pixelScale-.07));
  if(kind===1&&old===this.pixelScale)this.scale=round(Math.max(.38,this.scale-.08));
  return old!==this.pixelScale;
 }
}
export const trafficCap167=(mobile,scale)=>mobile&&scale<.32?12:mobile&&scale<.40?15:scale<.48?(mobile?18:30):scale<.60?(mobile?23:38):Infinity;
export const vehiclePoolLimit167=(mobile,scale)=>mobile?(scale<.6?8:14):24;
export const decorRange167=scale=>scale<.32?48:scale<.40?58:scale<.48?70:scale<.60?90:120;
export function renderShadows167(quality,profile,scale,showroom=false){
 return quality!=='low'&&scale>=.70&&(!profile.mobile||(!showroom&&quality==='ultra'&&scale>=.85&&profile.tier==='fast'));
}
