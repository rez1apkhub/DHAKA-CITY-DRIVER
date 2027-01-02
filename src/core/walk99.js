import {sidewalkAt246,depth246,edge246} from './serviceBay246.js';
import {clearSegment136} from './walk136.js';
import {sidewalkBands76} from './sidewalk76.js';
import {signalPoles59} from './roadSafety.js';
import {center} from './roadplay.js';
import {walkerMayMove100} from './contact100.js';
// A small bounded cache of conservative pavement envelopes. Cells intersect
// several cross-sections so junction mouths cannot be treated as straight paths.
export class WalkCache99 {
 constructor(limit=2400){this.limit=limit;this.cells=new Map();this.misses=0;this.bays246=[];}
 setBays246(bays){this.bays246=bays;this.cells.clear();}
 bands246(z){return this.bays246.length?sidewalkAt246(z,this.bays246):sidewalkBands76(z);}
 at(z){
  const k=Math.floor(z*4);let v=this.cells.get(k);if(v)return v;
  const lo=k/4,hi=lo+.25;let bands=this.bands246(lo);
  for(const q of [lo+.0625,lo+.125,lo+.1875,hi]){
   const next=this.bands246(q);
   bands=bands.flatMap(([a,b])=>next.map(([c,d])=>[Math.max(a,c),Math.min(b,d)]).filter(([a,b])=>b>a));
  }
  v={bands,poles:signalPoles59(lo+.125,1)};
  if(this.cells.size>=this.limit)this.cells.delete(this.cells.keys().next().value);
  this.cells.set(k,v);this.misses++;return v;
 }
}
export function clearWalk99(z,x,obstacles=[],cache=null){
 const {bands,poles}=cache?cache.at(z):{bands:sidewalkBands76(z),poles:signalPoles59(z,0)};
 if(!bands.some(([l,r])=>x>=l+.29&&x<=r-.29))return false;
 if(poles.some(p=>Math.abs(p.z-z)<.72&&Math.abs(p.x-x)<.66))return false;
 const wx=center(z)+x;
 return !obstacles.some(o=>Math.abs(o.z-z)<o.hz+.31&&Math.abs(o.wx-wx)<o.hx+.31);
}
export function chooseWalk99(z,desired,obstacles,cache){
 const bay=cache?.bays246?.find(b=>depth246(b,z)>0&&Math.abs(desired-edge246(b,z))<5&&Math.sign(desired-edge246(b,z))===b.side);
 if(bay)desired=edge246(bay,z)+bay.side*(depth246(bay,z)+.78);
 for(const d of [0,-.35,.35,-.7,.7,-1.05,1.05])if(clearWalk99(z,desired+d,obstacles,cache))return desired+d;
 return null;
}
// Walk with bounded lateral speed. Look ahead to steer around static objects,
// and stop briefly before reversing instead of flipping direction every frame.
export function walkStep99(actor,dt,pace,desired,grid,cache,player=null){
 const z=actor.walkZ,dir=actor.dir99??1;
 actor.reverseLock236=Math.max(0,(actor.reverseLock236??0)-dt);
 const at=q=>grid?.get(Math.floor(q/5))??[];
 let x=actor.x99;
 if(!Number.isFinite(x)||!clearWalk99(z,x,at(z),cache)){
  x=chooseWalk99(z,desired(z),at(z),cache);
  if(x===null){actor.x99=null;actor.walkZ+=dir*pace*dt;actor.wait99=.35;return false;}
  if(!walkerMayMove100(player,z,x,z,x)){actor.x99=null;actor.walkZ+=dir*pace*dt;return false;}
  actor.x99=x;
 }
 if(dt<=0)return true;
 if((actor.wait99??0)>0){actor.wait99=Math.max(0,actor.wait99-dt);return true;}
 const next=z+dir*pace*dt,look=z+dir*Math.max(.55,pace*.8);
 // Maintain lateral continuity, preferring current lane when it remains clear.
 let goal=clearWalk99(look,x,at(look),cache)?x:chooseWalk99(look,desired(look),at(look),cache);
 if(goal===null)goal=chooseWalk99(next,desired(next),at(next),cache);
 const dx=goal===null?0:Math.max(-dt*.75,Math.min(dt*.75,goal-x)),nx=x+dx;
 if(clearWalk99(next,nx,at(next),cache)&&clearWalk99((next+z)/2,(nx+x)/2,at((next+z)/2),cache)&&clearSegment136(grid,z,x,next,nx)){
  if(!walkerMayMove100(player,z,x,next,nx)){actor.wait99=.35;return true;}
  actor.walkZ=next;actor.x99=nx;actor.blocked236=0;return true;
 }
 // If the forward lane is obstructed, make room laterally before advancing.
 const side=chooseWalk99(z,desired(z),at(z),cache);
 if(side!==null&&side!==x){const sx=x+Math.max(-dt*.75,Math.min(dt*.75,side-x));if(clearWalk99(z,sx,at(z),cache)&&clearSegment136(grid,z,x,z,sx)&&walkerMayMove100(player,z,x,z,sx)){actor.x99=sx;return true;}}
 actor.blocked236=(actor.blocked236??0)+dt;
 if(actor.blocked236>=1.6&&actor.reverseLock236<=0){actor.dir99=-dir;actor.wait99=.85;actor.reverseLock236=5;actor.blocked236=0;}
 return true;
}
