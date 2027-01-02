import {center,localX65} from './roadplay.js';
import {BYPASS_X} from './roadDimensions161.js';
import {roadBands76} from './sidewalk76.js';
import {districtAt163} from './district163.js';
import {hash169} from './streetLife169.js';
// Absolute blocks. A 30m cadastral cell is stable everywhere and at every
// quality setting; a parcel never overlaps a road, sidewalk, or connector.
const cache198=new Map();
export const blockRows212=Object.freeze([-32,-53,-65,-111,-138,-165,-192]);
export const CIVIC212=Object.freeze(['hospital','university','mall','office','market','field']);
export function clearParcel212(z,wx,hx,hz,pad=1.6){
 // Sample at <=1m, including both ends; cover curve motion within the interval.
 const n=Math.ceil((hz+pad)*2);
 for(let i=0;i<=n;i++){
  const zz=z-hz-pad+(hz+pad)*2*i/n,x=wx-center(zz);
  if(roadBands76(zz,true).some(([l,r])=>x+hx+pad+.55>l&&x-hx-pad-.55<r))return false;
  // The existing storefront row lies just outside the parallel sidewalk.
  if(Math.abs(x-(BYPASS_X-11.6))<hx+3.6&&Math.abs(zz-z)<hz+1.1)return false;
 }
 return true;
}
const kinds={market:['market','mall','field','market'],residential:['field','hospital','university','market'],modern:['mall','office','hospital','field'],commercial:['mall','office','market','hospital'],transit:['market','office','field','hospital'],civic:['office','university','hospital','field'],heritage:['market','field','university','hospital']};
export function infillPlan198(pz){
 const anchor=Math.floor(pz/60)*60,buildings=[];
 for(let cell=Math.floor((anchor-360)/30);cell<=Math.ceil((anchor+420)/30);cell++){
  if(!cache198.has(cell)){
   const sites=[],z=cell*30+15,profile=districtAt163(z).profile;
   for(let row=0;row<blockRows212.length;row++){
    const key=cell*blockRows212.length+row,x=blockRows212[row],wx=center(z)+x,seed=hash169(key,198);
    const civic=hash169(key,214)<.38,options=kinds[profile]??CIVIC212;
    const kind=civic?options[Math.floor(hash169(key,215)*options.length)]:'residential';
    const depth=row===0?13.5:15.5,width=kind==='residential'?20:23;
    if(!clearParcel212(z,wx,depth/2,width/2))continue;
    const height=kind==='field'?0:kind==='market'?3.4+seed*2.2:kind==='hospital'?14:kind==='university'?11:kind==='mall'?13:kind==='office'?15:8+seed*19+(profile==='modern'?8:0);
    const styles=profile==='modern'?[4,7,9]:profile==='heritage'?[0,2,5]:profile==='market'?[0,2,8]:[0,2,4,7];
    const facade=kind==='hospital'?4:kind==='university'?2:kind==='mall'?9:kind==='office'?7:kind==='market'?8:styles[Math.floor(hash169(key,201)*styles.length)];
    sites.push({key,x:wx,z,depth,width,height,kind,facade,roof:kind!=='field'&&(kind!=='residential'||hash169(key,202)>.45),roofStyle:kind==='residential'?'tank':'terrace'});
   }
   cache198.set(cell,sites);if(cache198.size>96)cache198.delete(cache198.keys().next().value);
  }
  buildings.push(...cache198.get(cell));
 }
 return buildings;
}
// Roadside greenery at absolute slots; preserve pedestrian pavement and
// leave space for real shops. Far canopy remains visible in every tier.
const treeCache216=new Map();
export function treePlan212(pz,parcels){
 const anchor=Math.floor(pz/60)*60,out=[];
 for(let c=Math.floor((anchor-300)/18);c<=Math.ceil((anchor+360)/18);c++){
  if(treeCache216.has(c)){out.push(...treeCache216.get(c));continue;}
  const slots=[],near=parcels.filter(b=>Math.abs(b.z-(c*18+9))<20);
  for(const [r,offset] of [[0,0],[1,BYPASS_X],[2,localX65(c*18+9)]]){
   for(const side of [-1,1]){
    const key=c*6+r*2+(side>0?1:0),z=c*18+9+(hash169(key,218)-.5)*3;
    const x=center(z)+(r===2?localX65(z):offset)+side*((r===0?11:5.2)+6.4);
    if(!clearParcel212(z,x,.35,.35,.6))continue;
    if(near.some(b=>Math.abs(b.z-z)<b.width/2+2&&Math.abs(b.x-x)<b.depth/2+2))continue;
    // Existing main-road detail trees and kiosks sit at the inner curb;
    // the secondary verge trees add foliage without blocking them.
    const h=3.5+hash169(key,220)*3;
    slots.push({key,x,z,h,r:1.05+hash169(key,219)*.65,tint:[0x39743a,0x4a853e,0x32663a,0x6a9645][Math.floor(hash169(key,221)*4)]});
   }
  }
  treeCache216.set(c,slots);out.push(...slots);if(treeCache216.size>160)treeCache216.delete(treeCache216.keys().next().value);
 }
 return out;
}
