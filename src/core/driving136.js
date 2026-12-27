// Arcade three-wheeler steering. Speed is m/s; angular rate is rad/s.
// Full-turn authority remains available at low speed and progressively
// tapers at high speed. Zero input still preserves actual world heading.
export function steerResponse136(current,target,dt){
 const rate=target===0?18:current*target<0?26:22;
 const v=target+(current-target)*Math.exp(-Math.max(0,dt)*rate);
 return Math.abs(v)<.003?0:v;
}
export function rickshawYaw136(speed,steer,grip=1,premium=false,upgrade=1){
 const v=Math.abs(speed),radius=premium?1.65:1.15;
 const low=Math.min(v/radius,2.5),high=2.5/(1+Math.max(0,v-3.4)*.32);
 return Math.sign(speed)*steer*Math.min(low,high*Math.max(1,Math.min(1.4,upgrade)))*Math.max(.62,Math.min(1,grip));
}
export function turnPace136(speed,steer,dt){
 const v=Math.abs(speed),demand=Math.abs(steer);
 const limit=9.72-3.4*Math.max(0,(demand-.45)/.55);
 return Math.sign(speed)*Math.max(Math.min(v,limit),v-9*Math.max(0,dt));
}
