// Visual wheel travel for rear differential; the player collision body is not altered.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function wheelTravel147(speed,steer,dt,track=1.24){
 const s=speed*Math.max(0,dt),curvature=clamp(steer,-1,1)*Math.min(.48,.11+1/(Math.abs(speed)+3));
 const inner=curvature*track/2;
 return {front:s*Math.sqrt(1+curvature*curvature*.92),left:s*(1+inner),right:s*(1-inner)};
}
export function brakeGlow147(previous,speed,braking,dt){
 const decel=(Math.abs(previous)-Math.abs(speed))/Math.max(dt,.001);
 return braking||decel>2.6?1.65:.28;
}
