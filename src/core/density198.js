import {center,localX65} from './roadplay.js';
import {roadAllowed} from './network.js';
import {districtAt163} from './district163.js';
import {hash169} from './streetLife169.js';
import {roundZ} from './roundabout.js';
import {branchOpen} from './junctions.js';
// Apartment clusters occupy the enlarged block between the parallel and
// local corridors; road and walking margins remain clear.
const cache198=new Map();
export function infillPlan198(pz){
 const anchor=Math.floor(pz/60)*60,buildings=[];
 for(let cell=Math.floor((anchor-360)/15);cell<=Math.ceil((anchor+420)/15);cell++){
  if(cache198.has(cell)){buildings.push(...cache198.get(cell));continue;}const sites=[];
  const z=cell*15+7.5,profile=districtAt163(z).profile;
  for(let row=0;row<3;row++){
   const x=-48-row*21,key=cell*3+row,depth=11.2,width=12.6;
   // Physical world-axis box must not cross any nearby connector or carriageway.
   const cx=center(z)+x;let clear=true;
   scan:for(let dz=-width/2-2;dz<=width/2+2;dz+=1.5)for(let dx=-depth/2-2;dx<=depth/2+2;dx+=1.5){
    const zz=z+dz,xx=cx+dx-center(zz);if(roadAllowed(zz,xx)||Math.abs(xx-localX65(zz))<8.3){clear=false;break scan;}
   }
   if(!clear||branchOpen(z,-1,10)||row===0&&Math.abs(z-roundZ(z))<19)continue;
   const h=profile==='modern'||profile==='commercial'?16:profile==='heritage'?6:10;
   const styles=profile==='modern'?[4,7,9]:profile==='heritage'?[0,2,5]:profile==='market'?[0,2,8]:[0,2,4,7];
   sites.push({key,x:cx,z,depth,width,height:h+hash169(key,198)*11,facade:styles[Math.floor(hash169(key,201)*styles.length)],roof:hash169(key,202)>.66});
  }
  cache198.set(cell,sites);buildings.push(...sites);if(cache198.size>160)cache198.delete(cache198.keys().next().value);
 }
 return buildings;
}
