// Bounded, allocation-light camera and collision safeguards. All coordinates
// below are world coordinates; flyover and surface actors remain separate.
import {overlap} from './physics50.js';
import {flyoverAt136,flyoverHeight130} from './flyover130.js';
import {center} from './roadplay.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function roadLightFloor193(night=0,cloud=0){
 return .16+.10*clamp(night,0,1)+.045*clamp(cloud,0,1);
}
export function fogVisibility193(visibility,kind){
 return kind==='Fog'?Math.max(105,visibility):visibility;
}
// Slab intersection against a padded, upright oriented vehicle bounding box.
export function boxEntry193(a,b,x,y,z,w,h,l,yaw=0,pad=.22){
 const c=Math.cos(yaw),s=Math.sin(yaw),ax=a.x-x,az=a.z-z,dx=b.x-a.x,dz=b.z-a.z;
 const px=ax*c-az*s,pz=ax*s+az*c,vx=dx*c-dz*s,vz=dx*s+dz*c;
 let lo=0,hi=1;
 for(let axis=0;axis<3;axis++){
  const p=axis===0?px:axis===1?a.y-y:pz,d=axis===0?vx:axis===1?b.y-a.y:vz;
  const min=axis===1?-pad:-(axis===0?w:l)/2-pad,max=axis===1?h+pad:(axis===0?w:l)/2+pad;
  if(Math.abs(d)<1e-8){if(p<min||p>max)return Infinity;continue;}
  const t0=(min-p)/d,t1=(max-p)/d;lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));if(lo>hi)return Infinity;
 }
 return lo;
}
export function cameraLimit193(a,b,list,hidden,grid,flyover=false){
 hidden.length=0;let limit=1;
 const length=Math.max(.1,Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)),margin=.36/length,minGap=Math.min(.95,3.1/length+margin);
 for(const e of list??[]){
  if(e.type!=='veh'||!e.mesh?.visible||Math.abs(e.z-a.z)>21)continue;
  const m=e.mesh,p=m.position,h=e.kind==='bus'||e.kind==='truck'?4.4:e.kind==='ambulance'?2.8:e.kind==='car'?1.9:2.4;
  const t=boxEntry193(a,b,p.x,p.y,p.z,e.w,h,e.l,m.rotation.y,.35);
  if(!Number.isFinite(t))continue;
  // The player and camera anchor are inside a vehicle's bounds: retracting
  // cannot reveal the player. Hide only this occluder for the single draw.
  if(t<minGap)hidden.push(m);else limit=Math.min(limit,t-margin);
 }
 // Actual streamed static obstacle proxy heights (not the entire scene mesh).
 if(grid)for(let k=Math.floor(Math.min(a.z,b.z)/5)-1;k<=Math.floor(Math.max(a.z,b.z)/5)+1;k++){
  for(const o of grid.get(k)??[]){
   if(!Number.isFinite(o.cameraTop193))continue;
   const base=o.cameraBottom193??0,t=boxEntry193(a,b,o.wx,base,o.z,o.hx*2,o.cameraTop193-base,o.hz*2,0,.25);
   if(t>.03&&Number.isFinite(t))limit=Math.min(limit,t-margin);
  }
 }
 // The deck is sloped: sample only the short camera segment, in world space.
 if(flyover)for(let i=1;i<=16;i++){
  const t=i/16,z=a.z+(b.z-a.z)*t,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,f=flyoverAt136(z);
  if(f&&Math.abs(x-center(z)-f.x)<f.half+.25){
   const deck=flyoverHeight130(z);
   if(deck>.45&&y>deck-f.depth-.28&&y<deck+.32){limit=Math.min(limit,(i-1)/16-margin);break;}
  }
 }
 return clamp(limit,.24,1);
}
export function cameraRecovery193(previous,desired,dt,snap=false){
 return snap||desired<previous?desired:Math.min(desired,previous+(desired-previous)*(1-Math.exp(-Math.max(0,dt)*5)));
}
export function withCameraOcclusion193(hidden,draw){
 if(!hidden?.length)return draw();
 const restored=[];
 try{for(const m of hidden){if(m.visible){m.visible=false;restored.push(m);}}return draw();}
 finally{for(const m of restored)m.visible=true;}
}
// Only reject newly introduced AI overlaps; permit already touching actors to
// separate, and preserve genuine player-initiated collisions.
export function newAIOverlap193(before,after,otherBefore,otherAfter){
 if(!overlap(after,otherAfter))return false;
 if(overlap(before,otherBefore))return false;
 return true;
}
