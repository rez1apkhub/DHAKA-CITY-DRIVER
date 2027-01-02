import {surfaceHeight130} from './flyover130.js';
import {center,yaw} from './roadplay.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
export function worldPose(p,actor=false,out={},heading=p.heading){
 out.x=center(p.z)+p.x;out.z=p.z;out.y=surfaceHeight130(p);
 out.h=p.h??(actor?p.type==='ped'?1.9:p.kind==='bus'||p.kind==='truck'?4.3:2.4:2.6);
 out.yaw=actor?(heading??(yaw(p.z)+(p.dir>0?Math.PI:0))):yaw(p.z)+(p.yaw||0);
 out.w=actor?(p.w??.6):(p.width??1.3);out.l=actor?(p.l??.6):(p.length??2.6);
 return out;
}
// Scalar separating-axis test. Identical four oriented axes and vertical
// separation, without allocating vectors, temporary arrays or object pairs.
export function overlap(a,b){
 if((a.y??0)+(a.h??2.6)<=(b.y??0)||(b.y??0)+(b.h??2.6)<=(a.y??0))return false;
 const dx=a.x-b.x,dz=a.z-b.z,aw=a.w/2,al=a.l/2,bw=b.w/2,bl=b.l/2;
 // L1 rectangle radii conservatively bound any rotated footprint.
 // Avoid trigonometry for distant actors before exact SAT.
 const extent=aw+al+bw+bl;
 if(Math.abs(dx)>=extent||Math.abs(dz)>=extent)return false;
 const ac=Math.cos(a.yaw),as=Math.sin(a.yaw),bc=Math.cos(b.yaw),bs=Math.sin(b.yaw);
 const c=Math.abs(ac*bc+as*bs),q=Math.abs(ac*bs-as*bc);
 if(Math.abs(dx*ac-dz*as)>=Math.abs(ac*ac+as*as)*aw+c*bw+q*bl)return false;
 if(Math.abs(dx*as+dz*ac)>=Math.abs(ac*ac+as*as)*al+q*bw+c*bl)return false;
 if(Math.abs(dx*bc-dz*bs)>=c*aw+q*al+Math.abs(bc*bc+bs*bs)*bw)return false;
 if(Math.abs(dx*bs+dz*bc)>=q*aw+c*al+Math.abs(bc*bc+bs*bs)*bl)return false;
 return true;
}
function mixPose(a,b,t){const turn=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));return {...b,x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:lerp(a.y??0,b.y??0,t),yaw:a.yaw+turn*t};}
// Sweeps both moving bodies in world coordinates, including the actor's orientation.
export function sweptImpact(p0,p1,a0,a1){
 const distance=Math.hypot(p1.x-p0.x,p1.z-p0.z)+Math.hypot(a1.x-a0.x,a1.z-a0.z);
 const radius=Math.hypot(p1.w,p1.l)/2+Math.hypot(a1.w,a1.l)/2;
 if(Math.hypot(p0.x-a0.x,p0.z-a0.z)>radius+distance+.5)return null;
 const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw)));
 const sweep=distance+angle(p0,p1)*Math.hypot(p1.w,p1.l)/2+angle(a0,a1)*Math.hypot(a1.w,a1.l)/2;
 const n=Math.min(64,Math.max(2,Math.ceil(sweep/.18)));
 if(overlap(p0,a0))return {t:0,safe:0,initial:true};
 for(let i=1;i<=n;i++){const t=i/n;if(!overlap(mixPose(p0,p1,t),mixPose(a0,a1,t)))continue;
 let lo=(i-1)/n,hi=t;for(let k=0;k<7;k++){const m=(lo+hi)/2;if(overlap(mixPose(p0,p1,m),mixPose(a0,a1,m)))hi=m;else lo=m;}return {t:hi,safe:lo,initial:false};
 }return null;
}
export function relativeImpact(p,e){const player=worldPose(p),a=worldPose(e,true),ps=p.speed||0,es=e.type==='veh'?e.speed||0:0;
 const vx=-Math.sin(player.yaw)*ps+(e.type==='ped'?-(e.vx||0):Math.sin(a.yaw)*es),vz=-Math.cos(player.yaw)*ps+Math.cos(a.yaw)*es;return Math.hypot(vx,vz);
}
// Smooth torque response and brake priority; same cap/boost as V49.
export function driveResponse({speed,gas,brake,reverse,accel,brakeRate,maxSpeed,battery,dt,previousTorque=0,overCapDecel=4}){
 const requested=battery>0&&gas&&!brake?1:0;
 const torque=lerp(previousTorque,requested,1-Math.exp(-dt*(requested?6:12)));
 let v=speed;
 if(brake)v-=Math.sign(v)*Math.min(Math.abs(v),brakeRate*dt);
 else if(reverse&&!gas&&battery>0)v=v>.3?Math.max(0,v-brakeRate*.8*dt):Math.max(-3.2,v-accel*.6*dt);
 else if(gas&&battery>0){if(v<maxSpeed)v=Math.min(maxSpeed,v+accel*torque*(1-.7*Math.max(0,v)/Math.max(maxSpeed,.01))*dt);}
 else v-=Math.sign(v)*Math.min(Math.abs(v),(1.1+Math.abs(v)*.016)*dt);
 if(v>maxSpeed)v=Math.max(maxSpeed,v-Math.max(0,overCapDecel)*dt);
 return {speed:v,torque};
}
export function suspensionStep(state,speed,previousSpeed,steer,dt,bump=1){
 const a=(speed-previousSpeed)/Math.max(.001,dt);
 const pitch=clamp(a*.003,-.065,.045)*bump;
 const roll=-steer*Math.min(Math.abs(speed),22)*.0035*bump;
 const k=1-Math.exp(-dt*7);
 return {pitch:lerp(state.pitch||0,pitch,k),roll:lerp(state.roll||0,roll,k)};
}
// Fractional cadence avoids 60 Hz refresh rounding into 30 Hz on 144/90 Hz panels.
export function frameDue(now,last,interval){return now-last>=interval-.7;}

// Bounded catch-up steps: no teleport/network/charge overrun after a long stall.
export function simulationSteps57(seconds){
 const total=Math.max(0,Math.min(.12,Number.isFinite(seconds)?seconds:0));
 const n=Math.max(1,Math.ceil(total/(1/30)));
 return {total,n,dt:total/n};
}
export const smoothAngle57=(current,target,dt,rate=6)=>current+Math.atan2(Math.sin(target-current),Math.cos(target-current))*(1-Math.exp(-Math.max(0,dt)*rate));
export function mirrorPlan57(now,state,quality='medium',scale=1,visible=true){
 if(!visible)return {index:null,state:{last:-Infinity,next:0}};
 const pair={low:300,medium:190,high:130,ultra:100}[quality]??190;
 const interval=pair/2*(scale<.8?1.8:1);
 if(now-(state?.last??-Infinity)<interval)return {index:null,state};
 const index=state?.next??0;
 return {index,state:{last:now,next:1-index}};
}

// Conservative longitudinal broad phase; rotation fits inside each body's circumscribed circle.
export function sweepZMayOverlap61(a0,a1,b0z,b1z,bw=.6,bl=.6){
 const margin=Math.max(Math.hypot(a0.w,a0.l),Math.hypot(a1.w,a1.l))/2+Math.hypot(bw,bl)/2;
 return Math.min(a0.z,a1.z)-margin<=Math.max(b0z,b1z)&&Math.max(a0.z,a1.z)+margin>=Math.min(b0z,b1z);
}
// Discrete sizes avoid reallocating GPU render targets on every change in resolution.
export function mirrorSize61(quality,scale,previous){
 const compact=quality==='low'||scale<(previous===192?.85:.72);
 return compact?192:320;
}
