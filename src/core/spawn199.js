import {BYPASS_X} from './roadDimensions161.js';
import {spawn163,district163} from './district163.js';
import {center,yaw,localX65} from './roadplay.js';
import {roadAllowed} from './network.js';
import {flyoverGroundBlocked136,groundLanes138,flyoverApproach136} from './flyover130.js';
import {junctionAt,branchOpen} from './junctions.js';
import {bypassNear} from './roundabout.js';
import {hash169} from './streetLife169.js';
import {shortcutZ} from './urban46.js';
import {diagonalAt79} from './diagonal79.js';
import {onSidewalk76} from './sidewalk76.js';
export function spawn199(id,free,seed=0,previous){
 const base=spawn163(id,free);if(!free)return base;
 const d=district163(id),candidates=[],roads=[base.road,...['main','parallel','local'].filter(r=>r!==base.road)];
 const history=Array.isArray(previous)?previous.filter(Number.isFinite):Number.isFinite(previous)?[previous]:[];
 for(let offset=-78;offset<=78;offset+=6) {
  const z=d.z+offset;
  if(Math.abs(z-junctionAt(z).z)<18||Math.abs(z-shortcutZ(z))<12||flyoverApproach136(z,3))continue;
  for(const road of roads){
   if(road==='parallel'&&bypassNear(z))continue;
   const x=road==='local'?localX65(z)-1.85:road==='parallel'?BYPASS_X-1.5:groundLanes138(-1)[0];
   const diag=diagonalAt79(z,2);if(diag&&Math.abs(x-diag.x)<diag.half+2)continue;
   if(!roadAllowed(z,x-1)||!roadAllowed(z,x+1)||flyoverGroundBlocked136(z,x,1.1))continue;
   const angle=road==='local'?Math.atan((center(z+.1)+localX65(z+.1)-center(z-.1)-localX65(z-.1))/.2)-yaw(z):0;
   candidates.push({...base,x,z,yaw:angle,road});
  }
 }
 if(!candidates.length)return base;
 // Relax history oldest-first, always avoid the immediately previous start
 // by 15 m when enough safe sites exist, even after an installed-PWA restart.
 let list=candidates;
 for(let n=history.length;n>0;n--){const next=candidates.filter(c=>history.slice(0,n).every(z=>Math.abs(c.z-z)>=15));if(next.length){list=next;break;}}
 const road=roads[((seed%roads.length)+roads.length)%roads.length],preferred=list.filter(c=>c.road===road);
 if(preferred.length)list=preferred;
 return list[Math.floor(hash169(seed,199)*list.length)]??list[0];
}
export function waiterSite199(chunk,idx,seed,side,local,previous){
 const n=Math.round(chunk/60),slots=idx===2?[4,12,20,28,36,44,52]:idx?[5,9,13,17,21,25,29]:[31,35,39,43,47,51,55];
 const start=((Math.floor(seed||0)+Math.floor(hash169(n,idx+46)*slots.length))%slots.length+slots.length)%slots.length;
 for(let i=0;i<slots.length;i++){
  const z=chunk-slots[(start+i)%slots.length],x=local==="parallel"?BYPASS_X+side*6.1:local?localX65(z)+side*6.25:side*12.0;
  if(previous===z||!onSidewalk76(z,x,.15)||Math.abs(z-shortcutZ(z))<9)continue;
  if(local==='parallel'?!bypassNear(z)&&Math.abs(z-junctionAt(z).z)>16:local?Math.abs(z-(Math.round((z+120)/360)*360-120))>13:!branchOpen(z,side,5))return z;
 }
 return null;
}
