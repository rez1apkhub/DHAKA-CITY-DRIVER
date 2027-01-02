import {laneRoute211} from './laneRoute211.js';
import {laneKey211} from './lanes211.js';
import {surfaceHeight130} from './flyover130.js';
import {center,yaw} from './roadplay.js';
import {routeWorld} from './network.js';
import {stationsNear} from './charging41.js';
// North-up world projection; both player and destination share one scale.
export function navigationFrame(p,target,targetX=-6.5,route=[],local=false){
 const x=center(p.z)+p.x, z=p.z;
 const tx=target==null?x:center(target)+targetX;
 let extent=Math.max(50,Math.abs((target??z)-z),Math.abs(tx-x));for(const v of route??[])extent=Math.max(extent,Math.abs(v.x-x),Math.abs(v.z-z));
 const scale=local?0.78:Math.min(1.15,58/extent);
 return {scale, project:(wx,wz)=>({x:75+(wx-x)*scale,y:75+(wz-z)*scale}), distance:target==null?null:Math.hypot(tx-x,target-z)};
}
export function signalPhase(seconds,z){const t=((seconds+Math.round(z/180)*7)%32+32)%32;return t<18?'green':t<21?'amber':'red';}

// V68: measure true remaining route length by projecting the player on the
// nearest route segment near the last calculated start, not straight-line distance.
// Prepared once per immutable route snapshot; no change to 3D flyover
// projection or closest-segment selection.
export function prepareRoute178(world){
 const tail=new Float64Array(world.length);
 for(let i=world.length-2;i>=0;i--){const a=world[i],b=world[i+1];tail[i]=tail[i+1]+Math.hypot(b.x-a.x,b.z-a.z,(b.y??0)-(a.y??0));}
 return {world,tail};
}
export function routeProgress68(world,p,prepared=null){
 const px=center(p.z)+p.x,pz=p.z,py=surfaceHeight130(p);
 if(!world?.length)return {distance:0,remaining:[],error:0};
 let best=Infinity,best2=Infinity,index=0,point=world[0];
 for(let i=0;i<world.length-1;i++){
  const a=world[i],b=world[i+1],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
  const u=l?Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/l)):0;
  const x=a.x+u*dx,z=a.z+u*dz,bridge=a.flyover130||b.flyover130,y=bridge?(a.y??0)+u*((b.y??0)-(a.y??0)):0;
  const d2=(px-x)**2+(pz-z)**2+(py-y)**2;
  if(d2<best2){
   const d=Math.hypot(px-x,pz-z,py-y);
   if(d<best-1e-6){best=d;best2=d2;index=i+1;point=bridge?{x,z,y,flyover130:true}:{x,z};}
  }
 }
 if(!Number.isFinite(best))best=Math.hypot(px-point.x,pz-point.z,py-(point.y??0));
 const remaining=[point,...world.slice(index||1)];let distance=best;
 if(prepared?.world===world&&index>0){
  const b=world[index];distance+=Math.hypot(b.x-point.x,b.z-point.z,(b.y??0)-(point.y??0))+prepared.tail[index];
 }else for(let i=1;i<remaining.length;i++)distance+=Math.hypot(remaining[i].x-remaining[i-1].x,remaining[i].z-remaining[i-1].z,(remaining[i].y??0)-(remaining[i-1].y??0));
 return {distance,remaining:[{x:px,z:pz},...remaining],error:best};
}
export function nearestCharger68(p,cost=()=>0,siteFor=z=>({z,x:-7.4})){
 const station=stationsNear(p.z,300).map(z=>({anchorZ:z,site:siteFor(z)})).filter(v=>v.site).map(({anchorZ,site})=>({z:site.z,anchorZ,route:laneRoute211(p,site.z,cost,site.x??-7.4)})).filter(v=>Number.isFinite(v.route.cost));
 station.sort((a,b)=>a.route.distance-b.route.distance||a.route.cost-b.route.cost);
 return station[0]??null;
}
// Keep off-screen pins in their actual direction, along a ray from map center.
export function edgePin68(x,y){
 const dx=x-75,dy=y-75,k=Math.min(1,64/Math.max(Math.abs(dx),.001),55/Math.max(Math.abs(dy),.001));
 return {x:75+dx*k,y:75+dy*k,off:k<1,angle:Math.atan2(dx,-dy)};
}
// Screen-space thinning avoids repeatedly drawing thousands of tiny segments.
export function thinRoute68(points,scale,minPx=.7){
 if(points.length<3)return points;
 const out=[points[0]];for(let i=1;i<points.length-1;i++){const a=out.at(-1),b=points[i];if(Math.hypot(a.x-b.x,a.z-b.z)*scale>=minPx)out.push(b);}
 out.push(points.at(-1));return out;
}


// V71: cache routes while progressing, immediately rebuild for a real deviation,
// and periodically refresh congestion costs without jittering at every HUD tick.
export function reroute71(cache,p,target,targetX,now,progress){
 if(!cache||cache.target!==target||cache.targetX!==targetX)return true;
 if(!Number.isFinite(cache.route.cost)||!progress)return true;
 return progress.error>3.2||Math.abs(p.z-cache.z)>42||Math.abs(p.x-cache.x)>18||now-cache.t>=3;
}
// Geometry-based instruction from the route graph, with driver-facing orientation
// for immediate turns (including reverse-direction travel).
export function prepareGuidance178(path){
 let incoming=0;const lengths=new Float64Array(path.length),directions=new Int8Array(path.length);
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],edge=routeWorld([a,b]);let len=0;
  for(let j=1;j<edge.length;j++)len+=Math.hypot(edge[j].x-edge[j-1].x,edge[j].z-edge[j-1].z);
  lengths[i]=len;directions[i]=incoming;if(Math.abs(b.z-a.z)>10)incoming=Math.sign(b.z-a.z);
 }
 return {path,lengths,directions};
}
export function guidance71(path,p,progress,routeDistance,prepared=null){
 if(!path?.length||!progress)return null;
 const travelled=Math.max(0,(routeDistance??progress.distance)-progress.distance+progress.error);
 let walked=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];
  const edge=prepared?.path===path?null:routeWorld([a,b]);
  const len=edge?edge.slice(1).reduce((sum,v,j)=>sum+Math.hypot(v.x-edge[j].x,v.z-edge[j].z),0):prepared.lengths[i];
  const lateral=Math.abs(b.x-a.x)>10&&Math.abs(b.z-a.z)<=6;
  if(lateral&&walked+len>travelled+1){
   const distance=Math.max(0,walked-travelled),dx=b.x-a.x,dz=b.z-a.z;
   let incoming=0;
   if(prepared?.path===path)incoming=prepared.directions[i];else for(let j=i-1;j>0;j--){const v=path[j],u=path[j-1];if(Math.abs(v.z-u.z)>10){incoming=Math.sign(v.z-u.z);break;}}
   const heading=(p.yaw||0)+yaw(p.z);
   const right=dx*Math.cos(heading)-dz*Math.sin(heading);
   const side=distance<10||!incoming?(right<0?'Left':'Right'):(dx*incoming>0?'Left':'Right');
   return {side,distance};
  }
  walked+=len;
 }
 return progress.distance<=12?{side:'Stop',distance:progress.distance}:null;
}

// V87: conservative game ETA in seconds; congestion is expressed in equivalent metres.
export function routeEta87(distance,cost=distance){
 if(!Number.isFinite(distance)||distance<0)return null;
 const delay=Number.isFinite(cost)?Math.max(0,cost-distance):0;
 return Math.ceil(distance/8+delay/6);
}
export function reroute87(cache,p,target,targetX,now,progress){
 if(!cache||cache.target!==target||cache.targetX!==targetX)return true;
 const age=now-cache.t;
 if(!Number.isFinite(cache.route.cost)||!progress)return age>=1;
 // Leaving a turn in a different confirmed carriageway invalidates the old
 // route immediately, before it can paint a shortcut across a median.
 const key=laneKey211(p);if(cache.laneKey211!==undefined&&key!==null&&key!==cache.laneKey211)return true;
 return (progress.error>4&&age>=.65)||age>=5||Math.abs(p.z-cache.z)>90||Math.abs(p.x-cache.x)>22;
}
