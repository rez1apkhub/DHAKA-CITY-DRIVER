// Shared marker envelope for rendering and contact. The narrow pad stays wholly
// inside the road on bends; local-road centre changes are included in the sweep.
import {localX65} from './roadplay.js';
import {markerContact} from './release53.js';
export const MARKER_WIDTH244=1.8;
export const MARKER_LENGTH244={passenger:8.4,food:7,repair:7,charge:10};
export const markerX244=(site,z)=>site.bayX+(site.road==='local'?localX65(z)-localX65(site.z):0);
export function contact244(p,previous,site,kind){
 if(!site||p.flyover130||previous?.flyover130)return false;
 const relative=v=>({...v,x:v.x-markerX244(site,v.z)});
 return markerContact(relative(p),previous?relative(previous):null,0,site.z,MARKER_WIDTH244/2+(p.width??1.3)/2,MARKER_LENGTH244[kind]/2+(p.length??2.6)/2);
}
export const siteKey244=(kind,site)=>kind+':'+site.road+':'+site.side+':'+site.z;
export function servicePolicy244(level){return level>=99.99?'none':level<30?'auto':'offer';}
