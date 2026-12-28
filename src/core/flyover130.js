import {FLYOVER_HALF,FLYOVER_LANE,GROUND_INNER,GROUND_OUTER} from './roadDimensions161.js';
// Three synthetic two-way flyovers centered on the main avenue. All coordinates
// are game coordinates, not surveyed Dhaka road geometry.
const make=(id,name,lo)=>Object.freeze({id,name,lo,hi:lo+180,x:0,half:FLYOVER_HALF,height:7,flat:6,ramp:48,ease:6,depth:.52});
export const FLYOVER130=make('city-link','City Link Flyover',-300);
export const FLYOVERS136=Object.freeze([make('south-link','South Link Flyover',-840),FLYOVER130,make('north-link','North Link Flyover',240)]);
export const flyoverAt136=(z,margin=0)=>FLYOVERS136.find(f=>z>=f.lo-margin&&z<=f.hi+margin)??null;
export const flyoverRange130=(z,margin=0)=>!!flyoverAt136(z,margin);
export const flyoverCorridor130=(z,x,margin=0)=>{const f=flyoverAt136(z);return !!f&&Math.abs(x-f.x)<=f.half-margin;};
export const portalDistance130=(z,f=flyoverAt136(z,8))=>f?Math.min(Math.abs(z-f.lo),Math.abs(z-f.hi)):Infinity;
export const portal130=z=>portalDistance130(z)<=6+1e-6;
// The deck is now on the existing asphalt. No need to reserve entire shop rows.
export const flyoverReserve130=()=>false;
export const flyoverLane130=(dir,f=FLYOVER130)=>f.x+Math.sign(dir||-1)*FLYOVER_LANE;
export const groundLanes138=dir=>[Math.sign(dir||-1)*GROUND_INNER,Math.sign(dir||-1)*GROUND_OUTER];
export const flyoverPortal130=(dir,f=FLYOVER130)=>dir<0?f.hi:f.lo;
export const flyoverExit130=(dir,f=FLYOVER130)=>dir<0?f.lo:f.hi;
export function nextPortal136(z,dir){
 let best=null,d=Infinity;
 for(const f of FLYOVERS136){const q=(flyoverPortal130(dir,f)-z)*dir;if(q>=-6&&q<d){best=f;d=q;}}
 return best;
}
export const flyoverApproach136=(z,margin=0)=>FLYOVERS136.some(f=>Math.min(Math.abs(z-f.lo),Math.abs(z-f.hi))<=18+margin);
export const flyoverMedianOpen136=z=>flyoverRange130(z);
export const flyoverGroundBlocked136=(z,x,margin=.55)=>{const f=flyoverAt136(z);return !!f&&!portal130(z)&&Math.abs(x-f.x)<f.half+margin;};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function flyoverHeight130(z){
 const f=flyoverAt136(z);if(!f)return 0;
 const u=clamp(Math.min(z-f.lo,f.hi-z)-f.flat,0,f.ramp),v=f.height/(f.ramp-f.ease);
 if(u<f.ease)return v*u*u/(2*f.ease);
 if(u>f.ramp-f.ease){const d=f.ramp-u;return f.height-v*d*d/(2*f.ease);}
 return v*(u-f.ease/2);
}
export function flyoverGrade130(z){const d=.06;return (flyoverHeight130(z+d)-flyoverHeight130(z-d))/(2*d);}
export const surfaceHeight130=p=>p?.flyover130?flyoverHeight130(p.z):0;
export const elevated130=p=>surfaceHeight130(p)>4.6;
export function nextFlyoverLayer130(previous,z,x,enabled=true,margin=.65){
 if(!enabled)return false;
 const f=flyoverAt136(z),old=flyoverAt136(previous.z,1);
 const inside=!!f&&flyoverCorridor130(z,x,margin);
 const flat=!!old&&portalDistance130(z,old)<=old.flat+1e-6&&portalDistance130(previous.z,old)<=old.flat+1e-6;
 if(previous.flyover130){
  if(inside&&f===old)return true;
  return flat?false:null;
 }
 if(inside&&flat&&Math.abs(z-previous.z)>1e-7)return true;
 // At flat entrance the player can steer in laterally, then engage by moving
 // longitudinally. Midspan lateral entry never hops onto an elevated surface.
 return false;
}
