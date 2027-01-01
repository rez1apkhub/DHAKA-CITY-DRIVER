import {center,yaw} from './roadplay.js';
import {roadAllowed} from './network.js';
import {nextFlyoverLayer130,flyoverMedianOpen136,flyoverGroundBlocked136} from './flyover130.js';
import {medianOpen77} from './corners77.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Soft speed-dependent yaw authority only under boost. Counter-steer remains
// responsive; single taps and the normal-mode response are left alone.
export function turboYaw219(p,rate,active){
 const v=Math.abs(p.speed);
 if(!active||v<5.7)return rate;
 const h=Math.atan2(Math.sin(p.yaw)*Math.sign(Math.cos(p.yaw)||1),Math.abs(Math.cos(p.yaw)));
 const correcting=h*rate<0;
 const weight=clamp((v-5.7)/5.8,0,1);
 const lateralLimit=(correcting?3.65:2.65)/Math.max(5.7,v);
 return Math.sign(rate)*Math.min(Math.abs(rate)*(1-(correcting?.055:.24)*weight),lateralLimit);
}
export function turboRoadRisk219(p){
 if(p.speed<7)return false;
 const angle=yaw(p.z)+p.yaw,wx=center(p.z)+p.x;
 let prev=p;
 // Three cheap samples, no raycast/mesh scan. Respect portals, cross streets,
 // legal lane changes and median gaps; this is braking advice, not autopilot.
 for(let i=1;i<=3;i++){
  const t=.22*i,zz=p.z-Math.cos(angle)*p.speed*t,xx=wx-Math.sin(angle)*p.speed*t-center(zz);
  const layer=nextFlyoverLayer130(prev,zz,xx,!!p.flyoverEnabled130,Math.max(.65,(p.width||1.3)/2+.18));
  if(layer===null||(!layer&&(!roadAllowed(zz,xx)||(Math.abs(xx)<1&&!medianOpen77(zz)&&!(p.flyoverEnabled130&&flyoverMedianOpen136(zz)))||(p.flyoverEnabled130&&flyoverGroundBlocked136(zz,xx,Math.max(.55,(p.width||1.3)/2+.12))))))return true;
  prev={z:zz,x:xx,flyover130:layer};
 }
 return false;
}
export function turboEnvelope219(p,effort,active,base){
 if(!active||p.speed<6.6)return base;
 const u=Math.abs(effort),risk=turboRoadRisk219(p);
 if(u<.44&&!risk)return base;
 const corner=base.cap-(Math.max(0,base.cap-8.0)*clamp((u-.44)/.56,0,1)*.72);
 const cap=Math.min(base.cap,corner,risk?6.8:Infinity);
 // Do not replace a stricter roundabout/damage cap, or instantly cut speed.
 return cap<base.cap?{cap,decel:Math.max(base.decel,risk?3.2:2.2)}:base;
}
