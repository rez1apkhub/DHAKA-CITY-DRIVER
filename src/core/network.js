import {junctionAt} from './junctions.js';
import {shortcutAt,shortcutCenters, isShortcutConnector} from './urban46.js';
import {roundDistance,roundRoad,ISLAND_R,bypassLane} from './roundabout.js';
import {center} from './roadplay.js';
export const bypassOffset=-29;
export function networkRoute(p,target,cost=()=>0,endX=-6.5){
 const start={x:p.x,z:p.z}, end={x:endX,z:target};
 const lo=Math.floor((Math.min(p.z,target)+120)/180)-1, hi=Math.ceil((Math.max(p.z,target)+120)/180)+1;
 const startBranch=p.x>8.05?junctionAt(p.z).z:null,endBranch=endX>8.05?junctionAt(target).z:null;
 const zs=[...new Set([p.z,target,...[startBranch,endBranch].filter(v=>v!==null),...shortcutCenters(lo*180-120,hi*180-120),...Array.from({length:hi-lo+1},(_,i)=>(lo+i)*180-120)])].sort((a,b)=>a-b);
 const nodes=zs.flatMap(z=>[{x:-6.5,z},{x:bypassOffset,z}]); nodes.push(start,end); const s=nodes.length-2,t=s+1;
 const edges=nodes.map(()=>[]); const link=(a,b)=>{const w=Math.hypot(nodes[a].x-nodes[b].x,nodes[a].z-nodes[b].z);edges[a].push([b,w+cost(nodes[a],nodes[b])]);edges[b].push([a,w+cost(nodes[b],nodes[a])]);};
 zs.forEach((z,i)=>{if(i) {link(i*2,i*2-2);link(i*2+1,i*2-1);}if(Math.abs((z+120)/180-Math.round((z+120)/180))<1e-6||isShortcutConnector(z))link(i*2,i*2+1);});
 const si=zs.indexOf(startBranch??p.z)*2;link(s,si+(p.x<-18?1:0));if(p.x<-8.05&&p.x>-25&& (isShortcutConnector(p.z)||Math.abs(p.z-(Math.round((p.z+120)/180)*180-120))<=6))link(s,si+(p.x<-18?0:1));link(t,zs.indexOf(endBranch??target)*2+(endX<-18?1:0));
 if(startBranch!==null&&startBranch===endBranch)link(s,t);
 const d=nodes.map(()=>Infinity),prev=[],seen=new Set();d[s]=0;
 while(seen.size<nodes.length){let u=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(u<0||d[i]<d[u]))u=i;if(u<0||!Number.isFinite(d[u])||u===t)break;seen.add(u);for(const [v,w] of edges[u])if(d[u]+w<d[v]){d[v]=d[u]+w;prev[v]=u;}}
 const path=[];for(let u=t;u!==undefined;u=prev[u]){path.unshift(nodes[u]);if(u===s)break;}return {path,distance:path.slice(1).reduce((sum,v,i)=>sum+Math.hypot(v.x-path[i].x,v.z-path[i].z),0),cost:d[t]};
}
export function roadAllowed(z,x){const j=Math.round((z+120)/180)*180-120;if(roundDistance(z,x)<ISLAND_R+.7)return false;return shortcutAt(z,x)||Math.abs(x)<=8.05||roundRoad(z,x)||Math.abs(x-bypassOffset)<=4|| (Math.abs(z-j)<=6&&x>=-33&&x<=(junctionAt(z).four?29:8.05));}
export function routeWorld(path){return path.flatMap((a,i)=>{if(!i)return [{x:center(a.z)+a.x,z:a.z}];const b=path[i-1],n=Math.max(1,Math.ceil(Math.abs(a.z-b.z)/2));return Array.from({length:n},(_,k)=>{const t=(k+1)/n,z=b.z+(a.z-b.z)*t;const x=a.x===bypassOffset&&b.x===bypassOffset?bypassLane(z,Math.sign(a.z-b.z)):b.x+(a.x-b.x)*t;return {x:center(z)+x,z};});});}
