import {junctionAt} from './junctions.js';
import {roundZ} from './roundabout.js';
import {shortcutZ} from './urban46.js';
import {markerContact} from './release53.js';
export function destination54(place,z,mode){
 // Variation intrinsic to each destination, not random changes mid-ride.
 const hash=[...(place?.id||'')].reduce((n,c)=>n+c.charCodeAt(0),0);
 const type=mode||['main','parallel','side'][hash%3];
 if(type==='side'){
  let j=junctionAt(z);if(!j.four)j=junctionAt(j.z-180);
  return {x:22,z:j.z-3.4,type,rotation:Math.PI/2,label:'চৌরাস্তা • পাশের রাস্তা'};
 }
 if(type==='parallel'){
  while(Math.abs(z-roundZ(z))<15||Math.abs(z-junctionAt(z).z)<12||Math.abs(z-shortcutZ(z))<10)z-=1;
  return {x:-32.1,z,type,rotation:0,label:'সংযোগ সড়ক'};
 }
 return {x:-7.15,z,type:'main',rotation:0,label:'প্রধান সড়ক'};
}
export function arrival54(p,previous,target,braking){
 if(!(Math.abs(p.speed)<=.7||braking&&Math.abs(p.speed)<=12))return false;
 const side=target.type==='side';
 const w=(side?p.length:p.width)||1.3,l=(side?p.width:p.length)||2.6;
 return markerContact(p,previous,target.x,target.z,(side?4:1.65)+w/2,(side?1.5:6)+l/2);
}
export function destinationDistance54(p,target){return Math.hypot(p.x-target.x,p.z-target.z);}
