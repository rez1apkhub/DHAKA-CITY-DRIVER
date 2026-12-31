import * as THREE from 'three';
// Road geometry has a 300m half-span. Even at the edge of the 96m
// mobile streaming cell, at least 252m of exact road is still present.
export function stripSnap176(z,mobile,quality){
 const step=mobile&&quality!=='ultra'?96:48;
 return Math.round(z/step)*step;
}
// Reuse allocated WebGL buffers when procedural topology has the same shape.
// If the index/attribute layout changes, use the newly generated mesh normally.
export function adoptGeometry176(mesh,next){
 const old=mesh.geometry;
 if(!old||old===next)return mesh.geometry=next;
 const keys=Object.keys(next.attributes),oldKeys=Object.keys(old.attributes);
 const compatible=(a,b)=>a&&b&&!a.isInterleavedBufferAttribute&&!b.isInterleavedBufferAttribute&&a.array.constructor===b.array.constructor&&a.array.length===b.array.length&&a.itemSize===b.itemSize&&a.normalized===b.normalized;
 if(keys.length!==oldKeys.length||keys.some(k=>!compatible(old.attributes[k],next.attributes[k]))||(!!old.index!==!!next.index)||(next.index&&!compatible(old.index,next.index))||Object.keys(old.morphAttributes).length||Object.keys(next.morphAttributes).length){
  old.dispose();mesh.geometry=next;return next;
 }
 for(const k of keys){const a=old.attributes[k],b=next.attributes[k];a.array.set(b.array);a.needsUpdate=true;}
 if(next.index){old.index.array.set(next.index.array);old.index.needsUpdate=true;}
 old.clearGroups();for(const g of next.groups)old.addGroup(g.start,g.count,g.materialIndex);
 old.setDrawRange(next.drawRange.start,next.drawRange.count);
 old.boundingBox=null;old.boundingSphere=null;
 next.dispose();
 return old;
}
// Only immutable subtrees may enter this cache. World translation changes
// often, while orientation/scale rarely do; preserve exact Box3 extents.
export class StaticBounds176 {
 constructor(){this.cache=new WeakMap();this.box=new THREE.Box3();this.offset209=new THREE.Vector3();this.hits=0;this.misses=0;}
 get(root){
  root.updateWorldMatrix(true,false);
  const e=root.matrixWorld.elements,old=this.cache.get(root);
  const l=old?.linear;
  if(l&&e[0]===l[0]&&e[1]===l[1]&&e[2]===l[2]&&e[4]===l[3]&&e[5]===l[4]&&e[6]===l[5]&&e[8]===l[6]&&e[9]===l[7]&&e[10]===l[8]){
   this.hits++;
   return this.box.copy(old.relative).translate(this.offset209.set(e[12],e[13],e[14]));
  }
  this.misses++;
  const linear=[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]];
  const b=this.box.setFromObject(root);
  if(!b.isEmpty())this.cache.set(root,{linear,relative:b.clone().translate(this.offset209.set(-e[12],-e[13],-e[14]))});
  return b;
 }
 invalidate(root){this.cache.delete(root);}
}
