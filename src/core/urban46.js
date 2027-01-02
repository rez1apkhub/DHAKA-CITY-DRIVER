import {BYPASS_X} from './roadDimensions161.js';
import {MAIN_LIMIT,SHORTCUT_HALF,BYPASS_HALF} from './roadDimensions161.js';
import {groundLanes138,flyoverApproach136,flyoverRange130} from './flyover130.js';
import {localX65,localHalf65} from './roadplay.js';
// All coordinates are synthetic game coordinates, not real geography.
export const SHORTCUT_PERIOD227=360;
// Each 360m planning block has its own optional alley. The nearest
// signal crossings are preserved, but redundant close parallel links
// are removed and remaining alleys are staggered instead of H repeats.
const offsets232=[45,229,null,131,null,310];
export function shortcutSite232(n){const a=offsets232[((n%offsets232.length)+offsets232.length)%offsets232.length];return a===null?null:n*360-120+a;}
export function shortcutZ(z){const k=Math.floor((z+120)/360);let best=Infinity,d=Infinity;for(let n=k-2;n<=k+2;n++){const s=shortcutSite232(n);if(s!==null&&Math.abs(s-z)<d){d=Math.abs(s-z);best=s;}}return best;}
export const shortcutAt=(z,x,margin=0)=>x<-MAIN_LIMIT&&x>=localX65(z)-localHalf65&&Math.abs(z-shortcutZ(z))<=SHORTCUT_HALF+margin;
export function shortcutCenters(lo,hi){const out=[];for(let n=Math.floor((lo+120)/360)-1;n<=Math.ceil((hi+120)/360)+1;n++){const z=shortcutSite232(n);if(z!==null&&z>=lo&&z<=hi)out.push(z);}return out;}
export const isShortcutConnector=z=>Math.abs(z-shortcutZ(z))<=SHORTCUT_HALF;
export const shortcutRoughness=(p,t)=>!p.flyover130&&shortcutAt(p.z,p.x)&&Math.abs(p.x-BYPASS_X)>BYPASS_HALF&&Math.abs(p.x-localX65(p.z))>localHalf65? .035+.015*Math.sin(t*12):0;
export function sirenLevel(distance){return Math.max(0,Math.min(.36,.36*(1-Math.max(0,distance-5)/85)**2))*(distance<90?1:0);}
export function closestEmergency(p,actors){
 let nearest=null,best=Infinity;
 for(const a of actors){if(a.kind!=='ambulance')continue;const d=(a.x-p.x)**2+(a.z-p.z)**2;if(d<best){best=d;nearest=a;}}
 return nearest;
}
const laneCandidates=dir=>dir<0?[-1.5,-4.5,-7.5]:[1.5,4.5,7.5];
function closingGap(e,x,actors,p,look=65){
 let gap=look;
 for(const a of [...actors,{...p,w:p.width||1.3,l:p.length||2.6}]){
  if(a===e||a.type==='obs'&&!a.solid||Math.abs(a.x-x)>((a.w||.6)+e.w)/2+.25)continue;
  const d=(a.z-e.z)*e.dir,clear=d-((a.l||.6)+e.l)/2;
  if(d>=0)gap=Math.min(gap,Math.max(0,clear));
 }
 return gap;
}
// Emergency does NOT consult traffic signals. It may cross the median only at
// an actual junction, and may remain in a clear contra-flow lane until the next one.
export function emergencyPlan(e,actors,p,junctionDist){
 const available=dir=>e.flyoverEnabled130?groundLanes138(dir):laneCandidates(dir);const normal=available(e.dir), opposite=available(-e.dir),wrong=e.x*e.dir<0;
 const bridge=e.flyoverEnabled130&&(flyoverApproach136(e.z,25)||flyoverRange130(e.z));const choices=bridge?(wrong?opposite:normal):wrong?(junctionDist<5?[...normal,...opposite]:opposite):(junctionDist<5?[...normal,...opposite]:normal);
 const clearBehind=x=>actors.every(a=>a===e||Math.abs(a.x-x)>((a.w||.6)+e.w)/2+.4||((a.z-e.z)*e.dir>0)||Math.abs(a.z-e.z)>8);
 const gaps=choices.filter(clearBehind).map(x=>({x,gap:closingGap(e,x,actors,p)}));
 const cur=closingGap(e,e.x,actors,p);
 const best=gaps.filter(v=>Math.abs(v.x-e.x)<3.3||junctionDist<5||Math.abs(v.x-e.x)<.3).sort((a,b)=>(b.gap-(b.x*e.dir<0?5:0)-Math.abs(b.x-e.x)*.8)-(a.gap-(a.x*e.dir<0?5:0)-Math.abs(a.x-e.x)*.8))[0];
 let x=e.x;if(best&&(best.gap>cur+3||(wrong&&junctionDist<5&&best.x*e.dir>0&&best.gap>15)))x=best.x;
 // Real obstruction remains a physical constraint, even though red lights are ignored.
 const closing=actors.some(a=>a!==e&&a.dir===-e.dir&&Math.abs(a.x-e.x)<(a.w+e.w)/2+.25&&(a.z-e.z)*e.dir>0&&(a.z-e.z)*e.dir<60);
 const target=Math.min(e.cruise,Math.sqrt(2*7*Math.max(0,cur-(closing?6:1.2))));
 return {x,target,contra:x*e.dir<0,gap:cur};
}
export function emergencyYield(e,actors){return actors.find(a=>a!==e&&a.kind==='ambulance'&&Math.abs(a.x-e.x)<2.2&&Math.abs(a.z-e.z)<50&&((e.z-a.z)*a.dir>0));}
export function theftEvent({distance,seconds,policeNear,wallet}){
 if(distance>9||policeNear)return {status:policeNear?'protected':'clear',loss:0};
 if(seconds<4)return {status:'warning',loss:0};
 return {status:'incident',loss:Math.min(60,Math.max(0,Math.floor(wallet||0)))};
}
