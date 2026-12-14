import { center, yaw } from './roadplay.js';
export const ROAD_LIMIT = 8.05;
export function advanceRoad(p, dt) {
  const heading = yaw(p.z) + p.yaw;
  const x = center(p.z) + p.x - Math.sin(heading)*p.speed*dt;
  const z = p.z - Math.cos(heading)*p.speed*dt;
  const lateral = x-center(z);
  return {z, x: Math.max(-ROAD_LIMIT,Math.min(ROAD_LIMIT,lateral)), hit:Math.abs(lateral)>ROAD_LIMIT};
}
export function safeFront(z, depth, side, clearance=14) {
  // Derivative bound guarantees clearance even between sample points.
  const slope=23/62+9/32;
  return center(z)+side*(clearance+slope*depth/2);
}
export function roadPreview(z, x) {
  return Array.from({length:61},(_,i)=>{const ahead=i*2-20;return {ahead,x:center(z-ahead)-center(z)-x};});
}
