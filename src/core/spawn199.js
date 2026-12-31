import {spawn163,district163} from './district163.js';
import {center,yaw,localX65} from './roadplay.js';
import {roadAllowed} from './network.js';
import {flyoverGroundBlocked136} from './flyover130.js';
import {junctionAt,branchOpen} from './junctions.js';
import {bypassNear} from './roundabout.js';
import {hash169} from './streetLife169.js';
import {shortcutZ} from './urban46.js';
export function spawn199(id,free,seed=0,previous){
 const base=spawn163(id,free);if(!free)return base;
 const d=district163(id),candidates=[];
 for(let offset=-75;offset<=75;offset+=5){
  const z=d.z+offset,road=base.road;
  if(Math.abs(z-junctionAt(z).z)<15||road==='parallel'&&bypassNear(z)||Math.abs(z-shortcutZ(z))<9)continue;
  const x=road==='local'?localX65(z)-1.85:road==='parallel'?-30.5:base.x;
  if(!roadAllowed(z,x)||flyoverGroundBlocked136(z,x,1.1))continue;
  const angle=road==='local'?Math.atan((center(z+.1)+localX65(z+.1)-center(z-.1)-localX65(z-.1))/.2)-yaw(z):0;
  candidates.push({...base,x,z,yaw:angle});
 }
 if(!candidates.length)return base;
 const varied=candidates.filter(c=>!Number.isFinite(previous)||Math.abs(c.z-previous)>=15);
 const list=varied.length?varied:candidates;
 return list[Math.floor(hash169(seed,199)*list.length)]??list[0];
}
// Recompute position only when a chunk is recycled; seeded per session, stable
// while the chunk is visible. Avoid branch openings and obstructions.
export function waiterSite199(chunk,idx,seed,side,local,previous){
 const n=Math.round(chunk/60),slots=idx?[8,14,20,26]:[32,38,44,50],start=Math.floor(hash169(n+seed,idx+46)*slots.length);
 for(let i=0;i<slots.length;i++){
  const z=chunk-slots[(start+i)%slots.length];
  if(previous===z)continue;
  if(local?Math.abs(z-(Math.round((z+120)/360)*360-120))>13&&Math.abs(z-shortcutZ(z))>11:!branchOpen(z,side,5))return z;
 }
 return null;
}
