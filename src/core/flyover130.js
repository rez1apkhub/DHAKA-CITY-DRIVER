// Synthetic pilot link, not a surveyed Dhaka flyover. The main road, metro,
// bypass and ground shortcut retain their original geometry and coordinates.
export const FLYOVER130=Object.freeze({id:'pilot-130',name:'City Link Flyover',lo:-300,hi:-120,x:-18.5,half:3.55,height:7,flat:6,ramp:48,ease:6,depth:.52});
const F=FLYOVER130;
export const flyoverRange130=(z,margin=0)=>z>=F.lo-margin&&z<=F.hi+margin;
export const flyoverCorridor130=(z,x,margin=0)=>flyoverRange130(z)&&Math.abs(x-F.x)<=F.half-margin;
export const portalDistance130=z=>Math.min(Math.abs(z-F.lo),Math.abs(z-F.hi));
export const portal130=z=>portalDistance130(z)<=F.flat+1e-6;
export const flyoverReserve130=(z,side,margin=0)=>side<0&&flyoverRange130(z,margin);
export const flyoverLane130=dir=>F.x+Math.sign(dir||-1)*1.65;
export const flyoverPortal130=dir=>dir<0?F.hi:F.lo;
export const flyoverExit130=dir=>dir<0?F.lo:F.hi;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Trapezoidal grade with ease-in/out; continuous first derivative at the
// level road and crest. The maximum grade is 7/(48-6), not a sharp step.
export function flyoverHeight130(z){
 if(!flyoverRange130(z))return 0;
 const u=clamp(Math.min(z-F.lo,F.hi-z)-F.flat,0,F.ramp),v=F.height/(F.ramp-F.ease);
 if(u<F.ease)return v*u*u/(2*F.ease);
 if(u>F.ramp-F.ease){const d=F.ramp-u;return F.height-v*d*d/(2*F.ease);}
 return v*(u-F.ease/2);
}
export function flyoverGrade130(z){const d=.06;return (flyoverHeight130(z+d)-flyoverHeight130(z-d))/(2*d);}
export const surfaceHeight130=p=>p?.flyover130?flyoverHeight130(p.z):0;
export const elevated130=p=>surfaceHeight130(p)>4.6;
// Only a flat terminal can change road layer. The ground shortcut passing
// underneath the middle cannot activate the flyover.
export function nextFlyoverLayer130(previous,z,x,enabled=true,margin=.65){
 if(!enabled)return false;
 const inside=flyoverCorridor130(z,x,margin),flat=portal130(z)&&portal130(previous.z);
 if(previous.flyover130){
  if(inside)return true;
  return flat?false:null; // null means the raised edge is a collision barrier
 }
 if(inside&&flat&&Math.abs(z-previous.z)>1e-7)return true;
 return false;
}
