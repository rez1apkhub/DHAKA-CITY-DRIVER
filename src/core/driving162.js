import {MAIN_LIMIT,BYPASS_X,BYPASS_HALF} from './roadDimensions161.js';
import {center,localX65,localHalf65} from './roadplay.js';
import {roundDistance,ROUND_R} from './roundabout.js';
import {nextPortal136,flyoverPortal130} from './flyover130.js';
import {junctionAt} from './junctions.js';
import {shortcutZ} from './urban46.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// CNG-only speed envelope. No forced steering or snapping; high speed is
// available on the open avenue, with comfortable automatic engine braking.
export function speedLimit162(p,tier,steer=0){
 if(tier!=='cng')return Infinity;
 const z=p.z,x=p.x,dir=-Math.sign(Math.cos(p.yaw||0))||-1;
 const local=Math.abs(x-localX65(z))<=localHalf65+1;
 const parallel=Math.abs(x-BYPASS_X)<=BYPASS_HALF+1,turn=Math.abs(steer);
 let cap=Infinity;
 if(p.flyover130)cap=13.9;
 else if(roundDistance(z,x)<=ROUND_R+4)cap=6.2;
 else if(local)cap=9.7;
 else if(parallel)cap=10.6;
 else if(Math.abs(x)>MAIN_LIMIT)cap=7.5;
 else{
  const bridge=nextPortal136(z,dir),dist=bridge?(flyoverPortal130(dir,bridge)-z)*dir:Infinity;
  // Only slow for ramp approach when actually moving towards its entrance.
  if(bridge&&dist>=-5&&dist<45&&Math.abs(x)<5.3)cap=Math.min(cap,12.5+Math.max(0,dist-7)*.22);
  const slope=(center(z+1)-center(z-1))/2,curvature=Math.abs(center(z+1)+center(z-1)-2*center(z))/Math.pow(1+slope*slope,1.5);
  if(curvature>.003)cap=Math.min(cap,clamp(Math.sqrt(3.1/curvature),12,25.6));
  const junction=Math.min(Math.abs(z-junctionAt(z).z),Math.abs(z-shortcutZ(z)));
  if(turn>.17&&junction<28)cap=Math.min(cap,8.4+Math.max(0,junction-10)*.4);
 }
 if(turn>.15)cap=Math.min(cap,Math.max(8,21-13*turn));
 return cap;
}
export function governedSpeed162(speed,cap,dt){
 if(!Number.isFinite(cap)||speed<=cap)return speed;
 return Math.max(cap,speed-Math.max(0,dt)*8.5);
}
