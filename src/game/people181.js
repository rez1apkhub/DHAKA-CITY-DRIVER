import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Shared, original low-poly anatomy. Rounded anatomical contours, not cylinders
// with identical widths. Geometry is reused across every colour and district.
const profile=(points,segments=10)=>new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),segments);
const oval=(x,y,z,sx,sy,sz,seg=8,rings=5)=>new THREE.SphereGeometry(1,seg,rings).scale(sx,sy,sz).translate(x,y,z);
function combine(parts){
 const out=mergeGeometries(parts);for(const p of parts)p.dispose();return out;
}
export function peopleGeometry181(){
 const torso=profile([[0,-.30],[.136,-.30],[.16,-.23],[.153,-.10],[.166,.015],[.182,.10],[.206,.19],[.178,.24],[.095,.28],[.069,.30],[0,.30]],12).scale(1,1,.67);
 const face=profile([[0,-.20],[.06,-.20],[.061,-.135],[.094,-.11],[.127,-.06],[.133,.018],[.125,.092],[.082,.15],[0,.16]],9).scale(1,1,.91);
 // Nose and ears form part of the same skin draw. The head faces local -Z.
 const skinParts=[face,oval(0,-.028,-.12,.026,.040,.034,5,3),oval(-.133,-.02,0,.021,.039,.023,5,3),oval(.133,-.02,0,.021,.039,.023,5,3)];
 const colorPart=(g,r,gc,b)=>{const a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=r;a[i+1]=gc;a[i+2]=b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
 for(const g of skinParts)colorPart(g,1,1,1);
 for(const s of [-1,1])skinParts.push(colorPart(oval(s*.047,.024,-.115,.020,.010,.008,5,3),.14,.10,.09));
 skinParts.push(colorPart(oval(0,-.074,-.105,.033,.005,.010,5,3),.48,.25,.23));
 // Face shading is baked into existing vertices rather than extra geometry.
 const colors=face.attributes.color,positions=face.attributes.position;
 for(let i=0;i<positions.count;i++){const y=positions.getY(i),z=positions.getZ(i);if(y<-.085||z>0.065)colors.setXYZ(i,.87,.82,.78);}
 const head=combine(skinParts);
 const hair=profile([[.125,.02],[.137,.068],[.129,.117],[.099,.155],[.060,.174],[0,.18]],10).scale(1,1,.94).translate(0,.005,.012);
 const sleeve=profile([[0,-.5],[.069,-.5],[.079,-.36],[.085,.08],[.081,.32],[.057,.47],[0,.5]],8);
 const arm=profile([[0,-.5],[.052,-.49],[.065,-.36],[.041,-.22],[.043,.02],[.055,.33],[.048,.5],[0,.5]],8);
 const thigh=profile([[0,-.5],[.071,-.5],[.085,-.31],[.102,.15],[.100,.37],[.083,.5],[0,.5]],9);
 const calf=profile([[0,-.5],[.048,-.5],[.052,-.27],[.072,-.02],[.08,.21],[.071,.42],[.065,.5],[0,.5]],8);
 const shoe=oval(0,0,-.055,.070,.050,.142,8);
 return {torso,head,hair,sleeve,arm,thigh,calf,shoe};
}
// Budget only the nearby articulated joints; distance representation is still
// the same 5 instanced batches. No extra skinned meshes or bones per person.
export function detailBudget181(mobile,scale){
 if(!mobile)return {range:42,cap:60};
 return scale<.32?{range:18,cap:16}:scale<.66?{range:23,cap:26}:{range:32,cap:42};
}
