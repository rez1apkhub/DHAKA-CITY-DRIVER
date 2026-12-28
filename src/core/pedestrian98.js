import {sidewalkBands76} from './sidewalk76.js';
import {signalPoles59} from './roadSafety.js';
import {center} from './roadplay.js';
// Choose positions on the same pavement envelope, not inside roadside objects.
export function safeWalkX98(z,desired,obstacles=[]){
 const options=[desired,desired-.35,desired+.35,desired-.7,desired+.7,desired-1.05,desired+1.05];
 const bands=sidewalkBands76(z),poles=signalPoles59(z,0);
 for(const x of options){
  if(!bands.some(([l,r])=>x>=l+.24&&x<=r-.24))continue;
  if(poles.some(p=>Math.abs(p.z-z)<.7&&Math.abs(p.x-x)<.65))continue;
  if(obstacles.some(o=>Math.abs(o.z-z)<o.hz+.3&&Math.abs(o.wx-center(z)-x)<o.hx+.3))continue;
  return x;
 }
 return null;
}
export function accessory98(seed,style){return style==='uniform'?'none':seed%11===0?'backpack':seed%7===0?'shopping':seed%9===0&&style==='office'?'briefcase':'none';}
export function streetRole98(kind){return ({pharmacy:'medicine',clinic:'medicine','bus-counter':'queue',stationery:'shopping',foodcart:'food',produce:'shopping',mudi:'shopping',supermarket:'shopping',market:'shopping',fruit:'shopping',flower:'shopping',pitha:'food',restaurant:'eating',hotel:'eating',tea:'eating',university:'student',school:'student',office:'office',playground:'play',stadium:'play'})[kind]??'shopping';}
