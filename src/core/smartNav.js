import {center} from './roadplay.js';
// North-up world projection; both player and destination share one scale.
export function navigationFrame(p,target,targetX=-6.5,route=[]){
 const x=center(p.z)+p.x, z=p.z;
 const tx=target==null?x:center(target)+targetX;
 const extent=Math.max(50,Math.abs((target??z)-z),Math.abs(tx-x),...(route??[]).map(v=>Math.max(Math.abs(v.x-x),Math.abs(v.z-z))));
 const scale=Math.min(1.15,58/extent);
 return {scale, project:(wx,wz)=>({x:75+(wx-x)*scale,y:75+(wz-z)*scale}), distance:target==null?null:Math.hypot(tx-x,target-z)};
}
export function signalPhase(seconds,z){const t=((seconds+Math.round(z/180)*7)%32+32)%32;return t<18?'green':t<21?'amber':'red';}
