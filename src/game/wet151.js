import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {branchOpen} from '../core/junctions.js';
import {canvasTex} from './textures.js';
// Low-cost stylized surface sheen, not a real reflection render pass.
export class WetRoad151{
 constructor(scene){
  this.tex=canvasTex('road-sheen151',128,64,(c,w,h)=>{
   const g=c.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.48);
   g.addColorStop(0,'rgba(189,218,232,.75)');g.addColorStop(.38,'rgba(141,170,181,.36)');g.addColorStop(1,'rgba(124,155,164,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  this.mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:this.tex,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),24);
  this.mesh.name='ground-wet-sheen151';this.mesh.visible=false;this.o=new THREE.Object3D();this.snap=null;scene.add(this.mesh);
 }
 update(z,wet,night){
  const m=this.mesh;m.visible=wet>.08;if(!m.visible)return;
  m.material.opacity=wet*(.32+night*.11);
  const snap=Math.floor(z/20)*20;if(this.snap===snap)return;this.snap=snap;
  let count=0;
  for(let i=0;i<24;i++){
   const p=snap+55-i*7.5,side=i%2?1:-1;if(branchOpen(p,side,2))continue;
   const x=side*(5.75+((i*13)%7)*.23);
   this.o.position.set(center(p)+x,.031,p);this.o.rotation.set(-Math.PI/2,0,((i%5)-2)*.08);this.o.scale.set(1.9+((i*7)%5)*.35,3.2+((i*5)%7)*.6,1);this.o.updateMatrix();m.setMatrixAt(count++,this.o.matrix);
  }
  m.count=count;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
 }
 dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose();this.mesh.dispose();}
}
