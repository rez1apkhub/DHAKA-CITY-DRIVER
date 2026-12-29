// Progressive steering for digital buttons and analog demand.
// Effort is linear in simulation time; a soft quadratic turns small taps
// into fine heading adjustments, while a held button reaches full lock.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const RAMP={rickshaw:.34,premium:.36,cng:.39,car:.42};
const RELEASE=.085; // recenter quickly; no long coast into an unwanted turn
export const steeringState171=()=>({effort:0});
export function resetSteering171(state){state.effort=0;return 0;}
const curve=v=>Math.sign(v)*(.35*Math.abs(v)+.65*v*v);
// Antiderivative of the signed steering curve: integral over a linear ramp.
// Dividing by the effort slope gives total steering over that time segment.
const primitive=v=>.175*v*v+(.65/3)*Math.abs(v)**3;
export function steeringStep171(state,target,dt,speed=0,tier='rickshaw'){
 if(!Number.isFinite(dt)||dt<=0)return curve(clamp(state.effort||0,-1,1));
 const wanted=clamp(Number.isFinite(target)?target:0,-1,1);
 let v=clamp(Number.isFinite(state.effort)?state.effort:0,-1,1);
 const duration=(RAMP[tier]??RAMP.rickshaw)+.13*clamp((Math.abs(speed||0)-3)/10,0,1);
 const attack=1/duration,release=1/RELEASE;
 let remaining=dt,area=0;
 // Reversal crosses neutral before applying the opposite direction, so
 // changing left/right cannot jump instantly to full opposite lock.
 for(let segment=0;segment<3&&remaining>1e-10;segment++){
  if(Math.abs(v-wanted)<1e-10){area+=curve(wanted)*remaining;v=wanted;remaining=0;break;}
  const opposite=v*wanted<0;
  const goal=opposite?0:wanted;
  const relaxing=opposite||Math.abs(goal)<Math.abs(v);
  const slope=Math.sign(goal-v)*(relaxing?release:attack);
  const seconds=Math.min(remaining,Math.abs(goal-v)/Math.abs(slope));
  const next=v+slope*seconds;
  area+=(primitive(next)-primitive(v))/slope;
  v=Math.abs(next)<1e-9?0:next;remaining-=seconds;
 }
 if(remaining>1e-10)area+=curve(v)*remaining;
 state.effort=clamp(v,-1,1);
 // Time-averaged effort gives consistent turns at 30, 60 FPS or substeps.
 return clamp(area/dt,-1,1);
}
export function limitSteeringYaw171(rate,speed){
 if(!Number.isFinite(rate)||!Number.isFinite(speed))return 0;
 const v=Math.abs(speed);
 // Preserve tight, slow-speed maneuvering while suppressing abrupt yaw
 // at higher road speeds. Existing steering upgrades and grip still apply.
 const cap=Math.max(.22,2.5/(1+Math.pow(Math.max(0,v-4.2)/2.2,1.35)));
 return clamp(rate,-cap,cap);
}
