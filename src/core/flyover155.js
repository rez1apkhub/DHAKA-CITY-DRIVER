import {flyoverAt136,flyoverPortal130,flyoverExit130,groundLanes138} from './flyover130.js';
import {makeTurn55,coordinatedPhase} from './trafficNetwork.js';
import {exitClear141} from './flyover141.js';

// One shuffled bag, without immediate repeats, shared across all portals.
const kinds=['car','cng','rickshaw','erickshaw','bike','bicycle'];
export class BridgeFleet155{
 constructor(random=Math.random){this.random=random;this.bag=[];this.previous=null;}
 next(){
  if(!this.bag.length){
   this.bag=kinds.slice();
   for(let i=this.bag.length-1;i>0;i--){const j=Math.min(i,Math.floor(this.random()*(i+1)));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}
   if(this.bag.at(-1)===this.previous)[this.bag[0],this.bag[this.bag.length-1]]=[this.bag.at(-1),this.bag[0]];
  }
  return this.previous=this.bag.pop();
 }
}
// While driving, supply AI from the normal road, never materialize a replacement
// vehicle mid-deck. Existing vehicles retain kind/mesh/paint through the whole trip.
export function bridgeFeed155(bridges,actors,p,random=Math.random){
 const candidates=[];
 for(const f of bridges)for(const dir of [-1,1]){
  const portal=flyoverPortal130(dir,f),exit=flyoverExit130(dir,f);
  if(actors.some(e=>e.type==='veh'&&e.dir===dir&&(
   e.bridgeIntent155===f.id||e.flyover130&&flyoverAt136(e.z)===f||
   e.turn?.mode==='flyover-exit'&&Math.abs(e.turn.z-exit)<1||
   e.bridgeLast155===f.id&&Math.abs(e.z-exit)<35)))continue;
  // Far end of normal spawn range; in the existing fog, away from the player.
  const z=portal-dir*(42+random()*22),x=groundLanes138(dir)[0],distance=Math.abs(z-p.z);
  if(distance<205||distance>288)continue;
  if(actors.some(e=>e.type==='veh'&&Math.abs(e.x-x)<2.25&&Math.abs(e.z-z)<18))continue;
  candidates.push({f,dir,z,x,distance});
 }
 if(!candidates.length)return null;
 return candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))];
}
// Try inner first, then a completely clear outer path; neither option can ignore
// a red signal, pedestrian, player or other vehicle's occupied swept footprint.
export function bridgeExit155(e,bridge,actors,p,clock){
 const leave=flyoverExit130(e.dir,bridge);
 if(coordinatedPhase(clock,leave,'cross')!=='green')return null;
 const key=bridge.id+':'+e.dir+':'+e.x;
 if(e.exitPlanKey155!==key){e.exitPlanKey155=key;e.exitPlans155=groundLanes138(e.dir).map(lane=>makeTurn55(e,leave,'flyover-exit',lane));}
 for(const t of e.exitPlans155)if(exitClear141(e,t,actors,p))return t;
 return null;
}
