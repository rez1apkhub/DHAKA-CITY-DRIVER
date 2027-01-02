import * as THREE from 'three';
import {share125} from './optimization125.js';
import {batchStaticChildren} from './batching50.js';
const shells=new Map(),wheelGeo=new Map();
const tire=share125(new THREE.MeshStandardMaterial({color:0x151719,roughness:.96}));
const rim=share125(new THREE.MeshStandardMaterial({color:0xadb5b6,metalness:.45,roughness:.52}));
const hub=share125(new THREE.MeshStandardMaterial({color:0x555f64,roughness:.64}));
// Same sculpted body profile in the full model AND the low-cost silhouette.
export function carShell245(width,suv=false,cabin=false){
 const key=[width,suv,cabin].join(':');if(shells.has(key))return shells.get(key);
 const p=new THREE.Shape();
 if(cabin){p.moveTo(-1.2,.83);p.lineTo(-.62,suv?1.72:1.48);p.quadraticCurveTo(-.45,suv?1.8:1.55,-.2,suv?1.8:1.55);p.lineTo(.82,suv?1.8:1.55);p.quadraticCurveTo(1.16,suv?1.75:1.44,1.54,.86);p.closePath();}
 else{p.moveTo(-2.04,.4);p.quadraticCurveTo(-2.13,.54,-2.08,.71);p.lineTo(-1.68,.93);p.lineTo(1.48,.96);p.quadraticCurveTo(2.05,.92,2.08,.67);p.lineTo(2.04,.42);p.closePath();}
 const g=new THREE.ExtrudeGeometry(p,{depth:width-.13,bevelEnabled:true,bevelSize:.065,bevelThickness:.065,bevelSegments:2,steps:1,curveSegments:6});g.translate(0,0,-(width-.13)/2);g.rotateY(-Math.PI/2);
 shells.set(key,share125(g));return g;
}
function geom(key,make){if(!wheelGeo.has(key))wheelGeo.set(key,share125(make()));return wheelGeo.get(key);}
// A true open wheel rather than a solid disc. The rim radius and axle
// position are identical at all LODs; only spoke/segment detail is reduced.
export function openWheel245(g,x,y,z,r,width,low=false){
 const a=new THREE.Group();a.name='open-wheel245';a.position.set(x,y,z);g.add(a);
 const thin=width<.075,t=thin?.029:.061,ringR=r-t,n=low?16:24;
 const rubber=new THREE.Mesh(geom('rubber:'+r+':'+width+':'+low,()=>new THREE.TorusGeometry(ringR,t,low?5:8,n)),tire);
 rubber.rotation.y=Math.PI/2;rubber.scale.z=width/(2*t);a.add(rubber);
 const rr=new THREE.Mesh(geom('rim:'+r+':'+width+':'+low,()=>new THREE.TorusGeometry(r-2*t,.011,5,n)),rim);rr.rotation.y=Math.PI/2;a.add(rr);
 const h=new THREE.Mesh(geom('hub:'+width,()=>new THREE.CylinderGeometry(.055,.055,width*.72,10)),hub);h.rotation.z=Math.PI/2;a.add(h);
 const count=low?3:thin?7:5,span=r-2*t;
 for(let i=0;i<count;i++){
  const s=new THREE.Mesh(geom('spoke:'+span+':'+thin,()=>new THREE.BoxGeometry(thin?.010:.018,span*2,thin?.010:.022)),rim);s.rotation.x=i*Math.PI/count;a.add(s);
 }
 batchStaticChildren(a);
 return a;
}

// Combine low-detail static bike geometry into one vertex-coloured draw call.
// Shared source meshes remain intact; only this actor's baked proxy is owned.
const flatBody245=share125(new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.76,metalness:.04}));
export function bakeTwoWheel245(group){
 group.updateMatrixWorld(true);
 const pieces=[],world=new THREE.Matrix4(),instance=new THREE.Matrix4();
 group.traverse(o=>{
  if(!o.isMesh||!o.geometry||Array.isArray(o.material))return;
  const count=o.isInstancedMesh?o.count:1;
  for(let i=0;i<count;i++){
   world.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,instance);world.multiply(instance);}
   const non=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();non.applyMatrix4(world);
   if(!non.attributes.normal)non.computeVertexNormals();
   const color=o.material.color??new THREE.Color(0x9ca4a7),n=non.attributes.position.count;
   const col=new Float32Array(n*3);for(let j=0;j<n;j++){col[j*3]=color.r;col[j*3+1]=color.g;col[j*3+2]=color.b;}
   pieces.push({position:non.attributes.position.array,normal:non.attributes.normal.array,color:col});non.dispose();
  }
 });
 if(!pieces.length)return;
 const size=pieces.reduce((n,p)=>n+p.position.length,0),p=new Float32Array(size),n=new Float32Array(size),c=new Float32Array(size);let at=0;
 for(const part of pieces){p.set(part.position,at);n.set(part.normal,at);c.set(part.color,at);at+=part.position.length;}
 const meshGeo=new THREE.BufferGeometry();
 meshGeo.setAttribute('position',new THREE.BufferAttribute(p,3));meshGeo.setAttribute('normal',new THREE.BufferAttribute(n,3));meshGeo.setAttribute('color',new THREE.BufferAttribute(c,3));meshGeo.computeBoundingBox();meshGeo.computeBoundingSphere();
 // Dispose the transient instance objects, not the shared mesh assets.
 const old=group.children.slice();for(const o of old)o.traverse(k=>{if(k.isInstancedMesh)k.dispose();});group.remove(...old);
 const mesh=new THREE.Mesh(meshGeo,flatBody245);mesh.name='shape-preserving-bike245';group.add(mesh);group.userData.baked245=true;
}
