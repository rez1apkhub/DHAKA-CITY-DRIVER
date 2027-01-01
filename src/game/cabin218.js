import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Camera-local, resolution-independent cabin edges. One opaque mesh, one
// trim mesh, no mirror render target, no additional lights or textures.
export function buildCabin218(tier){
 const root=new THREE.Group(),cloth=[],trim=[],metal=[];
 const piece=(arr,w,h,d,x,y,z=0,angle=0)=>{
  const geo=new THREE.BoxGeometry(w,h,d);geo.rotateZ(angle);geo.translate(x,y,z);arr.push(geo);
 };
 // Coordinates in normalized image-plane units; the transparent centre is open.
 piece(cloth,2.35,.33,.085,0,1.015,0);
 piece(cloth,.25,1.75,.085,-1.07,.035,0,-.035);
 piece(cloth,.25,1.75,.085,1.07,.035,0,.035);
 piece(trim,2.04,.042,.045,0,.835,.047);
 piece(trim,.043,1.74,.035,-.958,.03,.047,-.035);
 piece(trim,.043,1.74,.035,.958,.03,.047,.035);
 // Sun visors and stitching contribute readable cabin structure.
 for(const s of [-1,1]){
  piece(trim,.40,.085,.04,s*.56,.91,.045);
  piece(cloth,.16,.055,.045,s*.90,.31,.055);
  piece(trim,.165,.13,.065,s*.86,.34,.06);
  piece(metal,.142,.105,.03,s*.86,.34,.104);
 }
 for(const [name,parts,color] of [['upper cabin lining218',cloth,tier==='car'?0x3f4449:0x343b3b],['windscreen trim and mirror housing218',trim,tier==='cng'?0x20533d:0x303a3c],['mirror glass tint218',metal,0x819ca9]]){
  const geometry=mergeGeometries(parts);parts.forEach(p=>p.dispose());
  const material=new THREE.MeshBasicMaterial({color,depthTest:false,depthWrite:false,fog:false,toneMapped:false});
  const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.renderOrder=1000;root.add(mesh);
 }
 root.visible=false;return root;
}
export function fitCabin218(root,aspect,fov){
 const half=Math.tan(fov*Math.PI/360)*1.20;
 root.position.set(0,0,-1.2);root.scale.set(half*aspect,half,1);
}
export function disposeCabin218(root){root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});root.removeFromParent();}
