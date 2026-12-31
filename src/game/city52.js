import {sideShell182} from './facades182.js';
import {districtAt163} from '../core/district163.js';
import {CIVIC_LOTS148} from '../core/street148.js';
import {NEIGHBORHOODS139,lotVariant139,drawResidence139} from './neighborhood139.js';
import {flyoverReserve130} from '../core/flyover130.js';
import {batchColored126} from './optimization126.js';
import {freezeBranch125} from './optimization125.js';
import {selectLot100,disposeLot100,hideLot121} from './static100.js';
import {NEW_LOTS98,specialLot98,buildLivingLot98,LivingActors98} from './living98.js';
import {facadeRange96} from '../core/performance96.js';
// Original streetscape: modular Dhaka-inspired mixed-use buildings, not real-world replicas.
// Each lot is outside both the main-road and bypass corridors. Geometry is batched per lot.
import * as THREE from 'three';
import {center,localX65,localHalf65} from '../core/roadplay.js';
import {shortcutZ} from '../core/urban46.js';
import {branchOpen} from '../core/junctions.js';
import {roundDistance,ROUND_R} from '../core/roundabout.js';
import {districtOccupies} from '../core/shyamoliDistrict.js';
import {drawStorefront,drawUpper,makeFacadeTexture} from './storefront42.js';
import {canvasTex,facadeTex} from './textures.js';
import {batchStaticChildren} from './batching50.js';

export const STREET_TYPES52=[
 {kind:'pharmacy',bn:'সেবা ফার্মেসি',en:'MEDICINE SHOP',wall:0xd1d4c7,trim:0x2b7d64,style:'render',height:9},
 {kind:'supermarket',bn:'নিত্যদিন বাজার',en:'GROCERY & PRODUCE',wall:0xb5a395,trim:0xad5a34,style:'brick',height:12},
 {kind:'restaurant',bn:'ঢাকার খাবার ঘর',en:'TEA & RESTAURANT',wall:0xc8aa88,trim:0x9a4935,style:'brick',height:6},
 {kind:'fashion',bn:'নগর ফ্যাশন',en:'CLOTHING & TEXTILES',wall:0xd3c8ba,trim:0x8c4261,style:'render',height:15},
 {kind:'bank',bn:'সিটি সার্ভিস সেন্টার',en:'BANKING SERVICES',wall:0x9daeb5,trim:0x325d76,style:'glass',height:15},
 {kind:'electronics',bn:'প্রযুক্তি মার্কেট',en:'ELECTRONICS',wall:0xb0b7b8,trim:0x3c597e,style:'glass',height:12},
 {kind:'sweets',bn:'মিষ্টির দোকান',en:'SWEETS & BAKERY',wall:0xd3b28e,trim:0xb77b36,style:'render',height:9},
 {kind:'retail',bn:'পাড়া স্টোর',en:'DAILY ESSENTIALS',wall:0xbdb29e,trim:0x4e685c,style:'brick',height:6},
 {kind:'tea',bn:'মামার চায়ের দোকান',en:'TEA · BISCUITS',wall:0xb99464,trim:0x267d60,style:'cream',height:3.9},
 {kind:'hotel',bn:'ভাতের হোটেল',en:'RICE · DAL · CURRY',wall:0xb46b50,trim:0xb44829,style:'redbrick',height:6.7},
 {kind:'paan',bn:'পান সিগারেটের দোকান',en:'PAAN · WATER',wall:0xa6ac83,trim:0x594a32,style:'sage',height:3.9},
 {kind:'university',bn:'নগর বিশ্ববিদ্যালয়',en:'CITY UNIVERSITY',wall:0xb07d65,trim:0x653d38,style:'brick',height:18},
 {kind:'hospital',bn:'নগর হাসপাতাল',en:'CITY HOSPITAL',wall:0xd9dfda,trim:0x1b7a8e,style:'glass',height:21},
 {kind:'office',bn:'নগর বাণিজ্যিক ভবন',en:'OFFICE COMPLEX',wall:0x9cabb6,trim:0x24495d,style:'glass',height:18},
 {kind:'mall',bn:'সিটি শপিং কমপ্লেক্স',en:'SHOPPING COMPLEX',wall:0xc6beb4,trim:0x7b5348,style:'render',height:15},
 ...NEW_LOTS98,
 ...NEIGHBORHOODS139,
 ...CIVIC_LOTS148,
 {kind:'workshop',bn:'রিকশা সার্ভিস ও মেরামত',en:'VEHICLE REPAIR',wall:0x9ba7a1,trim:0x246a79,style:'render',height:6.7}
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
 constructor(scene,quality='medium',mobile=false,flyover=false){
  this.root=new THREE.Group();this.root.name='streetscape52';scene.add(this.root);this.root.updateMatrix();this.root.matrixAutoUpdate=false;
  this.quality=quality;this.mobile96=mobile;this.flyover130=flyover;this.actors98=new LivingActors98(scene,quality);this.geo=new THREE.BoxGeometry(1,1,1);this.plane=new THREE.PlaneGeometry(1,1);this.fruit139=new THREE.SphereGeometry(.5,7,5);this.wheel139=new THREE.CylinderGeometry(.5,.5,1,10);
  this.mats=new Map();this.colorBatches126=new Map();this.panels=new Map();this.lots=[];this.snap=null;
  for(let i=0;i<30;i++)for(const s of [-1,1]){const slot=freezeBranch125(new THREE.Group());this.root.add(slot);this.lots.push({slot,s,i,variant:-1,building:null});}
  for(let i=0;i<12;i++){const slot=freezeBranch125(new THREE.Group());this.root.add(slot);this.lots.push({slot,s:-1,i,local:true,variant:-1,building:null});}
  // Reusable models per side; cloned meshes are allocated only when the lot enters a new variant.
  this.farTemplates=[];this.templates=STREET_TYPES52.map((t,i)=>this.build(t,i));
 }
 mat(color){if(!this.mats.has(color))this.mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.83}));return this.mats.get(color);}
 box(g,x,y,z,w,h,d,color){const m=new THREE.Mesh(this.geo,this.mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
 panel(g,key,tx,x,y,z,w,h,lit=false){
  if(!this.panels.has(key)){
   // Printed signs retain their designed contrast without overly bright sunlight or tone mapping.
   const isSign=/^(label52-|lot98-|food-menu78-|ad58-)/.test(key);
   this.panels.set(key,isSign?new THREE.MeshBasicMaterial({map:tx,toneMapped:false}):new THREE.MeshStandardMaterial({map:tx,roughness:.68,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0}));
  }
  const mat=this.panels.get(key);mat.userData.lit=lit;
  const m=new THREE.Mesh(this.plane,mat);m.position.set(x,y,z);m.rotation.y=Math.PI/2;m.scale.set(w,h,1);g.add(m);return m;
 }
 batch126(g,exclude=new Set()){if(this.mobile96)batchColored126(g,new Set(this.mats.values()),this.colorBatches126,exclude);return batchStaticChildren(g,exclude);}
 build(t,i){
  const g=new THREE.Group();g.name='lot52-'+t.kind;const h=t.height,d=4.1,l=8,f=d/2,box=(...args)=>this.box(g,...args);
  if(t.residential||t.market139){
   const far=new THREE.Group();far.name=g.name+'-distance';
   if(t.residential){
    // True 3D silhouette with baked full-height window/frontage panels.
    const shell=sideShell182(box(0,h/2,0,3.95,h,7.5,t.wall),t.wall);shell.name='building-shell58';far.add(shell.clone());
    const tx=canvasTex('residence139-'+t.kind,512,512,(c,w,h)=>drawResidence139(c,w,h,t));
    for(const side of [-1,1]){const q=this.panel(g,'residence139-'+t.kind,tx,side*1.99,h/2,0,7.5,h);q.rotation.y=side*Math.PI/2;far.add(q.clone());}
    const roof=box(0,h+.1,0,4.05,.22,7.7,t.trim);far.add(roof.clone());
    box(-1.3,h+.49,1.7,1.1,.56,1.45,0x535d60);box(-1.3,h+.82,1.7,.72,.12,.86,0x707e7b);
    box(2.04,.12,0,.32,.24,6.9,0x9b9c8e);
    for(let y=2.65;y<h-.5;y+=2.7){box(2.16,y,0,.42,.14,5.8,0xc2b9a7);box(2.34,y+.39,0,.06,.63,5.9,t.trim);}
    if(t.height<4){box(1.8,1.0,-3.5,.25,1.7,.24,t.trim);box(1.8,1.0,3.5,.25,1.7,.24,t.trim);box(2.17,1.9,0,.35,.12,5.9,t.trim);}
    for(const b of [g,far]){const omit=new Set(b.children.filter(o=>o.name==='building-shell58'));batchColored126(b,new Set(this.mats.values()),this.colorBatches126,omit);batchStaticChildren(b,omit);}
   }else{
    const floor=box(0,.09,0,4.1,.18,7.8,0xb8a68b);floor.name='building-shell58';far.add(floor.clone());
    for(const z of [-1.9,1.9]){
     const body=box(-.15,.66,z,2.3,1.02,2.9,t.kind==='foodcart'?0x397d65:0x88603a);far.add(body.clone());
     const canopy=box(-.1,2.48,z,3.5,.16,3.15,t.trim);far.add(canopy.clone());
     for(const x of [-1.55,1.45])for(const zz of [-1.35,1.35])box(x,1.82,z+zz,.075,1.32,.075,0x585d58);
     for(let i=0;i<6;i++)box(1.69,2.4,z-1.24+i*.49,.09,.25,.25,i%2?0xf0d39d:t.trim);
     for(let i=0;i<8;i++){
      const colors=t.kind==='foodcart'?[0xc6c8c2,0x8b8980,0xdab16f]:t.kind==='mudi'?[0xd6c4a3,0xc4a372,0x629276]:[0xe2ac39,0xbd4137,0x719b41,0xd6c8a1];
      const px=(i%2)*.52+.25,pz=z-1.02+Math.floor(i/2)*.65;
      if(t.kind==='produce'){box(px,1.21,pz,.48,.14,.60,0x876c46);for(const q of [-.12,.12]){const f=new THREE.Mesh(this.fruit139,this.mat(colors[i%colors.length]));f.position.set(px+q,1.37,pz);f.scale.set(.23,.22,.26);g.add(f);}}
      else box(px,1.30,pz,.46,.26,.55,colors[i%colors.length]);
     }
     if(t.kind==='foodcart'){for(const zz of [-.9,.9])for(const x of [-1.13,1.13]){const wheel=new THREE.Mesh(this.wheel139,this.mat(0x30383b));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.33,z+zz);wheel.scale.set(.55,.14,.55);g.add(wheel);}box(1.2,1.4,z,.5,.22,.68,0x9ca9a6);}
    }
    const tx=canvasTex('lot98-'+t.kind,512,128,(c,w,h)=>{c.fillStyle='#244638';c.fillRect(0,0,w,h);c.fillStyle='#fff5d6';c.textAlign='center';c.font='bold 34px sans-serif';c.fillText(t.bn,w/2,46,w-12);c.font='22px sans-serif';c.fillText(t.en,w/2,93,w-12);});
    const sign=this.panel(g,'lot98-'+t.kind,tx,1.82,2.83,0,6.7,.65);far.add(sign.clone());
    for(const b of [g,far]){const omit=new Set(b.children.filter(o=>o.name==='building-shell58'));batchColored126(b,new Set(this.mats.values()),this.colorBatches126,omit);batchStaticChildren(b,omit);}
   }
   this.farTemplates[i]=far;return g;
  }
  if(specialLot98(t.kind)){const floor=buildLivingLot98(g,t,box,()=>{const tx=canvasTex('lot98-'+t.kind,512,128,(c,w,h)=>{c.fillStyle='#244638';c.fillRect(0,0,w,h);c.fillStyle='#fff5d6';c.textAlign='center';c.font='bold 34px sans-serif';c.fillText(t.bn,w/2,48,w-12);c.font='22px sans-serif';c.fillText(t.en,w/2,90,w-12);});this.panel(g,'lot98-'+t.kind,tx,f+.07,2.86,0,6.8,.75);});const far=new THREE.Group();far.name=g.name;for(const o of g.children)if(o===floor||o.position.y>=2.3||(!o.geometry?.type?.includes("Sphere")&&o.position.y===.65))far.add(o.clone());this.batch126(far);this.farTemplates[i]=far;this.batch126(g,new Set([floor]));return g;}
  const open=['hotel','restaurant','tea','paan','workshop'].includes(t.kind);const shell=sideShell182(box(0,open?(h+2.85)/2:h/2,0,d,open?h-2.85:h,l,t.wall),t.wall);shell.name='building-shell58';
  if(open){box(0,.10,0,d,.20,l,0xaaa292);box(-f+.13,1.5,0,.26,2.7,l,t.wall);for(const z of [-3.85,3.85])box(0,1.5,z,d,2.7,.25,t.wall);box(0,2.72,0,d,.15,l,t.wall);for(const z of [-2.9,2.9])box(f-.08,1.5,z,.24,2.7,.18,t.trim);}
  box(0,h+.18,0,d+.14,.36,l+.14,0x8f9189);
  // Varied roof profiles, service rooms and street-facing parapets.
  box(-.7,h+.7,-1.6,1.2,1.1,1.7,0x656e6e);
  if(t.style==='brick'){box(.75,h+.43,0,.12,.50,l,0xb4a79a);box(-1.8,h+.43,0,.12,.50,l,0xb4a79a);}
  if(t.style==='glass'){box(0,h+.45,0,d+.1,.18,l+.1,0x46636c);box(0,h+.70,0,d-.4,.18,l-.55,0x9ba7a8);}

  box(-.5,h+.60,1.8,2.4,1,2.0,t.wall);
  const front=canvasTex('shop52-'+t.kind,768,384,c=>drawStorefront(c,t.kind==='hotel'||t.kind==='tea'?'restaurant':t.kind==='paan'?'retail':t.kind==='bus-counter'?'bus':t.kind==='clinic'?'pharmacy':t.kind==='stationery'?'retail':t.kind));
  if(!open)this.panel(g,'shop52-'+t.kind,front,f+.013,1.48,0,l-.52,2.65,true);
  // Secondary frontage faces the parallel road on the other side of the block.
  const rear=this.panel(g,'shop52-'+t.kind,front,-f-.013,1.48,0,l-.52,2.65,true);rear.rotation.y=-Math.PI/2;
  for(const z of [-3.7,-1.85,0,1.85,3.7])box(-f-.055,1.48,z,.12,2.75,.075,0x475354);
  for(const z of (open?[-3.84,3.84]:[-3.84,-2,0,2,3.84]))box(f+.055,1.48,z,.12,2.75,.075,0x475354);
  box(f+.10,.15,0,.20,.23,l,0x737b77);box(f+.22,.05,0,.58,.10,l,0xaaa496);
  box(f+.21,2.87,0,.58,.13,l+.05,t.trim);
  if(['restaurant','sweets','supermarket','retail','tea','hotel','paan'].includes(t.kind)){
   // Canvas awning ribs, front valance and doorstep displays remain within the lot.
   const canopy=box(f+.40,2.72,0,.74,.09,l-.12,t.trim);canopy.rotation.z=-.13;
   for(let k=0;k<7;k++)box(f+.69,2.62,-3+k,.09,.27,.68,k%2?t.trim:0xe1cda7);
   if(t.kind==='supermarket'||t.kind==='retail')for(const z of [-2.8,2.8]){box(f+.27,.47,z,.34,.76,.8,0x795c3f);box(f+.28,.91,z,.37,.18,.86,0x6b853a);}
  }else if(t.kind==='pharmacy'||t.kind==='bank'){
   box(f+.15,.20,0,.25,.18,3.6,0x888b82);box(f+.38,.09,0,.36,.12,3.6,0xbebeb0);
   for(const z of [-1.9,1.9])box(f+.23,1.22,z,.18,2.55,.14,0xcdd6d4);
  }

  // Distinct street-level civic identities within the existing frontage.
  if(t.kind==='bus-counter'){box(f+.12,.79,0,.40,1.15,4.8,0x374d4a);box(f+.36,1.39,0,.48,.12,4.9,0xb4b5a1);for(const z of [-2.8,2.8]){box(f+.30,.73,z,.31,1.42,.10,0xaeae9f);box(f+.45,.51,z,.65,.12,.95,0x66574b);}}
  if(t.kind==='clinic'){box(f+.20,2.05,-2.8,.08,.72,.72,0xf1eee4);box(f+.257,2.05,-2.8,.035,.52,.16,0x22867d);box(f+.257,2.05,-2.8,.035,.16,.52,0x22867d);}
  if(t.kind==='stationery')for(const z of [-2.6,2.6]){box(f+.15,.55,z,.42,.83,1.16,0x7d5739);for(let k=0;k<5;k++)box(f+.23,1.08,z-.45+k*.22,.23,.27,.17,[0x315c8f,0xad443b,0xe2b651,0x3b826a,0xa27aab][k]);}
  // Tea stall counters, steel kettle, jars and benches, hotel tables and pan stall display.
  if(['tea','hotel','paan','restaurant'].includes(t.kind)){
   for(const side of [1]){const a=side*f;
    box(a+side*.38,.56,1.15,.70,.80,2.5,0x79523a);box(a+side*.40,1.01,1.15,.74,.12,2.60,0xc0b7a0);
    for(let k=0;k<5;k++){box(a+side*.43,1.19,.20+k*.45,.30,.28,.28,k%2?0xd3b475:0x9bbaad);}
    if(t.kind!=='paan'){box(a+side*.65,.44,2.60,.45,.12,1.65,0x7e5135);for(const z of [2,3.2])box(a+side*.65,.22,z,.10,.42,.14,0x69523b);}
   }
   if(t.kind==='hotel'||t.kind==='restaurant'){for(const z of [-2.1,2.1]){box(-.4,.80,z,1.25,.10,1.05,0x856047);box(-.4,.40,z,.15,.8,.15,0x554c41);for(const x of [-1.35,.55])box(x,.43,z,.44,.11,.65,0x8b6d4f);}}
   // Visible menu, shelves and individual tableware inside the open food shop.
   const menu=canvasTex('food-menu78-'+i,384,192,(c,w,h)=>{c.fillStyle='#28382d';c.fillRect(0,0,w,h);c.fillStyle='#f7eac8';c.font='bold 32px sans-serif';c.textAlign='center';c.fillText(t.kind==='paan'?'পান · পানি':t.kind==='tea'?'চা  ৳১৮':'ভাত ও তরকারি',w/2,55);c.font='24px sans-serif';c.fillText(t.kind==='tea'?'সিঙ্গারা  ৳৩০':t.kind==='paan'?'তামাকবিহীন পান  ৳১০':'ভাত-ডাল  ৳৫৫',w/2,105);c.fillText(t.kind==='tea'?'TEA STALL':t.kind==='paan'?'PAAN SHOP':'RICE HOTEL',w/2,157);});
   this.panel(g,'food-menu78-'+i,menu,-f+.28,2.18,-1.1,2.55,.94,true);
   for(const y of [1.05,1.53]){box(-f+.34,y,1.45,.53,.08,2.6,0x795e47);for(let k=0;k<5;k++)box(-f+.30,y+.15,.45+k*.48,.29,.29,.28,[0xb4c4b8,0xd6bb8d,0xad6235][k%3]);}
   if(t.kind==='hotel'||t.kind==='restaurant')for(const z of [-2.1,2.1])for(const x of [-.7,-.12]){box(x,.87,z,.38,.035,.38,0xe2ded2);box(x,.91,z,.23,.05,.23,0xd5bc83);}
   if(t.kind==='tea'){const kettle=new THREE.Mesh(new THREE.SphereGeometry(.20,10,8),this.mat(0xaeb6b6));kettle.position.set(f+.44,1.25,.68);g.add(kettle);box(f+.43,1.46,.68,.13,.06,.13,0x393d3a);}
  }
  if(t.kind==='workshop'){
   box(-1.2,.55,1.15,1.1,1.0,2.35,0x40545a);box(-1.2,1.12,1.15,1.2,.14,2.5,0xb3b7b3);
   for(let k=0;k<4;k++){box(-1.65,1.55+k*.24,-1.3,.12,.12,1.55,0x637275);box(-1.42,1.55+k*.24,-1.3,.26,.07,.9,0xb5b8b6);}
   for(let k=0;k<3;k++){box(.65,.23+k*.33,-2.6,.9,.30,.85,0x252c2e);}
   box(.7,.42,.15,.9,.72,.58,0x833d2b);box(.72,.82,.15,.94,.08,.62,0x555a5a);
  }
  // Alternating canvas panels and metal framing, recessed shop-front visual detail.
  for(const z of [-.11,.11])if(!open)box(f+.13,1.18,z,.09,.35,.035,0xd7cfc0);
  const sign=canvasTex('shop52-label-'+i,768,148,(c,w,h)=>{
   c.fillStyle='#18262a';c.fillRect(0,0,w,h);c.fillStyle='#'+t.trim.toString(16).padStart(6,'0');c.fillRect(5,5,w-10,h-10);
   c.fillStyle='#101d24aa';c.fillRect(12,11,w-24,h-22);c.fillStyle='#fff8e5';c.textAlign='center';c.font='bold 56px "Noto Sans Bengali", "Nirmala UI", sans-serif';c.fillText(t.bn,w/2,61,w-35);c.font='bold 30px sans-serif';c.fillText(t.en,w/2,119,w-35);
  });
  box(f+.045,3.30,0,.12,.76,l-.15,t.trim);this.panel(g,'label52-'+i,sign,f+.111,3.30,0,l-.35,.69,true);const rearSign=this.panel(g,'label52-'+i,sign,-f-.111,3.30,0,l-.35,.69,true);rearSign.rotation.y=-Math.PI/2;box(-f-.045,3.3,0,.12,.76,l-.15,t.trim);
  // Original architectural forms: awning canopies, entrance frames and facade fins.
  if(['hospital','university','office','bank','mall','school'].includes(t.kind)){
   box(f+.38,2.77,0,.73,.15,3.8,t.trim);
   for(const z of [-1.65,1.65])box(f+.34,1.41,z,.12,2.65,.17,0xc0c4ba);
   for(const z of [-3.1,3.1])box(f+.05,(h+3.8)/2,z,.13,h-3.8,.24,t.trim);
   if(t.kind==='hospital'){
    // Distinct hospital entrance and a medical cross integrated into its frame.
    box(f+.12,4.56,0,.19,1.42,1.42,0xe9e9e1);
    box(f+.235,4.56,0,.06,1.1,.32,0x208575);
    box(f+.235,4.56,0,.06,.32,1.1,0x208575);
    box(f+.45,.18,0,.82,.22,3.55,0xb0c3c0);
   }else if(t.kind==='university'){
    // Framed institutional entrance; room for pavements remains unchanged.
    box(f+.39,3.98,0,.62,.22,6.6,0xd7c9a7);
    for(const z of [-3,-1.55,1.55,3])box(f+.28,1.91,z,.32,3.38,.26,0xd2c09b);
    box(f+.43,.18,0,.85,.23,5.7,0xb3a38b);
   }
  }else if(!open){
   for(const z of [-3.23,3.23])box(f+.08,1.46,z,.14,2.7,.2,t.trim);
   box(f+.14,.16,0,.25,.2,7.55,0x888c84);
  }
  // Metal window sill, recessed vents, roof drainage and storefront light casing.
  box(f+.17,2.88,-2.65,.26,.12,.56,0xd4d4c1);box(f+.17,2.88,2.65,.26,.12,.56,0xd4d4c1);
  for(const z of [-3.72,3.72])box(f+.06,h/2,z,.10,h,.13,0x747e79);
  if(h>7){for(let y=5.2;y<h-1;y+=3)for(const z of [-2.6,2.6]){box(f+.12,y,z,.34,.51,.77,0x9caaa8);for(let k=0;k<3;k++)box(f+.30,y-.13+k*.13,z,.035,.04,.61,0x566260);}}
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
  if(h>=9&&i%2===0){
   const ads=[['নগর মোবাইল','SMART CONNECTION','#285e9c','#e1eaf5'],['সোনালি চা','FRESH TEA','#2b714d','#f3e8b4'],['ঢাকা ট্রাভেল','TRAVEL WITH COMFORT','#a94d2d','#ffe5b7'],['নতুন বাসা','CITY APARTMENTS','#525971','#e2f1ef']];
   const ad=ads[Math.floor(i/2)%ads.length],tx=canvasTex('ad58-'+i,768,384,(c,w,h)=>{c.fillStyle=ad[2];c.fillRect(0,0,w,h);c.fillStyle='#ffffff18';for(let j=0;j<7;j++)c.fillRect(j*109,0,53,h);c.fillStyle=ad[3];c.fillRect(24,25,720,6);c.fillRect(24,h-31,720,6);c.textAlign='center';c.font='bold 82px sans-serif';c.fillText(ad[0],w/2,158,690);c.font='bold 37px sans-serif';c.fillText(ad[1],w/2,242,690);c.font='22px sans-serif';c.fillText('ADVERTISEMENT',w/2,320);});
   for(const z of [-2.25,2.25])box(0,h+.95,z,.20,1.8,.20,0x4e5658);
   box(0,h+2.05,0,.18,2.0,6.2,0x414b50);
   for(const side of [-1,1]){const a=this.panel(g,'ad58-'+i,tx,side*.105,h+2.05,0,6.05,1.87,true);a.name='billboard58';a.rotation.y=side*Math.PI/2;}
  }
  g.traverse(o=>{if(o.isMesh){o.receiveShadow=false;o.castShadow=o===shell;}});
  const far=new THREE.Group();far.name=g.name+'-distance';const distantShell=shell.clone();distantShell.position.y=h/2;distantShell.scale.y=h;distantShell.castShadow=false;far.add(distantShell);
  g.children.forEach(o=>{if(o.geometry===this.plane&&o.position.y<4)far.add(o.clone());});
  // Two full-height upper faces rather than blank distant concrete, independent of floor count.
  if(h>=6.7){
   const tx=facadeTex(({glass:9,brick:2,redbrick:6,cream:8,sage:3,render:0})[t.style]??1);
   for(const side of [-1,1]){
    const m=this.panel(far,'distant-upper62-'+t.style,tx,side*(f+.016),(h+3.8)/2,0,l-.25,h-3.8);
    m.rotation.y=side*Math.PI/2;m.name='distant-upper62';
   }
  }
  this.batch126(far,new Set([distantShell,...far.children.filter(o=>o.name==='distant-upper62')]));this.farTemplates[i]=far;this.batch126(g,new Set([shell]));return g;
 }
 update(z,layout,parliamentZ){
  const snap=Math.floor(z/15)*15;
  const detail96=facadeRange96(this.quality,this.mobile96,this.renderScale96);
  if(snap===this.snap&&layout===this.layout&&parliamentZ===this.parliamentZ&&detail96===this.detail96)return;
  this.detail96=detail96;
  this.snap=snap;this.layout=layout;this.parliamentZ=parliamentZ;
  // Ring assignment by absolute index, so buildings don't slide or change when the player moves.
  const begin=Math.floor(z/15)-22;
  for(const lot of this.lots){
   const localBegin=Math.floor(z/30)-8;
   const n=lot.local?localBegin+((lot.i-localBegin%12+12)%12):begin+((lot.i-begin%30+30)%30),p=lot.local?n*30+15:n*15+7.5,s=lot.s;
   const variant=lotVariant139(n,s,lot.local,STREET_TYPES52,districtAt163(p).profile);
   lot.slot.visible=Math.abs(p-z)<(lot.local?190:265)&&(lot.local?Math.abs(p-shortcutZ(p))>12&&Math.abs(p-(Math.round((p+120)/360)*360-120))>14:lotVisible52(p,s,layout,parliamentZ)&&!(this.flyover130&&flyoverReserve130(p,s,7)));
   if(!lot.slot.visible){hideLot121(lot);continue;}
   const near=Math.abs(p-z)<detail96+(lot.near?8:-8);
   selectLot100(lot,variant,near,this.templates,this.farTemplates);
   const pose=lot.local?{x:center(p)+localX65(p)-10.6}:lotPose52(p,s);lot.slot.position.set(pose.x,0,p);lot.slot.rotation.y=s>0?Math.PI:0;lot.slot.updateMatrix();lot.slot.userData={z:p,side:s,variant};
  }
 }
 restLots58(){return this.lots.filter(l=>l.slot.visible&&['tea','hotel','paan','restaurant','foodcart'].includes(STREET_TYPES52[l.variant]?.kind)).map(l=>({z:l.slot.position.z,side:l.s,kind:STREET_TYPES52[l.variant].kind==='foodcart'?'tea':STREET_TYPES52[l.variant].kind,name:STREET_TYPES52[l.variant].bn,bayX:l.local?localX65(l.slot.position.z)-localHalf65+.8:l.s*7.75,doorX:l.slot.position.x-l.s*1.65,doorZ:l.slot.position.z-l.s*(-1.8)}));}
 workshopLots80(){return this.lots.filter(l=>l.slot.visible&&STREET_TYPES52[l.variant]?.kind==='workshop').map(l=>({z:l.slot.position.z,side:l.s,kind:'workshop',name:STREET_TYPES52[l.variant].bn,bayX:l.local?localX65(l.slot.position.z)-localHalf65+.8:l.s*7.75,doorX:l.slot.position.x-l.s*1.65}));}
 setNight(n){for(const m of this.panels.values()){if(m.isMeshStandardMaterial)m.emissiveIntensity=m.userData.lit?n*.58:0;else if(m.isMeshBasicMaterial)m.color.setScalar(1-n*.28);}}
 tickActors98(z,dt,flow=null,grid=null){this.actors98.update(this.lots,STREET_TYPES52,z,dt,this.renderScale96??1,this.mobile96,flow,grid);}
 dispose(){this.actors98.dispose();for(const l of this.lots)disposeLot100(l);for(const g of [...this.templates,...this.farTemplates])g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const m of this.mats.values())m.dispose();for(const m of this.colorBatches126.values())m.dispose();for(const m of this.panels.values())m.dispose();this.geo.dispose();this.plane.dispose();this.fruit139.dispose();this.wheel139.dispose();this.root.removeFromParent();}
}
