// Arcade speed settings (simulation only; not real-world vehicle advice).
export const BASE_SPEED_KMH=82;
export const MAX_UPGRADE_KMH=102;
export const speedForLevel=level=>(BASE_SPEED_KMH+Math.max(0,Math.min(5,Number(level)||0))*4)/3.6;
export const steeringAtSpeed=(speed,cap)=>1-.62*Math.min(1,Math.abs(speed)/Math.max(1,cap));
export const GRAPHICS=Object.freeze({low:{pixelRatio:1,shadow:0,detail:0},medium:{pixelRatio:1.25,shadow:0,detail:1},high:{pixelRatio:1.65,shadow:1024,detail:2},ultra:{pixelRatio:2,shadow:2048,detail:3}});
export const graphicsProfile=q=>GRAPHICS[q]||GRAPHICS.medium;

// Sweep short segments at high arcade speed; include endpoint even at low speed.
export function collisionSamples(previous,current){const dx=current.x-previous.x,dz=current.z-previous.z,n=Math.min(12,Math.max(1,Math.ceil(Math.hypot(dx,dz)/.35)));return Array.from({length:n},(_,i)=>{const t=(i+1)/n;return {x:previous.x+dx*t,z:previous.z+dz*t};});}
