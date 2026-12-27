import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {share125} from './optimization125.js';

// All components of the inexpensive character proxy use the same physical
// material settings. Bake their exact linear RGB colors into the geometry;
// merge the torso/head/arms and each independently animated leg.
const proxyCache126=new Map(),PROXY_CAP126=192;
const proxyMaterial126=share125(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86}));
export function bakeProxyJoint126(joint){
 const meshes=joint.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material));
 if(meshes.length<2)return false;
 const key=meshes.map(o=>{o.updateMatrix();return o.geometry.uuid+'|'+o.matrix.elements.join(',')+'|'+o.material.color.getHex();}).join(';');
 const cached=proxyCache126.get(key);
 if(cached){joint.remove(...meshes);joint.add(new THREE.Mesh(cached,proxyMaterial126));return true;}
 const parts=meshes.map(o=>{
  const geometry=o.geometry.clone();geometry.applyMatrix4(o.matrix);
  const n=geometry.attributes.position.count,colors=new Float32Array(n*3),c=o.material.color;
  for(let i=0;i<n;i++){colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));return geometry;
 });
 const merged=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());
 if(!merged)return false;
 merged.computeBoundingSphere();if(proxyCache126.size<PROXY_CAP126){proxyCache126.set(key,share125(merged));}joint.remove(...meshes);joint.add(new THREE.Mesh(merged,proxyMaterial126));
 return true;
}

// Batch different geometry shapes using the exact same opaque material.
// Static, direct prop children only: no actors, transparent signboards, or
// instance buffers are changed. Group-local matrices preserve dimensions.
export function mergePropMeshes126(root){
 const buckets=new Map();
 for(const o of root.children){
  if(!o.isMesh||o.isInstancedMesh||o.children.length||Array.isArray(o.material)||o.material.transparent||!o.visible||o.geometry.morphAttributes?.position?.length)continue;
  const attrs=Object.keys(o.geometry.attributes).sort().join(',');
  const key=[o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,!!o.geometry.index,attrs].join(':');
  if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);
 }
 let saved=0;
 for(const list of buckets.values()){
  if(list.length<2)continue;
  const parts=list.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix);});
  const merged=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());if(!merged)continue;
  merged.computeBoundingSphere();const a=list[0],m=new THREE.Mesh(merged,a.material);m.castShadow=a.castShadow;m.receiveShadow=a.receiveShadow;m.renderOrder=a.renderOrder;
  root.remove(...list);root.add(m);saved+=list.length-1;
 }
 return saved;
}

// Repeated metro track/pillar boxes have identical physical material settings.
// Retain their exact per-instance color and transform, but submit a pair of
// corridor-wide batches (shadow casters and non-casters) instead of hundreds
// of separate objects. Source roots remain the authoritative streaming poses.
export class MetroBatch126{
 constructor(root,groups,geometry){
  this.matrix=new THREE.Matrix4();this.batches=[];
  const sets=new Map();
  for(const g of groups)for(const o of g.children){
   if(!o.isMesh||o.geometry!==geometry||!o.material.isMeshStandardMaterial)throw new Error('Unexpected metro component');
   o.updateMatrix();const key=[o.castShadow,o.receiveShadow,o.renderOrder].join(':');
   if(!sets.has(key))sets.set(key,[]);sets.get(key).push({g,o});
  }
  this.material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.78});
  for(const entries of sets.values()){
   const a=entries[0].o,m=new THREE.InstancedMesh(geometry,this.material,entries.length);
   m.name='metro-corridor-batch126';m.castShadow=a.castShadow;m.receiveShadow=a.receiveShadow;m.renderOrder=a.renderOrder;
   m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.visible=false;root.add(m);this.batches.push({m,entries});
  }
  for(const g of groups)g.removeFromParent();
 }
 sync(){
  for(const {m,entries} of this.batches){
   let n=0;
   for(const {g,o} of entries)if(g.visible&&o.visible){
    this.matrix.multiplyMatrices(g.matrix,o.matrix);m.setMatrixAt(n,this.matrix);m.setColorAt(n,o.material.color);n++;
   }
   m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
   if(n){m.computeBoundingBox();m.computeBoundingSphere();}
  }
 }
}

// Instance-color batching for known, immutable, plain Standard materials.
// The caller supplies only its own color-only material cache. Keep the original
// geometry, normals, UVs, roughness, metalness, depth and shadow properties.
export function batchColored126(root,eligible,pool,exclude=new Set()){
 const groups=new Map();
 for(const o of root.children){
  const m=o.material;
  if(!o.isMesh||o.isInstancedMesh||o.children.length||exclude.has(o)||!o.visible||!eligible.has(m)||!m.isMeshStandardMaterial||m.transparent||m.map||m.emissive.getHex()!==0||m.vertexColors)continue;
  const style=[m.roughness,m.metalness,m.side,m.flatShading,m.depthWrite,m.depthTest,m.fog,m.toneMapped].join(':');
  const key=[o.geometry.uuid,style,o.castShadow,o.receiveShadow,o.renderOrder].join('|');
  if(!groups.has(key))groups.set(key,{style,meshes:[]});groups.get(key).meshes.push(o);
 }
 let saved=0;const matrix=new THREE.Matrix4();
 for(const {style,meshes} of groups.values()){
  if(meshes.length<2)continue;
  const a=meshes[0],m=a.material;
  if(!pool.has(style)){const material=m.clone();material.color.setHex(0xffffff);pool.set(style,material);}
  const batch=new THREE.InstancedMesh(a.geometry,pool.get(style),meshes.length);
  batch.name='colored-static126';batch.castShadow=a.castShadow;batch.receiveShadow=a.receiveShadow;batch.renderOrder=a.renderOrder;
  meshes.forEach((o,i)=>{o.updateMatrix();matrix.copy(o.matrix);batch.setMatrixAt(i,matrix);batch.setColorAt(i,o.material.color);});
  batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true;batch.computeBoundingBox();batch.computeBoundingSphere();
  root.remove(...meshes);root.add(batch);saved+=meshes.length-1;
 }
 return saved;
}
