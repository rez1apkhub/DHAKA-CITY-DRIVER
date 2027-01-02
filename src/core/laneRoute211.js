// Live navigation on a directed left-hand road graph. The legacy undirected
// network remains available to older tools/tests; all gameplay callers use this.
import {laneX211,corridor211} from './lanes211.js';
import {MAIN_LIMIT,BYPASS_LEFT,BYPASS_RIGHT} from './roadDimensions161.js';
import {center,localX65,localHalf65,localJunction65} from './roadplay.js';
import {junctionAt} from './junctions.js';
import {shortcutCenters,shortcutAt,shortcutZ} from './urban46.js';
import {diagonalAt79,diagonalSites79,diagonalPathX227} from './diagonal79.js';
import {routeWorld,worldDistance65} from './network.js';
import {FLYOVERS136,flyoverAt136,flyoverLane130,flyoverHeight130,portal130,flyoverRange130} from './flyover130.js';
const roads=['main','parallel','local'],dirs=[-1,1],epsilon=1e-5;
const near=(a,b)=>Math.abs(a-b)<epsilon;
const index=(road,dir)=>roads.indexOf(road)*2+(dir===1?1:0);
// Dijkstra only needs a coarse arc-length estimate. Dense polyline generation
// happens once for the winning route, not for every candidate edge.
function edgeLength211(a,b){
 const dz=b.z-a.z,dx=b.x-a.x;
 if(Math.abs(dz)<epsilon)return Math.abs(dx);
 const count=Math.max(1,Math.ceil(Math.abs(dz)/9)),same=a.lane211&&a.lane211===b.lane211&&a.dir211===b.dir211,deck=a.flyover130&&b.flyover130;
 let z=a.z,x=center(z)+a.x,y=deck?flyoverHeight130(z):0,meters=0;
 for(let i=1;i<=count;i++){
  const t=i/count,nextZ=a.z+dz*t,nextX=center(nextZ)+(same?laneX211(a.lane211,nextZ,a.dir211):(diagonalPathX227(a,b,nextZ)??a.x+dx*t)),nextY=deck?flyoverHeight130(nextZ):0;
  meters+=Math.hypot(nextX-x,nextZ-z,nextY-y);z=nextZ;x=nextX;y=nextY;
 }return meters;
}
class Queue211{
 constructor(){this.q=[];}
 push(item){const a=this.q;let i=a.length;a.push(item);while(i){const p=(i-1)>>1;if(a[p][1]<=item[1])break;a[i]=a[p];i=p;}a[i]=item;}
 pop(){const a=this.q,first=a[0],end=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1][1]<a[c][1])c++;if(a[c][1]>=end[1])break;a[i]=a[c];i=c;}a[i]=end;}return first;}
}
export function laneRoute211(p,target,cost=()=>0,endX=-6.5){
 const start={x:p.x,z:p.z,...(p.flyover130?{flyover130:true}:{})},end={x:endX,z:target},lo=Math.floor((Math.min(p.z,target)+120)/180)-1,hi=Math.ceil((Math.max(p.z,target)+120)/180)+1;
 const diag=diagonalSites79(lo*180-120,hi*180-120),junctions=Array.from({length:hi-lo+1},(_,i)=>(lo+i)*180-120),shortcuts=shortcutCenters(lo*180-120,hi*180-120);
 const bridge=(p.flyoverEnabled130||p.flyover130)?FLYOVERS136.filter(f=>f.lo>=lo*180-120&&f.hi<=hi*180-120):[];
 const zs=[...new Set([p.z,target,...junctions,...shortcuts,...diag.flatMap(a=>[a.start,a.end]),...bridge.flatMap(f=>[f.lo,f.hi])])].sort((a,b)=>a-b),zidx=new Map(zs.map((z,i)=>[z,i]));
 const nodes=[],edges=[];const add=node=>{nodes.push(node);edges.push([]);return nodes.length-1;};
 for(const z of zs)for(const road of roads)for(const dir of dirs)add({x:laneX211(road,z,dir),z,lane211:road,dir211:dir});
 const id=(z,road,dir)=>zidx.get(z)*6+index(road,dir);
 const s=add(start),t=add(end);
 const link=(a,b,penalty=0)=>{if(a===b)return;const u=nodes[a],v=nodes[b];
  const meters=edgeLength211(u,v);const extra=cost(u,v);edges[a].push([b,meters+Math.max(0,Number.isFinite(extra)?extra:0)+penalty]);
 };
 const both=(a,b,penalty=0)=>{link(a,b,penalty);link(b,a,penalty);};
 for(let i=1;i<zs.length;i++)for(const road of roads){link(id(zs[i-1],road,1),id(zs[i],road,1));link(id(zs[i],road,-1),id(zs[i-1],road,-1));}
 // Lateral moves and changes of direction ONLY at real open junctions.
 for(const z of [...junctions,...shortcuts]){
  const isJ=near(z,junctionAt(z).z),groundCross=!(p.flyoverEnabled130&&flyoverRange130(z)&&!portal130(z));
  for(const road of roads)if(road!=='main'||groundCross)both(id(z,road,-1),id(z,road,1),10);
  for(const a of dirs)for(const b of dirs){
   if(a===-1||groundCross)both(id(z,'main',a),id(z,'parallel',b),4);
   if(!isJ||localJunction65(z))both(id(z,'parallel',a),id(z,'local',b),4);
  }
 }
 // Diagonal alley is a connector, never a longitudinal wrong-way lane.
 for(const a of diag){
  if(!zidx.has(a.start)||!zidx.has(a.end))continue;
  const left=add({x:a.x0,z:a.start}),right=add({x:a.x1,z:a.end});both(left,right,5);
  for(const dir of dirs){both(id(a.start,'parallel',dir),left,3);both(id(a.end,'local',dir),right,3);}
 }
 const decks=new Map();
 for(const f of bridge)for(const dir of dirs){
  const entry=dir<0?f.hi:f.lo,exit=dir<0?f.lo:f.hi,e=add({x:flyoverLane130(dir,f),z:entry,flyover130:true}),x=add({x:flyoverLane130(dir,f),z:exit,flyover130:true});
  link(id(entry,'main',dir),e,3);link(e,x);link(x,id(exit,'main',dir),3);decks.set(f.id+':'+dir,{entry:e,exit:x});
 }
 function attach(n,isStart){
  const a=nodes[n],attachTo=(to,pen=0)=>isStart?link(n,to,pen):link(to,n,pen);
  if(isStart&&p.flyover130){const f=flyoverAt136(a.z),dir=Math.abs(a.x-(f?.x??0))>.8?Math.sign(a.x-(f?.x??0)):-Math.sign(Math.cos(p.yaw??0))||-1;
   const deck=decks.get(f?.id+':'+dir);if(deck){attachTo(deck.exit);return;}
  }
  // Diagonal interior or transverse connector can attach to both ends.
  const d=diagonalAt79(a.z);
  if(d&&a.x<BYPASS_LEFT&&Math.abs(a.x-localX65(a.z))>localHalf65&&Math.abs(a.x-d.x)<=d.half){
   for(const dir of dirs)for(const [z,road,x] of [[d.start,'parallel',d.x0],[d.end,'local',d.x1]]){
    const c=add({x,z});attachTo(c,2);if(isStart)link(c,id(z,road,dir));else link(id(z,road,dir),c);
   }return;
  }
  const road=corridor211(a.z,a.x);
  if(road){
   const sign=Math.sign(road.offset);let allowed=Math.abs(road.offset)>.18?[sign]:dirs;
   // At the actual intersection, attach both sides where a legal crossing is possible.
   if((near(a.z,junctionAt(a.z).z)||near(a.z,shortcutZ(a.z)))&&!(road.road==='main'&&p.flyoverEnabled130&&flyoverRange130(a.z)&&!portal130(a.z)))allowed=dirs;
   for(const dir of allowed)attachTo(id(a.z,road.road,dir));
   return;
  }
  const j=junctionAt(a.z),sh=shortcutZ(a.z),useShortcut=shortcutAt(a.z,a.x),z=useShortcut?sh:j.z;
  const c=add({x:a.x,z});attachTo(c);
  const attachCross=(road,dir)=>isStart?link(c,id(z,road,dir),3):link(id(z,road,dir),c,3);
  if(a.x>MAIN_LIMIT){for(const dir of dirs)attachCross('main',dir);}
  else if(a.x>BYPASS_RIGHT){for(const dir of dirs){attachCross('main',dir);attachCross('parallel',dir);}}
  else{for(const dir of dirs){attachCross('parallel',dir);if(localJunction65(z)||useShortcut)attachCross('local',dir);}}
 }
 attach(s,true);attach(t,false);
 // A zero-distance or same-connector target must not trigger a detour.
 if(near(start.z,end.z)&&near(start.x,end.x))link(s,t);
 const dist=new Float64Array(nodes.length);dist.fill(Infinity);dist[s]=0;const previous=new Int32Array(nodes.length);previous.fill(-1);const q=new Queue211();q.push([s,0]);
 while(q.q.length){const [u,du]=q.pop();if(du!==dist[u])continue;if(u===t)break;for(const [v,w] of edges[u])if(du+w<dist[v]){dist[v]=du+w;previous[v]=u;q.push([v,dist[v]]);}}
 if(!Number.isFinite(dist[t]))return {path:[start],distance:Infinity,cost:Infinity};
 const path=[];for(let u=t;u>=0;u=previous[u]){path.unshift(nodes[u]);if(u===s)break;}
 const world=routeWorld(path);return {path,world,distance:worldDistance65(world),cost:Math.max(dist[t],worldDistance65(world))};
}
