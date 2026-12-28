import {MAIN_HALF,MAIN_LIMIT} from './roadDimensions161.js';
import {nextFlyoverLayer130,flyoverMedianOpen136,flyoverGroundBlocked136} from './flyover130.js';
import {medianOpen77} from './corners77.js';
import {roadAllowed} from './network.js';
import { sweptImpact, worldPose } from './physics50.js';
import { junctionAt, lateralLimit } from './junctions.js';
import { center, yaw } from './roadplay.js';
export const ROAD_LIMIT = MAIN_LIMIT;
export function advanceRoad(p, dt) {
  const heading = yaw(p.z) + p.yaw;
  const x = center(p.z) + p.x - Math.sin(heading)*p.speed*dt;
  const z = p.z - Math.cos(heading)*p.speed*dt;
  // Sweep the actual center path; stop at the last legal position, not a snapped lane.
  const n=Math.max(1,Math.ceil(Math.abs(p.speed*dt)/.25));
  let safe={z:p.z,x:p.x,hit:false,...(p.flyoverEnabled130?{flyover130:!!p.flyover130}:{})};
  for(let i=1;i<=n;i++){
    const t=i/n,zz=p.z+(z-p.z)*t,xx=center(p.z)+p.x+(x-center(p.z)-p.x)*t-center(zz);
    const median=Math.abs(xx)<1&&!medianOpen77(zz)&&!(p.flyoverEnabled130&&flyoverMedianOpen136(zz));
    const layer=nextFlyoverLayer130(safe,zz,xx,!!p.flyoverEnabled130,Math.max(.65,(p.width||1.3)/2+.18));
    if(layer===null||(!layer&&(!roadAllowed(zz,xx)||median||(p.flyoverEnabled130&&flyoverGroundBlocked136(zz,xx,Math.max(.55,(p.width||1.3)/2+.12))))))return {...safe,hit:true};
    safe={z:zz,x:xx,hit:false,...(p.flyoverEnabled130?{flyover130:layer}:{})};
  }
  return safe;
}
export function safeFront(z, depth, side, clearance=14) {
  // Derivative bound guarantees clearance even between sample points.
  const slope=.69;
  return center(z)+side*(clearance+slope*depth/2);
}
export function roadPreview(z, x) {
  return Array.from({length:61},(_,i)=>{const ahead=i*2-20;return {ahead,x:center(z-ahead)-center(z)-x};});
}

// Rendering and collision share the exact same sidewalk signal positions.
export function signalPoles59(z, radius=1) {
 const j=junctionAt(z).z, poles=[];
 for(let n=-radius;n<=radius;n++)for(const side of [-1,1]){
  const junction=j+n*180, zz=junction-side*12.4;
  poles.push({id:junction+':'+side,junction,side,z:zz,x:side*(MAIN_HALF+1.85),w:.54,l:.54});
 }
 return poles;
}
export function signalImpact59(before,after){
 const a=worldPose(before),b=worldPose(after);let first=null;
 for(const pole of signalPoles59(before.z)){
  const ob=worldPose({...pole,heading:0},true),hit=sweptImpact(a,b,ob,ob);
  if(hit&&(!first||hit.t<first.t))first={...hit,pole};
 }
 if(!first)return null;
 const t=first.safe,z=a.z+(b.z-a.z)*t,x=a.x+(b.x-a.x)*t-center(z);
 const dy=Math.atan2(Math.sin((after.yaw||0)-(before.yaw||0)),Math.cos((after.yaw||0)-(before.yaw||0)));
 return {...first,x,z,yaw:(before.yaw||0)+dy*t};
}
export const signalFine59=speed=>Math.round(12+Math.min(28,Math.abs(speed)*1.2));
