import {STATION_SPACING,stationAt} from './charging41.js';
// Road-local swept contact: slab intersection, including diagonal approaches.
export function markerContact(p, previous, x, z, halfWidth, halfLength) {
  const a=previous??p, dx=p.x-a.x, dz=p.z-a.z;
  let enter=0,exit=1;
  for(const [v,d,c,h] of [[a.x,dx,x,halfWidth],[a.z,dz,z,halfLength]]){
    if(Math.abs(d)<1e-9){if(Math.abs(v-c)>h)return false;continue;}
    const u=(c-h-v)/d,w=(c+h-v)/d;
    enter=Math.max(enter,Math.min(u,w));exit=Math.min(exit,Math.max(u,w));
    if(enter>exit)return false;
  }
  return true;
}
export function pickupContact(p,previous,z,x=-7.85){
  return markerContact(p,previous,x,z,1.5+(p.width||1.3)/2,4.2+(p.length||2.6)/2);
}
export function dropoffContact(p,previous,z,braking){
  return (Math.abs(p.speed)<=.7||braking&&Math.abs(p.speed)<=12)&&
    markerContact(p,previous,-7.15,z,1.65+(p.width||1.3)/2,6+(p.length||2.6)/2);
}
export function chargeRefund(charge,battery){
  return Math.max(0,charge.cost-Math.ceil(Math.max(0,battery-charge.start)-1e-8));
}
export function chargerAhead(z,reverse=false){
  const near=stationAt(z);
  if(Math.abs(z-near)<=6)return near;
  return (reverse?Math.ceil((z+30)/STATION_SPACING):Math.floor((z+30)/STATION_SPACING))*STATION_SPACING-30;
}

// Food pad geometry is 2.1m x 7m. Use the exact swept footprint,
 // including vehicle dimensions, with no cross-layer activation.
export function foodMarkerContact227(p,previous,lot){
 if(!lot||p.flyover130||previous?.flyover130)return false;
 return markerContact(p,previous,lot.bayX??lot.side*7.75,lot.z,1.05+(p.width??1.3)/2,3.5+(p.length??2.6)/2);
}
export const foodMarkerKey227=lot=>lot?lot.kind+':'+lot.z+':'+(lot.bayX??lot.side*7.75):'';
