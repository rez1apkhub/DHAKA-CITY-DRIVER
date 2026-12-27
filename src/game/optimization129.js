import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {share125} from './optimization125.js';

// The palette of distant vehicle paint materials differs only in color.
// Bake exact linear vertex colors and existing transforms into one opaque
// mesh. Keep the original painted shell, textured lettering, rubber wheels,
// reflective glass and all near/full-model animations exactly as they were.
let paintMaterial129=null;
export function mergeProxyPaint129(group,eligible){
 const parts=group.children.slice(1).filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.children.length&&o.visible&&eligible(o.material));
 if(parts.length<2)return 0;
 const geometries=parts.map(o=>{
  o.updateMatrix();
  const g=o.geometry.clone().applyMatrix4(o.matrix);
  const n=g.attributes.position.count,c=o.material.color,colors=new Float32Array(n*3);
  for(let i=0;i<n;i++){colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}
  g.setAttribute('color',new THREE.BufferAttribute(colors,3));return g;
 });
 const merged=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());
 if(!merged)return 0;
 merged.computeBoundingBox();merged.computeBoundingSphere();
 if(!paintMaterial129){paintMaterial129=share125(parts[0].material.clone());paintMaterial129.color.setHex(0xffffff);paintMaterial129.vertexColors=true;}
 const batch=new THREE.Mesh(merged,paintMaterial129);batch.name='proxy-paint129';
 group.remove(...parts);group.add(batch);
 return parts.length-1;
}

// A rotation-independent radius: translations and scale lengths along each
// joint path bound every possible pose. It includes all current descendants,
// even hidden details. Cached separately for full characters and their LOD.
export function articulatedRadius129(root){
 function extent(o){
  if(o.frustumCulled===false||o.isSkinnedMesh||o.geometry?.morphAttributes?.position?.length)return Infinity;
  let r=0;
  if(o.geometry){
   if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();}
   else if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
   const bound=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere;
   if(!bound||!Number.isFinite(bound.radius))return Infinity;
   r=bound.center.length()+bound.radius;
  }
  for(const child of o.children){
   const scale=Math.max(Math.abs(child.scale.x),Math.abs(child.scale.y),Math.abs(child.scale.z));
   r=Math.max(r,child.position.length()+scale*extent(child));
  }
  return r;
 }
 return extent(root);
}
export class ActorCull129{
 constructor(){this.radii=new WeakMap();this.frustum=new THREE.Frustum();this.projection=new THREE.Matrix4();this.sphere=new THREE.Sphere();this.hidden=[];}
 begin(camera){
  // Camera's parent is the fixed scene. Don't consume the normal matrix
  // update of animated cockpit children.
  camera.updateWorldMatrix(true,false);camera.matrixWorldNeedsUpdate=true;
  this.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  this.hidden.length=0;
 }
 // In this world the actor parents are identity groups or translation-only
 // sidewalk/streaming chunks. Read the current positions, not stale matrices.
 hide(root,staticSource=null){
  if(!root?.visible)return false;
  const proxy=root.userData.crowd61?.far?root.userData.crowd61.group:root.userData.far50?root.userData.proxy50:null;
  const source=staticSource??proxy??root;
  if(!this.radii.has(source))this.radii.set(source,articulatedRadius129(source));
  const localRadius=staticSource?source.position.length()+this.radii.get(source)*Math.max(Math.abs(source.scale.x),Math.abs(source.scale.y),Math.abs(source.scale.z)):this.radii.get(source);
  const radius=localRadius*Math.max(Math.abs(root.scale.x),Math.abs(root.scale.y),Math.abs(root.scale.z))+.35;
  if(!Number.isFinite(radius))return false;
  const center=this.sphere.center.copy(root.position);
  for(let p=root.parent;p;p=p.parent){
   // Skip unfamiliar parent transforms rather than cull incorrectly.
   if(p.rotation.x||p.rotation.y||p.rotation.z||p.scale.x!==1||p.scale.y!==1||p.scale.z!==1)return false;
   center.add(p.position);
  }
  this.sphere.radius=radius;
  if(this.frustum.intersectsSphere(this.sphere))return false;
  root.visible=false;this.hidden.push(root);return true;
 }
 restore(){for(const root of this.hidden)root.visible=true;this.hidden.length=0;}
}
