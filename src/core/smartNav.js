import {center} from './roadplay.js';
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
 const px=center(p.z)+p.x,pz=p.z;
 if(!world?.length)return {distance:0,remaining:[],error:0};
 let best=Infinity,index=0,point=world[0];
 for(let i=0;i<Math.min(world.length-1,45);i++){
  const a=world[i],b=world[i+1],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
  const u=l?Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/l)):0;
  const q={x:a.x+u*dx,z:a.z+u*dz},d=Math.hypot(px-q.x,pz-q.z);
  if(d<best-1e-6){best=d;index=i+1;point=q;}
 }
 if(!Number.isFinite(best))best=Math.hypot(px-point.x,pz-point.z);
 const remaining=[point,...world.slice(index||1)];let distance=best;
 for(let i=1;i<remaining.length;i++)distance+=Math.hypot(remaining[i].x-remaining[i-1].x,remaining[i].z-remaining[i-1].z);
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
