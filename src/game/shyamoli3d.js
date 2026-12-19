import {makePerson} from './rickshawModel.js';
import * as THREE from 'three';
import { center } from '../core/roadplay.js';
import { makeShyamoliLayout, districtContains } from '../core/shyamoliDistrict.js';

// Original low-poly models, deliberately not copies of real facades/logos.
export class Shyamoli3D {
 constructor(scene,quality='medium'){
  this.root=new THREE.Group();this.root.name='Shyamoli district';scene.add(this.root);
  this.quality=quality;this.boxGeo=new THREE.BoxGeometry(1,1,1);this.treeGeo=new THREE.IcosahedronGeometry(1,1);
  this.mats=new Map();this.signs=[];this.items=[];this.layout=null;
 }
 mat(color,metalness=0,roughness=.85){
  const key=[color,metalness,roughness].join('/');
  if(!this.mats.has(key))this.mats.set(key,new THREE.MeshStandardMaterial({color,metalness,roughness}));
  return this.mats.get(key);
 }
 box(g,x,y,z,w,h,d,color,metal=0,rough=.85){
  const m=new THREE.Mesh(this.boxGeo,this.mat(color,metal,rough));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
 }
 label(g,p,x,y,z,w,h,rotation){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const c=canvas.getContext('2d');
  c.fillStyle=p.color;c.fillRect(0,0,1024,256);c.strokeStyle='#f5e5c9';c.lineWidth=8;c.strokeRect(9,9,1006,238);
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  const line=(text,yy,sz)=>{do{c.font=`700 ${sz}px "Noto Sans Bengali", "Nirmala UI", Arial, sans-serif`;sz-=2;}while(c.measureText(text).width>950&&sz>16);c.fillText(text,512,yy);};
  line(p.bn,83,78);line(p.en,184,54);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const geom=new THREE.PlaneGeometry(w,h),mat=new THREE.MeshBasicMaterial({map:tex});
  const m=new THREE.Mesh(geom,mat);m.position.set(x,y,z);m.rotation.y=rotation;g.add(m);
  this.signs.push({tex,geom,mat});return m;
 }
 facade(g,p){
  const {side:s,depth:d,length:l,height:h,type}=p, f=-s*d/2, signColor=p.color;
  const face=(x,y,z,w,h,d,c,metal=0,rough=.85)=>this.box(g,f-s*x,y,z,w,h,d,c,metal,rough);
  const isLarge=h>6, glass=type==='mall'||type==='tower'?0x78a3b5:0x3c606e;
  const wall=type==='hospital'?0xe6e8e2:type==='university'?0xdacbb2:type==='cinema'?0x85665e:isLarge?0xb6c1be:0xd7c9b2;
  this.box(g,0,h/2,0,d,h,l,wall);
  // Ground-floor glass doors, side panels, step and canopy.
  face(.09,.18,0,.8,.36,l-.2,0x97928a);
  face(.04,1.45,0,.13,2.55,l-.7,glass,.12,.27);
  face(.14,1.42,0,.18,2.5,1.2,0x23363e,.15,.3);
  for(const zz of [-l*.42,-l*.2,l*.2,l*.42])face(.16,1.55,zz,.22,2.7,.12,0xd2d0c5);
  face(.28,2.92,0,.65,.16,l+.2,signColor);
  face(.1,3.55,0,.24,1.2,l-.12,signColor);
  this.label(g,p,f-s*.24,3.55,0,l-.45,1.08,-s*Math.PI/2);
  if(isLarge){
   for(let y=5.5;y<h-.6;y+=2.7){
    face(.06,y,0,.12,1.55,l-.7,glass,.14,.24);
    face(.09,y-.88,0,.26,.24,l-.15,wall);
    for(let zz=-l/2+1;zz<l/2;zz+=2.15)face(.14,y,zz,.17,1.55,.15,0xcbd5d8);
   }
   this.box(g,0,h+.2,0,d+.3,.4,l+.3,0x627275);
   this.box(g,s*d*.19,h+.85,l*.25,2.4,1.2,2.1,0x7b8588);
  }
  // Stagger the upper stories of small street shops instead of leaving flat rows of kiosks.
  if(!isLarge&&type!=='atm'){
   const floors=1+(p.id.length%3===0?1:0);
   this.box(g,s*.2,h+floors*1.25,0,d-.4,floors*2.5,l-.25,wall);
   for(let i=0;i<floors;i++){
    const y=h+1.25+i*2.5;
    for(let zz=-l/2+1.05;zz<l/2-.4;zz+=1.8)face(-.32,y,zz,.13,1.2,1.15,glass,.14,.32);
    face(-.32,y-.85,0,.19,.15,l-.15,0xc7c1af);
   }
   this.box(g,s*.2,h+floors*2.5+.12,0,d-.15,.24,l,0x797e7a);
  }
  if(type==='atm'){
   const guard=makePerson(0x294162);guard.position.set(f-s*.9,.02,l*.32);guard.rotation.y=-s*Math.PI/2;g.add(guard);
   for(const zz of [-l*.37,l*.37]){const frame=face(.7,1.45,zz,1.2,2.6,.075,0x4d616b);const glassMat=new THREE.MeshStandardMaterial({color:0xa6d5e1,transparent:true,opacity:.22,depthWrite:false});const pane=new THREE.Mesh(new THREE.BoxGeometry(1.15,2.45,.04),glassMat);pane.position.set(f-s*.68,1.45,zz);g.add(pane);}
   face(.8,2.73,0,1.45,.13,l*.85,0x839696);
   face(.32,1.35,0,.48,1.6,.78,0x263b45,.2,.42);face(.59,1.62,0,.05,.42,.55,0x84b1c0);
   face(.6,1.13,0,.05,.13,.46,0xd7d7cf);
  }else if(type==='pharmacy'||type==='hospital'){
   const y=type==='hospital'?4.9:2.2,z=-l*.35;
   face(.24,y,z,.13,.84,.2,0xf4fbef);face(.25,y,z,.14,.2,.84,0xf4fbef);
  }else if(type==='cinema'){
   face(.26,4.85,0,.7,.22,l-.15,0xc79753);
   for(let i=0;i<9;i++)face(.64,4.83,(i-4)*l/10,.12,.12,.14,0xffd889);
   for(const z of [-l*.27,l*.27]){face(.15,1.65,z,.2,1.8,1.1,0x352735);face(.28,1.65,z,.04,1.45,.85,z<0?0xd0a34c:0x8d393d);}
  }else if(type==='university'){
   for(const z of [-l*.34,l*.34])face(.29,2.1,z,.45,4.1,.45,0xe1dbcb);
  }else if(type==='bus'||type==='courier'){
   face(.32,1.05,-l*.28,.48,.9,1.7,0xa6a09a);
  }else if(type==='sweets'||type==='restaurant'||type==='supermarket'){
   for(let k=0;k<3;k++){face(.28,.83+k*.43,-l*.28,.28,.09,l*.30,0x96816b);for(let i=0;i<3;i++)face(.3,.94+k*.43,-l*.40+i*l*.12,.22,.18,.38,[0xe4b55b,0xb85734,0xd9d6ae][(i+k)%3]);}
  }else if(type==='fashion'||type==='furniture'||type==='electronics'||type==='optical'){
   for(let i=0;i<3;i++)face(.28,1.12,-l*.34+i*.75,.18,.65,.48,[0xc18d57,0x7e9ca4,0xa45b58][i]);
  }
 }
 park(g,p){
  const {length:l,depth:d}=p,s=p.side,f=-s*d/2;
  this.box(g,0,.08,0,d,.16,l,0x60894b);
  this.box(g,0,.18,0,d-1,.07,2.1,0xb6ad91);this.box(g,0,.18,0,2.1,.07,l-1,0xb6ad91);
  for(const xx of [-d/2+.15,d/2-.15])for(let z=-l/2;z<=l/2;z+=2){if(xx===f+.15&&Math.abs(z)<2)continue;this.box(g,xx,.65,z,.11,1.3,.11,0x475b48);}
  for(const z of [-l/2+.1,l/2-.1]){this.box(g,0,.75,z,d,.11,.12,0x475b48);for(let x=-d/2;x<=d/2;x+=2.1)this.box(g,x,.65,z,.11,1.3,.12,0x475b48);}
  for(const x of [-d/2+.15,d/2-.15])for(const z of [-l*.29,l*.29])this.box(g,x,.75,z,.12,.11,l*.43,0x475b48);
  for(let i=0;i<8;i++){const x=(i%2?1:-1)*(4+(i%3)*.7),z=(Math.floor(i/2)-1.5)*5.3;
   this.box(g,x,1.5,z,.28,3,.28,0x70513a);
   for(let j=0;j<3;j++){const m=new THREE.Mesh(this.treeGeo,this.mat([0x365e35,0x577c3d,0x416c3b][j]));m.position.set(x+Math.sin(j*2.1)*.8,3.25+j*.35,z+Math.cos(j*2.1)*.6);m.scale.set(1.7,1.35,1.6);g.add(m);}
  }
  for(const z of [-5,5]){this.box(g,-s*2,.57,z,.72,.12,2.0,0x875b36);this.box(g,-s*2.36,.86,z,.12,.6,2,0x875b36);for(const zz of [-.72,.72])this.box(g,-s*2,.28,z+zz,.1,.56,.12,0x475b48);}
  for(const zz of [-2,2])this.box(g,f+s*.4,1.35,zz,.35,2.7,.35,0xc5ba9e);
  this.box(g,f+s*.4,2.85,0,.4,1.1,4.2,p.color);
  this.label(g,p,f+s*.16,2.85,0,4.0,1,-s*Math.PI/2);
 }
 bridge(g,p){
  // 5.3 m clear height over the full carriageway; stairs and support posts outside the lanes.
  const h=5.55, deck=0xb4b8b1, steel=0x52646c, z0=p.z, at=z=>center(z0+z)-center(z0);
  this.box(g,0,h,0,28.4,.48,2.9,deck);
  for(const z of [-1.38,1.38]){
   this.box(g,0,h+1.18,z,28.4,.11,.13,steel);
   this.box(g,0,h+.66,z,28.4,.07,.09,steel);
   for(let x=-13.8;x<=14;x+=1.2)this.box(g,x,h+.7,z,.09,1.35,.09,steel);
  }
  for(const side of [-1,1]){
   this.box(g,side*13.05,2.62,0,.56,5.24,.56,deck);
   const dir=side;const steps=22;
   for(let i=0;i<steps;i++){
    const z=dir*(1.65+i*.48),y=h+.22-(i+1)*(h+.22)/steps,x=at(z)+side*13.35;
    this.box(g,x,y-.11,z,1.65,.22,.56,deck);
    for(const dx of [-.84,.84]){this.box(g,x+dx,y+.44,z,.075,.88,.075,steel);this.box(g,x+dx,y+.88,z,.095,.10,.57,steel);}
   }
   const signZ=side*1.51;this.label(g,p,side*5.9,h+.68,signZ,8,1.15,side>0?0:Math.PI);
  }
 }
 compact(g){
  // Batch static repeated boxes by material. This preserves every facade detail
  // while reducing the number of draw calls on phones.
  const batches=new Map();
  for(const m of g.children)if(m.geometry===this.boxGeo){
   if(!batches.has(m.material))batches.set(m.material,[]);
   batches.get(m.material).push(m);
  }
  for(const [mat,items] of batches){
   if(items.length<2)continue;
   const inst=new THREE.InstancedMesh(this.boxGeo,mat,items.length);
   items.forEach((m,i)=>{m.updateMatrix();inst.setMatrixAt(i,m.matrix);g.remove(m);});
   inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();g.add(inst);
  }
 }
 clear(){
  for(const s of this.signs){s.tex.dispose();s.mat.dispose();s.geom.dispose();}
  this.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
  this.signs=[];this.items=[];this.root.clear();this.layout=null;
 }
 setAnchor(anchor,direction){
  if(this.layout&&districtContains(this.layout,anchor,24))return false;
  this.clear();this.layout=makeShyamoliLayout(anchor,direction);
  for(const p of this.layout.places){
   const g=new THREE.Group();g.name=p.en;g.position.set(p.x,0,p.z);this.root.add(g);
   if(p.type==='bridge')this.bridge(g,p);else if(p.type==='park')this.park(g,p);else this.facade(g,p);
   this.compact(g);this.items.push({g,p});
  }
  this.update(anchor);return true;
 }
 update(z){const distance=this.quality==='low'?138:220;for(const {g,p} of this.items)g.visible=Math.abs(p.z-z)<distance+p.length/2;}
 dispose(){this.clear();this.boxGeo.dispose();this.treeGeo.dispose();for(const m of this.mats.values())m.dispose();this.root.removeFromParent();}
}
