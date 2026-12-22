import * as THREE from 'three';
const palettes=[[0x65dfff,0x4e9bff,0xbd9aff],[0x68ffc5,0x64caff,0xffb5db],[0xa4dbff,0xffd58c,0xec8cff]];
export function makeFountain96(index=0){
 const g=new THREE.Group();g.name='fountain96';
 const stone=new THREE.MeshStandardMaterial({color:0xd5c8ac,roughness:.76}),trim=new THREE.MeshStandardMaterial({color:0x526c72,roughness:.48});
 const water=new THREE.MeshStandardMaterial({color:0x1f88b8,roughness:.24,metalness:.2,emissive:0x146185,emissiveIntensity:.25});
 const mesh=(geo,mat,y)=>{const m=new THREE.Mesh(geo,mat);m.position.y=y;g.add(m);return m;};
 mesh(new THREE.CylinderGeometry(2.35,2.48,.25,40),trim,.45);
 mesh(new THREE.CylinderGeometry(2.24,2.35,.36,40),stone,.73);
 const rim=mesh(new THREE.TorusGeometry(2.12,.12,10,56),stone,.98);rim.rotation.x=Math.PI/2;
 mesh(new THREE.CylinderGeometry(2.03,2.03,.045,40),water,.91);
 mesh(new THREE.CylinderGeometry(.35,.54,.35,20),stone,1.08);
 const rings=[];for(let k=0;k<3;k++){const m=mesh(new THREE.RingGeometry(.95,1,40),new THREE.MeshBasicMaterial({color:0x9de7ff,transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide}),.945+k*.002);m.rotation.x=-Math.PI/2;rings.push(m);}
 const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({color:0xffffff}),84);
 drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);drops.frustumCulled=false;g.add(drops);
 const buds=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),36);g.add(buds);
 const d=new THREE.Object3D();const palette=palettes[index%3];
 for(let i=0;i<84;i++)drops.setColorAt(i,new THREE.Color(palette[Math.floor(i/12)%3]));
 for(let i=0;i<36;i++){const a=i*Math.PI*2/36;d.position.set(Math.cos(a)*2.82,.37,Math.sin(a)*2.82);d.scale.set(.16,.11,.16);d.updateMatrix();buds.setMatrixAt(i,d.matrix);buds.setColorAt(i,new THREE.Color([0x48864a,0xf48b50,0xeec942][i%3]));}
 buds.instanceMatrix.needsUpdate=true;buds.instanceColor.needsUpdate=true;drops.instanceColor.needsUpdate=true;
 g.userData.fountain96={drops,rings,water,d,clock:0,acc:1,palette};
 updateFountain96(g,0,0,0);return g;
}
export function updateFountain96(g,dt,distance,night=0,mobile=false){
 const f=g.userData.fountain96;f.clock+=dt;f.acc+=dt;
 const visible=distance<(mobile?80:125);
 f.drops.visible=visible;for(const r of f.rings)r.visible=visible;
 f.water.emissiveIntensity=.2+night*.5;
 if(!visible||f.acc<1/24)return;
 f.acc=0;const {d,drops,clock}=f;
 for(let i=0;i<84;i++){
  const jet=Math.floor(i/12),j=i%12,a=jet*Math.PI/3,u=(j/12+clock*(jet===6?.78:.83))%1;
  const radial=jet===6?.13*u:.18+1.61*u,h=4*u*(1-u)*(jet===6?2.05:1.16);
  d.position.set(Math.cos(a)*radial,1.04+h,Math.sin(a)*radial);
  d.rotation.set(0,0,0);d.scale.set(.047,.075,.047);d.updateMatrix();drops.setMatrixAt(i,d.matrix);
 }
 drops.instanceMatrix.needsUpdate=true;
 for(let k=0;k<f.rings.length;k++){const t=(clock*.52+k/3)%1;f.rings[k].scale.setScalar(.35+1.58*t);f.rings[k].material.opacity=.37*(1-t);}
}

export function disposeFountain96(g){
 const mats=new Set(),geos=new Set();g.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material);if(o.isInstancedMesh)o.dispose();});
 for(const m of mats)m.dispose();for(const geo of geos)geo.dispose();g.removeFromParent();
}
