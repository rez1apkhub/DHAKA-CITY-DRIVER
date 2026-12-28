import {BYPASS_X,ROUND_RADIUS,ROUND_ISLAND,ROUND_LANE} from './roadDimensions161.js';
// Compact two-arm mini-roundabouts on the parallel road, between signal junctions.
export const ROUND_X=BYPASS_X, ROUND_R=ROUND_RADIUS, ISLAND_R=ROUND_ISLAND;
export const roundZ=z=>Math.round((z+30)/180)*180-30;
export function roundDistance(z,x){return Math.hypot(x-ROUND_X,z-roundZ(z));}
export function roundRoad(z,x){const r=roundDistance(z,x);return r>=ISLAND_R+.7&&r<=ROUND_R;}
// Smooth left-hand circulation around the island, in corridor coordinates.
export function bypassLane(z,dir){const d=Math.abs(z-roundZ(z));const offset=d>=15?1.5:1.5+(ROUND_LANE-1.5)*Math.cos(d/15*Math.PI/2)**2;return ROUND_X+dir*offset;}
export function bypassNear(z){return Math.abs(z-roundZ(z))<ROUND_R+4;}
