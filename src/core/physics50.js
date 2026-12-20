import {center,yaw} from './roadplay.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
export function worldPose(p,actor=false){
 return {x:center(p.z)+p.x,z:p.z,yaw:actor?(p.heading??(yaw(p.z)+(p.dir>0?Math.PI:0))):yaw(p.z)+(p.yaw||0),w:actor?(p.w??.6):(p.width??1.3),l:actor?(p.l??.6):(p.length??2.6)};
}
const axes=h=>[{x:Math.cos(h),z:-Math.sin(h)},{x:Math.sin(h),z:Math.cos(h)}];
const dot=(a,b)=>a.x*b.x+a.z*b.z;
export function overlap(a,b){
 const aa=axes(a.yaw),bb=axes(b.yaw),d={x:a.x-b.x,z:a.z-b.z};
 for(const n of [...aa,...bb]){
  const ra=Math.abs(dot(n,aa[0]))*a.w/2+Math.abs(dot(n,aa[1]))*a.l/2;
  const rb=Math.abs(dot(n,bb[0]))*b.w/2+Math.abs(dot(n,bb[1]))*b.l/2;
  if(Math.abs(dot(n,d))>=ra+rb)return false;
 }return true;
}
function mixPose(a,b,t){const turn=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));return {...b,x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),yaw:a.yaw+turn*t};}
// Sweeps both moving bodies in world coordinates, including the actor's orientation.
export function sweptImpact(p0,p1,a0,a1){
 const distance=Math.hypot(p1.x-p0.x,p1.z-p0.z)+Math.hypot(a1.x-a0.x,a1.z-a0.z);
 const radius=Math.hypot(p1.w,p1.l)/2+Math.hypot(a1.w,a1.l)/2;
 if(Math.hypot(p0.x-a0.x,p0.z-a0.z)>radius+distance+.5)return null;
 const n=Math.min(48,Math.max(2,Math.ceil(distance/.18)));
 if(overlap(p0,a0))return {t:0,safe:0,initial:true};
 for(let i=1;i<=n;i++){const t=i/n;if(!overlap(mixPose(p0,p1,t),mixPose(a0,a1,t)))continue;
 let lo=(i-1)/n,hi=t;for(let k=0;k<7;k++){const m=(lo+hi)/2;if(overlap(mixPose(p0,p1,m),mixPose(a0,a1,m)))hi=m;else lo=m;}return {t:hi,safe:lo,initial:false};
 }return null;
}
export function relativeImpact(p,e){const player=worldPose(p),a=worldPose(e,true),ps=p.speed||0,es=e.type==='veh'?e.speed||0:0;
 const vx=-Math.sin(player.yaw)*ps+(e.type==='ped'?-(e.vx||0):Math.sin(a.yaw)*es),vz=-Math.cos(player.yaw)*ps+Math.cos(a.yaw)*es;return Math.hypot(vx,vz);
}
// Smooth torque response and brake priority; same cap/boost as V49.
export function driveResponse({speed,gas,brake,reverse,accel,brakeRate,maxSpeed,battery,dt,previousTorque=0}){
 const requested=battery>0&&gas&&!brake?1:0;
 const torque=lerp(previousTorque,requested,1-Math.exp(-dt*(requested?6:12)));
 let v=speed;
 if(brake)v-=Math.sign(v)*Math.min(Math.abs(v),brakeRate*dt);
 else if(reverse&&!gas&&battery>0)v=v>.3?Math.max(0,v-brakeRate*.8*dt):Math.max(-3.2,v-accel*.6*dt);
 else if(gas&&battery>0){if(v<maxSpeed)v=Math.min(maxSpeed,v+accel*torque*(1-.7*Math.max(0,v)/Math.max(maxSpeed,.01))*dt);}
 else v-=Math.sign(v)*Math.min(Math.abs(v),(1.1+Math.abs(v)*.016)*dt);
 if(v>maxSpeed)v=Math.max(maxSpeed,v-4*dt);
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
