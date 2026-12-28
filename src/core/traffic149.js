import {groundLanes138,elevated130} from './flyover130.js';
import {nextBusStop,busStopTarget} from './cityTraffic.js';
import {laneClear} from './laneAI.js';
// Ground traffic only. Bus stop access and post-overtake return use the same
// clearance function as normal lane changes, and never start at junctions.
export function preferredLane149(e,actors,p,junctionDistance,gap){
 if(!e.flyoverEnabled130||e.flyover130||e.turn||e.x*e.dir<4||e.x*e.dir>8.3||junctionDistance<38)return null;
 const outer=groundLanes138(e.dir)[1];
 if(Math.abs(e.x-outer)<.6)return null;
 const stop=nextBusStop(e.z,e.dir),dist=(stop-e.z)*e.dir;
 if(e.kind==='bus'&&e.lastStop!==stop&&dist>=9&&dist<=72)return laneClear(e,outer,actors,p)?outer:null;
 if(e.kind==='ambulance'||e.kind==='police'||gap<Math.max(18,e.speed*2)||e.speed<2)return null;
 // Return from passing lane only when it has substantial forward space.
 const ahead=o=>o!==e&&!elevated130(o)&&!(o.type==='obs'&&!o.solid)&&Math.abs(o.x-outer)<(e.w+(o.w??o.width??.6))/2+.45&&(o.z-e.z)*e.dir>0&&(o.z-e.z)*e.dir<Math.max(26,e.speed*3)+(e.l+(o.l??o.length??.6))/2;
 if(ahead(p)||actors.some(ahead)||!laneClear(e,outer,actors,p))return null;
 return outer;
}
export function busTarget149(e,dt){
 if(e.kind!=='bus'||!e.flyoverEnabled130)return busStopTarget(e,dt);
 const outer=groundLanes138(e.dir)[1];
 // Buses wait at the outside lane, not across both lanes. If preparation
 // was blocked, they skip the stop and service the next one normally.
 if(!e.stopWait&&Math.abs(e.x-outer)>.65)return Infinity;
 return busStopTarget(e,dt);
}
