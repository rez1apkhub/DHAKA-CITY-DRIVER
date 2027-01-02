import {BYPASS_X} from './roadDimensions161.js';
import {DIAGONAL_HALF} from './roadDimensions161.js';
// Fictional diagonal alley joins existing longitudinal corridors. Shared by
// collision, navigation, paving, road mesh and minimap.
import {localX65} from './roadplay.js';
import {shortcutCenters} from './urban46.js';
export const diagonalBlock196=j=>{
 const n=Math.round((j+120)/180),phase=((n%8)+8)%8;
 return [1,4,7].includes(phase)&&shortcutCenters(j+35,j+168).length===0;
};
export const diagonalSites79=(lo,hi)=>{const a=[];for(let j=Math.floor((lo+120)/180)*180-120-180;j<hi+180;j+=180){const start=j+57,end=j+153;if(diagonalBlock196(j)&&end+3>=lo&&start-3<=hi)a.push({start,end,x0:BYPASS_X,x1:localX65(end)});}return a;};
export function diagonalAt79(z,extra=0){
 const j=Math.floor((z+120)/180)*180-120,start=j+57,end=j+153;
 if(!diagonalBlock196(j)||z<start-2-extra||z>end+2+extra)return null;
 const x0=BYPASS_X,x1=localX65(end),t=Math.max(0,Math.min(1,(z-start)/(end-start)));
 const x=x0+(x1-x0)*t+(10+2*Math.abs(Math.sin(j*.019)))*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t),half=DIAGONAL_HALF+.85*Math.max(0,1-Math.min(t,1-t)/.18)**2;
 return {start,end,x0,x1,x,half:half+extra};
}
export const diagonalAllowed79=(z,x)=>{const a=diagonalAt79(z);return !!a&&Math.abs(x-a.x)<=a.half;};
export const diagonalClear79=(z,x,margin=0)=>{const a=diagonalAt79(z,margin);return !!a&&Math.abs(x-a.x)<=a.half;};

// Interpolate only actual diagonal edges, never a longitudinal lane.
export function diagonalPathX227(a,b,z){
 if(a.z===b.z||a.flyover130||b.flyover130||a.lane211&&b.lane211&&a.lane211===b.lane211)return null;
 const da=diagonalAt79(a.z),db=diagonalAt79(b.z),d=diagonalAt79(z);
 if(!da||!db||!d||da.start!==db.start||d.start!==da.start||Math.abs(a.x-da.x)>da.half||Math.abs(b.x-db.x)>db.half)return null;
 if(Math.abs(a.x-b.x)<.5)return null;
 const t=(z-a.z)/(b.z-a.z);return d.x+(a.x-da.x)*(1-t)+(b.x-db.x)*t;
}
