// Workload-dependent quality. Only rendering changes; gameplay physics stays independent.
export class AdaptiveBudget93 {
 constructor(){this.reset();}
 reset(){this.scale=1;this.n=0;this.wall=0;this.cpu=0;this.good=0;this.bad=0;this.stalls=0;}
 sample(wall,cpu,budget){
  if(!Number.isFinite(wall)||!Number.isFinite(cpu)||!Number.isFinite(budget)||wall<=0||cpu<0||budget<=0)return false;
  // Ignore isolated hitches, but sustained visible stalls must lower the render workload.
  if(wall>=250){
    this.good=this.bad=0;this.n=this.wall=this.cpu=0;
    if(++this.stalls<3)return false;
    this.stalls=0;const old=this.scale;
    this.scale=Math.max(.58,Math.round((this.scale-.09)*100)/100);
    return old!==this.scale;
  }
  this.stalls=0;
  this.n++;this.wall+=Math.min(wall,150)/budget;this.cpu+=cpu/budget;
  if(this.n<30)return false;
  const w=this.wall/this.n,c=this.cpu/this.n,old=this.scale;
  this.n=this.wall=this.cpu=0;
  if(w>1.20||c>.88){
    this.good=0;if(++this.bad>=2||w>1.55||c>1.15){this.scale=Math.max(.58,Math.round((this.scale-.09)*100)/100);this.bad=0;}
  }else if(w<1.09&&c<.68){
    this.bad=0;if(++this.good>=6){this.scale=Math.min(1,Math.round((this.scale+.04)*100)/100);this.good=0;}
  }else{this.good=this.bad=0;}
  return old!==this.scale;
 }
}
export function frameCeiling93(requested,desktop){
 return Math.min(requested,desktop?120:60);
}
// High quality stays detailed near the driver; distant crowds use fewer pose updates.
export function poseInterval93(distance,scale=1){
 if(distance<18)return scale<.75?1/30:1/45;
 if(distance<45)return scale<.8?1/20:1/30;
 if(distance<90)return scale<.8?1/10:1/15;
 return scale<.8?.35:.25;
}
export function poseDue93(actor,dt,distance,scale=1){
 actor.poseT93=(actor.poseT93??poseInterval93(distance,scale))+dt;
 if(actor.poseT93<poseInterval93(distance,scale))return false;
 actor.poseT93=0;return true;
}
export function effectiveQuality93(quality,scale){
 const levels=['low','medium','high','ultra'],i=levels.indexOf(quality);
 return levels[Math.max(0,(i<0?1:i)-(scale<.68?2:scale<.84?1:0))];
}
export function shadowInterval93(scale,desktop){
 return scale<.68?500:scale<.84?300:desktop?150:250;
}
export function mirrorPlan93(now,state,quality,scale,visible){
 if(!visible)return {index:null,state:{last:-Infinity,next:0}};
 const interval=({low:180,medium:110,high:75,ultra:55}[quality]??110)*(scale<.68?2.4:scale<.84?1.5:1);
 if(now-(state?.last??-Infinity)<interval)return {index:null,state};
 const index=state?.next??0;
 return {index,state:{last:now,next:1-index}};
}
