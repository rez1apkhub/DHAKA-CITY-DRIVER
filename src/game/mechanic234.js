import {center,yaw} from '../core/roadplay.js';
import {faceToward} from '../core/pickup.js';
import {surfaceHeight130} from '../core/flyover130.js';
// Character geometry faces local -Z, and positive arm pitch raises a hand
// toward local -Z. Use the actual parked vehicle's forward/right frame:
// a fixed +/- 90° world rotation cannot handle road bends or reversed parking.
const SCALE=1.24, GAP=.405, L1=.19,L2=.169, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function mechanicSite234(p,curbSide,tier){
 const h=yaw(p.z)+p.yaw,side=(curbSide<0?-1:1)*(Math.cos(p.yaw)<0?-1:1);
 const rx=Math.cos(h),rz=-Math.sin(h),bx=Math.sin(h),bz=Math.cos(h);
 const zWork=(p.length||2.6)*(tier==='car'?-.28:.20);
 const edge=(p.width||1.3)/2;
 const wx=center(p.z)+p.x+bx*zWork+rx*side*edge,wz=p.z+bz*zWork+rz*side*edge;
 const x=wx+rx*side*GAP,z=wz+rz*side*GAP;
 const y=surfaceHeight130(p)+.10;
 return {x,y,z,wx,wz,heading:faceToward(x,z,wx,wz),side,scale:SCALE,gap:GAP};
}
// A two-joint planar reach in the character's sagittal plane. Both hands
// point toward the work surface; one braces it while the other makes small
// rhythmic adjustments. Elbow flex is positive, not behind the mechanic.
export function poseMechanic234(m,site,t=0){
 if(!m||!site)return;
 m.position.set(site.x,site.y,site.z);m.scale.setScalar(site.scale);m.rotation.set(0,site.heading,0);
 const parts=m.userData.walkParts;
 if(!parts)return;
 for(let i=0;i<2;i++){
  const arm=parts.arms[i],elbow=parts.elbows[i];
  // Body panel contact (brace) and a small in/out wrenching stroke (work).
  const reach=(site.gap-(i===0?.045+.025*Math.sin(t*5.1):.025))/site.scale;
  const down=i===0?.112+.026*Math.cos(t*5.1):.104;
  const d=clamp(Math.hypot(reach,down),Math.abs(L1-L2)+1e-4,L1+L2-1e-4);
  const along=Math.atan2(reach,down),bend=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));
  arm.rotation.set(along-bend,0,0);
  elbow.rotation.set(Math.acos(clamp((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1)),0,0);
 }
 // Eyes look down toward the working hands, never back to the pavement.
 const working=parts.arms[0];
 parts.head.rotation.set(-.58+.035*Math.sin(t*5.1),Math.atan2(-working.position.x,site.gap/site.scale),0);
}
