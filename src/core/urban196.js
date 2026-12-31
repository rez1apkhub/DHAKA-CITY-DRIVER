import {districtAt163} from './district163.js';
// Continuous synthetic Dhaka-style urban blocks, no geographic claim.
// Buildings use absolute 15m cells and a bounded look-ahead window.
import {center} from './roadplay.js';
import {junctionAt} from './junctions.js';
import {hash169} from './streetLife169.js';
export const BACKDROP_RADIUS196=360;
export const BLOCK_ROWS196=Object.freeze([-151,-175,-199,60,85,112,139]);
export const BANK_END196=29;
export const RIVER_MOUTH196=32;
export function riverSites196(lo,hi){
 const out=[];for(let z=Math.ceil((lo+120)/360)*360-120;z<=hi;z+=360)out.push(z);return out;
}
export function riverWidth196(x){return 8.8+Math.max(0,Math.min(1,(x-36)/55))*11;}
export function riverReserved196(z,x,hx=0,hz=0){
 if(x+hx<RIVER_MOUTH196||x-hx>180)return false;
 const site=Math.round((z+120)/360)*360-120;
 return Math.abs(z-site)<riverWidth196(x+hx)+hz+2.2;
}
export function blockPlan196(pz){
 const anchor=Math.floor(pz/60)*60,lo=Math.floor((anchor-BACKDROP_RADIUS196)/15),hi=Math.ceil((anchor+60+BACKDROP_RADIUS196)/15),out=[];
 for(let cell=lo;cell<=hi;cell++)for(let row=0;row<BLOCK_ROWS196.length;row++){
  const key=cell*13+row,seed=hash169(key,196),z=cell*15+7.5+(hash169(key,197)-.5)*1.6;
  const x=BLOCK_ROWS196[row]+(hash169(key,198)-.5)*2.4,depth=16+hash169(key,199)*4.2,width=12.7+hash169(key,200)*.8;
  if(riverReserved196(z,x,depth/2,width/2))continue;
  const profile=districtAt163(z).profile,styles=profile==='modern'||profile==='commercial'?[1,7,9,9]:profile==='market'||profile==='heritage'?[0,2,4,6,8]:[0,2,3,4,7];
  const tall=profile==='modern'||profile==='commercial',low=profile==='heritage'||profile==='market';
  const height=(8+seed*23+(row===2||row===6?5:0))*(tall?1.24:low?.72:.94);
  out.push({key,x:center(z)+x,z,depth,width,height,facade:styles[Math.floor(hash169(key,201)*styles.length)],roof:seed>.48,roofStyle:tall?'crown':seed>.77?'tank':'terrace'});
 }
 return out;
}
// Front row's eight heavyweight chunks stay fixed in count. The cheaper
// matching shells fill the remainder beyond the active chunk window.
export function proxyChunkSites196(pz,live){
 const top=Math.ceil((pz+BACKDROP_RADIUS196)/60)*60,low=Math.floor((pz-BACKDROP_RADIUS196)/60)*60;
 const out=[];for(let z=low;z<=top;z+=60)if(!live.has(z))out.push(z);return out;
}
export function riverEnd196(z,x){
 const j=junctionAt(z);return j.four&&Math.abs(z-j.z)<=8&&x>BANK_END196;
}

// Emergency limp mode keeps recovering a damaged vehicle possible.
export const damageLimit196=condition=>condition>=20?Infinity:1.2+Math.max(0,condition)*.24;
