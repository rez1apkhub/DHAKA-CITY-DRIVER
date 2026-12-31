import {infillPlan198} from '../core/density198.js';
import * as THREE from 'three';
import {blockPlan196,proxyChunkSites196,riverSites196,riverWidth196,riverReserved196,RIVER_MOUTH196} from '../core/urban196.js';
import {center} from '../core/roadplay.js';
import {branchOpen} from '../core/junctions.js';
import {districtOccupies} from '../core/shyamoliDistrict.js';
import {safeFront} from '../core/roadSafety.js';
import {skylineHeight163} from '../core/district163.js';
import {architecture170} from './cinematic170.js';
import {canvasTex} from './textures.js';
// Only a handful of batched submissions, neither new per-building lights
// nor hundreds of extra draw objects. All cells are deterministic.
export class UrbanBackdrop196{
 constructor(scene,world){
  this.world=world;this.root=new THREE.Group();this.root.name='continuous-urban-blocks196';scene.add(this.root);
  this.geo=new THREE.BoxGeometry(1,1,1);this.dummy=new THREE.Object3D();
  this.batches=new Map();for(const i of [0,1,2,3,4,5,6,7,8,9])this.batches.set(i,this.batch(world.bmats[i],480));
  this.roofMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9});this.roofColor208=new THREE.Color();
  this.roofs=this.batch(this.roofMat,480);
  const wash=canvasTex('river196',128,128,(c,w,h)=>{
   c.fillStyle='#406b66';c.fillRect(0,0,w,h);
   for(let i=0;i<44;i++){const y=(i*19)%128,x=(i*37)%128;c.fillStyle=i%3?'#71988b55':'#244e4e55';c.fillRect(x,y,9+(i%6)*4,1+(i%2));}
  });wash.wrapS=wash.wrapT=THREE.RepeatWrapping;
  this.waterMat=new THREE.MeshStandardMaterial({map:wash,color:0xc1d5c9,emissive:0x254b48,emissiveIntensity:.34,roughness:.75,metalness:.05,side:THREE.DoubleSide});
  this.water=new THREE.Mesh(new THREE.BufferGeometry(),this.waterMat);this.water.name='river-inlets196';this.root.add(this.water);
  this.bankMat=new THREE.MeshStandardMaterial({color:0xa6a69a,roughness:.95,emissive:0x353c37,emissiveIntensity:.18});
  this.banks=this.batch(this.bankMat,96);this.railMat=new THREE.MeshStandardMaterial({color:0x596367,roughness:.65,emissive:0x20282a,emissiveIntensity:.12});
  this.rails=this.batch(this.railMat,96);
 }
 batch(material,capacity){const m=new THREE.InstancedMesh(this.geo,material,capacity);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=false;m.receiveShadow=false;this.root.add(m);return m;}
 box(m,x,y,z,sx,sy,sz,tint=null){
  if(m.count>=m.instanceMatrix.count)return;this.dummy.position.set(x,y,z);this.dummy.scale.set(sx,sy,sz);this.dummy.updateMatrix();if(tint!==null)m.setColorAt(m.count,this.roofColor208.set(tint));m.setMatrixAt(m.count++,this.dummy.matrix);
 }
 update(pz){
  const w=this.world,anchor=Math.floor(pz/60),key=anchor+'|'+w.chunkTop155+'|'+w.street46?.parliamentZ;
  if(key===this.key&&this.layout===w.shyamoli?.layout)return;this.key=key;this.layout=w.shyamoli?.layout;const live=new Set(w.chunks.map(c=>c.z));
  for(const m of [...this.batches.values(),this.roofs,this.banks,this.rails])m.count=0;
  for(const b of [...blockPlan196(pz),...infillPlan198(pz)]){
   this.box(this.batches.get(b.facade),b.x,b.height/2,b.z,b.depth,b.height,b.width);
   if(b.roof){
    this.box(this.roofs,b.x,b.height+.22,b.z,b.depth+.28,.44,b.width+.28,0x92948b);
    if(b.roofStyle==='crown')this.box(this.roofs,b.x,b.height+1.0,b.z,b.depth*.54,1.55,b.width*.52,0x5b747b);
    else if(b.roofStyle==='tank')this.box(this.roofs,b.x+b.depth*.23,b.height+1.05,b.z+b.width*.19,2.2,1.4,2.2,0x52676d);
    else if(b.roofStyle==='terrace')this.box(this.roofs,b.x-b.depth*.19,b.height+.62,b.z,b.depth*.31,.82,b.width*.55,0xb3a190);
   }
  }
  // Match the positions, height and style of the actual detailed foreground
  // buildings when they have not entered the eight near chunks yet.
  for(const c of proxyChunkSites196(pz,live))for(const s of [-1,1])for(let i=0;i<4;i++){
   const n=Math.round(c/60)*8+i*2+(s>0?1:0),v=((n*17)%29+29)%29,z=c-i*15-7.5;
   const d=architecture170(z,n,skylineHeight163(c,10.5+(v%7)*2.8,n));
   if(s>0&&(branchOpen(z,s,10)||districtOccupies(this.layout,z,s,8)||Number.isFinite(w.street46?.parliamentZ)&&Math.abs(z-w.street46.parliamentZ)<23))continue;
   const x=safeFront(z,13,s,s<0?121:27)+s*d.depth/2;
   if(s>0&&riverReserved196(z,x-center(z),d.depth/2,d.width/2))continue;
   this.box(this.batches.get(d.facade),x,d.height/2,z,d.depth,d.height,d.width);
  }
  const points=[],uv=[],indices=[];
  for(const site of riverSites196(pz-420,pz+420)){
   // A paved lookout and railing precede the water at the legal road end.
   for(let k=-8;k<=8;k+=2)this.box(this.banks,center(site+k)+30.0,.09,site+k,3.5,.24,2.5);
   for(let k=-8;k<=8;k+=2)this.box(this.rails,center(site+k)+30.35,.67,site+k,.14,1.18,.14);
   for(let k=-8;k<8;k+=2)this.box(this.rails,center(site+k+1)+30.35,1.11,site+k+1,.15,.13,2.2);
   const start=points.length/3;
   for(let i=0;i<=12;i++){
    const x=RIVER_MOUTH196+i*(178-RIVER_MOUTH196)/12,half=riverWidth196(x),z=site;
    points.push(center(z-half)+x,.012,z-half,center(z+half)+x,.012,z+half);
    uv.push(x/11,(z-half)/11,x/11,(z+half)/11);
    if(i<12){const k=start+i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
   }
  }
  const mesh=new THREE.BufferGeometry();mesh.setAttribute('position',new THREE.Float32BufferAttribute(points,3));mesh.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));mesh.setIndex(indices);mesh.computeVertexNormals();this.water.geometry.dispose();this.water.geometry=mesh;
  for(const m of [...this.batches.values(),this.roofs,this.banks,this.rails]){m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}}
 }
 dispose(){for(const m of [...this.batches.values(),this.roofs,this.banks,this.rails])m.dispose();this.geo.dispose();this.roofMat.dispose();this.bankMat.dispose();this.railMat.dispose();this.water.geometry.dispose();this.waterMat.dispose();this.root.removeFromParent();this.root.clear();}
}
