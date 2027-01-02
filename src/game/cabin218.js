import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Camera-local cabin, expressed in image-plane units. Portrait has a readable
// header/roof lip below the tall HUD; landscape retains its wider framing.
// Both profiles share the same four draw calls, materials and glass plane.
function cabinGeometry231(portrait){
 const cloth=[],trim=[],metal=[];
 const piece=(arr,w,h,d,x,y,z=0,angle=0)=>{
  const geo=new THREE.BoxGeometry(w,h,d);geo.rotateZ(angle);geo.translate(x,y,z);arr.push(geo);
 };
 if(portrait){
  // Roof lining and a deep solid windshield header; the outside road remains
  // open below the header. The painted rail connects visibly to both pillars.
  piece(cloth,2.40,.63,.13,0,.94,0);
  piece(cloth,2.20,.22,.17,0,.68,.016);
  piece(trim,2.14,.12,.12,0,.606,.075);
  piece(cloth,2.06,.039,.07,0,.545,.105);
  piece(trim,1.95,.026,.055,0,.675,.118);
  for(const s of [-1,1]){
   piece(cloth,.20,1.66,.12,s*.93,.005,0,s*.084);
   piece(trim,.095,1.42,.085,s*.825,-.035,.072,s*.084);
   piece(trim,.25,.17,.12,s*.91,.635,.075,s*.16);
   piece(trim,.42,.085,.045,s*.49,.726,.116);
  }
 }else{
  piece(cloth,2.35,.48,.13,0,.945,0);
  piece(cloth,2.06,.14,.19,0,.74,.016);
  piece(cloth,.17,1.72,.11,-.946,.01,0,-.105);
  piece(cloth,.17,1.72,.11, .946,.01,0,.105);
  piece(trim,1.88,.045,.07,0,.643,.092);
  piece(trim,.032,1.48,.045,-.843,-.006,.07,-.105);
  piece(trim,.032,1.48,.045,.843,-.006,.07,.105);
  for(const s of [-1,1])piece(trim,.40,.085,.04,s*.51,.725,.116);
 }
 piece(trim,2.02,.11,.10,0,-.80,.065);
 for(const s of [-1,1]){
  piece(cloth,.16,.055,.045,s*.84,.27,.085);
  piece(trim,.165,.13,.065,s*.82,.30,.095);
  piece(metal,.142,.105,.03,s*.82,.30,.14);
 }
 const mirrorY=portrait?.47:.56;
 piece(trim,.035,.11,.05,0,mirrorY+.105,.12);
 piece(trim,.25,.12,.06,0,mirrorY,.12);
 piece(metal,.21,.083,.025,0,mirrorY,.163);
 piece(metal,.035,.40,.025,-.70,-.48,.075,-.35);
 return [cloth,trim,metal].map(parts=>{const geometry=mergeGeometries(parts);parts.forEach(p=>p.dispose());return geometry;});
}
export function buildCabin218(tier){
 const root=new THREE.Group(),wide=cabinGeometry231(false),tall=cabinGeometry231(true);
 const glazing=new THREE.PlaneGeometry(1.73,1.40);glazing.translate(0,-.06,-.025);
 const glass=new THREE.Mesh(glazing,new THREE.MeshBasicMaterial({color:0xa7cbd0,transparent:true,opacity:.035,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));
 glass.name='transparent windscreen227';glass.renderOrder=990;root.add(glass);
 const styles=[['upper cabin lining218',tier==='car'?0x3f4449:0x343b3b],['windscreen trim and mirror housing218',tier==='cng'?0x20533d:0x303a3c],['mirror glass tint218',0x819ca9]];
 for(const [i,[name,color]] of styles.entries()){
  const opacity=tier==='cng'?(i===0?.52:i===1?.44:.92):1;
  const material=new THREE.MeshBasicMaterial({color,depthTest:false,depthWrite:false,fog:false,toneMapped:false,transparent:opacity<1,opacity});
  const mesh=new THREE.Mesh(wide[i],material);mesh.name=name;mesh.renderOrder=1000;root.add(mesh);
 }
 root.userData.cabinVariants231={wide,tall,portrait:false};root.userData.tier236=tier;root.visible=false;return root;
}
export function fitCabin218(root,aspect,fov){
 const half=Math.tan(fov*Math.PI/360)*1.20,portrait=aspect<1;
 root.position.set(0,0,-1.2);root.scale.set(half*aspect,half,1);
 const v=root.userData.cabinVariants231;
 if(v&&v.portrait!==portrait){v.portrait=portrait;const profile=portrait?v.tall:v.wide;for(let i=0;i<3;i++)root.children[i+1].geometry=profile[i];}
}
export function disposeCabin218(root){
 for(const m of root.userData.mirrors243??[])m.texture.dispose();
 const geometries=new Set();root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);o.material?.dispose();});
 const v=root.userData.cabinVariants231;if(v)for(const g of [...v.wide,...v.tall])geometries.add(g);
 for(const g of geometries)g.dispose();root.removeFromParent();
}
