const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rideLoad(occupied,trait){const mass=occupied?(trait==='family'?2:1):0;return {accel:1/(1+.25*mass),brake:1/(1+.18*mass),energy:1+.24*mass};}
export function energyUsed(speed,dt,energyFactor,maxSpeed,load,gas){return Math.abs(speed)*dt*.0065*energyFactor*(.7+.6*Math.abs(speed)/Math.max(1,maxSpeed))*load.energy*(gas?1.15:1);}
export function turnGrip(speed,steer,grip){return clamp(1-Math.abs(steer)*Math.max(0,Math.abs(speed)-4)*.035/Math.max(.3,grip),.55,1);}
export function reputationAfter(old,sat,collisions){return clamp(Math.round((Number.isFinite(old)?old:75)+(sat>=90?3:sat>=75?1:sat<50?-4:0)-Math.min(12,collisions*2)),0,100);}
export function atDropoff(x,z,target){return x>=-9.05&&x<=-2&&Math.abs(z-target)<7;}
