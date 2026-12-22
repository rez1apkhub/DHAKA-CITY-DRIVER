import {onSidewalk76} from '../core/sidewalk76.js';
import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {branchOpen} from '../core/junctions.js';
import {districtOccupies} from '../core/shyamoliDistrict.js';

export class Paving52 {
 constructor(scene){
  this.root=new THREE.Group();this.root.name='footpath-detail52';scene.add(this.root);
  this.geo=new THREE.BoxGeometry(1,1,1);
  this.tactile=new THREE.InstancedMesh(this.geo,new THREE.MeshStandardMaterial({color:0xb8a27c,roughness:.88}),600);
  this.grates=new THREE.InstancedMesh(this.geo,new THREE.MeshStandardMaterial({color:0x4e5754,roughness:.82}),260);
  for(const b of [this.tactile,this.grates]){b.receiveShadow=true;b.frustumCulled=false;this.root.add(b);}
 }
 update(z,layout){
  const snap=Math.floor(z/24)*24;if(snap===this.snap&&layout===this.layout)return;this.snap=snap;this.layout=layout;
  this.root.position.set(center(snap),0,snap);const d=new THREE.Object3D();let t=0,g=0;
  for(let p=snap-210;p<=snap+90;p+=1.25)for(const side of [-1,1]){
   if(branchOpen(p,side,2)||![-.62,0,.62].every(d=>onSidewalk76(p+d,side*11.1,.3)))continue;
   d.position.set(center(p)-center(snap)+side*11.1,.116,p-snap);d.scale.set(.30,.015,1.23);d.updateMatrix();this.tactile.setMatrixAt(t++,d.matrix);
  }
  for(let p=snap-210;p<=snap+90;p+=30)for(const side of [-1,1]){
   if(branchOpen(p,side,2)||![-.35,0,.35].every(d=>onSidewalk76(p+d,side*10.38,.27))||districtOccupies(layout,p,side,1))continue;
   for(let k=0;k<8;k++){d.position.set(center(p)-center(snap)+side*10.38,.132,p-snap-.30+k*.081);d.scale.set(.46,.025,.043);d.updateMatrix();this.grates.setMatrixAt(g++,d.matrix);}
  }
  this.tactile.count=t;this.grates.count=g;this.tactile.instanceMatrix.needsUpdate=this.grates.instanceMatrix.needsUpdate=true;
 }
 dispose(){for(const b of [this.tactile,this.grates]){b.material.dispose();b.dispose();}this.geo.dispose();this.root.removeFromParent();}
}
