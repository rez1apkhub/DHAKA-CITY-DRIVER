import {BYPASS_X} from './roadDimensions161.js';
import {BYPASS_HALF,JUNCTION_HALF,SHORTCUT_HALF,ROUND_RADIUS,ROUND_LANE} from './roadDimensions161.js';
import {center,localX65,localHalf65,localJunction65} from './roadplay.js';
import {junctionAt} from './junctions.js';
import {shortcutZ,shortcutCenters} from './urban46.js';
import {roundZ} from './roundabout.js';
import {onSidewalk76,roadBands76} from './sidewalk76.js';
const clamp=x=>Math.max(0,Math.min(1,x));
export const streetLightLevel76=t=>{t=((t%1)+1)%1;return t>=.5?clamp((t-.63)/.1):clamp((.32-t)/.1);};
export const initialWeather76=(t,random=Math.random())=>Math.abs((t??.5)-.5)<.025?0:Math.min(3,Math.floor(random*4));
export function sideLampSites76(snap,span=600){
 const lo=snap-span/2,hi=snap+span/2,sites=[];
 function add(z,x,tz,tx){
  if(z<lo||z>hi||!onSidewalk76(z,x,.25)||!roadBands76(tz).some(([a,b])=>tx>a+.25&&tx<b-.25))return;
  const wx=center(z)+x,tw=center(tz)+tx;
  if(sites.some(s=>Math.hypot(wx-s.wx,z-s.z)<5))return;
  sites.push({z,x,wx,tx,tz,tw});
 }
 for(let z=Math.ceil(lo/22)*22;z<=hi;z+=22)for(const side of [-1,1]){
  const p=z+(side===1?11:0),l=localX65(p);
  add(p,BYPASS_X+side*(BYPASS_HALF+1),p,BYPASS_X+side*3.1);
  add(p,l+side*(localHalf65+1),p,l+side*(localHalf65-1.1));
 }
 for(let j=junctionAt(lo).z;j<hi+9;j+=180){
  const xs=[-19,-12];if(localJunction65(j))xs.push(-43,-38);
  if(junctionAt(j).four)xs.push(16,25);
  for(const x of xs)for(const side of [-1,1])add(j+side*(JUNCTION_HALF+1),x,j+side*(JUNCTION_HALF-1.3),x);

 }
 for(const j of shortcutCenters(lo-8,hi+8))for(const x of [-154,-128,-100,-44,-19])for(const side of [-1,1])add(j+side*(SHORTCUT_HALF+1),x,j+side*(SHORTCUT_HALF-1.1),x);
 for(let j=roundZ(lo);j<=hi+10;j+=180)for(const side of [-1,1])add(j,BYPASS_X+side*(ROUND_RADIUS+1),j,BYPASS_X+side*ROUND_LANE);
 return sites;
}
