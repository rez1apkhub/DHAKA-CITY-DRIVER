// A transverse street is a real neighbourhood, not just a connection on the
// minimap. Shared deterministic frontage paths for retail, walkers, parcels.
import {center,localX65,localHalf65,localJunction65} from './roadplay.js';
import {BYPASS_X,BYPASS_HALF,MAIN_HALF,JUNCTION_HALF,SHORTCUT_HALF} from './roadDimensions161.js';
import {junctionAt} from './junctions.js';
import {shortcutCenters} from './urban46.js';
import {onSidewalk76} from './sidewalk76.js';
import {clearWalk99,chooseWalk99} from './walk99.js';
import {clearSegment136} from './walk136.js';
import {walkerMayMove100} from './contact100.js';
const mod=(x,n)=>((x%n)+n)%n;
export function crossStreets232(lo,hi){
 const out=[];
 for(let j=junctionAt(lo).z-180;j<=hi+180;j+=180)if(j>=lo&&j<=hi)out.push({j,half:JUNCTION_HALF,kind:'junction',outer:localJunction65(j),east:junctionAt(j).four});
 for(const j of shortcutCenters(lo,hi))out.push({j,half:SHORTCUT_HALF,kind:'alley',outer:true,east:false});
 return out.sort((a,b)=>a.j-b.j);
}
export function frontageSegments232(s,z,margin=0){
 const inner=[BYPASS_X+BYPASS_HALF+4+margin,-MAIN_HALF-4-margin];
 const out=[inner];
 if(s.outer)out.push([localX65(z)+localHalf65+4+margin,BYPASS_X-BYPASS_HALF-4-margin]);
 if(s.east)out.push([MAIN_HALF+4+margin,28-margin]);
 return out.filter(([a,b])=>b-a>2);
}
export function crossContext232(z,x){
 let best=null,d=Infinity;
 for(const s of crossStreets232(z-24,z+24))for(const [a,b] of frontageSegments232(s,z,-1))if(x>=a&&x<=b&&Math.abs(s.j-z)<d){best=s;d=Math.abs(s.j-z);}
 return best;
}
export const lifeKey232=(z,x)=>{const s=crossContext232(z,x);return s?'cross:'+s.j+':'+Math.floor(x/12):'longitudinal';};
export function crossCrowd232(pz,px,range){
 const result=[],active=crossContext232(pz,px)?.j;
 for(const s of crossStreets232(pz-range-12,pz+range+12))for(const side of [-1,1]){
  const z=s.j+side*(s.half+1);
  for(const [a,b] of frontageSegments232(s,z))for(let k=Math.ceil(a/3.8);k*3.8<=b;k++){
   const x=k*3.8+.22*Math.sin(k*2.1+s.j),seed=Math.round(s.j)*71+k*19+side*13;
   if(x<a||x>b||!onSidewalk76(z,x,.30))continue;
   const dist=Math.hypot(z-pz,x-px);
   if(dist>range+12)continue;
   result.push({key:'cross:'+s.j+':'+side+':'+k,road:'cross',cross:true,side,seed,z,x,a,b,lane:0,score:dist+(active===s.j?-13:44)});
  }
 }
 return result;
}
export function crossShop232(pz,px,range){
 const result=[],active=crossContext232(pz,px)?.j;
 for(const s of crossStreets232(pz-range-16,pz+range+16))for(const side of [-1,1]){
  // Storefronts face the cross street, behind the continuous two-metre sidewalk.
  const z=s.j+side*(s.half+3.4);
  for(const [a,b] of frontageSegments232(s,z,1))for(let k=Math.ceil(a/8.5);k*8.5<=b;k++){
   const x=k*8.5+.5*Math.sin(k*1.3+s.j),dist=Math.hypot(z-pz,x-px);
   if(x<a||x>b||dist>range+24)continue;
   const seed=Math.round(s.j)*79+k*17+side*7;
   result.push({key:'cross-shop:'+s.j+':'+side+':'+k,road:'cross',cross:true,side,seed,z,x,wx:center(z)+x,hx:1.48,hz:.60,score:dist+(active===s.j?-15:42)});
  }
 }
 return result;
}
// Destination-oriented short walks along the side-street pavement. At the
// destination, stop to shop/chat instead of bouncing repeatedly at its ends.
export function crossWalk232(a,dt,grid,cache,player,flow){
 const z=a.z,objects=grid?.get(Math.floor(z/5))??[];
 const clear=x=>clearWalk99(z,x,objects,cache)&&walkerMayMove100(player,z,x,z,x);
 let x=Number.isFinite(a.x99)?a.x99:null;
 if(x===null||!clear(x)){
  x=chooseWalk99(z,a.x,objects,cache);
  if(x===null||!clear(x)||!flow.reserve(a,center(z)+x,z)){a.x99=null;flow.release(a);return false;}
  a.x99=x;a.walkZ=z;a.goalX232=null;
 }
 if(a.goalX232==null){
  const visit=mod(a.seed+(a.visits232??0)*17,21)/20;
  a.goalX232=a.a+(a.b-a.a)*visit;
  if(Math.abs(a.goalX232-x)<2)a.goalX232=x<(a.a+a.b)/2?a.b-.5:a.a+.5;
 }
 if((a.dwell232??0)>0){
  a.dwell232=Math.max(0,a.dwell232-dt);a.activity203=1+mod(a.seed,3);
  if(a.dwell232===0){a.goalX232=null;a.visits232=(a.visits232??0)+1;}
  return flow.get(a)?true:flow.reserve(a,center(z)+x,z);
 }
 const delta=a.goalX232-x,step=Math.sign(delta)*Math.min(Math.abs(delta),a.pace*dt),next=x+step;
 if(Math.abs(delta)<.4){a.dwell232=3+mod(a.seed,7);a.activity203=2;return true;}
 if(clear(next)&&clearSegment136(grid,z,x,z,next,.30)&&walkerMayMove100(player,z,x,z,next)&&flow.move(a,center(z)+next,z)){
  a.x99=next;a.activity203=0;return true;
 }
 // Yield to shoppers/traffic, then pick another destination in the same block.
 a.dwell232=1.7+mod(a.seed,5)*.55;a.activity203=1;return !!flow.get(a);
}
