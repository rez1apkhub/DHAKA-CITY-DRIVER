import {flyoverLane130,flyoverAt136,portal130,flyoverExit130,surfaceHeight130,groundLanes138} from './flyover130.js';
import {sampleTurn55} from './trafficNetwork.js';
import {worldPose,overlap} from './physics50.js';
import {center} from './roadplay.js';
// Reserve a little more approach room at bridge portals for the longest buses.
// The actual swept path, not the entire junction width, controls merge admission.
export const portalStop141=z=>portal130(z)?15:9;
export function exitClear141(e,t,actors,p){
 const nearby=[];
 for(let i=0;i<=actors.length;i++){
  const o=i===actors.length?p:actors[i];
  if(!o||o===e||(o.type==='obs'&&!o.solid)||surfaceHeight130(o)>2.6||Math.abs(o.z-t.z)>24||Math.abs(o.x-t.to)>7)continue;
  if(o.turn&&Math.abs(o.turn.z-t.z)<7)return false;
  const pose=o===p?worldPose(p):worldPose({...o,heading:o.mesh?.rotation.y??(o.dir>0?Math.PI:0)},true);
  nearby.push(pose);
 }
 for(let d=0;d<=t.length+1;d+=1){
  const q=sampleTurn55(t,Math.min(d,t.length)),r=sampleTurn55(t,Math.min(d+.35,t.length));
  const heading=r.z===q.z&&r.x===q.x?(e.dir>0?Math.PI:0):Math.atan2(-(center(r.z)+r.x-center(q.z)-q.x),-(r.z-q.z));
  const a=worldPose({...e,x:q.x,z:q.z,flyover130:false,heading},true);
  if(nearby.some(b=>overlap({...a,w:e.w+.35,l:e.l+.65},b)))return false;
 }
 // Check space ahead in destination lane; don't merge into a stationary queue.
 const exit=sampleTurn55(t,t.length);
 return nearby.every(b=>{const x=b.x-center(b.z),d=(b.z-exit.z)*e.dir;return Math.abs(x-exit.x)>(b.w+e.w)/2+.35||d<0||d>(b.l+e.l)/2+2;});
}
export function bridgeVehicleCandidate141(bridges,actors,p,random=Math.random){
 const candidates=[];
 for(const f of bridges)for(const dir of [-1,1]){
  if(actors.some(e=>e.flyover130&&e.dir===dir&&flyoverAt136(e.z)===f))continue;
  const entry=dir>0?f.lo:f.hi,z=entry+dir*(18+random()*20),distance=Math.abs(z-p.z);
  if(distance<135||distance>275)continue;
  if(actors.some(e=>Math.abs(e.z-z)<15&&Math.abs(e.x-flyoverLane130(dir,f))<2.4))continue;
  candidates.push({f,dir,z,distance});
 }
 return candidates.sort((a,b)=>a.distance-b.distance)[0]??null;
}
