import {groundLanes138} from './flyover130.js';
export function approachingEmergency(e,actors){return actors.find(a=>a!==e&&a.kind==='ambulance'&&a.dir===e.dir&&Math.abs(a.x-e.x)<2.1&&(e.z-a.z)*e.dir>0&&(e.z-a.z)*e.dir<45);}
export function emergencyNearby(p,actors){return actors.find(a=>a.kind==='ambulance'&&Math.hypot(a.x-p.x,a.z-p.z)<55);}
export function yieldLane(e,clear){if(e.x<-18)return null;const lanes=e.flyoverEnabled130?groundLanes138(e.dir):e.dir<0?[-4.5,-1.5]:[1.5,4.5,7.5];return lanes.find(x=>Math.abs(x-e.x)>1&&Math.abs(x-e.x)<=3.1&&clear(x))??null;}
