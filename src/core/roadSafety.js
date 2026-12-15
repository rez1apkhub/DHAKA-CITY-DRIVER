import {roadAllowed} from './network.js';
import { lateralLimit } from './junctions.js';
import { center, yaw } from './roadplay.js';
export const ROAD_LIMIT = 8.05;
export function advanceRoad(p, dt) {
  const heading = yaw(p.z) + p.yaw;
  const x = center(p.z) + p.x - Math.sin(heading)*p.speed*dt;
  const z = p.z - Math.cos(heading)*p.speed*dt;
  const lateral = x-center(z);
  if(roadAllowed(z,lateral)) return {z,x:lateral,hit:false};
  if(p.x<-8.05) return {z:p.z,x:p.x,hit:true};
  const limit=lateralLimit(z,Math.sign(lateral));
  if(Math.abs(p.x)>ROAD_LIMIT && Math.abs(lateral)>limit) return {z:p.z,x:p.x,hit:true};
  return {z, x: Math.max(-limit,Math.min(limit,lateral)), hit:Math.abs(lateral)>limit};
}
export function safeFront(z, depth, side, clearance=14) {
  // Derivative bound guarantees clearance even between sample points.
  const slope=23/62+9/32;
  return center(z)+side*(clearance+slope*depth/2);
}
export function roadPreview(z, x) {
  return Array.from({length:61},(_,i)=>{const ahead=i*2-20;return {ahead,x:center(z-ahead)-center(z)-x};});
}
