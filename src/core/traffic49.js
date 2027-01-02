import {BYPASS_X} from './roadDimensions161.js';
import {groundLanes138} from './flyover130.js';
// Horn requests are local, directional and never override collision clearance.
import {laneClear} from './laneAI.js';
export function hornAhead(p,e,range=28){
 const dx=e.x-p.x,dz=e.z-p.z, yaw=p.yaw||0;
 const forward=-dx*Math.sin(yaw)-dz*Math.cos(yaw);
 const sideways=dx*Math.cos(yaw)-dz*Math.sin(yaw);
 return forward>-.5&&forward<range&&Math.abs(sideways)<2.2+forward*.10;
}
export function hornLane(e,actors,p,junctionDistance){
 if(e.type!=='veh'||e.kind==='ambulance'||e.kind==='police'||e.turn||e.flyover130||p.flyover130||e.local65||junctionDistance<9||!hornAhead(p,e,36)||e.dir!==(-Math.cos(p.yaw||0)<0?-1:1))return null;
 const lanes=e.x<-18?(e.dir<0?[BYPASS_X-1.5]:[BYPASS_X+1.5]):e.flyoverEnabled130?groundLanes138(e.dir):e.dir<0?[-7.5,-4.5,-1.5]:[1.5,4.5,7.5];
 return lanes.filter(x=>Math.abs(x-e.x)>1&&Math.abs(x-e.x)<=4.15&&Math.abs(x-p.x)>(e.w+(p.width||1.3))/2+.42).sort((a,b)=>Math.abs(b-p.x)-Math.abs(a-p.x)).find(x=>laneClear(e,x,actors,p))??null;
}
export function pedestrianPath(e,actors,p,dt,horn=false){
 const direction=Math.sign(e.vx)||1;
 const movingSpeed=Math.abs(Number(e.vx)||0);
 // A stationary pedestrian may retreat when honked at, but never enter
 // the carriageway merely because a horn sounded from behind the curb.
 const inRoad=Math.abs(e.x)<9.3;
 const speed=(movingSpeed||(horn&&inRoad?1.1:0))*(horn?1.85:1.25);
 if(!speed)return 0;
 const player={x:p.x,z:p.z,type:"veh",w:p.width||1.3,l:p.length||2.6,dir:-Math.sign(Math.cos(p.yaw||0)),speed:p.speed};
 const blocked=d=> {
  const next=e.x+d*Math.max(.65,speed*dt);
  for(let i=0;i<=actors.length;i++){
   const a=i===actors.length?player:actors[i];
   if(a===e||a.type==='ped'||(a.type==='obs'&&!a.solid))continue;
   const half=(a.w||1.8)/2+.38, min=Math.min(e.x,next),max=Math.max(e.x,next);
   if(a.x+half<min||a.x-half>max)continue;
   const gap=Math.abs(a.z-e.z)-(a.l||4)/2;
   const approaching=(e.z-a.z)*(a.dir||0)>0;
   if(gap<.9 || approaching&&gap<Math.max(1.2,Math.abs(a.speed||0)*.75))return true;
  }return false;
 };
 // Already in the road: finish crossing or retreat to a nearer safe curb.
 if(horn&&!inRoad&&direction*e.x<0)return 0;
 if(horn&&inRoad){const near=e.x<0?-1:1;if(!blocked(near))return near*speed;if(!blocked(-near))return -near*speed;return 0;}
 if(!blocked(direction))return direction*speed;
 if(inRoad&&!blocked(-direction)){e.wait=(e.wait||0)+dt;if(e.wait>1.0)return -direction*speed;}
 return 0;
}
export class ResolutionGovernor{
 constructor(){this.scale=1;this.frames=0;this.total=0;this.stable=0;}
 sample(ms,budget){this.frames++;this.total+=Math.min(ms,150);if(this.frames<24)return false;
  const avg=this.total/this.frames;this.frames=0;this.total=0;const prev=this.scale;
  if(avg>budget*1.17){this.scale=Math.max(.58,this.scale-.10);this.stable=0;}
  else if(avg<budget*1.08){if(++this.stable>=4){this.scale=Math.min(1,this.scale+.05);this.stable=0;}}else this.stable=0;
  return prev!==this.scale;
 }
}

// V86: forward is based on the player's heading, not a fixed world direction.
export function spawnTraffic86(pz,heading=0,behind=false,near=false,random=Math.random){
 const forward=Math.cos(heading)>=0?-1:1;
 const range=behind?[50,80]:near?[55,240]:[150,240];
 const dist=range[0]+random()*(range[1]-range[0]);
 return {z:pz+forward*(behind?-dist:dist),dir:behind?forward:random()<.38?-forward:forward};
}
export function crossingEntry86(clock,junction,speed=1.1){
 const phase=((clock+Math.round(junction/180)*7)%44+44)%44;
 const duration=22.4/Math.max(.5,Math.abs(speed)*1.25);
 // Only start a crossing during the main-road red interval with time to clear.
 return phase>=21&&44-phase>=duration+1;
}
export function trafficCull86(actor,p,range=300){
 const d=actor.z-p.z;
 return Math.abs(d)>range||(Math.abs(d)>260&&Math.sign(d)===actor.dir);
}
