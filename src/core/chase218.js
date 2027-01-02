import {boxEntry193} from './stability193.js';
import {flyoverAt136,flyoverHeight130} from './flyover130.js';
import {center} from './roadplay.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Camera distance never depends on parking, the throttle, or traffic. Only
// height changes at an overhead deck; motion stays smoothly damped.
export const chaseBack218=9.5;
// Dampen the actual world heading, not the road-relative heading. The
// latter changes when the road curves even when the vehicle has not turned.
export function chaseHeading225(previous,worldHeading,seconds,snap=false){
 const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 if(snap||!Number.isFinite(previous))return wrap(worldHeading);
 return wrap(previous+wrap(worldHeading-previous)*(-Math.expm1(-Math.max(0,seconds)*5.5)));
}
export function chaseElevation218(x,z,y,tx,tz,onDeck){
 if(onDeck)return 4.4+Math.max(0,flyoverHeight130(tz)-y);
 let h=4.4;
 for(let i=1;i<=8;i++){
  const t=i/8,zz=z+(tz-z)*t,xx=x+(tx-x)*t,f=flyoverAt136(zz);
  if(!f||Math.abs(xx-center(zz)-f.x)>f.half+.3)continue;
  const deck=flyoverHeight130(zz)-f.depth-.48-y;
  if(deck>1.95)h=Math.min(h,Math.max(2.45,(deck-1.5*(1-t))/t));
 }
 return clamp(h,2.45,4.4);
}
// Visibility is a render-only operation. A blocked view cannot change the
// car physics or camera distance. Query only nearby spatial buckets.
export function chaseOccluders218(a,b,list,grid,overhead,hidden){
 hidden.length=0;
 const add=m=>{if(m?.visible&&!hidden.includes(m))hidden.push(m);};
 for(const e of list??[]){
  if(e.type!=='veh'||!e.mesh?.visible||Math.abs(e.z-a.z)>24)continue;
  const p=e.mesh.position,h=e.kind==='bus'||e.kind==='truck'?4.4:e.kind==='ambulance'?2.8:e.kind==='car'?1.9:2.4;
  if(Number.isFinite(boxEntry193(a,b,p.x,p.y,p.z,e.w,h,e.l,e.mesh.rotation.y,.52)))add(e.mesh);
 }
 const check=o=>{
  if(!o.cameraRoot218||!Number.isFinite(o.cameraTop193))return;
  const low=o.cameraBottom193??0;
  if(Number.isFinite(boxEntry193(a,b,o.wx,low,o.z,o.hx*2,o.cameraTop193-low,o.hz*2,0,.32)))add(o.cameraRoot218);
 };
 if(grid)for(let k=Math.floor(Math.min(a.z,b.z)/5)-1;k<=Math.floor(Math.max(a.z,b.z)/5)+1;k++)for(const o of grid.get(k)??[])check(o);
 for(const o of overhead??[])if(Math.abs(o.z-a.z)<24)check(o);
 return hidden;
}
