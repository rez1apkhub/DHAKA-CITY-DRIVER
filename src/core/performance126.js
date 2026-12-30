// Mobile frame policy: avoid an extra physics pass when a 30 FPS frame is
// only fractionally late. Preserve all elapsed time and bounded swept steps.
import {simulationSteps101,frameSeconds101} from './mobile101.js';
export function simulationSteps126(seconds,mobile,quality){
 if(!mobile||quality==='ultra')return simulationSteps101(seconds,mobile);
 const total=frameSeconds101(seconds,true),n=Math.max(1,Math.ceil(total/(1/30+.00175)));
 return {total,n,dt:total/n};
}
export function compactCrowd126(mobile,quality,scale=1){
 return scale<.55||!!mobile&&(quality!=='ultra'&&(quality!=='high'||scale<.92)||scale<.78);
}
// Keep the visible world intact, but reserve full articulated geometry for
// the road immediately around the player. Hysteresis remains in character LOD.
export function crowdLimit126(quality,compact){
 return compact?({low:18,medium:23,high:28,ultra:95}[quality]??23):({low:28,medium:44,high:66,ultra:95}[quality]??44);
}
export function streamPositions126(z,mobile){
 return mobile?{roadDetail:z-12,sidewalk:z+12,paving:z+6}:{roadDetail:z,sidewalk:z,paving:z};
}

// Distant pedestrians move very slowly on screen. Advance swept reservations
// in staggered batches while close pedestrians retain full simulation cadence.
export function walkStep126(actor,dt,distance,compact){
 const previous=actor.walkAccum126??0;
 if(!compact||distance<32||!Number.isFinite(actor.x99)){
  actor.walkAccum126=0;actor.walkDelay126=null;return dt+previous;
 }
 const interval=distance<60?.10:.16;
 if(actor.walkDelay126==null){const phase=Number.isFinite(actor.phase)?actor.phase:0;actor.walkDelay126=interval*(.45+.55*((Math.abs(phase*1.618)%1)));}
 actor.walkDelay126=Math.min(interval,actor.walkDelay126);
 actor.walkAccum126=Math.min(.25,previous+dt);
 if(actor.walkAccum126+1e-8<actor.walkDelay126)return 0;
 const step=actor.walkAccum126;actor.walkAccum126=0;actor.walkDelay126=interval;return step;
}

// In actual overload, keep elapsed-time accounting but avoid excessive repeated
// scene/AI work. Each step remains within the existing swept physics limit.
export function simulationSteps175(seconds,mobile,quality,mode=0){
 if(!mobile||!mode)return simulationSteps126(seconds,mobile,quality);
 const total=frameSeconds101(seconds,true),n=Math.max(1,Math.ceil(total/(mode===2?.0501:.0401)));
 return {total,n,dt:total/n};
}
