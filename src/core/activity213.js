// Goal-based street life. Each actor travels to a stable distance goal,
// pauses for a purposeful activity, then takes a new leg. A blocked actor
// yields in place before changing itinerary instead of rapidly pacing.
import {hash169} from './streetLife169.js';
export function personProfile213(seed){
 const h=hash169(seed,213),w=hash169(seed,214);
 const role=Math.floor(hash169(seed,215)*4)+1;
 return {height:.83+h*.26,width:.82+w*.41,head:.90+hash169(seed,216)*.18,
  depth:.86+hash169(seed,217)*.23,longTop:hash169(seed,218)<.25,role,
  carry:role===1||role===4,pace:.68+hash169(seed,219)*.65};
}
export function initActivity213(a){
 a.purpose213=true;a.visits213=0;a.role213=personProfile213(a.seed).role;
 a.goal213=a.walkZ+a.dir99*(16+hash169(a.seed,220)*29);a.dwell213=0;
}
export function activityStep213(a,dt,shopRole=0){
 if(!a.purpose213)initActivity213(a);
 if(a.dwell213>0){
  a.dwell213=Math.max(0,a.dwell213-dt);
  if(a.dwell213>0)return a.role213;
  a.visits213++;a.goal213=a.walkZ+a.dir99*(19+hash169(a.seed+a.visits213,221)*31);
 }
 if(!a.visible)return 0;
 if(shopRole)return shopRole;
 // A reached destination or changed physical direction starts a short task.
 if((a.goal213-a.walkZ)*a.dir99<=.15){
  a.dwell213=5+hash169(a.seed+a.visits213,222)*13;
  return a.role213;
 }
 return 0;
}
export function blockedActivity213(a,priorDir){
 if(!a.purpose213||a.dir99===priorDir)return;
 a.dwell213=Math.max(a.dwell213,4+hash169(a.seed+a.visits213,223)*7);
 a.goal213=a.walkZ+a.dir99*(18+hash169(a.seed+a.visits213,224)*26);
}
