import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {MARKER_WIDTH244,markerX244} from '../core/marker244.js';
// Local geometry anchored at the site; sample the actual road centre every
// 0.4m instead of rotating a flat rectangle through the inner curb.
export function ribbon244(site,length,width=MARKER_WIDTH244){
 const n=Math.ceil(length/.4),pos=[],uv=[],idx=[],origin=center(site.z)+site.bayX;
 for(let i=0;i<=n;i++){
  const dz=length*(i/n-.5),z=site.z+dz,x=center(z)+markerX244(site,z)-origin;
  pos.push(x-width/2,0,dz,x+width/2,0,dz);uv.push(0,i/n,1,i/n);
  if(i<n){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
