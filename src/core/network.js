import {BYPASS_X} from './roadDimensions161.js';
import {laneX211} from './lanes211.js';
import {MAIN_LIMIT,BYPASS_LEFT,BYPASS_RIGHT,BYPASS_HALF,JUNCTION_HALF} from './roadDimensions161.js';
import {flyoverCorridor130,FLYOVERS136,flyoverHeight130,flyoverAt136} from './flyover130.js';
import {diagonalAt79,diagonalAllowed79,diagonalSites79,diagonalPathX227} from './diagonal79.js';
import {apronAllows77} from './corners77.js';
import {junctionAt} from './junctions.js';
import {shortcutAt,shortcutCenters, isShortcutConnector} from './urban46.js';
import {roundDistance,roundRoad,ROUND_R,ISLAND_R,bypassLane,roundZ} from './roundabout.js';
import {center,localX65,localHalf65,localJunction65,localConnector65} from './roadplay.js';
export const bypassOffset=BYPASS_X;
// Virtual route centerline keeps clear of the island, including graph endpoints.
const bypass65=z=>{const d=Math.abs(z-roundZ(z));return BYPASS_X-(d<15?8.1*Math.cos(d*Math.PI/30)**2:0);};
export function networkRoute(p,target,cost=()=>0,endX=-6.5){
 const start={x:p.x,z:p.z,...(p.flyover130?{flyover130:true}:{})}, end={x:endX,z:target};
 const lo=Math.floor((Math.min(p.z,target)+120)/180)-1, hi=Math.ceil((Math.max(p.z,target)+120)/180)+1;
 const branch=(x,z)=>roundRoad(z,x)?null:x>MAIN_LIMIT?junctionAt(z).z:x<BYPASS_LEFT&&Math.abs(x-localX65(z))>localHalf65&&(localConnector65(z,x)||shortcutAt(z,x))?(isShortcutConnector(z)?shortcutCenters(z-4,z+4)[0]??z:Math.round((z+120)/360)*360-120):x<-MAIN_LIMIT&&x>BYPASS_RIGHT?(isShortcutConnector(z)?shortcutCenters(z-4,z+4)[0]??null:junctionAt(z).z):null;
 const onDiag=a=>a.x<BYPASS_LEFT&&Math.abs(a.x-localX65(a.z))>localHalf65&&diagonalAllowed79(a.z,a.x);
 const startDiag=onDiag(start)?diagonalAt79(start.z):null,endDiag=onDiag(end)?diagonalAt79(end.z):null;
 const startBranch=startDiag?null:branch(p.x,p.z),endBranch=endDiag?null:branch(endX,target);
 const diagonals=diagonalSites79(lo*180-120,hi*180-120);
 const zs=[...new Set([p.z,target,...[startBranch,endBranch].filter(v=>v!==null),...shortcutCenters(lo*180-120,hi*180-120),...diagonals.flatMap(a=>[a.start,a.end]),...Array.from({length:hi-lo+1},(_,i)=>(lo+i)*180-120)])].sort((a,b)=>a-b);
 const nodes=zs.flatMap(z=>[{x:-6.5,z},{x:bypass65(z),z,bypass65:true},{x:localX65(z),z},{x:6.5,z}]); nodes.push(start,end); const s=nodes.length-2,t=s+1;
 const edges=nodes.map(()=>[]); const link=(a,b)=>{const w=worldDistance65(routeWorld([nodes[a],nodes[b]]));edges[a].push([b,w+cost(nodes[a],nodes[b])]);edges[b].push([a,w+cost(nodes[b],nodes[a])]);};
 zs.forEach((z,i)=>{if(i)for(let lane=0;lane<4;lane++)link(i*4+lane,(i-1)*4+lane);
 if(Math.abs((z+120)/180-Math.round((z+120)/180))<1e-6||isShortcutConnector(z))link(i*4,i*4+1);
 if(localJunction65(z)||isShortcutConnector(z))link(i*4+1,i*4+2);
 if(Math.abs(z-junctionAt(z).z)<.001)link(i*4,i*4+3);});
 for(const a of diagonals){link(zs.indexOf(a.start)*4+1,zs.indexOf(a.end)*4+2);}
 const attach=(id,branchZ,diag)=>{
  if(diag){link(id,zs.indexOf(diag.start)*4+1);link(id,zs.indexOf(diag.end)*4+2);return;}
  const a=nodes[id],z=branchZ??a.z,i=zs.indexOf(z)*4;
  const lane=a.x<BYPASS_X-10?2:a.x<-18?1:a.x>0?3:0;
  if(branchZ!==null&&a.z!==z){
   const corner={x:a.x,z};const c=nodes.length;nodes.push(corner);edges.push([]);link(id,c);id=c;
  }
  link(id,i+lane);
  if(branchZ!==null&&a.x<=-MAIN_LIMIT&&a.x>=BYPASS_RIGHT)link(id,i+(lane===1?0:1));
  if(branchZ!==null&&a.x<BYPASS_LEFT&&(localConnector65(a.z,a.x)||shortcutAt(a.z,a.x))){link(id,i+1);link(id,i+2);}
 };
 let attached=false;
 if(p.flyoverEnabled130||p.flyover130)for(const F of FLYOVERS136){
  if(!zs.includes(F.lo)||!zs.includes(F.hi))continue;
  const ids=[F.lo,F.hi].map(z=>{const i=nodes.length;nodes.push({x:F.x,z,flyover130:true});edges.push([]);link(i,zs.indexOf(z)*4);link(i,zs.indexOf(z)*4+3);return i;});
  link(ids[0],ids[1]);
  if(p.flyover130&&flyoverAt136(p.z)===F){link(s,ids[0]);link(s,ids[1]);attached=true;}
 }
 if(!attached)attach(s,startBranch,startDiag);
 attach(t,endBranch,endDiag);
 if(!p.flyover130&&startBranch!==null&&startBranch===endBranch&&Math.abs(p.z-target)<.001)link(s,t);
 const d=nodes.map(()=>Infinity),prev=[],seen=new Set();d[s]=0;
 while(seen.size<nodes.length){let u=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(u<0||d[i]<d[u]))u=i;if(u<0||!Number.isFinite(d[u])||u===t)break;seen.add(u);for(const [v,w] of edges[u])if(d[u]+w<d[v]){d[v]=d[u]+w;prev[v]=u;}}
 const path=[];for(let u=t;u!==undefined;u=prev[u]){path.unshift(nodes[u]);if(u===s)break;}return {path,distance:worldDistance65(routeWorld(path)),cost:d[t]};
}
export function roadAllowed(z,x,flyover=false){if(flyover)return flyoverCorridor130(z,x,.55);const j=Math.round((z+120)/180)*180-120;if(roundDistance(z,x)<ISLAND_R+.7)return false;return diagonalAllowed79(z,x)||apronAllows77(z,x)||localConnector65(z,x)||Math.abs(x-localX65(z))<=localHalf65||shortcutAt(z,x)||Math.abs(x)<=MAIN_LIMIT||roundRoad(z,x)||Math.abs(x-bypassOffset)<=BYPASS_HALF|| (Math.abs(z-j)<=JUNCTION_HALF&&x>=BYPASS_LEFT&&x<=(junctionAt(z).four?29:MAIN_LIMIT));}
export function worldDistance65(points){return points.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-points[i].x,p.z-points[i].z,(p.y??0)-(points[i].y??0)),0);}
export function routeWorld(path){return path.flatMap((a,i)=>{
 if(!i)return [{x:center(a.z)+a.x,z:a.z,...(a.flyover130?{y:flyoverHeight130(a.z),flyover130:true}:{})}];
 const b=path[i-1],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/1.5));
 if(a.flyover130&&b.flyover130)return Array.from({length:n},(_,k)=>{const t=(k+1)/n,z=b.z+(a.z-b.z)*t;return {x:center(z)+b.x+(a.x-b.x)*t,z,y:flyoverHeight130(z),flyover130:true};});
 const local=Math.abs(a.x-localX65(a.z))<.001&&Math.abs(b.x-localX65(b.z))<.001;
 const parallel=a.bypass65&&b.bypass65&&a.z!==b.z;
 // If the player is on the opposite arc of the roundabout, follow the island
 // circumference rather than drawing a chord through the raised center.
 const j=roundZ(b.z),ar=Math.hypot(a.x-BYPASS_X,a.z-j),br=Math.hypot(b.x-BYPASS_X,b.z-j);
 if(!parallel&&!(a.lane211&&a.lane211===b.lane211&&a.dir211===b.dir211)&&ar>=ISLAND_R+.7&&br>=ISLAND_R+.7&&ar<=ROUND_R+.01&&br<=ROUND_R+.01&&Array.from({length:n+1},(_,k)=>{const t=k/n;return Math.hypot(b.x-BYPASS_X+(a.x-b.x)*t,b.z-j+(a.z-b.z)*t)<ISLAND_R+.7;}).some(Boolean)){
  const from=Math.atan2(b.z-j,b.x-BYPASS_X),to=Math.atan2(a.z-j,a.x-BYPASS_X),delta=Math.atan2(Math.sin(to-from),Math.cos(to-from)),count=Math.max(4,Math.ceil(Math.abs(delta)*6));
  return Array.from({length:count},(_,k)=>{const t=(k+1)/count,angle=from+delta*t,r=br+(ar-br)*t,z=j+Math.sin(angle)*r;return {x:center(z)+BYPASS_X+Math.cos(angle)*r,z};});
 }
 return Array.from({length:n},(_,k)=>{const t=(k+1)/n,z=b.z+(a.z-b.z)*t;
 const sameLane=a.lane211&&a.lane211===b.lane211&&a.dir211===b.dir211;
 const x=sameLane?laneX211(a.lane211,z,a.dir211):local?localX65(z):parallel?bypass65(z):(diagonalPathX227(b,a,z)??b.x+(a.x-b.x)*t);
 return {x:center(z)+x,z};});
});}
