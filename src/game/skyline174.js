import * as THREE from 'three';
// Mobile: fixed-capacity batches preserve original transforms/materials;
// the source descriptors remain authoritative but no longer submit draws.
export class Skyline174{
 constructor(scene,world){
  this.world=world;this.root=new THREE.Group();this.root.name='Skyline174';
  const total=world.chunks.reduce((n,c)=>n+c.blds.length,0);
  this.shells=world.wallFaces58.map(f=>this.batch(world.skylineGeo102,f,total));
  this.roofs=this.batch(world.bgeo,world.roofMat,total*6);
  this.trims=this.batch(world.bgeo,world.glassTrim,total*9);
  this.matrix=new THREE.Matrix4();this.local=new THREE.Matrix4();this.parent=new THREE.Matrix4();
  for(const c of world.chunks)for(const b of c.blds){b.m.removeFromParent();b.details.removeFromParent();}
  scene.add(this.root);this.dirty=true;this.sync();
 }
 batch(geometry,material,capacity){const m=new THREE.InstancedMesh(geometry,material,capacity);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=true;this.root.add(m);return m;}
 sync(){
  if(!this.dirty)return;this.dirty=false;
  for(const m of this.root.children)m.count=0;
  for(const c of this.world.chunks){
   c.group.updateMatrix();
   for(const b of c.blds){
    if(!b.m.visible)continue;
    b.m.updateMatrix();const shell=this.shells[this.world.wallFaces58.indexOf(b.m.material)];
    if(shell){this.matrix.multiplyMatrices(c.group.matrix,b.m.matrix);shell.setMatrixAt(shell.count++,this.matrix);}
    if(!b.details.visible)continue;
    b.details.updateMatrix();this.parent.multiplyMatrices(c.group.matrix,b.details.matrix);
    for(const [from,to] of [[b.roofs,this.roofs],[b.trims,this.trims]]){
     if(!from.visible)continue;
     for(let i=0;i<from.count;i++){from.getMatrixAt(i,this.local);this.matrix.multiplyMatrices(this.parent,this.local);to.setMatrixAt(to.count++,this.matrix);}
    }
   }
  }
  for(const m of this.root.children){m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}}
 }
 dispose(){for(const m of this.root.children)m.dispose();this.root.removeFromParent();this.root.clear();}
}
