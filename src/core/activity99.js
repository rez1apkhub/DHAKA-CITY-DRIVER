import {streetRole98} from './pedestrian98.js';
export const activityKey99=l=>l.slot.position.z+':'+l.s+':'+l.variant;
// Keep existing actors at their assigned shop/field within the larger exit radius;
// fill unoccupied slots only when there is a nearby destination.
export function assignActivities99(actors,lots,types,z){
 const valid=new Map(lots.map(l=>[activityKey99(l),l])),used=new Map();
 const matches=(a,l)=>a.kid===(streetRole98(types[l.variant]?.kind)==='play');
 const cap=a=>a.kid?3:2;
 for(const a of actors){
  const l=valid.get(a.key99),n=used.get(a.key99)??0;
  if(l&&matches(a,l)&&n<cap(a)){a.lot99=l;used.set(a.key99,n+1);}
  else{a.lot99=null;a.key99=null;}
 }
 for(const a of actors){if(a.lot99)continue;
  const l=lots.find(l=>Math.abs(l.slot.position.z-z)<55&&matches(a,l)&&(used.get(activityKey99(l))??0)<cap(a));
  if(l){a.key99=activityKey99(l);a.lot99=l;used.set(a.key99,(used.get(a.key99)??0)+1);}
 }
}
