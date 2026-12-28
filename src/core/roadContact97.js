import {BYPASS_HALF} from './roadDimensions161.js';
import {center} from './roadplay.js';
import {worldPose, sweptImpact, overlap} from './physics50.js';
import {roundDistance,ROUND_R,ROUND_X,roundZ} from './roundabout.js';
// Arcade roundabout approach: keep the controls manual, reduce forward speed
// progressively and leave braking and reverse fully available.
export function roundLimit97(p){
 if(p.flyover130)return Infinity;
 const r=roundDistance(p.z,p.x);
 if(r<=ROUND_R+1)return 5.0;
 if(Math.abs(p.x-ROUND_X)<BYPASS_HALF+2&&Math.abs(p.z-roundZ(p.z))<ROUND_R+12)
   return Math.min(9,5+(r-ROUND_R-1)*.4);
 return Infinity;
}
export function roundSpeed97(speed,p,dt){
 const cap=roundLimit97(p);
 return Math.sign(speed)*Math.max(Math.min(Math.abs(speed),cap),Math.abs(speed)-Math.max(0,dt)*12);
}
export function steerScale97(p){return Math.abs(p.speed)<=5?1:Math.max(.72,1-(Math.abs(p.speed)-5)*.045);}
// Sweep against the actual visible pedestrian model positions. Keep actor identity
// for contact deduplication; a player already touched by a walking NPC can retreat.
export function pedestrianContact97(before,after,actors){
 const a=worldPose(before),b=worldPose(after);
 let first=null;
 for(const person of actors){
  const obstacle={x:person.x,z:person.z,w:.72,l:.66,yaw:0};
  const h=sweptImpact(a,b,obstacle,obstacle);
  if(!h)continue;
  if(h.initial&&Math.hypot(b.x-obstacle.x,b.z-obstacle.z)>Math.hypot(a.x-obstacle.x,a.z-obstacle.z)+.00001)continue;
  if(!first||h.t<first.t){
   const t=h.safe,z=a.z+(b.z-a.z)*t,x=a.x+(b.x-a.x)*t-center(z);
   const dy=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));
   first={...h,x,z,yaw:(before.yaw||0)+dy*t,person:person.id};
  }
 }
 return first;
}
export function contactStillNear97(p,person){const a=worldPose(p);return Math.hypot(a.x-person.x,a.z-person.z)<3;}
