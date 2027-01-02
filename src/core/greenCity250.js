import {center,localX65,localHalf65} from './roadplay.js';
import {MAIN_HALF,BYPASS_X,BYPASS_HALF} from './roadDimensions161.js';
import {clearParcel212} from './density198.js';
import {riverReserved196} from './urban196.js';
import {crossStreets232,frontageSegments232} from './crossFrontage232.js';
import {hash169} from './streetLife169.js';
import {flyoverRange130} from './flyover130.js';

// Fixed absolute candidates. Road/pavement checks run once per cached cell,
// not per frame. Planting stays beyond the maximum pullout + diverted-walk
// width and is never placed in a carriageway, river or active sports pitch.
const tileCache=new Map();
const CELL=60;
const tints=[0x397640,0x4c8847,0x306c3e,0x61964a,0x447d34,0x568c53];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const overlap=(t,b,pad)=>Math.abs(t.x-b.x)<(b.depth||0)/2+pad&&Math.abs(t.z-b.z)<(b.width||b.length||0)/2+pad;
function makeTree(key,x,z,kind,fieldKey=null){
 const h=kind==='field'?4.2+hash169(key,252)*2.5:kind==='grove'?4.3+hash169(key,252)*3.4:3.7+hash169(key,252)*2.6;
 const r=kind==='field'?1.06+hash169(key,253)*.52:1.02+hash169(key,253)*.73;
 return {key,x,z,h,r,tint:tints[Math.floor(hash169(key,254)*tints.length)],kind,fieldKey};
}
function roadClear(t){
 const x=t.x-center(t.z);
 return !riverReserved196(t.z,x,1.65,1.65)&&clearParcel212(t.z,t.x,.40,.40,.90);
}
function tile250(k){
 if(tileCache.has(k))return tileCache.get(k);
 const out=[],lo=k*CELL,hi=lo+CELL;
 const add=(key,x,z,kind)=>{if(z<lo||z>=hi)return;const t=makeTree(key,x,z,kind);if(roadClear(t))out.push(t);};
 // Offset the first main-road row from the 15m storefront centres. A
 // second row sits behind shops. Secondary/local rows sit outside sidewalks.
 for(let i=0;i<4;i++){
  const z=lo+i*15+(hash169(k*4+i,258)-.5)*.8,key=k*120+i*20;
  for(const side of [-1,1]){
   const q=side<0?0:1;
   add(key+q,center(z)+side*17.3,z,'roadside');
   const zz=z+6.8,xx=center(zz);add(key+2+q,xx+side*24.1,zz,'roadside');
   const b=z+3.2;
   add(key+4+q,center(b)+BYPASS_X+side*(BYPASS_HALF+5.9),b,'roadside');
   const l=z+7.2;
   add(key+6+q,center(l)+localX65(l)+side*(localHalf65+5.8),l,'roadside');
  }
 }
 // Each transverse frontage gets planted verges behind its hawker/footpath
 // strip. Candidate keys belong to the absolute intersection and side.
 for(const s of crossStreets232(lo-30,hi+30))for(const side of [-1,1]){
  const z=s.j+side*(s.half+6.7);if(z<lo||z>=hi)continue;
  for(const [a,b] of frontageSegments232(s,z,2))for(let c=Math.ceil((a-5)/13);c*13+5<=b;c++){
   const key=10000000+Math.round(s.j*200)+c*3+(side>0?1:0);
   add(key,center(z)+c*13+5,z,'cross');
  }
 }
 // Empty ground between city blocks: sparse, staggered groves (not
 // replacement buildings). Candidate placement is independent of render tier.
 for(let row=0;row<5;row++)for(let col=-19;col<=12;col++){
  const key=20000000+(k*5+row)*64+col+22,z=lo+6+row*12+1.5*(hash169(key,259)-.5);
  const rel=col*12.5+(row%2)*4+(hash169(key,260)-.5)*2.5;
  if(Math.abs(rel)<29||Math.abs(rel-34)<6||Math.abs(rel)>215||Math.abs(rel-BYPASS_X)<13||Math.abs(rel-localX65(z))<14)continue;
  // East foreground has the matching detailed high-rise row. Keep its
  // whole frontage clear, irrespective of whether a chunk is streamed in.
  if(rel>27&&rel<55)continue;
  if(hash169(key,261)>.72)continue;
  add(key,center(z)+rel,z,'grove');
 }
 tileCache.set(k,out);if(tileCache.size>64)tileCache.delete(tileCache.keys().next().value);
 return out;
}
// Z-indexed occupancy keeps checks local even with hundreds of parcels.
function bucket250(items){
 const grid=new Map();
 for(const b of items){
  const r=(b.width||b.length||0)/2+3;
  for(let k=Math.floor((b.z-r)/12);k<=Math.floor((b.z+r)/12);k++){let q=grid.get(k);if(!q)grid.set(k,q=[]);q.push(b);}
 }
 return grid;
}
// Foreground shop rows are deterministic even if their detail models are
// currently outside the active scene. Reserve their footprints without
// depending on streaming order.
function shopClear250(t){
 const z=t.z,x=t.x,mainZ=Math.floor(z/15)*15+7.5;
 for(const zz of [mainZ-15,mainZ,mainZ+15])for(const s of [-1,1])
  if(Math.abs(zz-z)<5.65&&Math.abs(x-center(zz)-s*18.8)<3.0)return false;
 const localZ=Math.floor(z/30)*30+15;
 for(const zz of [localZ-30,localZ,localZ+30])if(Math.abs(z-zz)<5.65&&Math.abs(x-center(zz)-localX65(zz)+10.6)<3.0)return false;
 // Preserve pavement and the service-bay lane, including the potential
 // diverted path. Bridge/metro pillars are on the inner shoulder.
 const rel=x-center(z),l=localX65(z);
 if(Math.abs(rel)<MAIN_HALF+5.45||Math.abs(rel-BYPASS_X)<BYPASS_HALF+5.1||Math.abs(rel-l)<localHalf65+5.1)return false;
 // The 60m street-detail chunks include additional stalls on both sides.
 if(Math.abs(Math.abs(rel)-16)<2.1&&Math.abs(z-(Math.round((z+18)/60)*60-18))<3.7)return false;
 return true;
}
export function greenPlan250(pz,parcels,backdrop=[],layout=null,parliamentZ=null){
 const anchor=Math.floor(pz/CELL)*CELL,lo=anchor-300,hi=anchor+360;
 const places=(layout?.places??[]).map(b=>({...b,width:b.length}));
 const grid=bucket250([...parcels,...backdrop,...places]),out=[],occupied=new Map(),candidates=[];
 for(let k=Math.floor(lo/CELL);k<Math.ceil(hi/CELL);k++)candidates.push(...tile250(k));
 // Add four corners and side perimeter trees just outside the sports lines.
 // Try the outside edge first; a compact corner is safe where lots are tight.
 for(const b of parcels)if(b.kind==='field'&&b.z>=lo+15&&b.z<hi-15){
  for(const [i,dx,dz] of [[0,-1,-1],[1,-1,1],[2,1,-1],[3,1,1],[4,-1,0],[5,1,0]]){
   const k=30000000+Number(b.key)*6+i,z=b.z+dz*b.width*.475,x=b.x+dx*(b.depth/2+.85),t=makeTree(k,x,z,'field',b.key);
   if(roadClear(t))candidates.push(t);
  }
 }
 // Preserve predictable spacing; field and frontage trees win over interior groves.
 const rank={field:0,roadside:1,cross:2,grove:3};
 candidates.sort((a,b)=>rank[a.kind]-rank[b.kind]||a.z-b.z||a.key-b.key);
 for(const t of candidates){
  if(!shopClear250(t))continue;
  const rel=t.x-center(t.z);
  if(Number.isFinite(parliamentZ)&&Math.abs(t.z-parliamentZ)<30&&rel>14&&rel<58)continue;
  if(flyoverRange130(t.z,2)&&Math.abs(rel)<16.5)continue;
  const near=grid.get(Math.floor(t.z/12))??[];
  if(near.some(b=>!(t.kind==='field'&&b.kind==='field'&&b.key===t.fieldKey)&&overlap(t,b,b.kind==='field'?1.0:Math.max(1.05,t.r*.93))))continue;
  const cx=Math.floor(t.x/4),cz=Math.floor(t.z/4);let blocked=false;
  for(let x=cx-1;x<=cx+1&&!blocked;x++)for(let z=cz-1;z<=cz+1&&!blocked;z++)if((occupied.get(x+':'+z)??[]).some(q=>dist(t,q)<Math.max(3.1,(t.r+q.r)*1.14)))blocked=true;
  if(blocked)continue;
  const key=cx+':'+cz;let q=occupied.get(key);if(!q)occupied.set(key,q=[]);q.push(t);out.push(t);
 }
 return out;
}
