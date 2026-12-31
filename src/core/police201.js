// Risk-based fictional traffic enforcement. A single roll per continuous
// episode; never reroll every frame or instantly punish a legal crossing.
import {localX65} from './roadplay.js';
import {junctionAt} from './junctions.js';
import {shortcutZ} from './urban46.js';
import {diagonalAt79} from './diagonal79.js';
import {roundDistance,ROUND_R} from './roundabout.js';
import {MAIN_LIMIT,BYPASS_X,BYPASS_HALF,LOCAL_HALF,JUNCTION_HALF} from './roadDimensions161.js';
import {coordinatedPhase,nextJunction} from './trafficNetwork.js';
import {portal130} from './flyover130.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function lane201(p){
 if(p.flyover130||Math.abs(p.z-junctionAt(p.z).z)<JUNCTION_HALF+3||Math.abs(p.z-shortcutZ(p.z))<8||roundDistance(p.z,p.x)<ROUND_R+2)return null;
 const a=diagonalAt79(p.z,2);if(a&&Math.abs(p.x-a.x)<=a.half)return null;
 for(const [road,center,half] of [['main',0,MAIN_LIMIT],['parallel',BYPASS_X,BYPASS_HALF],['local',localX65(p.z),LOCAL_HALF]])if(Math.abs(p.x-center)<=half)return {road,center,offset:p.x-center};
 return null;
}
export function wrongWay201(before,p){
 const road=lane201(p);if(!road||Math.abs(p.speed)<.8||Math.abs(Math.cos(p.yaw))<.45||Math.abs(road.offset)<.85)return null;
 const dir=Math.sign(p.z-before.z);
 if(!dir||Math.abs(p.z-before.z)<.005)return null;
 return road.offset*dir<0?{...road,dir}:null;
}
export function policeState201(){return {distance:0,legal:0,roll:null,caught:0,cooldown:0,checkpoint:0};}
export function risk201(distance,caught=0){return distance<12?0:clamp((distance-12)/110,0,.7)+Math.min(.12,caught*.03);}
export function policeStep201(s,before,p,dt,random=Math.random,red=false){
 s.cooldown=Math.max(0,s.cooldown-dt);
 if(s.cooldown>0)return null;
 const wrong=wrongWay201(before,p),road=lane201(p);
 if(wrong){
  s.legal=0;if(s.roll===null)s.roll=clamp(random(),0,1);
  s.distance+=Math.abs(p.z-before.z)+(red?18:0);
  // One independent patrol encounter per 32 wrong-way metres. There is
  // always an escape chance, but a single lucky draw cannot grant immunity.
  const risk=Math.min(.84,risk201(s.distance,s.caught)+Math.min(.32,s.checkpoint*.10));
  if(s.roll<risk){s.caught++;s.distance=0;s.legal=0;s.roll=null;s.checkpoint=0;s.cooldown=8;return {...wrong,fine:Math.min(45,25+(s.caught-1)*5),caught:s.caught};}
  if(s.distance>=32*(s.checkpoint+1)){s.checkpoint++;s.roll=clamp(random(),0,1);}
 }else if(road&&Math.abs(p.z-before.z)>.005&&Math.abs(p.speed)>.8&&road.offset*Math.sign(p.z-before.z)>0){
  // A genuine legal-lane recovery, not stopping at a red light or briefly
  // passing through an intersection, resets the encounter.
  s.legal+=Math.abs(p.z-before.z);if(s.legal>=18){s.roll=null;s.distance=0;s.checkpoint=0;s.legal=0;}
 }else if(red&&s.roll!==null){s.distance+=18;s.legal=0;}
 return null;
}
export function signalCross201(before,p,clock){
 if(before.flyover130||p.flyover130||Math.abs(p.speed)<.5)return null;
 const dir=Math.sign(p.z-before.z);if(!dir||Math.abs(p.x)>MAIN_LIMIT||Math.abs(before.x)>MAIN_LIMIT||Math.abs(p.x)<1||Math.abs(before.x)<1)return null;
 const j=nextJunction(before.z,dir),line=j-dir*(before.flyoverEnabled130&&portal130(j)?15:9);
 return (before.z-line)*dir<0&&(p.z-line)*dir>=0&&coordinatedPhase(clock,j)==='red'?{j,wrong:p.x*dir<0}:null;
}
// Stationary turnaround policy: same lane facing its lawful direction,
// avoiding an illegal sideways teleport across a median or sidewalk.
export const legalYaw201=offset=>offset<0?0:Math.PI;
