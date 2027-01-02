import {MAIN_HALF,BYPASS_LEFT,BYPASS_RIGHT,JUNCTION_HALF,SHORTCUT_HALF} from './roadDimensions161.js';
import {flyoverRange130} from './flyover130.js';
import {diagonalAt79} from './diagonal79.js';
import {activeAprons77,JUNCTION_FLARE77,SHORTCUT_FLARE77} from './corners77.js';
// Visual carriageway envelopes in the same lateral coordinates as network.js.
// Pavement is the union of roadside margins, minus every intersecting road.
import {junctionAt} from './junctions.js';
import {localX65,localHalf65,localJunction65} from './roadplay.js';
import {shortcutZ,shortcutCenters} from './urban46.js';
import {ROUND_X,ROUND_R,roundZ} from './roundabout.js';
const E=1e-7;
export function mergeIntervals76(intervals){
 const a=intervals.filter(([l,r])=>r-l>E).map(v=>[...v]).sort((a,b)=>a[0]-b[0]),out=[];
 for(const [l,r] of a){const last=out.at(-1);if(last&&l<=last[1]+E)last[1]=Math.max(last[1],r);else out.push([l,r]);}return out;
}
export function subtractIntervals76(a,b){
 const out=[];for(const [l,r] of mergeIntervals76(a)){let p=l;for(const [x,y] of mergeIntervals76(b)){if(y<=p)continue;if(x>=r)break;if(x>p)out.push([p,Math.min(x,r)]);p=Math.max(p,y);if(p>=r)break;}if(p<r)out.push([p,r]);}return out.filter(([l,r])=>r-l>E);
}
export function roadBands76(z,padding=false){
 const local=localX65(z),a=[[-MAIN_HALF,MAIN_HALF],[BYPASS_LEFT,BYPASS_RIGHT],[local-localHalf65,local+localHalf65]];
 const outer=[[-MAIN_HALF-3,MAIN_HALF+3],[BYPASS_LEFT-2,BYPASS_RIGHT+2],[local-localHalf65-2,local+localHalf65+2]];
 const j=junctionAt(z),jd=Math.abs(z-j.z),left=localJunction65(j.z)?local-localHalf65:BYPASS_LEFT,right=j.four?29:0;
 if(jd<JUNCTION_HALF)a.push([left,right]);if(jd<JUNCTION_HALF+2)outer.push([left,right]);
 const sd=Math.abs(z-shortcutZ(z));if(sd<SHORTCUT_HALF)a.push([local-localHalf65,-8]);if(sd<SHORTCUT_HALF+2)outer.push([local-localHalf65,-8]);
 const d=Math.abs(z-roundZ(z));for(const [radius,target] of [[ROUND_R,a],[ROUND_R+2,outer]])if(d<radius){const half=Math.sqrt(radius*radius-d*d);target.push([ROUND_X-half,ROUND_X+half]);}
 const diagonal=diagonalAt79(z);if(diagonal){a.push([diagonal.x-diagonal.half,diagonal.x+diagonal.half]);outer.push([diagonal.x-diagonal.half-1.25,diagonal.x+diagonal.half+1.25]);}
 const aprons=activeAprons77(z);a.push(...aprons);outer.push(...aprons.map(([l,r])=>[l-1.1,r+1.1]));
 return mergeIntervals76(padding?outer:a);
}
export const sidewalkBands76=z=>subtractIntervals76(roadBands76(z,true),roadBands76(z));
export const onSidewalk76=(z,x,margin=0)=>sidewalkBands76(z).some(([l,r])=>x>=l+margin&&x<=r-margin);
// Stable cut planes at every transverse road opening and at curve transition points.
export function sidewalkCuts76(lo,hi){
 const cuts=[lo,hi];const add=z=>{if(z>lo&&z<hi)cuts.push(z);};
 for(let k=Math.ceil(lo);k<hi;k++)add(k);
 for(let j=junctionAt(lo).z-180;j<=hi+180;j+=180){
  for(const d of [55,57,74.28,135.72,153,155])add(j+d);
  for(const d of [-JUNCTION_HALF-JUNCTION_FLARE77,-JUNCTION_HALF-2,-JUNCTION_HALF,JUNCTION_HALF,JUNCTION_HALF+2,JUNCTION_HALF+JUNCTION_FLARE77])add(j+d);

  for(const r of [ROUND_R,ROUND_R+2])for(const h of [0,4,6]){const dz=Math.sqrt(r*r-h*h);add(j+90-dz);add(j+90+dz);}
 }
 for(const j of shortcutCenters(lo-12,hi+12))for(const d of [-SHORTCUT_HALF-SHORTCUT_FLARE77,-SHORTCUT_HALF-2,-SHORTCUT_HALF,SHORTCUT_HALF,SHORTCUT_HALF+2,SHORTCUT_HALF+SHORTCUT_FLARE77])add(j+d);
 return [...new Set(cuts.map(x=>Math.round(x*1e8)/1e8))].sort((a,b)=>a-b);
}

export function bridgeClear89(z){
 for(let dz=-13;dz<=13;dz+=.25)for(const side of [-1,1]){
  const x=side*(MAIN_HALF+2);
  if(roadBands76(z+dz).some(([l,r])=>l<x+1.1&&r>x-1.1))return false;
 }
 return true;
}
export function bridgeSite89(z,flyover=false){
 for(let d=0;d<=(flyover?150:90);d++)for(const sign of [1,-1])if((!flyover||!flyoverRange130(z+d*sign,16))&&bridgeClear89(z+d*sign))return z+d*sign;
 return null;
}
