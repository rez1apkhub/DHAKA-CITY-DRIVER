// Curbside approach and dedicated off-carriageway bay. Coordinates are road-relative.
// Parking never changes map topology or permits contraflow as a shortcut.
import {MAIN_HALF,BYPASS_X,BYPASS_HALF,LOCAL_HALF} from './roadDimensions161.js';
import {center,localX65} from './roadplay.js';
import {roadBands76} from './sidewalk76.js';
import {turnZone211} from './lanes211.js';
import {clearSegment136} from './walk136.js';
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));
export const ease243=t=>{t=bound(t,0,1);return t*t*(3-2*t);};
export function curbSite243(z,x,side){
 const local=x<-150,parallel=!local&&x<-40,mid=local?localX65(z):parallel?BYPASS_X:0;
 const s=side||Math.sign(x-mid)||-1,half=local?LOCAL_HALF:parallel?BYPASS_HALF:MAIN_HALF;
 return {z,side:s,road:local?'local':parallel?'parallel':'main',bayX:mid+s*(half-1.45),parkX:mid+s*(half+1.42),laneX:mid+s*(half-(local||parallel?2.55:1.95)),yaw:s<0?0:Math.PI,mid,half};
}
export function serviceSite243(lot){return {...lot,...curbSite243(lot.z,lot.bayX??lot.side*7.75,lot.side)};}
export function arrivalReady243(p,site,speed=1.5){
 return !!site&&!p.flyover130&&!p.parked243&&Math.abs(p.speed)<=speed&&Math.abs(p.z-site.z)<=7&&Math.abs(p.x-site.bayX)<=1.8;
}
export function bayClear243(p,site,grid){
 if(turnZone211(site.z,site.bayX))return false;
 const width=(p.width||1.35)/2+.13,length=(p.length||2.6)/2+.3;
 for(const q of [-length,0,length]){
  if(roadBands76(site.z+q).some(([a,b])=>site.parkX+width>a&&site.parkX-width<b))return false;
  if(!clearSegment136(grid,site.z+q,site.laneX,site.z+q,site.parkX,width))return false;
 }
 return true;
}
export function findBay243(p,site,grid){
 for(const offset of [0,site.side*2.5,site.side*5,site.side*7,site.side*10,site.side*12,-site.side*2.5,-site.side*5,-site.side*7]){
  const z=site.z+offset,trial={...site,...curbSite243(z,site.bayX,site.side),serviceZ:site.z};
  if((trial.z-p.z)*site.side>=1.5&&Math.abs(trial.z-p.z)<=13&&bayClear243(p,trial,grid))return trial;
 }
 return null;
}
export function parkingPose243(from,to,t){
 const e=ease243(t),angle=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw));
 const bearing=Math.atan2(-(to.x-from.x),-(to.z-from.z)),neutral=from.yaw+angle*e;
 const lean=Math.atan2(Math.sin(bearing-neutral),Math.cos(bearing-neutral))*Math.sin(Math.PI*bound(t,0,1))*.78;
 return {x:from.x+(to.x-from.x)*e,z:from.z+(to.z-from.z)*e,yaw:neutral+lean,speed:0,parkHeight243:(from.parkHeight243||0)+((to.parkHeight243||0)-(from.parkHeight243||0))*e};
}
export function manoeuvreClear243(p,to,actors=[],people=[],exiting=false,ignored=null,predict=true){
 const lateral=p.width||1.35,halfLength=(p.length||2.6)/2;
 const fromX=center(p.z)+p.x,toX=center(to.z)+to.x,minX=Math.min(fromX,toX)-lateral/2-.3,maxX=Math.max(fromX,toX)+lateral/2+.3;
 const lo=Math.min(p.z,to.z)-halfLength-.5,hi=Math.max(p.z,to.z)+halfLength+.5;
 for(const a of actors){
  if(a.flyover130||(a.type==='obs'&&!a.solid))continue;
  const x=center(a.z)+a.x,hw=(a.w||.6)/2,hl=(a.l||.6)/2;
  const overlaps=x+hw>=minX&&x-hw<=maxX;
  if(overlaps&&a.z+hl>=lo&&a.z-hl<=hi)return false;
  // Project approaching vehicles onto the destination lane in road-relative
  // coordinates. A curved road must not hide a fast rear vehicle from a merge.
  const projected=a.x<-150&&to.x<-150?a.x-localX65(a.z)+localX65(to.z):a.x;
  const matchingLane=Math.abs(projected-to.x)<lateral/2+hw+.55;
  if(predict&&a.type==='veh'&&(matchingLane||overlaps)&&((a.z<lo&&a.dir>0)||(a.z>hi&&a.dir<0))&&Math.abs(a.z-to.z)<Math.max(exiting?13:5,Math.abs(a.speed||0)*(exiting?2.8:1.0)+hl+halfLength))return false;
 }
 for(const a of people)if(a.id!==ignored&&a.x>=minX-.25&&a.x<=maxX+.25&&a.z>=lo-.35&&a.z<=hi+.35)return false;
 return true;
}
