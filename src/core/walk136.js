import {center} from './roadplay.js';
// Collision against nearby static/dynamic ground objects, in world coordinates.
// The grid is indexed by 5m longitudinal cells. Sweep through unique objects.
export function clearSegment136(grid,z0,x0,z1,x1,margin=.37){
 if(!grid)return true;
 const wx0=center(z0)+x0,wx1=center(z1)+x1,dx=wx1-wx0,dz=z1-z0;
 const first=Math.floor((Math.min(z0,z1)-margin)/5),last=Math.floor((Math.max(z0,z1)+margin)/5);
 // A single-cell sweep is by far the common case. Multi-cell sweeps
 // deduplicate by object identity exactly as before.
 const seen=first===last?null:new Set();
 for(let k=first;k<=last;k++){
  const bucket=grid.get(k);if(!bucket)continue;
  for(const o of bucket){
   if(seen){if(seen.has(o))continue;seen.add(o);}
   let lo=0,hi=1;
   const xmin=o.wx-o.hx-margin,xmax=o.wx+o.hx+margin,zmin=o.z-o.hz-margin,zmax=o.z+o.hz+margin;
   if(Math.abs(dx)<1e-9){if(wx0<xmin||wx0>xmax)continue;}
   else{const a=(xmin-wx0)/dx,b=(xmax-wx0)/dx;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)continue;}
   if(Math.abs(dz)<1e-9){if(z0<zmin||z0>zmax)continue;}
   else{const a=(zmin-z0)/dz,b=(zmax-z0)/dz;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}
   if(lo<=hi)return false;
  }
 }
 return true;
}
export function addObstacle136(grid,wx,z,hx,hz){
 if(![wx,z,hx,hz].every(Number.isFinite)||hx<0||hz<0)return;
 const o={wx,z,hx,hz};for(let k=Math.floor((z-hz-1)/5);k<=Math.floor((z+hz+1)/5);k++){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o);}return o;
}
export function walkerMotion136(actor,dt,dx,dz){
 const raw=Math.hypot(dx,dz),dist=raw<.002?0:raw,speed=dist/Math.max(.001,dt);
 actor.gait136=(actor.gait136??0)+(Math.min(1,speed/1.05)-(actor.gait136??0))*(1-Math.exp(-dt*11));
 actor.phase136=(actor.phase136??actor.phase??0)+dist*6.3;
 if(speed>.20&&(Math.abs(dz)>.002||actor.cross)){const target=Math.atan2(-dx,-dz),from=actor.heading136??target;
  actor.heading136=from+Math.atan2(Math.sin(target-from),Math.cos(target-from))*(1-Math.exp(-dt*10));}
 return {phase:actor.phase136,gait:actor.gait136,heading:actor.heading136,bob:(1-Math.cos(actor.phase136*2))*.012*actor.gait136};
}
