import {center,yaw} from './roadplay.js';
function vector(a,b){return {x:b.x-a.x,z:b.z-a.z};}
function sample(points,meters){let walked=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.001)continue;if(walked+l>=meters){const f=(meters-walked)/l;return {x:a.x+dx*f,z:a.z+dz*f,walked:meters};}walked+=l;}return points.length?{...points.at(-1),walked}:null;}
const angle=(a,b)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);
export function routeHint170(remaining,p,meters){
 if(!remaining?.length||!Number.isFinite(meters)||meters<0)return null;
 if(meters<8)return {kind:'arrive',text:'◎ HERE',distance:Math.round(meters)};
 const heading=(p.yaw||0)+yaw(p.z),forward={x:-Math.sin(heading),z:-Math.cos(heading)},start={x:center(p.z)+p.x,z:p.z};
 const first=sample(remaining,Math.min(14,meters)),next=sample(remaining,Math.min(32,meters));
 if(!first||!next)return null;
 const near=vector(start,first),far=vector(first,next),rel=angle(forward,near);
 if(Math.abs(rel)>2.35)return {kind:'reverse',text:'↶ TURN BACK',distance:Math.round(meters)};
 if(Math.abs(rel)>.52)return {kind:rel>0?'right':'left',text:rel>0?'→ BEAR RIGHT':'← BEAR LEFT',distance:Math.round(meters)};
 // Announce a substantial direction change ahead. Curved lanes remain "ahead".
 if(Math.hypot(far.x,far.z)>5&&Math.abs(angle(near,far))>.85){const a=angle(near,far);return {kind:a>0?'right':'left',text:a>0?'→ TURN AHEAD':'← TURN AHEAD',distance:Math.round(meters)};}
 return {kind:'straight',text:'↑ AHEAD',distance:Math.round(meters)};
}
