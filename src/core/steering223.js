// DCR original digital/analogue steering controller. One automatic vehicle-
// specific tune. No copied game physics, no steering selection screen.
import {center,yaw,localX65,wrapHeading65} from './roadplay.js';
import {corridor211,turnZone211} from './lanes211.js';
import {junctionAt} from './junctions.js';
import {shortcutZ} from './urban46.js';
import {nextFlyoverLayer130,flyoverGroundBlocked136,flyoverMedianOpen136,surfaceHeight130} from './flyover130.js';
import {medianOpen77} from './corners77.js';
import {roadAllowed} from './network.js';
import {overlap} from './physics50.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const signed=x=>Math.sign(x);
const PROFILES=Object.freeze({
 rickshaw:Object.freeze({attack:.115,release:.050,reverse:.030,radius:1.48,peak:1.65,lateral:4.2,lock:.48}),
 premium:Object.freeze({attack:.120,release:.052,reverse:.031,radius:1.70,peak:1.60,lateral:4.6,lock:.46}),
 cng:Object.freeze({attack:.088,release:.043,reverse:.024,radius:1.95,peak:1.52,lateral:5.6,lock:.52}),
 car:Object.freeze({attack:.127,release:.056,reverse:.033,radius:2.70,peak:1.35,lateral:7.3,lock:.48})
});
export const steeringProfile223=tier=>PROFILES[tier]??PROFILES.rickshaw;
export const steeringState223=()=>({effort:0});
export function resetSteering223(s){s.effort=0;s.neutral233=1;s.risk232=null;s.riskClock232=0;s.riskSign232=0;s.cap232=Infinity;return 0;}
export const CNG_CONTACT_LENGTH223=2.35;
export const CNG_CONTACT_WIDTH223=1.35;

// Exact integral of an exponential segment: tap strength is elapsed-time
// based, not the display refresh rate or the number of physics substeps.
function advance(from,to,dt,tau){
 const change=-Math.expm1(-dt/tau);
 return {end:from+(to-from)*change,area:to*dt+(from-to)*tau*change};
}
export function steeringStep223(s,demand,dt,speed=0,tier='rickshaw'){
 const initial=clamp(Number(s.effort)||0,-1,1);
 if(!(dt>0)||!Number.isFinite(dt))return initial;
 const goal=clamp(Number(demand)||0,-1,1),p=steeringProfile223(tier);
 // Tiny extra damping at speed, never a long response delay. Releasing
 // the button or requesting the opposite direction has its own fast rate.
 const attack=p.attack*(1+.18*smooth(Math.abs(speed)/20));
 let result;
 if(initial*goal<0){
  const cross=p.reverse*Math.log1p(Math.abs(initial/goal));
  if(dt<=cross)result=advance(initial,goal,dt,p.reverse);
  else{
   const a=advance(initial,goal,cross,p.reverse),b=advance(0,goal,dt-cross,attack);
   result={end:b.end,area:a.area+b.area};
  }
 }else{
  const tau=goal===0||Math.abs(goal)<Math.abs(initial)?p.release:attack;
  result=advance(initial,goal,dt,tau);
 }
 s.effort=clamp(result.end,-1,1);
 if(goal===0&&Math.abs(s.effort)<.004)s.effort=0;
 return clamp(result.area/dt,-1,1);
}
export function steeringYaw223(speed,effort,tier='rickshaw',grip=1,upgrade=1,corrective=false){
 const v=Math.abs(speed),p=steeringProfile223(tier);
 if(!Number.isFinite(v)||v<.001||!effort)return 0;
 // Blend bicycle-like low-speed curvature and speed-dependent lateral
 // acceleration smoothly. The same authority applies in normal and turbo.
 // A modest corrective margin helps recover from a developing heading error.
 const friction=clamp(grip,.55,1),limit=p.lateral*friction*(corrective?1.12:1);
 const corner=v/p.radius;
 const rate=corner/Math.cbrt(1+(corner/p.peak)**3+(corner*v/limit)**3);
 return signed(speed)*rate*clamp(effort,-1,1)*clamp(upgrade,.85,1.28);
}
const roadTangent=(z,road)=>road==='local'?Math.atan((center(z+.5)+localX65(z+.5))-(center(z-.5)+localX65(z-.5))):yaw(z);
function roadContext(p){
 const lane=p.flyover130?{road:'main'}:corridor211(p.z,p.x);
 if(!lane)return null;
 const road=lane.road,tangent=roadTangent(p.z,road),world=yaw(p.z)+p.yaw;
 const direction=Math.cos(world-tangent)>=0?1:-1;
 return {road,tangent,error:wrapHeading65(world-tangent-(direction<0?Math.PI:0))};
}
// Direction stabilizer only for aligned, forward, faster travel. It follows
// the local road tangent (not a lane centre, route or destination) so manual
// steering remains effective on bends; neutral damping yields to input.
// Connectors, junctions and roundabouts remain manual.
export function steeringRate223(p,effort,demand,dt,tier,grip=1,upgrade=1){
 const v=Math.abs(p.speed),ctx=roadContext(p);
 const h=ctx?.error??wrapHeading65(p.yaw-(Math.cos(p.yaw)<0?Math.PI:0));
 const correcting=h*effort<0&&Math.abs(h)>.075&&p.speed>0;
 const manual=steeringYaw223(p.speed,effort,tier,grip,upgrade,correcting);
 if(!ctx||p.speed<=3||!(dt>0)||(!p.flyover130&&turnZone211(p.z,p.x)))return manual;
 const along=1-smooth((Math.abs(h)-.22)/.33),velocity=smooth((v-3)/4);
 const neutral=1-smooth(Math.max(Math.abs(demand),Math.abs(effort))/.55);
 if(along*velocity<.001)return manual;
 const z2=p.z-Math.cos(yaw(p.z)+p.yaw)*p.speed*dt;
 const curve=wrapHeading65(roadTangent(z2,ctx.road)-ctx.tangent)/dt;
 const junction=p.flyover130?1:smooth((Math.min(Math.abs(p.z-junctionAt(p.z).z),Math.abs(p.z-shortcutZ(p.z)))-16)/12);
 // Curvature feed-forward preserves the requested lateral change on a bend.
 // Neutral heading damping fades to zero under manual input.
 const assist=clamp(curve*.88-h*.85*neutral,-.30,.30)*along*velocity*junction;
 return manual+assist;
}
// Use midpoint yaw for translation, then retain the integrated final heading.
// Avoid the old full-frame turn-at-end bias on slower phones.
export function steeringMove223(p,rate,dt,advanceRoad){
 const initial=p.yaw,delta=rate*dt;
 const midpoint={...p,yaw:wrapHeading65(initial+delta*.5)};
 const next=advanceRoad(midpoint,dt);
 // Turn-in remains available even while translation is blocked at the curb.
 // The actual contact still stops movement and triggers the existing collision.
 return {...next,yaw:wrapHeading65(initial+delta+yaw(p.z)-yaw(next.z))};
}
export function wheelAngle223(speed,effort,tier){
 const p=steeringProfile223(tier),v=Math.abs(speed);
 return p.lock*clamp(effort,-1,1)/(1+(v/7)**1.6);
}
function validRoad(p,z,x){
 const layer=nextFlyoverLayer130(p,z,x,!!p.flyoverEnabled130,Math.max(.65,(p.width||1.3)/2+.18));
 if(layer===null)return null;
 if(!layer&&(!roadAllowed(z,x)||(Math.abs(x)<1&&!medianOpen77(z)&&!(p.flyoverEnabled130&&flyoverMedianOpen136(z)))||(p.flyoverEnabled130&&flyoverGroundBlocked136(z,x,Math.max(.55,(p.width||1.3)/2+.12)))))return null;
 return layer;
}
// Advisory arc, not automatic steering or collision immunity. Only probe
// near vehicles, only while the driver is actively turning at road speed.
// Keep normal cornering and throttle unchanged on a clear trajectory.
export function steeringRisk223(p,state,demand,tier,grip,upgrade,actors=[],model={step:steeringStep223,rate:steeringRate223}){
 const v=p.speed;if(v<7||Math.max(Math.abs(demand),Math.abs(state.effort))<.045)return null;
 let q={...p},s={effort:state.effort,neutral233:state.neutral233};
 const maxDist=v*.72+8,near=[],playerRadius=Math.hypot(p.width??1.3,p.length??2.6)/2;
 for(const e of actors){
  if(e.type!=='veh'||Math.abs(e.z-p.z)>maxDist||Math.abs(e.x-p.x)>maxDist+6||Math.abs(surfaceHeight130(e)-surfaceHeight130(p))>2.6)continue;
  const angle=e.mesh?.rotation?.y??(yaw(e.z)+(e.dir>0?Math.PI:0));
  const w=e.w??1.8,l=e.l??4.2,speed=e.speed??0;
  near.push({x:center(e.z)+e.x,z:e.z,yaw:angle,w,l,vx:-Math.sin(angle)*speed,vz:-Math.cos(angle)*speed,
   radius:playerRadius+Math.hypot(w,l)/2,y:surfaceHeight130(e),flyover130:!!e.flyover130});
 }
 const step=.18;
 for(let i=1;i<=4;i++){
  const u=model.step(s,demand,step,v,tier),rate=model.rate(q,u,demand,step,tier,grip,upgrade,s);
  const angle=yaw(q.z)+q.yaw+rate*step*.5;
  const z=q.z-Math.cos(angle)*v*step,x=center(q.z)+q.x-Math.sin(angle)*v*step-center(z);
  const layer=validRoad(q,z,x);
  if(layer===null)return {kind:'edge',time:i*step};
  q={...q,z,x,yaw:wrapHeading65(q.yaw+rate*step+yaw(q.z)-yaw(z)),flyover130:layer};
  const a={x:center(z)+x,z,yaw:yaw(z)+q.yaw,w:p.width??1.3,l:p.length??2.6,y:surfaceHeight130(q)};
  for(const e of near){
   if(layer!==e.flyover130)continue;
   const t=i*step,x=e.x+e.vx*t,z=e.z+e.vz*t,dx=x-a.x,dz=z-a.z;
   // Circumscribed circles form a conservative reject for any orientation.
   // Keep the original exact oriented overlap for all possible contacts.
   if(dx*dx+dz*dz>e.radius*e.radius+1e-8)continue;
   const b={...e,x,z};
   if(overlap(a,b))return {kind:'traffic',time:t};
  }
 }
 return null;
}
export function steeringEnvelope223(p,state,demand,tier,grip,upgrade,base,actors){
 const risk=steeringRisk223(p,state,demand,tier,grip,upgrade,actors);
 if(!risk)return base;
 const cap=Math.min(base.cap,Math.max(5.8,p.speed*(risk.time<=.36?.70:.83)));
 return cap<base.cap?{cap,decel:Math.max(base.decel,risk.time<=.36?5.6:3.4)}:base;
}
