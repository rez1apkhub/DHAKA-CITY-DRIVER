import {clearSegment136} from './walk136.js';
import {center} from './roadplay.js';
import {clearWalk99,walkStep99} from './walk99.js';
import {walkerMayMove100} from './contact100.js';

// Per-frame reservation grid; all already-visible walkers reserve their old
// positions before any actor moves. Sweep the segment to prevent pass-through.
export class CrowdFlow124 {
 constructor(gap=.72){this.gap=gap;this.cell=gap;this.cells=new Map();this.actors=new Map();this.bucketPool177=[];this.recordPool177=[];}
 key(x,z){return Math.floor(x/this.cell)+':'+Math.floor(z/this.cell);}
 get(id){return this.actors.get(id);}
 reset(){
  for(const b of this.cells.values()){b.clear();if(this.bucketPool177.length<512)this.bucketPool177.push(b);}
  for(const q of this.actors.values()){q.id=null;if(this.recordPool177.length<512)this.recordPool177.push(q);}
  this.cells.clear();this.actors.clear();
 }
 clear(id,x,z,fromX=x,fromZ=z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(fromX)||!Number.isFinite(fromZ))return false;
  const gap=this.gap,cell=this.cell,dx=x-fromX,dz=z-fromZ,d2=dx*dx+dz*dz;
  for(let i=Math.floor((Math.min(x,fromX)-gap)/cell);i<=Math.floor((Math.max(x,fromX)+gap)/cell);i++)
   for(let j=Math.floor((Math.min(z,fromZ)-gap)/cell);j<=Math.floor((Math.max(z,fromZ)+gap)/cell);j++)
    {const bucket=this.cells.get(i+':'+j);if(!bucket)continue;for(const q of bucket){
     if(q.id===id)continue;const t=d2?Math.max(0,Math.min(1,((q.x-fromX)*dx+(q.z-fromZ)*dz)/d2)):0;
     if((q.x-fromX-dx*t)**2+(q.z-fromZ-dz*t)**2<gap*gap-1e-10)return false;
    }}
  return true;
 }
 release(id){const q=this.actors.get(id);if(!q)return;const k=this.key(q.x,q.z),bucket=this.cells.get(k);bucket.delete(q);if(!bucket.size){this.cells.delete(k);if(this.bucketPool177.length<512)this.bucketPool177.push(bucket);}this.actors.delete(id);q.id=null;if(this.recordPool177.length<512)this.recordPool177.push(q);}
 place125(id,x,z){const old=this.get(id),key=this.key(x,z);if(old&&this.key(old.x,old.z)===key){old.x=x;old.z=z;return true;}this.release(id);const q=this.recordPool177.pop()??{};q.id=id;q.x=x;q.z=z;if(!this.cells.has(key))this.cells.set(key,this.bucketPool177.pop()??new Set());this.cells.get(key).add(q);this.actors.set(id,q);return true;}
 reserve(id,x,z){return this.clear(id,x,z)&&this.place125(id,x,z);}
 // The swept check includes the endpoint, so there is no second neighbor scan.
 move(id,x,z){const old=this.get(id);return this.clear(id,x,z,old?.x??x,old?.z??z)&&this.place125(id,x,z);}
}

// Preserve the established pavement and car collision checks. If a pedestrian
// blocks the path, stay visible and take a short safe lateral step, or yield.
export function crowdWalk124(actor,dt,pace,desired,grid,cache,player,flow){
 if(!flow)return walkStep99(actor,dt,pace,desired,grid,cache,player);
 const z=actor.walkZ,x=actor.x99,dir=actor.dir99??1,old=flow.get(actor);
 if(dt<=0&&old&&Number.isFinite(x))return true;
 const valid=walkStep99(actor,dt,pace,desired,grid,cache,player);
 if(!valid){flow.release(actor);return false;}
 const nx=actor.x99,nz=actor.walkZ;
 const at=q=>grid?.get(Math.floor(q/5))??[];
 if(flow.move(actor,center(nz)+nx,nz)){if(Math.abs(nz-z)>.001)actor.crowdWait124=0;return true;}
 if(old&&Number.isFinite(x)&&clearWalk99(z,x,at(z),cache)){
  actor.walkZ=z;actor.x99=x;actor.dir99=dir;
  const side=actor.crowdSide236??(dir<0?-1:1);
  for(const s of [side,-side]){
   const sx=x+s*Math.min(.12,dt*.9);
   if(clearWalk99(z,sx,at(z),cache)&&clearSegment136(grid,z,x,z,sx)&&walkerMayMove100(player,z,x,z,sx)&&flow.move(actor,center(z)+sx,z)){
    actor.x99=sx;actor.crowdSide236=s;actor.crowdWait124=(actor.crowdWait124??0)+dt;actor.wait99=0;return true;
   }
  }
  actor.crowdWait124=(actor.crowdWait124??0)+dt;
  if(actor.crowdWait124>2.0&&(actor.reverseLock236??0)<=0){actor.dir99=-dir;actor.wait99=.85;actor.reverseLock236=5;actor.crowdWait124=0;actor.crowdSide236=null;}
  return true;
 }
 // Unreserved new entrant: use another valid part of the pavement before
 // appearing; never pop an already-reserved pedestrian out of the scene.
 for(const off of [0,-.75,.75,-1.5,1.5]){
  const sx=nx+off;if(!clearWalk99(nz,sx,at(nz),cache)||!walkerMayMove100(player,nz,sx,nz,sx))continue;
  if(flow.reserve(actor,center(nz)+sx,nz)){actor.x99=sx;actor.crowdWait124=0;return true;}
 }
 actor.x99=null;return false;
}
