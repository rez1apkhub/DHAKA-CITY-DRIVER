import {hash169} from './streetLife169.js';
// Index only fitted stalls. A pedestrian never teleports to a shop; their
// normal collision-reserved route brings them close enough to pause.
export function shopIndex207(shops){
 const out=new Map();
 for(const s of shops){
  const key=s.road+':'+s.side+':'+Math.floor(s.z/8),list=out.get(key)??[];
  list.push(s);out.set(key,list);
 }
 return out;
}
export function streetActivity207(a,dt,index){
 a.activityCooldown207=Math.max(0,(a.activityCooldown207??0)-dt);
 if((a.activityLeft207??0)>0){
  a.activityLeft207=Math.max(0,a.activityLeft207-dt);
  if(a.activityLeft207>0)return a.activityRole207;
  a.activityCooldown207=9+hash169(a.seed,207)*15;
 }
 if(!a.visible||!Number.isFinite(a.x99)||a.activityCooldown207>0)return 0;
 const cell=Math.floor(a.walkZ/8);
 for(let k=cell-1;k<=cell+1;k++)for(const s of index?.get(a.road+':'+a.side+':'+k)??[]){
  if(a.lastShop207===s.key||Math.abs(a.walkZ-s.z)>2.0||Math.abs(a.x99-s.x)>4.5)continue;
  if(hash169(a.seed+s.seed,209)<.48)continue;
  a.lastShop207=s.key;a.activityLeft207=2.8+hash169(a.seed+s.seed,208)*3.6;
  a.activityRole207=s.type==='tea'||s.type==='food'?2:1;
  return a.activityRole207;
 }
 return 0;
}
