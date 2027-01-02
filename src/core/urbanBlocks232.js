// Infill the empty superblocks and the cross-street frontages. Absolute
// cadastral cells, deterministic sizes, collision-tested placement and stable
// lookahead. Fitted compact Dhaka-style lots, not a random empty plaza.
import {center,localX65,localHalf65} from './roadplay.js';
import {BYPASS_X,BYPASS_HALF,MAIN_HALF} from './roadDimensions161.js';
import {clearParcel212,infillPlan198} from './density198.js';
import {districtAt163} from './district163.js';
import {hash169} from './streetLife169.js';
import {crossStreets232,frontageSegments232} from './crossFrontage232.js';
const occupied=(a,b,pad=1.25)=>Math.abs(a.x-b.x)<(a.depth+b.depth)/2+pad&&Math.abs(a.z-b.z)<(a.width+b.width)/2+pad;
const cache=new Map();
function plot232(key,z,wx,depth,width,frontSide=0){
 const seed=hash169(key,232),profile=districtAt163(z).profile;
 const vibrant=['market','commercial','transit','heritage'].includes(profile),modern=['modern','commercial'].includes(profile);
 const styles=modern?[1,4,7,9]:profile==='heritage'?[0,2,5,6]:[0,2,4,6,8];
 const shop=frontSide&&(vibrant||seed>.62);
 return {key:'infill232:'+key,x:wx,z,depth,width,height:shop?(3.7+Math.floor(hash169(key,235)*3)*3.1):6.4+Math.floor(seed*(modern?8:5))*3.1,kind:'residential',facade:styles[Math.floor(hash169(key,234)*styles.length)],roof:seed>.28,roofStyle:seed>.70?'tank':'terrace',frontSide,shop232:!!shop};
}
function acceptable(b,existing){
 const rel=b.x-center(b.z);
 // Leave the older detailed storefront rows their proper setbacks.
 if(rel>-24||rel<localX65(b.z)+localHalf65+7)return false;
 if(Math.abs(rel-BYPASS_X)<BYPASS_HALF+7+b.depth/2)return false;
 return clearParcel212(b.z,b.x,b.depth/2,b.width/2,1.3)&&!existing.some(p=>occupied(b,p));
}
export function urbanBlocks232(pz){
 const anchor=Math.floor(pz/60)*60,lo=anchor-300,hi=anchor+360;
 // Generate absolute tile blocks and their original parcels with plenty
 // of overlap padding. Adjacent cells are separated by their own guard bands.
 const out=[];
 for(let k=Math.floor(lo/60);k<=Math.floor(hi/60);k++){
  if(!cache.has(k)){
   const base=infillPlan198(k*60),sites=[],zlo=k*60,zhi=zlo+60;
   // Cross street fronts are a continuous sequence of smaller 3–7 storey
   // buildings behind hawker bays. Keep the original civic parcels.
   for(const s of crossStreets232(zlo-32,zhi+32))for(const side of [-1,1]){
    const z=s.j+side*(s.half+12.2);if(z<zlo+5||z>zhi-5)continue;
    for(const [a,b] of frontageSegments232(s,z,4))for(let c=Math.ceil(a/13);c*13<=b;c++){
     const key=Math.round(s.j)*131+c*7+side,z1=z,depth=9.5+hash169(key,236)*1.7,width=8.6;
     const p=plot232(key,z1,center(z1)+c*13,depth,width,side);
     if(acceptable(p,base)&&!sites.some(q=>occupied(p,q)))sites.push(p);
    }
   }
   // Pack the remaining interior gaps with smaller residences. Smaller
   // footprints fit the swept curved road envelope where prior large lots failed.
   for(let i=0;i<5;i++){
    const z=zlo+6+i*12;
    for(let c=-23;c<=-3;c++){
     const key=(k*5+i)*73+c,rel=c*10.4+(hash169(key,237)-.5)*1.2;
     const b=plot232(key+10000000,z,center(z)+rel,7.9+hash169(key,238)*1.3,8.3+hash169(key,239)*1.0);
     // Leave a cross-street retail strip for shops even when a large block
     // cannot fit near a corner. Buildings never swallow the footpath.
     if(acceptable(b,base)&&!sites.some(q=>occupied(b,q)))sites.push(b);
    }
   }
   cache.set(k,sites);if(cache.size>56)cache.delete(cache.keys().next().value);
  }
  out.push(...cache.get(k));
 }
 return out;
}
