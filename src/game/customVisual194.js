import {CNG_LENGTH217} from '../core/refinement217.js';
import * as THREE from 'three';
import {share125} from './optimization125.js';
import {batchStaticChildren} from './batching50.js';
import {flagTex} from './textures.js';
import {equippedCustom194,customItem194} from '../core/customization194.js';
const box=share125(new THREE.BoxGeometry(1,1,1)),sphere=share125(new THREE.SphereGeometry(1,8,6)),plane=share125(new THREE.PlaneGeometry(1,1));
const std=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.55,metalness:.2,...extra});
const paintSlots=(list,value)=>{for(const e of list??[])e.mat.color.setHex(value??e.color);};
export function applyFinish194(material,finish,base={roughness:.35,metalness:.35}){
 const f=customItem194('finish',finish);material.roughness=f?.roughness??base.roughness;material.metalness=f?.metalness??base.metalness;
}
// Clone only personal appearance slots; AI fleets retain the shared materials.
export function bindPersonalMaterials194(group,sources){
 const slots={},copies=new Map();
 for(const [key,source] of Object.entries(sources)){
  const list=[...new Set([].concat(source??[]).filter(Boolean))];slots[key]=[];
  for(const original of list){
   if(!copies.has(original))copies.set(original,original.clone());
   slots[key].push({mat:copies.get(original),color:original.color.getHex(),roughness:original.roughness,metalness:original.metalness,map:original.map});
  }
 }
 group.traverse(o=>{if(o.isMesh&&copies.has(o.material))o.material=copies.get(o.material);});
 group.customSlots194=slots;return slots;
}
function piece(g,material,x,y,z,w,h,l,geo=box){
 const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(w,h,l);g.add(o);return o;
}
const genericAcc=['flowers','flag','tassels','fairy','piping147','badges147','stepGlow194','roofMarker194','rearReflect194','bumper194'];
const genericNew=['stepGlow194','roofMarker194','rearReflect194','bumper194'];
function createPart194(kind,id){
 const g=new THREE.Group();g.name='custom-'+id;const car=kind==='car',cng=kind==='cng',x=car?.91:cng?.63:.65,roof=car?1.55:cng?1.97:2.03,front=car?-2.18:cng?-1.19:-1.22,rear=car?2.18:cng?1.20:1.29,sideY=car?.62:cng?.76:.62,span=car?1.55:cng?.74:.92;
 const stripe=(m,y,z=.2,l=span)=>{for(const s of [-1,1])piece(g,m,s*(x+.025),y,z,.024,.026,l);};
 if(id==='sport194'){const m=std(0xe8e9eb);stripe(m,sideY-.075);stripe(m,sideY-.13);}
 if(id==='heritage194'){stripe(std(0x16844b),sideY-.06);stripe(std(0xd52636),sideY-.11);}
 if(id==='gold194')stripe(std(0xe1b94f,{metalness:.55}),sideY-.09);
 if(id==='folk194'){const gold=std(0xecca55),red=std(0xb73c4f);for(const s of [-1,1])for(const z of [-.05,.35,.75]){
  const m=piece(g,gold,s*(x+.027),sideY-.06,z,.022,.095,.095);m.rotation.x=Math.PI/4;piece(g,red,s*(x+.043),sideY-.06,z,.023,.043,.043);}
 }
 if(id==='flowers'){const pink=std(0xef4474),yellow=std(0xf8cd48);for(let i=0;i<7;i++)piece(g,i%2?pink:yellow,(i-3)*(cng?.070:.115),cng?1.132:.64,cng?-.80:front,cng?.035:.053,cng?.035:.053,cng?.035:.053,sphere);}
 if(id==='flag'){if(cng){const m=std(0xffffff,{map:flagTex(),side:THREE.DoubleSide});for(const s of [-1,1]){const flag=piece(g,m,s*.635,.70,.94,.19,.115,1,plane);flag.rotation.y=s*Math.PI/2;}}else{const m=std(0xc4d0cf);piece(g,m,x-.05,roof+.22,.80,.022,.45,.022);const flag=piece(g,std(0xffffff,{map:flagTex(),side:THREE.DoubleSide}),x-.05,roof+.34,.65,.30,.20,1,plane);flag.rotation.y=Math.PI/2;}}
 if(id==='tassels'){const pink=std(0xde5695);for(const s of [-1,1])for(let i=0;i<(cng?4:7);i++)piece(g,pink,s*(cng?.51:x+.022),cng?1.64:roof-.22,cng?-.20+i*.18:-.60+i*.22,.024,cng?.055:.10,.025);}
 if(id==='fairy'){const colors=[0xef6264,0xf4ce51,0x6af0b5,0x6badf7];for(const color of colors){const m=std(color,{emissive:color,emissiveIntensity:.9});for(const s of [-1,1])piece(g,m,s*(cng?.52:x+.012),cng?1.65:roof-.11,cng?-.20+colors.indexOf(color)*.23:-.67+colors.indexOf(color)*.43,.024,.026,.065);}}
 if(id==='piping147'){stripe(std(0xe2b953,{metalness:.5}),sideY+.11);}
 if(id==='badges147'){for(const s of [-1,1])piece(g,std(0xc8d3d2,{metalness:.5}),s*(x+.027),sideY+.02,.76,.022,.08,.15);}
 if(id==='stepGlow194'){const m=std(0x3ccdbf,{emissive:0x1acbb6,emissiveIntensity:.85});stripe(m,car?.43:.46,.12,span);}
 if(id==='roofMarker194'){const m=std(0xf1c150,{emissive:0xffb334,emissiveIntensity:.64});for(let i=0;i<3;i++)piece(g,m,(i-1)*.28,roof+.025,front+.35,.105,.048,.035);}
 if(id==='rearReflect194')for(const s of [-1,1])piece(g,std(0xe8b347,{emissive:0xc95b1b,emissiveIntensity:.26}),s*(x*.57),car?.52:.48,rear,.18,.045,.025);
 if(id==='bumper194'){const m=std(0xaebbc5,{metalness:.6,roughness:.32});if(cng){for(const s of [-1,1])piece(g,m,s*.38,.58,-1.00,.23,.055,.065);}else piece(g,m,0,car?.4:.42,front,car?1.44:1.03,.07,.075);piece(g,m,0,car?.40:.43,rear,car?1.4:.93,.065,.075);}
 batchStaticChildren(g);return g;
}
// Rebuild nothing on each frame. Each equipped decoration lazily creates one
// small, batched group per model and is subsequently toggled.
export function applyDecor194(group,kind,c,oldHandled=false){
 const cache=group.customDecor194??=new Map();
 const selected=new Set([...(oldHandled?genericNew:genericAcc).filter(id=>c.acc.includes(id)),...(c.decal==='stock194'?[]:[c.decal])]);
 for(const id of selected)if(!cache.has(id)){const part=createPart194(kind,id);if(kind==='cng')part.scale.z=CNG_LENGTH217;group.add(part);cache.set(id,part);}
 for(const [id,g] of cache)g.visible=selected.has(id);
}
export function applyPersonal194(group,data,kind){
 const c=equippedCustom194(data),slots=group.customSlots194;if(!slots)return;
 paintSlots(slots.body,customItem194('body',c.body)?.color);
 for(const e of slots.body??[])applyFinish194(e.mat,c.finish,e);
 const color=customItem194('roof',c.roof)?.color;
 for(const e of slots.roof??[]){const map=color===undefined?e.map:null;if(e.mat.map!==map){e.mat.map=map;e.mat.needsUpdate=true;}e.mat.color.setHex(color??e.color);}
 paintSlots(slots.seat,customItem194('seat',c.seat)?.color);
 paintSlots(slots.trim,customItem194('trim',c.trim)?.color??(c.acc.includes('chrome')?0xe4eeee:undefined));
 for(const e of slots.trim??[]){e.mat.roughness=c.acc.includes('chrome')?.16:e.roughness;e.mat.metalness=c.acc.includes('chrome')?.75:e.metalness;}
 paintSlots(slots.wheels,customItem194('wheels',c.wheels)?.color);
 group.userData.paint62=slots.body?.[0]?.mat.color.getHex()??group.userData.paint62;
 applyDecor194(group,kind,c);
}
