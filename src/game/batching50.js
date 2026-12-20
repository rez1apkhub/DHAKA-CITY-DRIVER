import * as THREE from 'three';
// Batch repeated static opaque pieces in a local group without changing transforms.
// Dynamic lights, animated actors, transparent meshes and separately referenced nodes stay separate.
export function batchStaticChildren(group,exclude=new Set()){
 const buckets=new Map();
 for(const o of group.children){
  if(!o.isMesh||o.isInstancedMesh||o.geometry?.isBufferGeometry!==true||Array.isArray(o.material)||o.material.transparent||exclude.has(o)||o.children.length||!o.visible)continue;
  const key=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder].join(':');
  if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);
 }
 let saved=0;
 for(const list of buckets.values())if(list.length>=2){const a=list[0],b=new THREE.InstancedMesh(a.geometry,a.material,list.length);
  b.castShadow=a.castShadow;b.receiveShadow=a.receiveShadow;b.renderOrder=a.renderOrder;
  for(let i=0;i<list.length;i++){list[i].updateMatrix();b.setMatrixAt(i,list[i].matrix);group.remove(list[i]);}
  b.instanceMatrix.needsUpdate=true;b.computeBoundingBox();b.computeBoundingSphere();group.add(b);saved+=list.length-1;
 }
 group.userData.savedDraws50=(group.userData.savedDraws50||0)+saved;return saved;
}
