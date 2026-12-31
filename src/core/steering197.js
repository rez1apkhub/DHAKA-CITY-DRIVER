// Progressive digital steering: enough authority at full low-speed lock,
// deliberately gentle initial movement, speed-dependent turn rate.
import {limitSteeringYaw185} from './steering185.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const presets={soft:1,balanced:.78,responsive:.59};
export const steeringMode197=v=>Object.hasOwn(presets,v)?v:'soft';
export const steeringState197=()=>({effort:0,goal:0,from:0,time:0,duration:0});
export function resetSteering197(s){Object.assign(s,steeringState197());return 0;}
const curve=u=>u*u*u*(10+u*(-15+6*u));
const integral=u=>u**4*(2.5+u*(-3+u));
export function steeringStep197(s,demand,dt,speed=0,tier='rickshaw',mode='soft'){
 if(!Number.isFinite(dt)||dt<=0)return s.effort;
 const goal=clamp(Number(demand)||0,-1,1),v=Math.abs(speed),base={rickshaw:.88,premium:.91,cng:1.01,car:1.08}[tier]??.88;
 const attack=(base+.28*clamp((v-2)/10,0,1))*presets[steeringMode197(mode)];
 let remaining=dt,area=0;
 for(let i=0;i<4&&remaining>1e-9;i++){
  const next=s.effort*goal<0?0:goal;
  if(Math.abs(s.effort-next)<1e-9){s.goal=next;s.effort=next;area+=remaining*next;remaining=0;break;}
  if(s.goal!==next||s.time>=s.duration){s.from=s.effort;s.goal=next;s.time=0;const delta=Math.abs(next-s.from);s.duration=Math.abs(next)<Math.abs(s.from)?(.075+.095*delta):attack*Math.max(.48,delta);}
  const part=Math.min(remaining,s.duration-s.time),a=s.time/s.duration,b=clamp((s.time+part)/s.duration,0,1);
  area+=s.from*part+(s.goal-s.from)*s.duration*(integral(b)-integral(a));s.time+=part;remaining-=part;
  s.effort=b>=1-1e-9?s.goal:s.from+(s.goal-s.from)*curve(b);
 }
 return clamp((area+s.effort*remaining)/dt,-1,1);
}
export function steeringYaw197(rate,speed,mode='soft'){
 const v=Math.abs(speed),r=limitSteeringYaw185(rate,speed);
 const factors={soft:.67,balanced:.81,responsive:.94};
 const blend=clamp((v-2.2)/7,0,1);
 return r*(1-(1-factors[steeringMode197(mode)])*blend);
}
