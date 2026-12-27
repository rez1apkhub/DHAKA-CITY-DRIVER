import {surfaceHeight130} from './flyover130.js';
import {center,yaw} from './roadplay.js';
import {networkRoute,routeWorld} from './network.js';
import {stationsNear} from './charging41.js';
// North-up world projection; both player and destination share one scale.
export function navigationFrame(p,target,targetX=-6.5,route=[],local=false){
 const x=center(p.z)+p.x, z=p.z;
 const tx=target==null?x:center(target)+targetX;
 const extent=Math.max(50,Math.abs((target??z)-z),Math.abs(tx-x),...(route??[]).map(v=>Math.max(Math.abs(v.x-x),Math.abs(v.z-z))));
 const scale=local?0.78:Math.min(1.15,58/extent);
 return {scale, project:(wx,wz)=>({x:75+(wx-x)*scale,y:75+(wz-z)*scale}), distance:target==null?null:Math.hypot(tx-x,target-z)};
}
export function signalPhase(seconds,z){const t=((seconds+Math.round(z/180)*7)%32+32)%32;return t<18?'green':t<21?'amber':'red';}

// V68: measure true remaining route length by projecting the player on the
// nearest route segment near the last calculated start, not straight-line distance.
export function routeProgress68(world,p){
 const px=center(p.z)+p.x,pz=p.z,py=surfaceHeight130(p);
 if(!world?.length)return {distance:0,remaining:[],error:0};
 let best=Infinity,index=0,point=world[0];
 for(let i=0;i<world.length-1;i++){
  const a=world[i],b=world[i+1],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
  const u=l?Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/l)):0;
  const q={x:a.x+u*dx,z:a.z+u*dz,...(a.flyover130||b.flyover130?{y:(a.y??0)+u*((b.y??0)-(a.y??0)),flyover130:true}:{})},d=Math.hypot(px-q.x,pz-q.z,py-(q.y??0));
  if(d<best-1e-6){best=d;index=i+1;point=q;}
 }
 if(!Number.isFinite(best))best=Math.hypot(px-point.x,pz-point.z,py-(point.y??0));
 const remaining=[point,...world.slice(index||1)];let distance=best;
 for(let i=1;i<remaining.length;i++)distance+=Math.hypot(remaining[i].x-remaining[i-1].x,remaining[i].z-remaining[i-1].z,(remaining[i].y??0)-(remaining[i-1].y??0));
 return {distance,remaining:[{x:px,z:pz},...remaining],error:best};
}
export function nearestCharger68(p,cost=()=>0){
 const station=stationsNear(p.z,300).map(z=>({z,route:networkRoute(p,z,cost,-7.4)})).filter(v=>Number.isFinite(v.route.cost));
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
export function guidance71(path,p,progress,routeDistance){
 if(!path?.length||!progress)return null;
 const travelled=Math.max(0,(routeDistance??progress.distance)-progress.distance+progress.error);
 let walked=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],edge=routeWorld([a,b]);
  const len=edge.slice(1).reduce((sum,v,j)=>sum+Math.hypot(v.x-edge[j].x,v.z-edge[j].z),0);
  const lateral=Math.abs(b.x-a.x)>10&&Math.abs(b.z-a.z)<=6;
  if(lateral&&walked+len>travelled+1){
   const distance=Math.max(0,walked-travelled),dx=b.x-a.x,dz=b.z-a.z;
   let incoming=0;
   for(let j=i-1;j>0;j--){const v=path[j],u=path[j-1];if(Math.abs(v.z-u.z)>10){incoming=Math.sign(v.z-u.z);break;}}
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
 return (progress.error>4&&age>=.65)||age>=5||Math.abs(p.z-cache.z)>90||Math.abs(p.x-cache.x)>22;
}
