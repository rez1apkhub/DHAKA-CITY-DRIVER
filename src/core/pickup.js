export const PICKUP_X=-7.85;
export function pickupReady(p,z){return Math.abs(p.x-PICKUP_X)<=1.55 && Math.abs(p.z-z)<=4.2;}
export function faceToward(x,z,tx,tz){return Math.atan2(x-tx,z-tz);}
export const BUS_STYLES=[['বিআরটিসি',0xc52d35,0x247b48],['সাভার পরিবহন',0x278c57,0xf2db45],['লাব্বাইক',0x315fba,0xf4e8d0],['পরিস্থান',0xe8b92d,0x285eaa],['বিকাশ',0xe9e9e2,0x237d49],['শিকড়',0xb74232,0xf4d34c],['BRTC DOUBLE DECKER',0xb32332,0xe4c43b],['INCEPTA',0xe8efea,0x246ca2],['INCEPTA VACCINE',0xe6e9ee,0x18916b],['BEXIMCO',0xe6eae0,0x244b82],['SQUARE PHARMACEUTICALS',0xe7e7ed,0x296faa],['OFFICE BUS',0xaab9c5,0x343759]];

import {localX65} from './roadplay.js';
export function pickupBay67(z,side=-1,local=false){return local?localX65(z)+side*3.05:side*7.85;}
export function waiterOffset67(z,side=-1,local=false){return local?localX65(z)+side*4.8:side*10.7;}
