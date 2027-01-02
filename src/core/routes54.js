import {BYPASS_X} from './roadDimensions161.js';
import {localX65} from './roadplay.js';
import {junctionAt} from './junctions.js';
import {roundZ} from './roundabout.js';
import {shortcutZ} from './urban46.js';
import {markerContact} from './release53.js';
export function destination54(place,z,mode,direction=-1){
 // Variation intrinsic to each destination, not random changes mid-ride.
 const hash=[...(place?.id||'')].reduce((n,c)=>n+c.charCodeAt(0),0);
 const type=mode||['main','parallel','side'][hash%3];
 if(type==='local'){while(Math.abs(z-junctionAt(z).z)<12||Math.abs(z-shortcutZ(z))<9)z+=direction;return {x:localX65(z)+direction*3.0,z,type,direction,rotation:0,label:'স্থানীয় বাঁকানো সড়ক'};}
 if(type==='side'){
  let j=junctionAt(z);if(!j.four)j=junctionAt(j.z+direction*180);
  return {x:22,z:j.z-3.4,type,direction,rotation:Math.PI/2,label:'চৌরাস্তা • পাশের রাস্তা'};
 }
 if(type==='parallel'){
  while(Math.abs(z-roundZ(z))<15||Math.abs(z-junctionAt(z).z)<12||Math.abs(z-shortcutZ(z))<10)z+=direction;
  return {x:BYPASS_X+direction*3.1,z,type,direction,rotation:0,label:'সংযোগ সড়ক'};
 }
 return {x:direction*7.15,z,type:'main',direction,rotation:0,label:'প্রধান সড়ক'};
}
export function arrival54(p,previous,target,braking){
 if(p.flyover130)return false;
 // Passenger service zones capture the vehicle on swept contact at any speed.
 if(previous?.flyover130)return false;
 const side=target.type==='side';
 const w=(side?p.length:p.width)||1.3,l=(side?p.width:p.length)||2.6;
 return markerContact(p,previous,target.x,target.z,(side?4:1.65)+w/2,(side?1.5:6)+l/2);
}
export function destinationDistance54(p,target){return Math.hypot(p.x-target.x,p.z-target.z);}

export function districtRoadMode65(a,b){return a&&b&&['mohammadpur','shyamoli','dhanmondi-15','dhanmondi','mirpur-10','pallabi'].includes(b.id)&&a.id!==b.id?'local':undefined;}
