import {center,localX65,localHalf65,localJunction65} from './roadplay.js';
import {junctionAt} from './junctions.js';
import {shortcutZ} from './urban46.js';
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
  add(p,-29+side*5,p,-29+side*2.7);
  add(p,l+side*(localHalf65+1),p,l+side*(localHalf65-1.1));
 }
 for(let j=junctionAt(lo).z;j<hi+9;j+=180){
  const xs=[-19,-12];if(localJunction65(j))xs.push(-43,-38);
  if(junctionAt(j).four)xs.push(16,25);
  for(const x of xs)for(const side of [-1,1])add(j+side*7,x,j+side*4.7,x);
  for(const x of [-44,-38,-19,-13])for(const side of [-1,1])add(j+45+side*4.1,x,j+45+side*2,x);
 }
 for(let j=roundZ(lo);j<=hi+10;j+=180)for(const side of [-1,1])add(j,-29+side*9,j,-29+side*6.8);
 return sites;
}
