import {MAIN_HALF,ROUND_RADIUS} from './roadDimensions161.js';
import {flyoverReserve130,flyoverRange130} from './flyover130.js';
import { SHYAMOLI_PLACES } from '../data/shyamoli.js';
import { branchOpen } from './junctions.js';
import { roundZ } from './roundabout.js';
import { center } from './roadplay.js';
import {bridgeClear89} from './sidewalk76.js';
const slope=.69;
const civic=new Set(['park','university','hospital','cinema','mall','tower','office','stadium','museum','heritage','curzon','mosque','terminal','metro','market']);
const special={curzon:{length:22,depth:12,height:10},mosque:{length:18,depth:15,height:12},stadium:{length:21,depth:15,height:8},heritage:{length:18,depth:12,height:8},museum:{length:14,depth:11,height:9},terminal:{length:16,depth:10,height:6},metro:{length:12,depth:8,height:7},market:{length:14,depth:8,height:5}};
const size = p => special[p.type]??( p.type==='park'?{length:24,depth:18,height:0}:p.type==='tower'?{length:14,depth:11,height:24}:p.type==='mall'?{length:15,depth:12,height:13}:p.type==='cinema'?{length:13,depth:10,height:7}:p.type==='university'||p.type==='hospital'?{length:14,depth:10,height:18}:p.type==='office'?{length:12,depth:9,height:15}:p.type==='atm'?{length:5,depth:2.8,height:3.4}:{length:8,depth:3.1,height:4.6});
export const districtSelection=(a,b,z,meters,nearby=[],direction=-1)=>{
 if(a?.id==='shyamoli')return {anchor:z,direction};
 if(b?.id==='shyamoli')return {anchor:z+direction*meters,direction:-direction};
 const hit=nearby.find(v=>v.l.id==='shyamoli');
 return hit?{anchor:z+direction*hit.t*meters,direction}:null;
};
export function makeShyamoliLayout(anchor,direction=-1,list=SHYAMOLI_PLACES,options={}){
 const sign=direction<0?-1:1;
 const clear=(z,side,len)=>!(options.flyover130&&flyoverReserve130(z,side,len/2+5))&&!branchOpen(z,side,len/2+3)&&(side>0||Math.abs(z-roundZ(z))>len/2+ROUND_RADIUS+2);
 const bridge=list.find(p=>p.type==='bridge');
 let bd=bridge?19:0;
 while(bridge&&(!clear(anchor+bd*sign,1,27)||branchOpen(anchor+bd*sign,-1,17)||!bridgeClear89(anchor+bd*sign)||(options.flyover130&&flyoverRange130(anchor+bd*sign,17))))bd++;
 const bz=anchor+bd*sign;
 const places=bridge?[{...bridge,z:bz,side:0,length:27,depth:0,height:7.5,front:0,x:center(bz)}]:[];
 // Park and civic landmarks on the wide eastern strip. Smaller facades on both sides.
 const main=list.filter(p=>civic.has(p.type));
 const retail=list.filter(p=>!civic.has(p.type)&&p.type!=='bridge');
 const cursors={[-1]:bd+(bridge?17:5),[1]:bd+(bridge?17:5)};
 const place=(p,side)=>{
   const s=size(p);let d=cursors[side]+s.length/2;
   while(!clear(anchor+d*sign,side,s.length))d++;
   const z=anchor+d*sign;
   const front=MAIN_HALF+3+slope*s.length/2+.6;
   places.push({...p,...s,z,side,front,x:center(z)+side*(front+s.depth/2)});
   cursors[side]=d+s.length/2+3;
 };
 // Interleave institutions with shops so the district is not a row of identical towers.
 let li=0;
 for(let i=0;i<retail.length;i++){
   if(i%5===0&&li<main.length)place(main[li++],1);
   const side=i%2===0?-1:1;place(retail[i],side);
 }
 while(li<main.length)place(main[li++],1);
 const min=Math.min(anchor,...places.map(p=>p.z-p.length/2))-5;
 const max=Math.max(anchor,...places.map(p=>p.z+p.length/2))+5;
 return {anchor,direction:sign,places,min,max};
}
export const districtContains=(layout,z,margin=0)=>!!layout&&z>=layout.min-margin&&z<=layout.max+margin;
export function districtOccupies(layout,z,side,margin=0){
 return !!layout&&layout.places.some(p=>(p.side===side||p.side===0)&&Math.abs(p.z-z)<=p.length/2+margin);
}
export function nearestDistrictPlace(layout,z,offset=0,maxDistance=34){
 if(!layout)return null;
 let best=null,d=maxDistance;
 for(const p of layout.places){const dist=Math.hypot(p.z-z,p.x-center(z)-offset);if(dist<d){d=dist;best=p;}}
 return best;
}
