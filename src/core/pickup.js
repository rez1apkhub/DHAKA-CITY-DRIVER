import {BYPASS_X} from './roadDimensions161.js';
import {LOCAL_HALF,MAIN_HALF} from './roadDimensions161.js';
export const PICKUP_X=-7.85;
export function pickupReady(p,z){return Math.abs(p.x-PICKUP_X)<=1.55 && Math.abs(p.z-z)<=4.2;}
export function faceToward(x,z,tx,tz){return Math.atan2(x-tx,z-tz);}
export const BUS_STYLES=[['বিআরটিসি',0xc52d35,0x247b48],['সাভার পরিবহন',0x278c57,0xf2db45],['লাব্বাইক',0x315fba,0xf4e8d0],['পরিস্থান',0xe8b92d,0x285eaa],['বিকাশ',0xe9e9e2,0x237d49],['শিকড়',0xb74232,0xf4d34c],['BRTC DOUBLE DECKER',0xb32332,0x247b48],['INCEPTA',0xe8efea,0x246ca2],['INCEPTA VACCINE',0xe6e9ee,0x18916b],['BEXIMCO',0xe6eae0,0x244b82],['SQUARE PHARMACEUTICALS',0xe7e7ed,0x296faa],['OFFICE BUS',0xaab9c5,0x343759],['বিআরটিসি পিংক',0xd63183,0x23834e],['ডি.আই.পি',0xc965a1,0x263e78],['ঢাকা চাকা',0xc3c8cc,0x23395e],['ঢাকা সিটি',0xe3bd28,0x3053a1],['সিটি সার্ভিস',0x2653a3,0xf9f2e3],['নগর পরিবহন',0x23528c,0xd82e40]];

import {pickupContact} from './release53.js';
import {localX65} from './roadplay.js';
export function pickupBay67(z,side=-1,local=false){return local==="parallel"?BYPASS_X+side*(5.2-1.45):local?localX65(z)+side*(LOCAL_HALF-1.45):side*(MAIN_HALF-1.45);}
export function waiterOffset67(z,side=-1,local=false){return local==="parallel"?BYPASS_X+side*6.1:local?localX65(z)+side*(LOCAL_HALF+1):side*(MAIN_HALF+.7);}


// V70: prioritise the marker actually touched, not a closer body on another curb.
export function selectPickup70(candidates,p,previous,reverse=false){
 const preferred=reverse?1:-1;
 const eligible=candidates.filter(c=>!c.ref.used&&c.ref.mesh.visible&&c.distance<=20);
 const touching=eligible.filter(c=>pickupContact(p,previous,c.worldZ,c.bayX));
 const rank=(a,b)=>Math.hypot(p.x-a.bayX,p.z-a.worldZ)-Math.hypot(p.x-b.bayX,p.z-b.worldZ);
 if(touching.length)return touching.sort(rank)[0];
 // Select only the reachable curb in the current travel direction, rather than
 // calling from the next parallel road or from behind the driver.
 return eligible.filter(c=>c.ref.side===preferred&&Math.abs(p.x-c.bayX)<12&&(c.worldZ-p.z)*(reverse?1:-1)>=-5).sort(rank)[0]??null;
}
