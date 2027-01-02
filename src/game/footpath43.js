import {barkMaterial94} from './visual44.js';
import * as THREE from 'three';
import {canvasTex} from './textures.js';
export function brickFootpathTexture(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle='#71675c';c.fillRect(0,0,512,512);
 const colors=['#a45e49','#995a48','#b4775a','#b78468','#b8aaa0','#9f8e82','#8f6c5b'];
 for(let y=0;y<8;y++)for(let x=-1;x<4;x++){
  const px=x*128+(y%2)*64,py=y*64,n=((x+7)*53+y*19)%7;
  c.fillStyle='#574b41';c.fillRect(px+2,py+2,124,60);
  const grad=c.createLinearGradient(px,py,px+120,py+56);
  grad.addColorStop(0,colors[n]);grad.addColorStop(.7,colors[n]);grad.addColorStop(1,'#77645a');
  c.fillStyle=grad;c.fillRect(px+4,py+4,120,56);
  // Mineral scuffs and chipped edges are painted once into the reusable texture.
  if((x+y)%3===0){c.fillStyle='#d7c5a72c';c.fillRect(px+7,py+13,24,13);c.fillStyle='#4d403844';c.fillRect(px+4,py+42,5,10);}
  c.fillStyle='#ffffff24';c.fillRect(px+4,py+4,120,2);c.fillStyle='#00000025';c.fillRect(px+4,py+57,120,3);
  for(let k=0;k<65;k++){c.fillStyle=k%2?'#00000010':'#ffffff15';c.fillRect(px+6+(k*53+y*13)%113,py+7+(k*29+x*7+240)%43,1+k%3,1+k%2);}
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(4,600);tex.anisotropy=4;return tex;
}
export function deodarTree(quality){
 const g=new THREE.Group();g.name='debdaru-tree';
 const bark=barkMaterial94();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.07,.18,7.5,10),bark);trunk.position.y=3.8;trunk.castShadow=true;g.add(trunk);
 const branchGeo=new THREE.CylinderGeometry(.015,.045,1,7);const branches=new THREE.InstancedMesh(branchGeo,bark,12),b=new THREE.Object3D();
 for(let i=0;i<12;i++){const a=i*2.39996,h=2.1+i*.36,r=.68*(1-i/15);const start=new THREE.Vector3(0,h,0),end=new THREE.Vector3(Math.cos(a)*r,h+.55,Math.sin(a)*r),v=end.clone().sub(start);b.position.copy(start.add(end).multiplyScalar(.5));b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());b.scale.set(1,v.length(),1);b.updateMatrix();branches.setMatrixAt(i,b.matrix);}branches.computeBoundingSphere();g.add(branches);
 const leaf=new THREE.IcosahedronGeometry(1,1),dummy=new THREE.Object3D();
 const count=quality==='low'?36:72;
 for(let variant=0;variant<3;variant++){
  const batch=new THREE.InstancedMesh(leaf,new THREE.MeshStandardMaterial({color:[0x325c30,0x456f39,0x537f43][variant],roughness:1}),Math.ceil((count-variant)/3));
  for(let k=variant,j=0;k<count;k+=3,j++){
   const a=k*2.39996,h=2.1+(k/(count-1))*6.1,r=(.8*(1-(h-2.1)/7)+.12)*(.65+(k%4)*.13);
   dummy.position.set(Math.cos(a)*r,h,Math.sin(a)*r);
   dummy.scale.set(r*.75+.2,.4+(k%3)*.12,r*.72+.21);dummy.rotation.set(.23*Math.sin(a),a,.23*Math.cos(a));dummy.updateMatrix();batch.setMatrixAt(j,dummy.matrix);
  }batch.computeBoundingSphere();batch.castShadow=quality==='high'||quality==='ultra';g.add(batch);
 }
 // Thin textured foliage clusters break up the solid polygon edges.
 const tx=canvasTex('deodar62-leaves',128,128,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<100;i++){const a=i*2.39996,r=Math.sqrt(i/100)*53,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;c.fillStyle=['#30552c','#4e773b','#6b8747'][i%3];c.beginPath();c.ellipse(x,y,2.2,13,a,0,Math.PI*2);c.fill();c.strokeStyle='#b4c88355';c.lineWidth=.45;c.beginPath();c.moveTo(x-Math.sin(a)*8,y+Math.cos(a)*8);c.lineTo(x+Math.sin(a)*8,y-Math.cos(a)*8);c.stroke();}});
 if(quality!=='low'){const cards=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:tx,alphaTest:.38,side:THREE.DoubleSide,roughness:1}),36);
  for(let k=0;k<36;k++){const a=k*2.39996,y=2.7+k/35*5.3,r=.75*(1-(y-2.7)/6)+.17;dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r);dummy.rotation.set(Math.sin(a)*.48,a,Math.cos(a)*.32);dummy.scale.set(.8,.9,1);dummy.updateMatrix();cards.setMatrixAt(k,dummy.matrix);}cards.computeBoundingSphere();g.add(cards);}
 return g;
}
