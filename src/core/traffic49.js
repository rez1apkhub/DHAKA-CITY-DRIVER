// Horn requests are local, directional and never override collision clearance.
import {laneClear} from './laneAI.js';
export function hornAhead(p,e,range=28){
 const dx=e.x-p.x,dz=e.z-p.z, yaw=p.yaw||0;
 const forward=-dx*Math.sin(yaw)-dz*Math.cos(yaw);
 const sideways=dx*Math.cos(yaw)-dz*Math.sin(yaw);
 return forward>-.5&&forward<range&&Math.abs(sideways)<2.2+forward*.10;
}
export function hornLane(e,actors,p,junctionDistance){
 if(e.type!=='veh'||e.kind==='ambulance'||e.turn||e.speed>5||junctionDistance<13||!hornAhead(p,e)||e.dir!==(-Math.cos(p.yaw||0)<0?-1:1))return null;
 const lanes=e.x<-18?(e.dir<0?[-30.5]:[-27.5]):e.dir<0?[-7.5,-4.5,-1.5]:[1.5,4.5,7.5];
 return lanes.filter(x=>Math.abs(x-e.x)>1&&Math.abs(x-e.x)<=3.2&&Math.abs(x-p.x)>2).sort((a,b)=>Math.abs(b-p.x)-Math.abs(a-p.x)).find(x=>laneClear(e,x,actors,p))??null;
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
