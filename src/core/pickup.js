export const PICKUP_X=-7.85;
export function pickupReady(p,z){return Math.abs(p.x-PICKUP_X)<=.20 && Math.abs(p.z-z)<=2.4 && Math.abs(p.speed)<=.35;}
export function faceToward(x,z,tx,tz){return Math.atan2(x-tx,z-tz);}
export const BUS_STYLES=[['বিআরটিসি',0xc52d35,0x247b48],['সাভার পরিবহন',0x278c57,0xf2db45],['লাব্বাইক',0x315fba,0xf4e8d0],['পরিস্থান',0xe8b92d,0x285eaa],['বিকাশ',0xe9e9e2,0x237d49],['শিকড়',0xb74232,0xf4d34c]];
