import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {edge246,depth246,BAY_REACH246,BAY_LENGTH246,BAY_DEPTH246} from '../core/serviceBay246.js';
import {canvasTex} from './textures.js';
export function bayGeometry246(b,marked=false){
 const reach=marked?BAY_LENGTH246/2:BAY_REACH246,n=Math.ceil(reach*2/.35),v=[],uv=[],ix=[],origin=center(b.z);
 for(let i=0;i<=n;i++){const z=b.z-reach+2*reach*i/n,e=edge246(b,z),d=depth246(b,z),a=e+b.side*(marked?.11:0),c=e+b.side*(marked?BAY_DEPTH246-.12:d);
  v.push(center(z)+a-origin,marked?.047:.026,z-b.z,center(z)+c-origin,marked?.047:.026,z-b.z);const vv=b.side<0?1-i/n:i/n;uv.push(1,vv,0,vv);if(i<n){let k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
export class BayRender246{
 constructor(scene){
  this.root=new THREE.Group();this.root.name='fixed-service-bays246';scene.add(this.root);this.items=new Map();
  this.base=new THREE.MeshStandardMaterial({color:0x535b60,roughness:.95,side:THREE.DoubleSide});
  this.labels={};for(const kind of ['food','repair','charge']){
   const tex=canvasTex('bay246-'+kind,128,384,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#e0e6dd';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);g.fillStyle=kind==='repair'?'#6ee4e2':kind==='food'?'#ffcd78':'#ffe17b';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText('P',w/2,h*.49);g.font='bold 18px sans-serif';g.fillText(kind==='repair'?'WORKSHOP':kind==='food'?'FOOD':'FUEL / EV',w/2,h*.6);});
   this.labels[kind]=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
  }
 }
 update(sites){
  const keys=new Set(sites.map(s=>s.key246));for(const [key,g] of this.items)if(!keys.has(key)){g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});g.removeFromParent();this.items.delete(key);}
  for(const s of sites){if(this.items.has(s.key246))continue;const b=s.bay246,g=new THREE.Group();
   g.position.set(center(b.z),0,b.z);g.add(new THREE.Mesh(bayGeometry246(b),this.base),new THREE.Mesh(bayGeometry246(b,true),this.labels[b.kind246]));this.root.add(g);this.items.set(s.key246,g);
  }
 }
 dispose(){this.update([]);this.base.dispose();for(const m of Object.values(this.labels)){m.map.dispose();m.dispose();}this.root.removeFromParent();}
}
