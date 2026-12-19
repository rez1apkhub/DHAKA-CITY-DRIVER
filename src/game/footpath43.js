import * as THREE from 'three';
export function brickFootpathTexture(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
 const c=canvas.getContext('2d');c.fillStyle='#71675c';c.fillRect(0,0,512,512);
 const colors=['#a45e49','#995a48','#b4775a','#b78468','#b8aaa0','#9f8e82','#8f6c5b'];
 for(let y=0;y<8;y++)for(let x=-1;x<4;x++){
  const px=x*128+(y%2)*64,py=y*64,n=((x+7)*53+y*19)%7;
  c.fillStyle='#574b41';c.fillRect(px+2,py+2,124,60);
  c.fillStyle=colors[n];c.fillRect(px+4,py+4,120,56);
  c.fillStyle='#ffffff24';c.fillRect(px+4,py+4,120,2);c.fillStyle='#00000025';c.fillRect(px+4,py+57,120,3);
  for(let k=0;k<30;k++){c.fillStyle=k%2?'#00000010':'#ffffff15';c.fillRect(px+6+(k*53+y*13)%113,py+7+(k*29+x*7+240)%43,2+k%4,2);}
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(4,600);tex.anisotropy=4;return tex;
}
export function deodarTree(quality){
 const g=new THREE.Group();g.name='debdaru-tree';
 const bark=new THREE.MeshStandardMaterial({color:0x594536,roughness:1});
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.07,.18,7.5,10),bark);trunk.position.y=3.8;g.add(trunk);
 const leaf=new THREE.IcosahedronGeometry(1,1),dummy=new THREE.Object3D();
 const count=quality==='low'?36:72;
 for(let variant=0;variant<3;variant++){
  const batch=new THREE.InstancedMesh(leaf,new THREE.MeshStandardMaterial({color:[0x325c30,0x456f39,0x537f43][variant],roughness:1}),Math.ceil((count-variant)/3));
  for(let k=variant,j=0;k<count;k+=3,j++){
   const a=k*2.39996,h=2.1+(k/(count-1))*6.1,r=(.8*(1-(h-2.1)/7)+.12)*(.65+(k%4)*.13);
   dummy.position.set(Math.cos(a)*r,h,Math.sin(a)*r);
   dummy.scale.set(r*.75+.2,.4+(k%3)*.12,r*.72+.21);dummy.rotation.set(.23*Math.sin(a),a,.23*Math.cos(a));dummy.updateMatrix();batch.setMatrixAt(j,dummy.matrix);
  }batch.computeBoundingSphere();g.add(batch);
 }
 return g;
}
