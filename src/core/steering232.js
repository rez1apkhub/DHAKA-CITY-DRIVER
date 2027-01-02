// V232: one predictable digital steering envelope. Time integration is
// independent of render quality, and manual input has no lane/route-dependent
// gain. Neutral assistance is purely a soft heading stabilizer.
import {center,yaw,localX65,wrapHeading65} from './roadplay.js';
import {corridor211,turnZone211} from './lanes211.js';
import {steeringRisk223} from './steering223.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const profiles=Object.freeze({
 rickshaw:{attack:.065,release:.040,reverse:.026,radius:1.65,peak:1.12,lateral:6.8,lock:.52},
 premium:{attack:.068,release:.042,reverse:.027,radius:1.85,peak:1.08,lateral:7.4,lock:.50},
 cng:{attack:.052,release:.035,reverse:.022,radius:2.05,peak:1.14,lateral:9.3,lock:.54},
 car:{attack:.076,release:.045,reverse:.030,radius:2.75,peak:1.02,lateral:9.8,lock:.48}
});
export const profile232=t=>profiles[t]??profiles.rickshaw;
const advance=(a,b,t,tau)=>{const k=-Math.expm1(-t/tau);return {end:a+(b-a)*k,area:b*t+(a-b)*tau*k};};
export function step232(s,demand,dt,speed,tier){
 if(!(dt>0))return s.effort||0;
 const p=profile232(tier),a=clamp(s.effort||0,-1,1),b=clamp(demand||0,-1,1);
 let r;
 if(a*b<0){
  const cross=p.reverse*Math.log1p(Math.abs(a/b));
  if(dt<=cross)r=advance(a,b,dt,p.reverse);
  else {const q=advance(a,b,cross,p.reverse),v=advance(0,b,dt-cross,p.attack);r={end:v.end,area:q.area+v.area};}
 }else r=advance(a,b,dt,Math.abs(b)<Math.abs(a)?p.release:p.attack);
 s.effort=Math.abs(r.end)<.001&&b===0?0:r.end;
 return clamp(r.area/dt,-1,1);
}
export function yaw232(speed,effort,tier,grip=1,upgrade=1){
 const v=Math.abs(speed),p=profile232(tier);
 if(v<.001)return 0;
 // A relatively flat response band in city speeds, with smooth lateral
 // authority taper at turbo speed. Never multiply by position, road or input direction.
 const low=v/p.radius,lateral=p.lateral*(.76+.24*clamp(grip,.5,1));
 const rate=low/Math.pow(1+(low/p.peak)**4+(low*v/lateral)**4,.25);
 return Math.sign(speed)*rate*clamp(effort,-1,1)*clamp(upgrade,.92,1.15);
}
const tangent=(z,road)=>road==='local'?Math.atan(center(z+.5)+localX65(z+.5)-center(z-.5)-localX65(z-.5)):yaw(z);
export function rate232(p,u,demand,dt,tier,grip=1,upgrade=1){
 const manual=yaw232(p.speed,u,tier,grip,upgrade);
 if(!(dt>0)||p.speed<2.2||Math.abs(demand)>.001)return manual;
 const lane=p.flyover130?{road:'main'}:corridor211(p.z,p.x);
 if(!lane||(!p.flyover130&&turnZone211(p.z,p.x)))return manual;
 const h=tangent(p.z,lane.road),world=yaw(p.z)+p.yaw,error=wrapHeading65(world-h-(Math.cos(world-h)<0?Math.PI:0));
 const velocity=smooth((p.speed-2.2)/4),aligned=1-smooth((Math.abs(error)-.16)/.38),neutral=1-smooth(Math.abs(u)/.35);
 const z2=p.z-Math.cos(world)*p.speed*dt,feed=wrapHeading65(tangent(z2,lane.road)-h)/dt;
 return manual+clamp(feed*.84-error*.95,-.25,.25)*velocity*aligned*neutral;
}
export function wheel232(speed,effort,tier){return profile232(tier).lock*clamp(effort,-1,1)/(1+(Math.abs(speed)/9)**1.5);}
export function envelope232(p,state,demand,tier,grip,upgrade,base,actors,dt){
 // Update the costly look-ahead at 12 Hz, not at every physics substep.
 // Preserve manual yaw and use progressive braking only for a genuine
 // near-term impact, so steering taps don't make acceleration oscillate.
 state.riskClock232=(state.riskClock232??0)-dt;
 if(state.riskClock232<=0||Math.sign(demand)!==state.riskSign232){
  state.riskClock232=.083;state.riskSign232=Math.sign(demand);
  state.risk232=steeringRisk223(p,state,demand,tier,grip,upgrade,actors,{step:step232,rate:rate232});
 }
 const risk=state.risk232;
 const wanted=risk?Math.max(5.8,p.speed*(risk.time<=.36?.76:.89)):Infinity;
 if(!Number.isFinite(state.cap232))state.cap232=Number.isFinite(wanted)?p.speed:Infinity;
 if(Number.isFinite(state.cap232)){
  if(Number.isFinite(wanted))state.cap232+=(wanted-state.cap232)*(-Math.expm1(-dt*9));
  else {state.cap232+=dt*7;if(state.cap232>=base.cap||state.cap232>40)state.cap232=Infinity;}
 }
 return Number.isFinite(state.cap232)&&state.cap232<base.cap?{cap:state.cap232,decel:Math.max(base.decel,risk?.time<=.36?4.8:3.2)}:base;
}
