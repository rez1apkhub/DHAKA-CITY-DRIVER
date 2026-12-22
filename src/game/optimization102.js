import * as THREE from 'three';

// Keep the BoxGeometry's original vertices, UVs, normals and triangles.
// Merge adjacent draw ranges by material, rather than rendering six faces separately.
export function skylineGeometry102(){
 const geometry=new THREE.BoxGeometry(1,1,1), old=Array.from(geometry.index.array),groups=geometry.groups.slice();
 const indices=[];
 for(const i of [0,1,4,5,2,3]){const g=groups[i];indices.push(...old.slice(g.start,g.start+g.count));}
 geometry.setIndex(indices);geometry.clearGroups();geometry.addGroup(0,24,0);geometry.addGroup(24,12,1);
 return geometry;
}

// Recycle two instance buffers per building. The original transform descriptions
// never enter the render tree; their exact matrices are written when a chunk moves.
export function detailBatch102(geometry,roofMat,trimMat){
 const root=new THREE.Group(),layout=new THREE.Group();
 const roof=new THREE.Object3D(),tank=new THREE.Object3D();layout.add(roof,tank);
 const balconies=Array.from({length:4},()=>{const g=new THREE.Group(),slab=new THREE.Object3D(),rail=new THREE.Object3D();g.add(slab,rail);layout.add(g);return g;});
 const bands=Array.from({length:5},()=>{const o=new THREE.Object3D();layout.add(o);return o;});
 const roofs=new THREE.InstancedMesh(geometry,roofMat,6),trims=new THREE.InstancedMesh(geometry,trimMat,9);
 for(const m of [roofs,trims]){m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;root.add(m);}
 return {root,layout,roof,tank,balconies,bands,roofs,trims};
}
export function syncDetail102(b){
 b.layout.updateMatrixWorld(true);
 const roof=[b.roof,b.tank],trim=[];
 for(const g of b.balconies)if(g.visible){roof.push(g.children[0]);trim.push(g.children[1]);}
 trim.push(...b.bands);
 for(const [mesh,parts] of [[b.roofs,roof],[b.trims,trim]]){
  let n=0;for(const o of parts)if(o.visible)mesh.setMatrixAt(n++,o.matrixWorld);
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.visible=n>0;
 }
}
export function skylineDetailVisible102(shellVisible,distance,mobile,scale,previous){
 if(!shellVisible)return false;
 if(!mobile||scale>=.91)return true;
 const range=scale<.75?100:145;
 return distance<=range+(previous?12:-12);
}
export function roundNeedsUpdate102(group,z){
 if(group.userData.roundZ102===z)return false;
 group.userData.roundZ102=z;return true;
}
