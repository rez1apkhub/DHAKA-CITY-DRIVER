// Compact two-arm mini-roundabouts on the parallel road, between signal junctions.
export const ROUND_X=-29, ROUND_R=9.5, ISLAND_R=3.2;
export const roundZ=z=>Math.round((z+30)/180)*180-30;
export function roundDistance(z,x){return Math.hypot(x-ROUND_X,z-roundZ(z));}
export function roundRoad(z,x){const r=roundDistance(z,x);return r>=ISLAND_R+.7&&r<=ROUND_R;}
// Smooth left-hand circulation around the island, in corridor coordinates.
export function bypassLane(z,dir){const d=Math.abs(z-roundZ(z));const offset=d>=10?1.5:1.5+4.2*Math.cos(d/10*Math.PI/2)**2;return ROUND_X+dir*offset;}
export function bypassNear(z){return Math.abs(z-roundZ(z))<12.5;}
