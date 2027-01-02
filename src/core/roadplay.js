import {LOCAL_HALF,JUNCTION_HALF,BYPASS_X,LOCAL_X} from './roadDimensions161.js';
const bendMix=z=>.72+.28*Math.cos(z/320);
const baseCenter=z=>23*Math.sin(z/62)+9*Math.sin(z/32);
export const center=z=>bendMix(z)*baseCenter(z);
export const yaw=z=>Math.atan(bendMix(z)*(23/62*Math.cos(z/62)+9/32*Math.cos(z/32))-.28/320*Math.sin(z/320)*baseCenter(z));
export const lateBrake = (gap,speed,cruise) => gap < 1.5 ? 0 : gap < 2+speed*.22 ? Math.min(cruise,2) : cruise;
export const urgency = (elapsed,expected) => Math.max(0,Math.ceil(expected-elapsed));

// V65: extra curved local road beyond the west frontage, connected at alternating junctions.
export const localX65=z=>LOCAL_X+15*Math.sin(z/87)+7*Math.sin((z+95)/153);
export const localHalf65=LOCAL_HALF;
export const localJunction65=z=>Math.abs((z+120)/360-Math.round((z+120)/360))<1e-6;
export const localConnector65=(z,x)=>{const j=Math.round((z+120)/360)*360-120;return Math.abs(z-j)<=JUNCTION_HALF&&x>=localX65(z)-localHalf65&&x<=BYPASS_X;};
export const wrapHeading65=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Steering changes actual world heading; road curvature never steers the player.
export function steerHeading65(p,rate,dt){return wrapHeading65(p.yaw+rate*dt);}
export function headingAfterMove65(oldZ,newZ,localHeading){return wrapHeading65(localHeading+yaw(oldZ)-yaw(newZ));}
