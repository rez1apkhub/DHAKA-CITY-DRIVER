import {urbanBlocks232} from '../core/urbanBlocks232.js';
import {adoptGeometry176} from './streaming176.js';
import {canopyGeometry221,branchGeometry221,foliageTexture221} from './vegetation221.js';
import {WEST_FRONTAGE} from '../core/roadDimensions161.js';
import {BYPASS_X} from '../core/roadDimensions161.js';
import {infillPlan198,CIVIC212} from '../core/density198.js';
import {greenPlan250} from '../core/greenCity250.js';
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
  this.roofs=this.batch(this.roofMat,2300);
  this.canopyGeo=canopyGeometry221();this.canopyLowGeo216=canopyGeometry221(true);
  this.canopyMat221=new THREE.MeshStandardMaterial({map:foliageTexture221(),vertexColors:true,color:0xffffff,roughness:.94,emissive:0x253922,emissiveIntensity:.14});
  this.canopy=new THREE.InstancedMesh(this.canopyGeo,this.canopyMat221,420);this.canopy.count=0;this.canopy.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.root.add(this.canopy);
  this.branchGeo221=branchGeometry221();this.branchMat221=new THREE.MeshStandardMaterial({color:0x795b42,roughness:.97,emissive:0x3b291b,emissiveIntensity:.18});this.branches221=new THREE.InstancedMesh(this.branchGeo221,this.branchMat221,420);this.branches221.count=0;this.branches221.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.root.add(this.branches221);
  // Additional greenery stays in three shared instanced batches. Far foliage
  // uses the same leaf texture with a much cheaper clustered silhouette.
  this.groveGeo250=canopyGeometry221(true,true);this.groveLiteGeo250=canopyGeometry221(true,2);
  this.grove250=new THREE.InstancedMesh(this.groveGeo250,this.canopyMat221,900);
  const trunkGeo=new THREE.CylinderGeometry(.048,.093,.72,6,1,true);trunkGeo.translate(0,.36,0);this.groveTrunkGeo250=trunkGeo;
  this.groveTrunks250=new THREE.InstancedMesh(trunkGeo,this.branchMat221,900);
  this.grassGeo250=new THREE.CircleGeometry(1,8);this.grassGeo250.rotateX(-Math.PI/2);
  this.grassMat250=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0x314a27,emissiveIntensity:.10});
  this.grass250=new THREE.InstancedMesh(this.grassGeo250,this.grassMat250,1300);
  for(const m of [this.grove250,this.groveTrunks250,this.grass250]){m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=false;m.receiveShadow=false;this.root.add(m);}
  const labels={hospital:['হাসপাতাল','CITY HOSPITAL','#126d72'],university:['বিশ্ববিদ্যালয়','UNIVERSITY','#294c78'],mall:['শপিং মল','SHOPPING MALL','#6b3754'],office:['সরকারি অফিস','GOVT. OFFICE','#285b47'],market:['কাঁচাবাজার','LOCAL MARKET','#85582f'],field:['খেলার মাঠ','PLAYGROUND','#366b43']};
  const atlas=canvasTex('district-sign216-atlas',512,768,(c,w,h)=>{
   for(const [i,kind] of CIVIC212.entries()){
    const [bn,en,bg]=labels[kind],y=i*128;c.fillStyle='#eae5cb';c.fillRect(0,y,w,128);c.fillStyle=bg;c.fillRect(5,y+5,w-10,118);c.textAlign='center';c.fillStyle='#fff9e7';c.font='bold 48px "Noto Sans Bengali", sans-serif';c.fillText(bn,w/2,y+57,w-28);c.font='bold 30px sans-serif';c.fillText(en,w/2,y+101,w-24);
   }
  });
  this.signMat=new THREE.MeshStandardMaterial({map:atlas,roughness:.85,side:THREE.DoubleSide});
  this.civicSign=new THREE.Mesh(new THREE.BufferGeometry(),this.signMat);this.root.add(this.civicSign);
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
 box(m,x,y,z,sx,sy,sz,tint=null,rotation=0){
  if(m.count>=m.instanceMatrix.count)return;this.dummy.position.set(x,y,z);this.dummy.rotation.set(0,rotation,0);this.dummy.scale.set(sx,sy,sz);this.dummy.updateMatrix();if(tint!==null)m.setColorAt(m.count,this.roofColor208.set(tint));m.setMatrixAt(m.count++,this.dummy.matrix);
 }
 update(pz){
  const w=this.world,low=w.quality==='low'||(w.mobile96&&(w.performance173||(w.renderScale81??1)<.82));
  const switchGeo=(mesh,geo)=>{if(mesh.geometry!==geo){mesh.geometry=geo;mesh.computeBoundingSphere();}};
  switchGeo(this.canopy,low?this.canopyLowGeo216:this.canopyGeo);
  switchGeo(this.branches221,low?this.groveTrunkGeo250:this.branchGeo221);
  switchGeo(this.grove250,low?this.groveLiteGeo250:this.groveGeo250);
  const anchor=Math.floor(pz/60),key=anchor+'|'+w.chunkTop155+'|'+w.street46?.parliamentZ;
  if(key===this.key&&this.layout===w.shyamoli?.layout)return;
  this.key=key;this.layout=w.shyamoli?.layout;const live=new Set(w.chunks.map(c=>c.z));
  const greenKey=anchor+'|'+w.street46?.parliamentZ,dirtyTrees=greenKey!==this.greenKey250||this.greenLayout250!==this.layout;
  const treeBatches=[this.canopy,this.branches221,this.grove250,this.groveTrunks250,this.grass250];
  const dirtyBatches=[...this.batches.values(),this.roofs,this.banks,this.rails,...(dirtyTrees?treeBatches:[])];
  for(const m of dirtyBatches)m.count=0;
  const original=infillPlan198(pz),parcels=this.parcels212=[...original,...urbanBlocks232(pz)],backdrop=blockPlan196(pz),signPos=[],signUV=[],signIx=[];
  for(const b of [...backdrop,...parcels]){
   const civic=b.kind&&b.kind!=='residential',field=b.kind==='field';
   if(field){
    this.box(this.roofs,b.x,.045,b.z,b.depth,.09,b.width,0x638e51);
    for(const dx of [-1,1])this.box(this.roofs,b.x+dx*b.depth*.43,.105,b.z,.12,.025,b.width*.86,0xe8e8d4);
    for(const dz of [-1,0,1])this.box(this.roofs,b.x,.105,b.z+dz*b.width*.43,b.depth*.86,.025,.12,0xe8e8d4);
    for(const dz of [-1,1])for(const dx of [-1,1])this.box(this.roofs,b.x+dx*1.7,.70,b.z+dz*b.width*.43,.10,1.4,.10,0xf0ead3);
    for(const dz of [-1,1])this.box(this.roofs,b.x,1.40,b.z+dz*b.width*.43,3.5,.10,.10,0xf0ead3);
   }else{
   this.box(this.batches.get(b.facade),b.x,b.height/2,b.z,b.depth,b.height,b.width);
   if(civic){
    // Recessed entrance, prominent ground floor and canopy, institutional
    // roof silhouette rather than identical apartment cubes.
    const face=b.x+b.depth/2;
    this.box(this.roofs,face+.14,1.65,b.z,.30,3.3,b.width*.53,0x4c6974);
    this.box(this.roofs,face+.48,3.42,b.z,1.05,.25,b.width*.64,0xd5d4c7);
    for(const dz of [-1,1])this.box(this.roofs,face+.72,1.6,b.z+dz*b.width*.25,.20,3.2,.20,0xc7c8b9);
    if(b.kind==='mall'||b.kind==='office'){for(const f of [-.32,0,.32])this.box(this.roofs,face+.16,b.height*.64,b.z+b.width*f,.32,b.height*.61,.14,0xb8c6c5);this.box(this.roofs,face+.19,b.height-.45,b.z,.38,.45,b.width*.94,0x778b91);}
    if(b.kind==='university'||b.kind==='hospital'){for(const f of [-.37,.37])this.box(this.roofs,face+.23,b.height*.58,b.z+b.width*f,.46,b.height*.67,.43,0xd2c9b6);this.box(this.roofs,face+.50,.11,b.z,1.0,.20,b.width*.66,0x979489);}
    if(b.kind==='market'){for(const f of [-.32,0,.32])this.box(this.roofs,face+.65,2.85,b.z+b.width*f,1.25,.12,b.width*.30,f===0?0x9e7250:0x557568);}
   }
   if(b.frontSide){
    const face=b.z-b.frontSide*(b.width/2+.10),shop=b.shop232;
    this.box(this.roofs,b.x,1.35,face,b.depth*(shop?.76:.23),2.55,.18,shop?0x375f61:0x485452);
    this.box(this.roofs,b.x,2.86,face-b.frontSide*.32,b.depth*.86,.18,.84,shop?0x977451:0xc2b9a3);
    if(shop){this.box(this.roofs,b.x,3.15,face,b.depth*.80,.38,.19,0x2c665a);for(const dx of [-.25,0,.25])this.box(this.roofs,b.x+dx*b.depth,1.43,face-b.frontSide*.10,.09,2.55,.12,0xd1c9b6);}
   }
   if(b.roof){
    this.box(this.roofs,b.x,b.height+.22,b.z,b.depth+.28,.44,b.width+.28,0x92948b);
    if(b.roofStyle==='crown')this.box(this.roofs,b.x,b.height+1.0,b.z,b.depth*.54,1.55,b.width*.52,0x5b747b);
    else if(b.roofStyle==='tank')this.box(this.roofs,b.x+b.depth*.23,b.height+1.05,b.z+b.width*.19,2.2,1.4,2.2,0x52676d);
    else if(b.roofStyle==='terrace')this.box(this.roofs,b.x-b.depth*.19,b.height+.62,b.z,b.depth*.31,.82,b.width*.55,0xb3a190);
   }
  }
   if(civic){
    const index=CIVIC212.indexOf(b.kind),x=b.x+b.depth/2+.32,y=field?1.05:Math.min(b.height-.32,4.20),w=field?7:Math.min(13,b.width*.72),h=field?.85:1.5,base=signPos.length/3;
    signPos.push(x,y-h/2,b.z+w/2,x,y-h/2,b.z-w/2,x,y+h/2,b.z-w/2,x,y+h/2,b.z+w/2);
    const bot=1-(index+1)/6+.007,top=1-index/6-.007;signUV.push(.01,bot,.99,bot,.99,top,.01,top);signIx.push(base,base+1,base+2,base,base+2,base+3);
   }
  }
  if(dirtyTrees){
  this.greenKey250=greenKey;this.greenLayout250=this.layout;
  this.trees212=greenPlan250(pz,parcels,backdrop,this.layout,w.street46?.parliamentZ);
  // A stable central window of 180m gets detailed crowns. Outside it, or in
  // interior groves, use a compact silhouette; no extra per-tree render objects.
  for(const t of this.trees212){
   const near=t.kind!=='grove'&&Math.abs(t.z-(anchor*60+30))<90&&this.canopy.count<this.canopy.instanceMatrix.count;
   const trunk=near?this.branches221:this.groveTrunks250,crown=near?this.canopy:this.grove250;
   const turn=((t.key*2.39996)%6.283+6.283)%6.283;
   this.box(trunk,t.x,0,t.z,t.r,t.h,t.r,null,turn);
   const style=Math.abs(t.key)%3,sx=style===0?1.22:style===1?.91:1.05,sy=style===0?.82:style===1?1.09:.94;
   this.box(crown,t.x,t.h*.72,t.z,t.r*sx,t.h*.31*sy,t.r*(style===0?1.16:1.02),t.tint,turn);
   if(t.kind!=='field')this.box(this.grass250,t.x,.009,t.z,1.06+t.r*.22,1,1.11+t.r*.18,style===0?0x5b8040:style===1?0x54743f:0x628b4b,turn);
  }
  }
  // Match the positions, height and style of the actual detailed foreground
  // buildings when they have not entered the eight near chunks yet.
  for(const c of proxyChunkSites196(pz,live))for(const s of [-1,1])for(let i=0;i<4;i++){
   const n=Math.round(c/60)*8+i*2+(s>0?1:0),v=((n*17)%29+29)%29,z=c-i*15-7.5;
   const d=architecture170(z,n,skylineHeight163(c,10.5+(v%7)*2.8,n));
   if(s>0&&(branchOpen(z,s,10)||districtOccupies(this.layout,z,s,8)||Number.isFinite(w.street46?.parliamentZ)&&Math.abs(z-w.street46.parliamentZ)<23))continue;
   const x=safeFront(z,13,s,s<0?WEST_FRONTAGE:27)+s*d.depth/2;
   if(s>0&&riverReserved196(z,x-center(z),d.depth/2,d.width/2))continue;
   this.box(this.batches.get(d.facade),x,d.height/2,z,d.depth,d.height,d.width);
  }
  const signGeometry=new THREE.BufferGeometry();signGeometry.setAttribute('position',new THREE.Float32BufferAttribute(signPos,3));signGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(signUV,2));signGeometry.setIndex(signIx);signGeometry.computeVertexNormals();adoptGeometry176(this.civicSign,signGeometry);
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
  const mesh=new THREE.BufferGeometry();mesh.setAttribute('position',new THREE.Float32BufferAttribute(points,3));mesh.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));mesh.setIndex(indices);mesh.computeVertexNormals();adoptGeometry176(this.water,mesh);
  for(const m of dirtyBatches){m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}}
 }
 dispose(){for(const m of [...this.batches.values(),this.roofs,this.banks,this.rails,this.canopy,this.branches221,this.grove250,this.groveTrunks250,this.grass250])m.dispose();this.geo.dispose();this.civicSign.geometry.dispose();this.signMat.dispose();this.canopyGeo.dispose();this.canopyLowGeo216.dispose();this.groveGeo250.dispose();this.groveLiteGeo250.dispose();this.groveTrunkGeo250.dispose();this.grassGeo250.dispose();this.grassMat250.dispose();this.canopyMat221.dispose();this.branchGeo221.dispose();this.branchMat221.dispose();this.roofMat.dispose();this.bankMat.dispose();this.railMat.dispose();this.water.geometry.dispose();this.waterMat.dispose();this.root.removeFromParent();this.root.clear();}
}
