import {groundLanes138,FLYOVER130} from './flyover130.js';
// Same-direction main-road lane changes; curb lane remains reserved for pickups.
export function laneClear(e,x,actors,player){
 if(e.flyoverEnabled130&&Math.abs(x)<FLYOVER130.half+(e.w||1.3)/2+.18)return false;
 const clear=o=>{
  if(o===e || (o.type==='obs'&&!o.solid))return true;
  const lateral=Math.abs(o.x-x), d=(o.z-e.z)*e.dir;
  const buffer=(e.l+(o.l||.6))/2+(d>=0?Math.max(5,e.speed*1.5):Math.max(6,(o.speed||0)*1.5));
  return lateral>(e.w+(o.w||.6))/2+.5 || Math.abs(d)>buffer;
 };
 for(const o of actors)if(!clear(o))return false;
 return clear({...player,w:player.width||1.3,l:player.length||2.6});
}
export function chooseLane(e,actors,p,junctionDistance,gap,leaderSpeed){
 if(e.x < -18 || junctionDistance<30 || gap>Math.max(12,e.speed*2) || leaderSpeed>=e.cruise-1)return null;
 const lanes=e.flyoverEnabled130?groundLanes138(e.dir):e.dir<0?[-4.5,-1.5]:[1.5,4.5,7.5];
 // No temporary arrays per candidate. Keep the same clearance, 80 m cap and tie order.
 const player={...p,w:p.width||1.3,l:p.length||2.6};
 const ahead=x=>{
  let nearest=80;
  const check=o=>{if(o!==e&&!(o.type==='obs'&&!o.solid)&&Math.abs(o.x-x)<(e.w+(o.w||.6))/2+.3&&(o.z-e.z)*e.dir>0)nearest=Math.min(nearest,(o.z-e.z)*e.dir-(e.l+(o.l||.6))/2);};
  for(const o of actors)check(o);check(player);return nearest;
 };
 let best=null,bestGap=gap+3;
 for(const x of lanes){
  if(Math.abs(x-e.x)<=1||Math.abs(x-e.x)>3.1||!laneClear(e,x,actors,p))continue;
  const g=ahead(x);if(g>bestGap){best=x;bestGap=g;}
 }
 return best;
}
export function laneStep(x,target,dt){return x+Math.sign(target-x)*Math.min(Math.abs(target-x),1.4*dt);}
