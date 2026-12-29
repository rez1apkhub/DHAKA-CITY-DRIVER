import {DISTRICTS163,districtAt163,district163} from './district163.js';
import {center} from './roadplay.js';
import {byId} from '../data/locations.js';

// Five themed journeys through the existing fictional, scaled city. Stamps
// are collectibles, not cash/XP, so repeat tours cannot bypass local fares.
const definitions=[
 ['river','Old Dhaka','পুরান ঢাকা','Sadarghat to Sayedabad',.30,24,22,'#b96e4b'],
 ['market','Market Mile','বাজারের পথে','Gulistan to Shahbag',.50,21,17,'#b48b3d'],
 ['leaf','Residential Trail','সবুজ আবাসিক পথ','Eskaton to Shyamoli',.39,16,12,'#40896a'],
 ['civic','Capital Lights','রাজধানীর আলো','Asad Gate to Farmgate',.72,11,7,'#637ab5'],
 ['north','Northern Boulevard','উত্তর ঢাকার পথ','Agargaon to Uttara',.55,6,0,'#387f9f']
];
// Routes partition all 25 selectable city areas.
export const TOURS170=Object.freeze(definitions.map(([id,title,bn,subtitle,tod,first,last,color])=>Object.freeze({id,title,bn,subtitle,tod,color,places:Object.freeze(DISTRICTS163.slice(last,first+1).reverse().map(d=>d.id))})));
const ids=new Set(DISTRICTS163.map(d=>d.id)),tourById=new Map(TOURS170.map(t=>[t.id,t]));
const count=(n,max)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
export const blankExplorer170=()=>({stamps:[],tours:{},bestClean:0,travel:0});
export function normalizeExplorer170(value){
 const v=value&&typeof value==='object'?value:{};
 const stamps=Array.isArray(v.stamps)?[...new Set(v.stamps.filter(id=>ids.has(id)))]:[];
 const tours={};for(const t of TOURS170)tours[t.id]=count(v.tours?.[t.id],t.places.length);
 return {stamps,tours,bestClean:count(v.bestClean,1e8),travel:count(v.travel,1e9)};
}
export const tour170=id=>tourById.get(id)??null;
export function tourDestination170(tour,state){
 const t=tour170(tour);if(!t)return null;
 const index=count(state?.tours?.[tour],t.places.length);
 const id=t.places[index];return id?{id,index,total:t.places.length,z:district163(id).z-(index===0?52:0),x:-6.15,place:byId[id],tour:t}:null;
}
export function launchTour170(id,state){
 const t=tour170(id),next=tourDestination170(id,state);if(!t)return null;
 const index=next?.index??0;
 // Resume one district before the next checkpoint, in the normal left lane.
 return {kind:'free',title:t.title,pickup:byId[t.places[Math.max(0,index-1)]],diff:0,tod:t.tod,weather170:t.id==='market'?2:t.id==='leaf'?1:0,obj:[],tour170:id,replay170:!next};
}
export function stableDistrict170(current,z){
 const next=districtAt163(z),old=district163(current);
 return next.id!==old.id&&Math.abs(z-next.z)<=79?next.id:old.id;
}
export class ExplorerRun170{
 constructor(value,active=null,replay=false){this.state=normalizeExplorer170(value);this.active=tour170(active)?.id??null;this.replay=replay;this.replayIndex=0;this.clean=0;this.local=0;this.tripTravel=0;this.district=null;this.lastHarm=null;this.dirtyMeters=0;}
 target(){if(this.replay){const t=tour170(this.active);if(!t)return null;return tourDestination170(t.id,{tours:{[t.id]:this.replayIndex}});}return tourDestination170(this.active,this.state);}
 step(before,after,dt,collisions=0,violations=0){
  if(!before||!after||!Number.isFinite(dt)||dt<=0||dt>.25)return null;
  const distance=Math.hypot(center(after.z)+after.x-center(before.z)-before.x,after.z-before.z);
  const harm=collisions+':'+violations;
  if(this.lastHarm!==null&&harm!==this.lastHarm){this.clean=0;this.local=0;this.lastHarm=harm;return null;}this.lastHarm=harm;
  // Ignore stationary time, teleports and pathological updates.
  if(!Number.isFinite(distance)||distance<dt*.45||distance>dt*27+.15)return null;
  const d=districtAt163(after.z);if(Math.abs(after.z-d.z)>90)return null;
  if(this.district!==d.id){this.district=d.id;this.local=0;}
  this.local+=Math.min(distance,Math.abs(after.z-before.z)+.35*distance);
  this.clean+=distance;this.tripTravel+=distance;this.dirtyMeters+=distance;
  this.state.bestClean=Math.max(this.state.bestClean,Math.floor(this.clean));
  const events=[];
  if(this.local>=30&&!this.state.stamps.includes(d.id)){this.state.stamps.push(d.id);events.push({kind:'stamp',id:d.id});}
  const target=this.target();
  if(target&&d.id===target.id&&this.local>=30&&Math.abs(after.z-d.z)<=70){
   if(this.replay)this.replayIndex++;else this.state.tours[target.tour.id]=target.index+1;
   events.push({kind:target.index+1===target.total?'complete':'checkpoint',id:d.id,index:target.index+1,total:target.total,title:target.tour.title});
  }
  return events.length?events:null;
 }
 snapshot(){this.state.travel=Math.min(1e9,this.state.travel+Math.floor(this.dirtyMeters));this.dirtyMeters%=1;return normalizeExplorer170(this.state);}
}
