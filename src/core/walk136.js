import {center} from './roadplay.js';
// Collision against nearby static/dynamic ground objects, in world coordinates.
// The grid is indexed by 5m longitudinal cells. Sweep through unique objects.
export function clearSegment136(grid,z0,x0,z1,x1,margin=.37){
 if(!grid)return true;
 const wx0=center(z0)+x0,wx1=center(z1)+x1,dx=wx1-wx0,dz=z1-z0;
 const seen=new Set();
 for(let k=Math.floor((Math.min(z0,z1)-margin)/5);k<=Math.floor((Math.max(z0,z1)+margin)/5);k++)for(const o of grid.get(k)??[]){
  if(seen.has(o))continue;seen.add(o);
  let lo=0,hi=1;
  for(const [v,d,min,max] of [[wx0,dx,o.wx-o.hx-margin,o.wx+o.hx+margin],[z0,dz,o.z-o.hz-margin,o.z+o.hz+margin]]){
   if(Math.abs(d)<1e-9){if(v<min||v>max){lo=1;hi=0;break;}}
   else{const a=(min-v)/d,b=(max-v)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)break;}
  }
  if(lo<=hi)return false;
 }
 return true;
}
export function addObstacle136(grid,wx,z,hx,hz){
 if(![wx,z,hx,hz].every(Number.isFinite)||hx<0||hz<0)return;
 const o={wx,z,hx,hz};for(let k=Math.floor((z-hz-1)/5);k<=Math.floor((z+hz+1)/5);k++){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o);}
}
export function walkerMotion136(actor,dt,dx,dz){
 const dist=Math.hypot(dx,dz),speed=dist/Math.max(.001,dt);
 actor.gait136=(actor.gait136??0)+(Math.min(1,speed/1.05)-(actor.gait136??0))*(1-Math.exp(-dt*11));
 actor.phase136=(actor.phase136??actor.phase??0)+dist*6.3;
 if(dist>.0001){const target=Math.atan2(-dx,-dz),from=actor.heading136??target;
  actor.heading136=from+Math.atan2(Math.sin(target-from),Math.cos(target-from))*(1-Math.exp(-dt*10));}
 return {phase:actor.phase136,gait:actor.gait136,heading:actor.heading136,bob:(1-Math.cos(actor.phase136*2))*.012*actor.gait136};
}
