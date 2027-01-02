import {crossCrowd232,crossShop232,crossContext232} from './crossFrontage232.js';
import {center,localX65} from './roadplay.js';
import {MAIN_HALF,BYPASS_X,BYPASS_HALF,LOCAL_HALF} from './roadDimensions161.js';
import {roadBands76,onSidewalk76} from './sidewalk76.js';
import {districtAt163} from './district163.js';
export const ROADS169=Object.freeze(['main','parallel','local']);
const mod=(n,m)=>((n%m)+m)%m;
export function hash169(n,s=0){let x=(Math.imul(n|0,0x9e3779b1)^Math.imul(s|0,0x85ebca6b))>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296;}
export function roadCenter169(road,z){return road==='local'?localX65(z):road==='parallel'?BYPASS_X:0;}
export function nearestRoad169(z,x){
 const main=Math.abs(x),parallel=Math.abs(x-BYPASS_X),local=Math.abs(x-localX65(z));
 return local<Math.min(main,parallel)?'local':parallel<main?'parallel':'main';
}
export const roadHalf169=road=>road==='main'?MAIN_HALF:road==='local'?LOCAL_HALF:BYPASS_HALF;
export const curb169=(road,side,z,lane=0)=>roadCenter169(road,z)+side*(roadHalf169(road)+(road==='main'?1.35:.99)+lane);
export function lifeBudget169(mobile,scale=1){
 return mobile?scale<.32?{people:48,shops:32,range:52,detail:22}:scale<.48?{people:66,shops:42,range:62,detail:28}:scale<.66?{people:90,shops:56,range:78,detail:36}:{people:120,shops:70,range:92,detail:45}:{people:162,shops:90,range:115,detail:72};
}
export const CROWD_CAP169=162,SHOP_CAP169=90;
export function crowdCandidates169(pz,px,mobile,scale){
 const b=lifeBudget169(mobile,scale),road=nearestRoad169(pz,px),sector=Math.floor(pz/12),out=[];
 // Slots are absolute and deterministic. Prioritize the road the player is
 // actually driving, but populate all three roads rather than only one strip.
 for(let c=sector-Math.ceil(b.range/12);c<=sector+Math.ceil(b.range/12);c++)for(let ri=0;ri<ROADS169.length;ri++)for(const side of [-1,1])for(let i=0;i<3;i++){
  const r=ROADS169[ri],seed=c*53+ri*11+side*5+i,z=c*12+1.7+i*3.8+(hash169(seed,5)-.5)*1.15;
  const lane=(i%2?.20:-.20),x=curb169(r,side,z,lane),dist=Math.abs(z-pz);
  if(dist>b.range+7||!onSidewalk76(z,x,.30))continue;
  out.push({key:r+':'+c+':'+side+':'+i,road:r,side,lane,z,x,seed,score:dist+(r===road?0:28)+Math.abs(x-px)*.12});
 }
 out.push(...crossCrowd232(pz,px,b.range));
 out.sort((a,b)=>a.score-b.score||a.key.localeCompare(b.key));
 return out;
}
const TYPES=['tea','grocery','fruit','food','pharmacy','clothes','vegetables','bakery'];
const mixes={market:['fruit','vegetables','tea','food','grocery','clothes'],residential:['grocery','tea','pharmacy','bakery','fruit'],modern:['pharmacy','bakery','tea','grocery','food'],commercial:['clothes','food','tea','pharmacy','grocery'],transit:['tea','food','fruit','grocery','bakery'],civic:['tea','grocery','pharmacy','fruit'],heritage:['food','clothes','tea','fruit','vegetables'],mixed:TYPES};
export const SHOP_TYPES169=Object.freeze(TYPES);
export function shopType169(z,seed){const mix=mixes[districtAt163(z).profile]??TYPES;return mix[Math.floor(hash169(seed,9)*mix.length)];}
export function shopClear169(wx,z,hx,hz,grid){
 const seen=new Set();for(let k=Math.floor((z-hz-1)/5);k<=Math.floor((z+hz+1)/5);k++)for(const o of grid?.get(k)??[]){
  if(seen.has(o))continue;seen.add(o);if(Math.abs(o.wx-wx)<o.hx+hx+.10&&Math.abs(o.z-z)<o.hz+hz+.18)return false;
 }
 // Reject the entire footprint at multiple longitudinal cross-sections, not
 // only its centre. Nothing may occupy carriageway, roundabout or sidewalk.
 for(const dz of [-hz,-hz*.5,0,hz*.5,hz]){
  const x=wx-center(z+dz);if(roadBands76(z+dz,true).some(([l,r])=>x+hx+.05>l&&x-hx-.05<r))return false;
 }
 return true;
}
export function shopCandidates169(pz,px,mobile,scale){
 const b=lifeBudget169(mobile,scale),r0=nearestRoad169(pz,px),n=Math.floor(pz/7.5),out=[];
 for(let c=n-19;c<=n+19;c++)for(let ri=0;ri<ROADS169.length;ri++)for(const side of [-1,1]){
  const road=ROADS169[ri],seed=c*41+ri*17+side*3,z=c*7.5+3.75+(hash169(seed,11)-.5)*1.1,dist=Math.abs(z-pz);
  if(dist>b.range+25)continue;
  const x=roadCenter169(road,z)+side*(roadHalf169(road)+(road==='main'?3:2)+.80);
  out.push({key:road+':'+c+':'+side,road,side,seed,z,x,wx:center(z)+x,hx:.60,hz:1.48,type:shopType169(z,seed),score:dist+(road===r0?0:20)+Math.abs(x-px)*.08});
 }
 out.push(...crossShop232(pz,px,b.range).map(s=>({...s,type:shopType169(s.z,s.seed)})));
 return out.sort((a,b)=>a.score-b.score||a.key.localeCompare(b.key));
}

// Allow narrow tea carts in tight roadside strips, or further setback on a
// bend. Prefer normal permanent kiosks whenever the complete footprint fits.
export function fitShop169(site,grid){
 if(site.cross){
  for(const [hx,hz,offset] of [[1.48,.60,0],[1.18,.46,.35],[1.05,.40,.85],[.94,.36,1.5]]){
   const z=site.z+site.side*offset,wx=site.wx;
   if(shopClear169(wx,z,hx,hz,grid))return {...site,hx,hz,wx,z,x:wx-center(z)};
  }
  return null;
 }
 const offsets=[[.60,1.48,0],[.46,1.18,.25],[.46,1.05,.65],[.60,1.48,1.1],[.38,.94,1.65],[.30,.85,-.25],[.30,.85,.12],[.42,1.12,2.2]];
 for(const [hx,hz,offset] of offsets){
  const wx=site.wx+site.side*offset;
  if(shopClear169(wx,site.z,hx,hz,grid))return {...site,hx,hz,wx,x:wx-center(site.z)};
 }
 return null;
}
