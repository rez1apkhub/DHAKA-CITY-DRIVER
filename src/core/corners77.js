import {MAIN_HALF,MAIN_LIMIT,BYPASS_LEFT,BYPASS_RIGHT,JUNCTION_HALF,SHORTCUT_HALF} from './roadDimensions161.js';
// Shared procedural turning aprons: rendered asphalt, pavement exclusion and
// player collision query the same cross-sections. No changes to destination graph.
import {junctionAt} from './junctions.js';
import {shortcutZ} from './urban46.js';
import {localX65,localHalf65,localJunction65} from './roadplay.js';
export const JUNCTION_FLARE77=4.5, SHORTCUT_FLARE77=3.0;
export function cornerAprons77(z,j,shortcut=false){
 const half=shortcut?SHORTCUT_HALF:JUNCTION_HALF,r=shortcut?SHORTCUT_FLARE77:JUNCTION_FLARE77,d=Math.abs(z-j)-half;
 if(d<0||d>=r)return [];
 const w=r*(1-d/r)**2;if(w<1e-7)return [];
 const sides=[[-MAIN_HALF,-1],[BYPASS_RIGHT,1]];
 if(shortcut)sides.push([BYPASS_LEFT,-1],[localX65(z)+localHalf65,1]);
 if(!shortcut){
  if(junctionAt(j).four)sides.push([MAIN_HALF,1]);
  if(localJunction65(j))sides.push([BYPASS_LEFT,-1],[localX65(z)+localHalf65,1]);
 }
 return sides.map(([x,s])=>[Math.min(x,x+s*w),Math.max(x,x+s*w)]);
}
export function activeAprons77(z){return [...cornerAprons77(z,junctionAt(z).z),...cornerAprons77(z,shortcutZ(z),true)];}
// Continuous center clearance: a small shoulder reserve keeps the wheels within
// the painted entrance, but permit the existing 9.05m main-lane envelope.
export function apronAllows77(z,x){
 return activeAprons77(z).some(([l,r])=>{
  // Main-road boundary is 0.95m inside the rendered carriageway. Other
  // longitudinal boundaries meet the original collision envelope exactly.
  if(r===-MAIN_HALF)return x>=l+.35&&x<=-MAIN_LIMIT;
  if(l===MAIN_HALF)return x>=MAIN_LIMIT&&x<=r-.35;
  if(l===BYPASS_RIGHT||l<BYPASS_LEFT-4)return x>=l&&x<=r-.35;
  return x>=l+.35&&x<=r;
 });
}
export const medianOpen77=z=>Math.abs(z-junctionAt(z).z)<JUNCTION_HALF+JUNCTION_FLARE77||Math.abs(z-shortcutZ(z))<SHORTCUT_HALF+SHORTCUT_FLARE77;
// Reduce speed only on a deliberate turn near a junction, without auto-steering.
// Gradual deceleration preserves forward/reverse controls and straight-road speed.
export function turnSpeed77(p,steer,dt){
 if(Math.abs(steer)<.23||Math.abs(p.speed)<7.5)return p.speed;
 const near=Math.min(Math.abs(p.z-junctionAt(p.z).z),Math.abs(p.z-shortcutZ(p.z)));
 if(near>19)return p.speed;
 const max=7.5+Math.max(0,near-10)*.55;
 return Math.sign(p.speed)*Math.max(Math.min(Math.abs(p.speed),max),Math.abs(p.speed)-14*dt);
}
