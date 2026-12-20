// Original streetscape: modular Dhaka-inspired mixed-use buildings, not real-world replicas.
// Each lot is outside both the main-road and bypass corridors. Geometry is batched per lot.
import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {branchOpen} from '../core/junctions.js';
import {roundDistance,ROUND_R} from '../core/roundabout.js';
import {districtOccupies} from '../core/shyamoliDistrict.js';
import {drawStorefront,drawUpper,makeFacadeTexture} from './storefront42.js';
import {canvasTex} from './textures.js';
import {batchStaticChildren} from './batching50.js';

export const STREET_TYPES52=[
 {kind:'pharmacy',bn:'সেবা ফার্মেসি',en:'MEDICINE SHOP',wall:0xd1d4c7,trim:0x2b7d64,style:'render',height:9},
 {kind:'supermarket',bn:'নিত্যদিন বাজার',en:'GROCERY & PRODUCE',wall:0xb5a395,trim:0xad5a34,style:'brick',height:12},
 {kind:'restaurant',bn:'ঢাকার খাবার ঘর',en:'TEA & RESTAURANT',wall:0xc8aa88,trim:0x9a4935,style:'brick',height:6},
 {kind:'fashion',bn:'নগর ফ্যাশন',en:'CLOTHING & TEXTILES',wall:0xd3c8ba,trim:0x8c4261,style:'render',height:15},
 {kind:'bank',bn:'সিটি সার্ভিস সেন্টার',en:'BANKING SERVICES',wall:0x9daeb5,trim:0x325d76,style:'glass',height:15},
 {kind:'electronics',bn:'প্রযুক্তি মার্কেট',en:'ELECTRONICS',wall:0xb0b7b8,trim:0x3c597e,style:'glass',height:12},
 {kind:'sweets',bn:'মিষ্টির দোকান',en:'SWEETS & BAKERY',wall:0xd3b28e,trim:0xb77b36,style:'render',height:9},
 {kind:'retail',bn:'পাড়া স্টোর',en:'DAILY ESSENTIALS',wall:0xbdb29e,trim:0x4e685c,style:'brick',height:6}
];
export function lotVisible52(z,s,layout,parliamentZ){
 if(branchOpen(z,s,7)||districtOccupies(layout,z,s,6))return false;
 if(s<0&&roundDistance(z,-25)<ROUND_R+7)return false;
 if(s>0&&parliamentZ!==null&&parliamentZ!==undefined&&Math.abs(z-parliamentZ)<28)return false;
 return true;
}
export function lotPose52(z,side){
 // 8m facade length and 4.1m body depth; conservative curve margin prevents road intrusion.
 return {x:center(z)+side*18.8,z,side,length:8,depth:4.1};
}
export class Streetscape52 {
 constructor(scene,quality='medium'){
  this.root=new THREE.Group();this.root.name='streetscape52';scene.add(this.root);
  this.quality=quality;this.geo=new THREE.BoxGeometry(1,1,1);this.plane=new THREE.PlaneGeometry(1,1);
  this.mats=new Map();this.panels=new Map();this.lots=[];this.snap=null;
  for(let i=0;i<30;i++)for(const s of [-1,1]){const slot=new THREE.Group();this.root.add(slot);this.lots.push({slot,s,i,variant:-1,building:null});}
  // Eight reusable models per side; cloned meshes are allocated only when the lot enters a new variant.
  this.templates=STREET_TYPES52.map((t,i)=>this.build(t,i));this.farTemplates=this.templates.map(g=>{const f=new THREE.Group();g.children.forEach(o=>{if(o.geometry===this.plane||o.geometry===this.geo&&o.scale.y>5){f.add(o.clone());}});return f;});
 }
 mat(color){if(!this.mats.has(color))this.mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.83}));return this.mats.get(color);}
 box(g,x,y,z,w,h,d,color){const m=new THREE.Mesh(this.geo,this.mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
 panel(g,key,tx,x,y,z,w,h,lit=false){
  if(!this.panels.has(key))this.panels.set(key,new THREE.MeshStandardMaterial({map:tx,roughness:.68,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0}));
  const mat=this.panels.get(key);mat.userData.lit=lit;
  const m=new THREE.Mesh(this.plane,mat);m.position.set(x,y,z);m.rotation.y=Math.PI/2;m.scale.set(w,h,1);g.add(m);return m;
 }
 build(t,i){
  const g=new THREE.Group();g.name='lot52-'+t.kind;const h=t.height,d=4.1,l=8,f=d/2,box=(...args)=>this.box(g,...args);
  box(0,h/2,0,d,h,l,t.wall);box(0,h+.18,0,d+.14,.36,l+.14,0x8f9189);
  // Varied roof profiles, service rooms and street-facing parapets.
  box(-.7,h+.7,-1.6,1.2,1.1,1.7,0x656e6e);
  if(t.style==='brick'){box(.75,h+.43,0,.12,.50,l,0xb4a79a);box(-1.8,h+.43,0,.12,.50,l,0xb4a79a);}
  if(t.style==='glass'){box(0,h+.45,0,d+.1,.18,l+.1,0x46636c);box(0,h+.70,0,d-.4,.18,l-.55,0x9ba7a8);}

  box(-.5,h+.60,1.8,2.4,1,2.0,t.wall);
  const front=canvasTex('shop52-'+t.kind,768,384,c=>drawStorefront(c,t.kind));
  this.panel(g,'shop52-'+t.kind,front,f+.013,1.48,0,l-.52,2.65,true);
  // Secondary frontage faces the parallel road on the other side of the block.
  const rear=this.panel(g,'shop52-'+t.kind,front,-f-.013,1.48,0,l-.52,2.65,true);rear.rotation.y=-Math.PI/2;
  for(const z of [-3.7,-1.85,0,1.85,3.7])box(-f-.055,1.48,z,.12,2.75,.075,0x475354);
  for(const z of [-3.84,-2,0,2,3.84])box(f+.055,1.48,z,.12,2.75,.075,0x475354);
  box(f+.10,.15,0,.20,.23,l,0x737b77);box(f+.22,.05,0,.58,.10,l,0xaaa496);
  box(f+.21,2.87,0,.58,.13,l+.05,t.trim);
  if(['restaurant','sweets','supermarket','retail'].includes(t.kind)){
   // Canvas awning ribs, front valance and doorstep displays remain within the lot.
   const canopy=box(f+.40,2.72,0,.74,.09,l-.12,t.trim);canopy.rotation.z=-.13;
   for(let k=0;k<7;k++)box(f+.69,2.62,-3+k,.09,.27,.68,k%2?t.trim:0xe1cda7);
   if(t.kind==='supermarket'||t.kind==='retail')for(const z of [-2.8,2.8]){box(f+.27,.47,z,.34,.76,.8,0x795c3f);box(f+.28,.91,z,.37,.18,.86,0x6b853a);}
  }else if(t.kind==='pharmacy'||t.kind==='bank'){
   box(f+.15,.20,0,.25,.18,3.6,0x888b82);box(f+.38,.09,0,.36,.12,3.6,0xbebeb0);
   for(const z of [-1.9,1.9])box(f+.23,1.22,z,.18,2.55,.14,0xcdd6d4);
  }

  // Alternating canvas panels and metal framing, recessed shop-front visual detail.
  for(const z of [-.11,.11])box(f+.13,1.18,z,.09,.35,.035,0xd7cfc0);
  const sign=canvasTex('shop52-label-'+i,768,148,(c,w,h)=>{
   c.fillStyle='#18262a';c.fillRect(0,0,w,h);c.fillStyle='#'+t.trim.toString(16).padStart(6,'0');c.fillRect(5,5,w-10,h-10);
   c.fillStyle='#fff3d4';c.textAlign='center';c.font='bold 52px sans-serif';c.fillText(t.bn,w/2,60,w-25);c.font='bold 27px sans-serif';c.fillText(t.en,w/2,113,w-25);
  });
  box(f+.045,3.30,0,.12,.76,l-.15,t.trim);this.panel(g,'label52-'+i,sign,f+.111,3.30,0,l-.35,.69,true);const rearSign=this.panel(g,'label52-'+i,sign,-f-.111,3.30,0,l-.35,.69,true);rearSign.rotation.y=-Math.PI/2;box(-f-.045,3.3,0,.12,.76,l-.15,t.trim);
  const upper=canvasTex('upper52-'+t.style,768,384,c=>drawUpper(c,t.style));
  for(let y=4.8;y<h-1;y+=3){
   this.panel(g,'upper52-'+t.style,upper,f+.015,y,0,l-.25,2.7,false);const back=this.panel(g,'upper52-'+t.style,upper,-f-.015,y,0,l-.25,2.7,false);back.rotation.y=-Math.PI/2;
   box(f+.06,y-1.38,0,.15,.13,l,0x9a9b90);
   if(t.style!=='glass'){
    // Actual balcony ledge, rails and air conditioner shells, not only a facade decal.
    box(f+.22,y-.78,-2.1,.44,.105,2.3,0xa5aa9c);
    box(f+.40,y-.44,-2.1,.06,.55,2.3,0x586367);
    box(f+.13,y-1.04,2.6,.26,.36,.63,0xcfd2cb);
    box(f+.275,y-1.04,2.6,.03,.18,.43,0x707b7a);
   }else for(const z of [-3.6,0,3.6])box(f+.08,y,z,.12,2.7,.065,0x54676d);
  }
  if(i%3===0){const a=box(f+.27,2.64,0,.58,.075,l,0xbcb6a1);a.rotation.z=-.06;}
  g.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=o.geometry===this.geo&&o.scale.y>2;}});
  batchStaticChildren(g);return g;
 }
 update(z,layout,parliamentZ){
  const snap=Math.floor(z/15)*15;
  if(snap===this.snap&&layout===this.layout&&parliamentZ===this.parliamentZ)return;
  this.snap=snap;this.layout=layout;this.parliamentZ=parliamentZ;
  // Ring assignment by absolute index, so buildings don't slide or change when the player moves.
  const begin=Math.floor(z/15)-22;
  for(const lot of this.lots){
   const n=begin+((lot.i-begin%30+30)%30),p=n*15+7.5,s=lot.s;
   const variant=((n*5+(s>0?3:0))%8+8)%8;
   lot.slot.visible=Math.abs(p-z)<265&&lotVisible52(p,s,layout,parliamentZ);
   if(!lot.slot.visible)continue;
   const near=Math.abs(p-z)<({low:55,medium:85,high:110,ultra:135}[this.quality]??85);
   if(variant!==lot.variant||near!==lot.near){if(lot.building){lot.building.traverse(o=>{if(o.isInstancedMesh)o.dispose();});lot.slot.remove(lot.building);}lot.building=(near?this.templates:this.farTemplates)[variant].clone(true);lot.slot.add(lot.building);lot.variant=variant;lot.near=near;}
   const pose=lotPose52(p,s);lot.slot.position.set(pose.x,0,p);lot.slot.rotation.y=s>0?Math.PI:0;lot.slot.userData={z:p,side:s,variant};
  }
 }
 setNight(n){for(const m of this.panels.values())m.emissiveIntensity=m.userData.lit?n*.58:0;}
 dispose(){for(const l of this.lots)l.slot.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const g of this.templates)g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const m of this.mats.values())m.dispose();for(const m of this.panels.values())m.dispose();this.geo.dispose();this.plane.dispose();this.root.removeFromParent();}
}
