import * as THREE from 'three';

// Local to the scene's render-matrix pass: explicit updateMatrixWorld()/
// getWorldPosition() calls made by gameplay still use normal Three semantics.
let renderPass125=0;
const guarded125=new WeakSet(),staticBranches125=new WeakSet(),installed125=new WeakSet();
function guardNode125(node){
 if(guarded125.has(node))return;
 guarded125.add(node);const update=node.updateMatrixWorld;
 node.updateMatrixWorld=function(force){
  if(renderPass125){
   if(!this.visible){this.matrixWorldNeedsUpdate=true;return;}
   if(staticBranches125.has(this)&&!force&&!this.matrixWorldNeedsUpdate)return;
  }
  return update.call(this,force);
 };
}
export function installSceneMatrices125(scene){
 if(installed125.has(scene))return;
 installed125.add(scene);
 // Driving scenes use a fixed root transform. Children and the camera retain
 // their original update behavior; the root no longer forces all descendants.
 scene.updateMatrix();scene.matrixAutoUpdate=false;
 const update=scene.updateMatrixWorld,known=new WeakSet();
 scene.updateMatrixWorld=function(force){
  for(const root of this.children)if(!known.has(root)){
   known.add(root);root.traverse(node=>{if(node.isGroup||node.children.length)guardNode125(node);});
  }
  renderPass125++;try{return update.call(this,force);}finally{renderPass125--;}
 };
}
// Only use for a deliberately static subtree, whose parent or root may be
// repositioned by streaming. Caller must updateMatrix() on a changed root.
export function freezeBranch125(root){
 root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
 staticBranches125.add(root);guardNode125(root);return root;
}

// Small scene-owned pool for identical, unmodified procedural prop primitives.
// No texture duplication, no changes to vertex attributes or material settings.
export class PropCache125{
 constructor(){this.geos=new Map();this.mats=new Map();}
 geometry(type,args,build){const key=type+JSON.stringify(args);if(!this.geos.has(key))this.geos.set(key,build());return this.geos.get(key);}
 box(...args){return this.geometry('box',args,()=>new THREE.BoxGeometry(...args));}
 cylinder(...args){return this.geometry('cylinder',args,()=>new THREE.CylinderGeometry(...args));}
 sphere(...args){return this.geometry('sphere',args,()=>new THREE.SphereGeometry(...args));}
 ico(...args){return this.geometry('ico',args,()=>new THREE.IcosahedronGeometry(...args));}
 material(type,opts,build){const key=type+JSON.stringify(opts);if(!this.mats.has(key))this.mats.set(key,build());return this.mats.get(key);}
 standard(opts){return this.material('standard',opts,()=>new THREE.MeshStandardMaterial(opts));}
 basic(opts){return this.material('basic',opts,()=>new THREE.MeshBasicMaterial(opts));}
 dispose(){for(const g of this.geos.values())g.dispose();for(const m of this.mats.values())m.dispose();this.geos.clear();this.mats.clear();}
}

// Distinguish process-wide cached assets from per-actor/per-scene GPU allocations.
const shared125=new WeakSet();
export function share125(resource){if(resource)shared125.add(resource);return resource;}
export function isShared125(resource){return shared125.has(resource);}
export function disposeTrees125(roots,seen=new Set()){
 const nodes=new Set();const release=r=>{if(!r||seen.has(r)||isShared125(r))return;seen.add(r);r.dispose?.();};
 const visit=o=>{
  if(!o||nodes.has(o))return;nodes.add(o);
  if(o.isInstancedMesh)release(o);
  release(o.geometry);
  for(const m of [].concat(o.material??[])){
   if(!m||isShared125(m))continue;
   for(const v of Object.values(m))if(v?.isTexture)release(v);
   release(m);
  }
  for(const c of o.children??[])visit(c);
  // Detached LOD variants retain resource identities, including instance buffers.
  visit(o.userData?.proxy50);for(const c of o.userData?.full50??[])visit(c);
  visit(o.userData?.crowd61?.group);for(const c of o.userData?.crowd61?.full??[])visit(c);
 };
 for(const root of roots)visit(root);
 return seen;
}

// Use a shared unit box for plain, direct, static prop meshes. Their original
// size is represented by mesh scale, preserving geometry, UVs and transforms.
export function normalizePropBoxes125(root,cache){
 for(const o of root.children){
  if(!o.isMesh||o.isInstancedMesh||o.children.length||Array.isArray(o.material)||o.material.transparent||o.geometry.type!=='BoxGeometry')continue;
  const p=o.geometry.parameters;if(!p||p.widthSegments!==1||p.heightSegments!==1||p.depthSegments!==1)continue;
  o.geometry=cache.box(1,1,1);o.scale.multiply(new THREE.Vector3(p.width,p.height,p.depth));
 }
}
