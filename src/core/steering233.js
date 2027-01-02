// V233: progressive button-to-wheel travel. The digital button is a target,
// never a full-lock command. Integrate the bounded travel exactly, including
// mid-frame release / reversals, rather than applying a large initial jump.
import {center,yaw,localX65,wrapHeading65} from './roadplay.js';
import {corridor211,turnZone211} from './lanes211.js';
import {steeringRisk223} from './steering223.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const profiles=Object.freeze({
 rickshaw:Object.freeze({attack:.285,release:.095,reverse:.080,radius:1.65,peak:.97,lateral:6.8,lock:.52}),
 premium:Object.freeze({attack:.300,release:.100,reverse:.083,radius:1.85,peak:.94,lateral:7.4,lock:.50}),
 cng:Object.freeze({attack:.265,release:.088,reverse:.072,radius:2.05,peak:1.00,lateral:9.3,lock:.54}),
 car:Object.freeze({attack:.325,release:.105,reverse:.088,radius:2.75,peak:.90,lateral:9.8,lock:.48})
});
export const profile233=t=>profiles[t]??profiles.rickshaw;
// Piecewise exact integration of actuator travel. Crossing zero on reversal
// is a separate fast unwind, then a normal gradual turn in the new direction.
function toward(a,b,t,fullTime){
 const travel=Math.abs(b-a)*fullTime,spent=Math.min(t,travel);
 const end=travel===0?b:a+Math.sign(b-a)*spent/fullTime;
 return {end:spent>=travel?b:end,area:(a+end)*.5*spent+b*(t-spent)};
}
export function step233(s,demand,dt,speed,tier){
 if(!(dt>0)||!Number.isFinite(dt))return Number(s.effort)||0;
 const p=profile233(tier),a=clamp(Number(s.effort)||0,-1,1),b=clamp(Number(demand)||0,-1,1);
 let r;
 if(a*b<0){
  const cross=Math.abs(a)*p.reverse;
  if(dt<=cross)r=toward(a,0,dt,p.reverse);
  else{
   const q=toward(a,0,cross,p.reverse),v=toward(0,b,dt-cross,p.attack);
   r={end:v.end,area:q.area+v.area};
  }
 }else r=toward(a,b,dt,Math.abs(b)<Math.abs(a)?p.release:p.attack);
 s.effort=clamp(r.end,-1,1);
 s.neutral233=Math.abs(b)>.001?0:Math.min(1,(s.neutral233??1)+dt);
 return clamp(r.area/dt,-1,1);
}
export function yaw233(speed,effort,tier,grip=1,upgrade=1){
 const v=Math.abs(speed),p=profile233(tier);
 if(v<.001||!Number.isFinite(v))return 0;
 // Strong sustained turn authority in town; lateral acceleration tapers
 // smoothly at high speed. Upgrade does not multiply the small-tap response
 // without a bound (including old saves with max steering upgrades).
 const low=v/p.radius,lateral=p.lateral*(.76+.24*clamp(grip,.5,1));
 const rate=low/Math.pow(1+(low/p.peak)**4+(low*v/lateral)**4,.25);
 return Math.sign(speed)*rate*clamp(effort,-1,1)*clamp(upgrade,.92,1.10);
}
const tangent=(z,road)=>road==='local'?Math.atan(center(z+.5)+localX65(z+.5)-center(z-.5)-localX65(z-.5)):yaw(z);
export function rate233(p,u,demand,dt,tier,grip=1,upgrade=1,state=null){
 const manual=yaw233(p.speed,u,tier,grip,upgrade);
 // A deliberate button press keeps the original V233 response.
 // Neutral road-following does not target any lane centre, route or GPS point.
 // Hold the driver's chosen road-relative offset by damping only heading
 // error. Full curvature feed-forward avoids the old drift on winding roads.
 if(!(dt>0)||Math.abs(p.speed)<.12||Math.abs(demand)>.001)return manual;
 const settle=smooth(((state?.neutral233??1)-.10)/.20);
 if(settle<=0)return manual;
 const lane=p.flyover130?{road:'main'}:corridor211(p.z,p.x);
 if(!lane)return manual;
 const h=tangent(p.z,lane.road),world=yaw(p.z)+p.yaw,error=wrapHeading65(world-h-(Math.cos(world-h)<0?Math.PI:0));
 // A vehicle in a genuine turning manoeuvre stays under manual control,
 // including at cross streets and roundabouts. On a longitudinal through
 // route, continue the same neutral curve correction across intersections.
 const aligned=1-smooth((Math.abs(error)-.18)/.26);
 if(aligned<=0||(!p.flyover130&&turnZone211(p.z,p.x)&&Math.abs(error)>.18))return manual;
 const neutral=1-smooth(Math.abs(u)/.20);
 const z2=p.z-Math.cos(world)*p.speed*dt,feed=wrapHeading65(tangent(z2,lane.road)-h)/dt;
 // Damping is speed-aware, cannot rotate a stationary vehicle and never
 // adds a lateral position jump. No dead band that preserves constant drift.
 const damp=Math.min(2.8,Math.abs(p.speed)*.8);
 return manual+clamp(feed-error*damp,-.42,.42)*aligned*neutral*settle;
}
export function wheel233(speed,effort,tier){return profile233(tier).lock*clamp(effort,-1,1)/(1+(Math.abs(speed)/9)**1.5);}
export function envelope233(p,state,demand,tier,grip,upgrade,base,actors,dt){
 state.riskClock232=(state.riskClock232??0)-dt;
 if(state.riskClock232<=0||Math.sign(demand)!==state.riskSign232){
  state.riskClock232=.083;state.riskSign232=Math.sign(demand);
  state.risk232=steeringRisk223(p,state,demand,tier,grip,upgrade,actors,{step:step233,rate:rate233});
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
