// One left-hand lane convention for the live map, police and road paint.
// Corridor coordinates use +z and +x together for southbound traffic.
import {localX65} from './roadplay.js';
import {MAIN_LIMIT,BYPASS_X,BYPASS_HALF,LOCAL_HALF} from './roadDimensions161.js';
import {bypassLane,roundDistance,ROUND_R,roundZ} from './roundabout.js';
import {junctionAt} from './junctions.js';
import {shortcutZ} from './urban46.js';
import {diagonalAt79} from './diagonal79.js';
import {flyoverApproach136} from './flyover130.js';
export const laneX211=(road,z,dir)=>road==='main'?dir*6.5:road==='parallel'?bypassLane(z,dir):localX65(z)+dir*1.85;
export function corridor211(z,x){
 if(Math.abs(x)<=MAIN_LIMIT)return {road:'main',center:0,offset:x,half:MAIN_LIMIT};
 if(Math.abs(x-BYPASS_X)<=BYPASS_HALF||roundDistance(z,x)<=ROUND_R)return {road:'parallel',center:BYPASS_X,offset:x-BYPASS_X,half:BYPASS_HALF};
 const local=localX65(z);
 if(Math.abs(x-local)<=LOCAL_HALF)return {road:'local',center:local,offset:x-local,half:LOCAL_HALF};
 return null;
}
export function turnZone211(z,x){
 // Junction flares and the complete roundabout approach are intentionally
 // exempt: a legal turn must not be measured as longitudinal wrong-way travel.
 if(Math.abs(z-junctionAt(z).z)<=16||Math.abs(z-shortcutZ(z))<=11)return true;
 if(Math.abs(x-BYPASS_X)<=ROUND_R+4&&Math.abs(z-roundZ(z))<=20)return true;
 if(Math.abs(x)<=MAIN_LIMIT+1&&flyoverApproach136(z,4))return true;
 const a=diagonalAt79(z,3);return !!a&&Math.abs(x-a.x)<=a.half+1;
}
export function lane211(p){
 if(p.flyover130||turnZone211(p.z,p.x))return null;
 const road=corridor211(p.z,p.x);if(!road)return null;
 // Vehicle footprint must be well within one lane, clear of the centre strip
 // and curb. A borderline offset is not evidence of a traffic violation.
 const margin=Math.max(1.0,(p.width??1.3)*.5+.35);
 if(Math.abs(road.offset)<margin||Math.abs(road.offset)>road.half-.3)return null;
 return road;
}
export function laneKey211(p){const a=lane211(p);return a?a.road+':'+Math.sign(a.offset):null;}
export function laneMotion211(before,p){
 if(!before||!p||p.speed<1.15||Math.abs(Math.cos(p.yaw??0))<.72)return null;
 const a=lane211(before),b=lane211(p);if(!a||!b||a.road!==b.road||Math.sign(a.offset)!==Math.sign(b.offset))return null;
 const dz=p.z-before.z,dx=p.x-before.x;
 if(Math.abs(dz)<.003||Math.abs(dx)>Math.abs(dz)*.65)return null;
 const dir=Math.sign(dz);if(dir!==-Math.sign(Math.cos(p.yaw??0)))return null;
 return {...b,dir,distance:Math.abs(dz),wrong:dir*b.offset<0};
}
export function laneHint211(p){
 const a=lane211(p);if(!a||Math.abs(Math.cos(p.yaw??0))<.72)return null;
 const dir=-Math.sign(Math.cos(p.yaw??0));
 return {...a,dir,wrong:a.offset*dir<0};
}
export function laneArrowPoints211(road,z,dir){
 // Relative to the actual curving corridor, never drawn across the centre.
 const x=laneX211(road,z,dir);
 return [[x-.46,z+dir*.23],[x+.46,z+dir*.23],[x,z+dir*1.38]];
}
