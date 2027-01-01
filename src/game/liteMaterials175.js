import * as THREE from 'three';
// Render-only lightweight lighting for opaque scenery. The original material
// remains authoritative for weather, maps, labels and all gameplay systems.
export class LiteMaterials175{
 constructor(){this.cache=new Map();this.pixel183=new Map();this.pixelArrays183=new WeakMap();this.changed=[];this.epoch=0;this.arrays179=new WeakMap();}
 material(m,pixel=false){
  if(!m?.isMeshStandardMaterial||m.transparent||m.alphaTest>0||m.displacementMap)return m;
  pixel=pixel||!!m.userData.facade220;
  const cache=pixel?this.pixel183:this.cache;let e=cache.get(m);
  if(!e){
   if(cache.size>=(pixel?48:384))return m;
   e={mat:pixel?new THREE.MeshPhongMaterial({specular:0x000000,shininess:1}):new THREE.MeshLambertMaterial(),epoch:-1};e.release=()=>{m.removeEventListener('dispose',e.release);e.mat.dispose();cache.delete(m);};m.addEventListener('dispose',e.release);cache.set(m,e);
  }
  if(e.epoch===this.epoch)return e.mat;
  e.epoch=this.epoch;const t=e.mat;
  t.color.copy(m.color);t.emissive.copy(m.emissive);t.emissiveIntensity=m.emissiveIntensity;
  t.aoMapIntensity=m.aoMapIntensity;t.lightMapIntensity=m.lightMapIntensity;
  const props=['map','emissiveMap','aoMap','lightMap','alphaMap','vertexColors','side','fog','toneMapped','depthWrite','depthTest','colorWrite','opacity','alphaTest','polygonOffset','polygonOffsetFactor','polygonOffsetUnits'];
  for(const p of props)if(m[p]!==undefined&&t[p]!==m[p]){t[p]=m[p];if(['map','emissiveMap','aoMap','lightMap','alphaMap','vertexColors','side','fog','toneMapped','alphaTest'].includes(p))t.needsUpdate=true;}
  return t;
 }
 render(roots,render,pixelRoots=[]){
  ++this.epoch;const changed=this.changed;
  const visit=(o,pixel=false)=>{if(!o.isMesh||!o.material)return;const m=o.material;
   let t;if(Array.isArray(m)){const arrays=pixel?this.pixelArrays183:this.arrays179;t=arrays.get(m);if(!t||t.length!==m.length){t=new Array(m.length);arrays.set(m,t);}let changed=false;for(let i=0;i<m.length;i++){t[i]=this.material(m[i],pixel);if(t[i]!==m[i])changed=true;}if(!changed)return;}else{t=this.material(m,pixel);if(t===m)return;}
   changed.push(o,m);o.material=t;
  };
  try{for(const r of roots)r?.traverseVisible(visit);for(const r of pixelRoots)r?.traverseVisible(o=>visit(o,true));return render();}
  finally{for(let i=changed.length-2;i>=0;i-=2)changed[i].material=changed[i+1];changed.length=0;}
 }
 dispose(){for(const e of this.cache.values())e.release();this.cache.clear();for(const e of this.pixel183.values())e.release();this.pixel183.clear();this.arrays179=new WeakMap();this.pixelArrays183=new WeakMap();}
}
