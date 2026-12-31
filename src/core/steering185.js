// Smooth finite-time steering ramps. Integrate the curve over each physics
// step so taps stay consistent across frame rates and simulation substeps.
import {limitSteeringYaw171} from './steering171.js';
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const ATTACK={rickshaw:.43,premium:.45,cng:.49,car:.52};
const ease=u=>u*u*(3-2*u);
const integral=u=>u*u*u*(1-.5*u);
export const steeringState185=()=>({effort:0,from:0,goal:0,elapsed:0,duration:0});
export function resetSteering185(s){Object.assign(s,steeringState185());return 0;}
export function steeringStep185(s,target,dt,speed=0,tier='rickshaw'){
 if(!Number.isFinite(dt)||dt<=0)return s.effort;
 const wanted=clamp(Number.isFinite(target)?target:0,-1,1);
 const attack=(ATTACK[tier]??ATTACK.rickshaw)+.17*clamp((Math.abs(speed||0)-3)/10,0,1);
 let remaining=dt,area=0;
 for(let i=0;i<4&&remaining>1e-12;i++){
  const goal=s.effort*wanted<0?0:wanted;
  if(s.effort===goal){s.goal=goal;s.elapsed=s.duration;area+=goal*remaining;remaining=0;break;}
  if(s.goal!==goal||s.elapsed>=s.duration){
   s.from=s.effort;s.goal=goal;s.elapsed=0;
   const release=Math.abs(goal)<Math.abs(s.from),delta=Math.abs(goal-s.from);
   s.duration=release?.065+.06*delta:attack*Math.max(.32,delta);
  }
  const part=Math.min(remaining,s.duration-s.elapsed),u0=s.elapsed/s.duration,u1=clamp((s.elapsed+part)/s.duration,0,1),change=s.goal-s.from;
  area+=s.from*part+change*s.duration*(integral(u1)-integral(u0));
  s.elapsed+=part;remaining-=part;
  if(s.duration-s.elapsed<1e-10){s.effort=s.goal;s.elapsed=s.duration;}
  else s.effort=s.from+change*ease(u1);
 }
 if(remaining>1e-12)area+=s.effort*remaining;
 return clamp(area/dt,-1,1);
}
// Remove the abrupt steering gain switch at 5 m/s on larger vehicles.
export function steeringGain185(speed,tier){
 const low=tier==='rickshaw'||tier==='premium'?1.68:1.55;
 return low+(1.15-low)*ease(clamp((Math.abs(speed)-4)/2,0,1));
}
// Blend gently into the existing safety cap, retaining full low-speed lock.
export function limitSteeringYaw185(rate,speed){
 if(!Number.isFinite(rate)||!Number.isFinite(speed))return 0;
 const v=Math.abs(speed),base=limitSteeringYaw171(100,speed);
 const cap=base*(1-.10*ease(clamp((v-4.2)/4.8,0,1)));
 if(Math.abs(speed)<=4.2)return limitSteeringYaw171(rate,speed);
 const width=cap*.12*ease(clamp((Math.abs(speed)-4.2)/2,0,1));
 if(width<1e-8)return limitSteeringYaw171(rate,speed);
 const mag=Math.abs(rate),start=cap-width,end=cap+width;
 if(mag<=start)return rate;
 if(mag>=end)return Math.sign(rate)*cap;
 const t=(mag-start)/(end-start);
 return Math.sign(rate)*(start+width*(2*t-t*t));
}
