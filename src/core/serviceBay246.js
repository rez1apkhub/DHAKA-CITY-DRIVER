// Fixed, road-relative kerbside pullouts. The original footpath is diverted
// around the pocket, rather than painting a parking rectangle on paving.
import {curbSite243} from './parking243.js';
import {center,localX65,yaw} from './roadplay.js';
import {roadBands76,sidewalkBands76,subtractIntervals76,mergeIntervals76} from './sidewalk76.js';
import {turnZone211} from './lanes211.js';
import {clearSegment136} from './walk136.js';
export const BAY_DEPTH246=2.85,BAY_LENGTH246=8.6,TAPER246=4.8,WALK_WIDTH246=1.65;
export const BAY_REACH246=BAY_LENGTH246/2+TAPER246;
const mid=(s,z)=>s.road==='local'?localX65(z):s.mid;
export const edge246=(s,z)=>mid(s,z)+s.side*s.half;
export const bayKey246=(kind,s)=>kind+':'+s.road+':'+s.side+':'+(s.anchorZ246??s.z);
export function depth246(b,z){const d=Math.abs(z-b.z);return BAY_DEPTH246*Math.max(0,Math.min(1,(BAY_REACH246-d)/TAPER246));}
export const parkX246=(b,z=b.z)=>edge246(b,z)+b.side*BAY_DEPTH246/2;
export const sidewalkAt246=(z,bays=[])=>{
 let bands=sidewalkBands76(z);
 for(const b of bays){const d=depth246(b,z);if(d<=1e-6)continue;
  const e=edge246(b,z),normal=b.road==='main'?3:2;
  // A continuous pavement of at least 1.65m runs behind the pullout.
  const width=Math.max(WALK_WIDTH246,normal-d),old=[e,e+b.side*normal].sort((a,b)=>a-b),walk=[e+b.side*d,e+b.side*(d+width)].sort((a,b)=>a-b);
  bands=mergeIntervals76([...subtractIntervals76(bands,[old]),walk]);
 }
 return bands;
};
export function bayHasSpace246(b,grid,others=[]){
 // Entire footprint (not merely vehicle centre), entrance, exit, and
 // bypass pavement are checked. Never reserve across any live road opening.
 if(others.some(o=>o.road===b.road&&o.side===b.side&&Math.abs(o.z-b.z)<BAY_REACH246*2+1))return false;
 for(let dz=-BAY_REACH246;dz<=BAY_REACH246+.001;dz+=.35){
  const z=b.z+dz,d=depth246(b,z),e=edge246(b,z);
  if(turnZone211(z,e-b.side*.9))return false;
  const normal=b.road==='main'?3:2,far=Math.max(normal,d+WALK_WIDTH246);
  const [lo,hi]=[e+b.side*.06,e+b.side*far].sort((a,b)=>a-b);
  if(roadBands76(z).some(([a,c])=>a<hi-1e-5&&c>lo+1e-5))return false;
  if(grid&&d>.25){
   // Check the pocket to its outer curb. Existing street furniture can be
   // left on the diverted footpath, but never in the car's swept envelope.
   if(!clearSegment136(grid,z,e+b.side*.25,z,e+b.side*Math.max(.25,d-.23),.23))return false;
   const width=Math.max(WALK_WIDTH246,normal-d);
   if(![.42,width/2,width-.42].some(q=>{const x=e+b.side*(d+q);return clearSegment136(grid,z,x,z,x,.30);}))return false;
  }
 }
 return true;
}
export function fixedSite246(kind,raw,grid,others=[]){
 const source=curbSite243(raw.z,raw.bayX??raw.side*7.75,raw.side);
 const key=bayKey246(kind,source);
 // Search by station anchor ONLY. Marker precedes the bay in legal direction,
 // even if the player approaches from another location or camera angle.
 for(const delta of (kind==="charge"?[0,5,-5,10,-10,15,-15,20,-20,25,-25,30,-30,35,-35,40,-40,45,-45,50,-50,55,-55]:[0,5,-5,10,-10,15,-15,20,-20,25,-25,30,-30,35,-35])){
  const z=raw.z+delta,base=curbSite243(z,source.road==='local'?localX65(z):source.mid,source.side);
  const bay={...base,z,parkX:parkX246(base),serviceZ:raw.z,key246:key,kind246:kind,anchorZ246:raw.z};
  if(!bayHasSpace246(bay,grid,others))continue;
  const markerZ=z-source.side*9.6,m=curbSite243(markerZ,source.road==='local'?localX65(markerZ):source.mid,source.side);
  if(turnZone211(markerZ,m.bayX))continue;
  return {...raw,...m,anchorZ246:raw.z,key246:key,bay246:bay};
 }
 return null;
}
export class ServiceSites246{
 constructor(){this.fixed=new Map();this.active=[];this.unavailable=new Set();}
 update(raw,pz,grid){
  const active=[],used=[...this.fixed.values()].filter(s=>Math.abs(s.bay246.z-pz)<240).map(s=>s.bay246),added=new Set();
  // Stable cache retains station identity through stream-ring recycling.
  const sorted=[...raw].sort((a,b)=>(a.kind==='charge'?0:1)-(b.kind==='charge'?0:1)||a.lot.z-b.lot.z||a.lot.side-b.lot.side);
  const nearby=sorted.filter(({lot})=>Math.abs(lot.z-pz)<=205),candidates=nearby.filter(({lot})=>Math.abs(lot.z-pz)<=112);
  // Reserve existing coordinates first; no frame-dependent repacking.
  for(const {kind,lot} of nearby){
   const base=curbSite243(lot.z,lot.bayX??lot.side*7.75,lot.side),key=bayKey246(kind,base),site=this.fixed.get(key);
   if(site&&!added.has(key)){const merged={...lot,...site,doorX:lot.doorX,doorZ:lot.doorZ};active.push(merged);added.add(key);}
  }
  for(const {kind,lot} of candidates){
   const base=curbSite243(lot.z,lot.bayX??lot.side*7.75,lot.side),key=bayKey246(kind,base);
   if(this.fixed.has(key))continue;
   // Layout is resolved once nearby static geometry has streamed in.
   const site=fixedSite246(kind,lot,grid,used);
   if(site){this.fixed.set(key,site);this.unavailable.delete(key);active.push(site);added.add(key);used.push(site.bay246);}else if(kind==="charge"&&Math.abs(lot.z-pz)<65)this.unavailable.add(key);
  }
  this.active=active;
  return active;
 }
 list(kind){return this.active.filter(s=>s.bay246.kind246===kind);}
}
export const inBay246=(b,x,z,margin=.32)=>{const d=depth246(b,z),v=(x-edge246(b,z))*b.side;return d>0&&v>=-margin&&v<=d+margin;};
export const bayHeading246=(b,z)=>Math.atan2((center(z+.1)+parkX246(b,z+.1)-center(z-.1)-parkX246(b,z-.1)),.2)-yaw(z)+(b.side>0?Math.PI:0);
export function fixedParking246(p,site,grid){
 const b=site.bay246;if(!b)return null;
 if(Math.abs(p.z-site.z)>14||Math.abs(p.x-site.bayX)>4.2||Math.cos(p.yaw||0)*b.side>-.45)return null;
 // If already past the entry, do not reverse/teleport into the pocket.
 if((b.z-p.z)*b.side<1.1)return null;
 return b;
}
export const bayExit246=(b)=>{const z=b.z+b.side*(BAY_LENGTH246/2+2.3),m=curbSite243(z,mid(b,z),b.side);return {x:m.laneX,z,yaw:b.side>0?Math.PI:0,parkHeight243:0};};

// Only the actual swept vehicle envelope is blocked. The former whole-path
// world AABB caught people walking safely behind a curved bay.
import {worldPose,overlap,sweptImpact} from './physics50.js';
import {parkingPose243} from './parking243.js';
export function parkingClear246(p,to,actors=[],people=[],exiting=false,ignored=null,predict=true){
 const car=v=>{const q=worldPose({...p,...v});q.w+=.18;q.l+=.20;return q;};
 const dist=Math.hypot(to.x-p.x,to.z-p.z),steps=predict?Math.max(2,Math.ceil(dist/.65)):1;
 const poses=[car(p)];for(let i=1;i<=steps;i++)poses.push(car(predict?parkingPose243(p,to,i/steps):to));
 const check=a=>{for(let i=1;i<poses.length;i++)if(sweptImpact(poses[i-1],poses[i],a,a))return false;return true;};
 for(const a of actors){
  if(a.flyover130||a.type==='obs'&&!a.solid||Math.abs(a.z-p.z)>dist+45)continue;
  const q=worldPose(a,true);if(!check(q))return false;
  if(predict&&a.type==='veh'&&Math.abs(a.speed||0)>.2){
   const t=exiting?2.8:Math.min(2.1,dist/3),end=worldPose({...a,z:a.z+(a.dir||0)*a.speed*t},true);
   // Check the future pose at the corresponding time, not all future
   // positions against the entire path at once (which creates deadlocks).
   for(let i=1;i<poses.length;i++){
    const f=i/steps,actor={...q,x:q.x+(end.x-q.x)*f,z:q.z+(end.z-q.z)*f};if(overlap(poses[i],actor))return false;
   }
  }
 }
 for(const a of people){if(a.id===ignored||Math.abs(a.z-p.z)>dist+6)continue;if(!check({x:a.x,z:a.z,y:0,h:1.8,yaw:0,w:.55,l:.55}))return false;}
 return true;
}
