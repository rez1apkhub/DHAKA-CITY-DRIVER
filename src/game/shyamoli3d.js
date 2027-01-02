import {batchColored126} from './optimization126.js';
import {drawStorefront,drawUpper,makeFacadeTexture,storefrontProfile} from './storefront42.js';
import {makePerson} from './rickshawModel.js';
import * as THREE from 'three';
import { center } from '../core/roadplay.js';
import { makeShyamoliLayout, districtContains } from '../core/shyamoliDistrict.js';

// Original low-poly models, deliberately not copies of real facades/logos.
export class Shyamoli3D {
 constructor(scene,quality='medium'){
  this.root=new THREE.Group();this.root.name='Shyamoli district';scene.add(this.root);
  this.quality=quality;this.boxGeo=new THREE.BoxGeometry(1,1,1);this.treeGeo=new THREE.IcosahedronGeometry(1,1);
  this.mats=new Map();this.colorBatches126=new Map();this.panels=new Map();this.extraMats=new Set();this.extraGeos=new Set();this.signs=[];this.items=[];this.layout=null;this.night=0;this.planeGeo=new THREE.PlaneGeometry(1,1);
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
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const c=canvas.getContext('2d',{willReadFrequently:true});
  const grad=c.createLinearGradient(0,0,0,256);grad.addColorStop(0,p.color);grad.addColorStop(1,'#15191e');c.fillStyle=grad;c.fillRect(0,0,1024,256);c.fillStyle=p.color;c.fillRect(0,0,1024,18);c.strokeStyle='#e5d8bd';c.lineWidth=4;c.strokeRect(10,10,1004,236);c.fillStyle='#ffffff19';c.fillRect(14,14,994,32);
  c.fillStyle='#12212b66';c.fillRect(18,52,988,178);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  const line=(text,yy,sz)=>{do{c.font=`700 ${sz}px "Noto Sans Bengali", "Nirmala UI", Arial, sans-serif`;sz-=2;}while(c.measureText(text).width>950&&sz>16);c.fillText(text,512,yy);};
  line(p.bn,83,78);line(p.en,184,54);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const geom=new THREE.PlaneGeometry(w,h),mat=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});
  const m=new THREE.Mesh(geom,mat);m.position.set(x,y,z);m.rotation.y=rotation;g.add(m);
  this.signs.push({tex,geom,mat});return m;
 }
 panel(g,key,draw,arg,x,y,z,w,h,rotation,nightLit=false){
  if(!this.panels.has(key)){
   const tx=makeFacadeTexture(draw,arg),mat=new THREE.MeshStandardMaterial({map:tx,roughness:.72,metalness:.03,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:nightLit?this.night*.65:0});
   this.panels.set(key,{tx,mat,nightLit});
  }
  const m=new THREE.Mesh(this.planeGeo,this.panels.get(key).mat);m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.y=rotation;m.name=key;g.add(m);return m;
 }
 extraMat(o){const m=new THREE.MeshStandardMaterial(o);this.extraMats.add(m);return m;}
 extraGeo(o){this.extraGeos.add(o);return o;}
 landmark56(g,p){
  const {side:s,depth:d,length:l,type}=p, f=-s*d/2, rot=-s*Math.PI/2, B=(x,y,z,w,h,dd,c)=>this.box(g,x,y,z,w,h,dd,c);
  const sign=(y,w=l-.8)=>this.label(g,p,f-.055*s,y,0,w,.94,rot);
  B(0,.12,0,d,.24,l,0x96968d);
  if(type==='stadium'){
   // Open cricket ground and concentric terraced stands, not a rectangular shop.
   B(0,.26,0,d*.79,.08,l*.83,0x5b844b);B(0,.32,0,1.4,.045,4.0,0xb99b6d);
   for(let k=0;k<4;k++){
    const n=28,r=1-k*.09,h=2.0-k*.41;
    for(let i=0;i<n;i++){const a=i*Math.PI*2/n,x=Math.cos(a)*d*.43*r,z=Math.sin(a)*l*.44*r;const seat=B(x,h/2+.2,z,.88,h,2.2,k%2?0x999d96:0xc4c6bd);seat.rotation.y=Math.atan2(Math.sin(a)*l,Math.cos(a)*d)*-1;}
   }
   for(const x of [-d*.39,d*.39])for(const z of [-l*.36,l*.36]){B(x,3.7,z,.19,7.4,.19,0x596468);B(x,7.45,z,.78,.45,.20,0xe7e9db);}
   B(f+s*.16,2.95,0,.32,1.25,l*.73,p.color);sign(2.95,l*.7);
  }else if(type==='market'){
   B(s*.4,2.75,0,d-.8,5,l,0xa99c80);
   for(let z=-l/2+1.4;z<l/2-1;z+=2.8){B(f+s*.25,1.45,z,.55,2.35,2.65,0x293b3c);B(f+s*.05,.69,z,.76,1.08,2.31,0x8a694b);B(f+s*.35,2.75,z,1.25,.18,2.65,p.color);for(let j=0;j<6;j++)B(f+s*.03,1.29,z-1+j*.4,.55,.15,.32,[0x9ba64a,0xc09e55,0xb55e39][j%3]);}
   B(f+s*.12,3.85,0,.28,1.1,l-.3,p.color);sign(3.85);
  }else if(type==='curzon'){
   // Original simplified red-brick landmark: arched bays, white stone bands, central tower.
   const red=0xa84d39,cream=0xe1c8aa;
   B(0,3.25,0,d-.6,6.1,l-.3,red);
   B(s*.2,6.6,0,d*.62,5.7,l*.26,red);
   for(const z of [-l*.41,-l*.29,-l*.17,0,l*.17,l*.29,l*.41]){
    for(const y of [1.78,4.65]){
     B(f+s*.03,y,z,.24,2.28,1.42,cream);B(f-s*.11,y-.13,z,.12,1.96,1.16,0x513c3b);
     const arch=new THREE.Mesh(this.extraGeo(new THREE.CylinderGeometry(.60,.60,.15,3)),this.mat(0x513c3b));arch.rotation.z=Math.PI/2;arch.position.set(f-s*.17,y+1.00,z);g.add(arch);
    }
    B(f-s*.16,3.05,z,.58,.13,1.6,cream);
   }
   for(const y of [3.2,6.1,8.8])B(f+s*.1,y,0,.45,.21,y>8?l*.30:l,cream);
   for(const z of [-l*.41,-l*.17,l*.17,l*.41]){
    const h=Math.abs(z)<l*.2?8.8:6.4;B(s*.13,h+.58,z,1.1,1.16,1.1,red);
    const dome=new THREE.Mesh(this.extraGeo(new THREE.SphereGeometry(.66,14,8,0,Math.PI*2,0,Math.PI/2)),this.mat(cream));dome.position.set(s*.13,h+1.16,z);g.add(dome);
   }
   sign(.62,l*.38);
  }else if(type==='mosque'){
   const white=0xe4dfcf;
   B(0,5.40,0,d*.72,10.3,l*.66,white);
   for(const y of [1.8,4.2,6.7,9.4]){B(0,y,0,d*.75,.20,l*.70,0xada89b);}
   for(const z of [-l*.37,l*.37]){B(0,3,z,d*.87,5.5,l*.17,0xc4c0b3);B(f+s*.52,2.7,z,.14,3.4,1.2,0x555e54);}
   for(const z of [-3,0,3]){B(f+s*1.9,2.4,z,.14,3.6,1.7,0x4a504a);B(f+s*1.66,4.4,z,.35,.3,2,0x9d998c);}
   B(0,10.7,0,d*.76,.34,l*.70,white);sign(.65,l*.73);
  }else if(type==='heritage'){
   B(0,2.35,0,d-.7,4.3,l-.5,0xc58c8f);B(s*.4,5.47,0,d*.68,2.0,l*.74,0xd7a7a4);
   for(let z=-l*.41;z<l*.43;z+=2.1){B(f+s*.25,2.23,z,.5,3.67,.33,0xe8c9bb);B(f+s*.40,2.23,z+.93,.28,2.9,1.14,0x694a55);B(f+s*.75,4.2,z,.65,.24,1.8,0xe8c9bb);}
   const dome=new THREE.Mesh(this.extraGeo(new THREE.SphereGeometry(2.2,20,10,0,Math.PI*2,0,Math.PI/2)),this.mat(0xc07c83));dome.position.set(s*.4,6.5,0);g.add(dome);
   for(let i=0;i<4;i++)B(f+s*(.46+i*.22),.32+i*.10,0,.47,.22,5.1,0xcdb7a6);
   B(f+s*.1,4.8,0,.23,1.1,l*.68,p.color);sign(4.8,l*.65);
  }else if(type==='museum'){
   B(s*.3,3.9,0,d-.6,7.5,l-.7,0xb6b2a6);
   for(const z of [-l*.27,l*.27]){const a=B(f+s*.30,4.45,z,.72,7.4,l*.25,0x9d9b90);a.rotation.x=z<0?.12:-.12;}
   B(f+s*.12,2.7,0,.26,4.6,l*.36,0x304a54);
   for(let z=-l*.14;z<=l*.15;z+=.7)B(f-.01*s,2.7,z,.11,4.65,.055,0xa5b7b3);
   B(f+.12*s,6.1,0,.28,1.24,l*.92,p.color);sign(6.1);
  }else{
   // Open shelter / metro entrance with visible access aisle and boarding bays.
   B(s*.5,2.3,0,d-.8,4.1,l-.6,0xadb5af);
   B(f+s*.15,2.2,0,.31,3.9,l-.8,0x344b54);
   for(let z=-l/2+.65;z<l/2;z+=2.3){B(f+s*.02,2.35,z,.38,4.3,.29,0x899b9e);B(f+s*.4,.56,z+.8,.55,.12,1.3,0x637576);}
   B(f+s*.15,4.7,0,1.1,.28,l-.1,0x7a8990);
   if(type==='metro'){for(let i=0;i<10;i++)B(f+s*(.3+i*.22),.28+i*.19,0,.42,.26,3.5,0xb8c2be);B(f+s*.1,5.35,0,.35,1.1,l-.4,p.color);sign(5.35);}
   else{B(f+s*.1,5.3,0,.35,1.1,l-.4,p.color);sign(5.3);for(const z of [-l*.31,l*.31])B(f+s*.02,1.42,z,.065,.66,2.1,0x8fb6be);}
  }
 }
 facade(g,p){
  const {side:s,depth:d,length:l,height:h,type}=p,f=-s*d/2,signColor=p.color,profile=storefrontProfile(type);
  const face=(x,y,z,w,h,d,c,metal=0,rough=.85)=>this.box(g,f-s*x,y,z,w,h,d,c,metal,rough);
  const large=h>6,glassTower=['mall','tower','office'].includes(type),masonry=type==='university'?'redbrick':['brick','cream','sage','blue','white'][[...p.id].reduce((n,c)=>n+c.charCodeAt(0),0)%5],wall=type==='hospital'?0xe1e9e6:type==='university'?0xb5785c:type==='cinema'?0x74605d:glassTower?0x9baaaa:({brick:0x9e583b,cream:0xd8c6a8,sage:0xb1c1a5,blue:0xa6bac7,white:0xdddcd4}[masonry]);
  const metal=type==='sweets'||type==='restaurant'?0x81725b:0x4a5659;
  const signY=type==='atm'?2.94:3.65,signH=type==='atm'?.65:1.06;
  // Recessed ground-floor slab and continuous weathered building envelope.
  this.box(g,s*.15,h/2,0,d-.3,h,l,wall);
  face(.02,.15,0,.95,.30,l-.16,0x8c8b80);
  face(.46,.055,0,.95,.11,l-.18,0xaca99e);
  for(let z=-l/2+.4;z<l/2-.2;z+=.75)face(.48,.116,z,.91,.012,.012,0x797a71);
  if(type==='atm'){
   // Freestanding enclosed glazed booth. Front opening has a visible machine and security guard.
   face(.05,1.35,0,.18,2.55,l-.34,0x5a6667);
   face(.56,1.07,0,.77,1.82,.94,0x35464a,.12,.45);
   face(.96,1.62,0,.045,.46,.65,0x172c34,.15,.2);
   face(.99,1.62,0,.02,.30,.46,0x86cbb3);
   face(.99,1.26,0,.045,.14,.56,0xc1c2b7);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)face(1.019,1.19-i*.034,(j-1)*.075,.015,.018,.045,0x202a2d);
   face(.985,.99,0,.045,.07,.45,0x0c171b);
   const paneMat=this.extraMat({color:0xb9dbe3,transparent:true,opacity:.18,roughness:.16,depthWrite:false,metalness:.1});
   for(const zz of [-l*.40,l*.40]){
    const pane=new THREE.Mesh(this.boxGeo,paneMat);pane.position.set(f-s*.7,1.4,zz);pane.scale.set(1.25,2.5,.045);g.add(pane);
    for(const x of [.1,1.28])face(x,1.4,zz,.07,2.62,.07,metal);
    for(const yy of [.15,2.67])face(.7,yy,zz,1.25,.065,.075,metal);
   }
   for(const zz of [-l*.31,l*.31]){const pane=new THREE.Mesh(this.boxGeo,paneMat);pane.position.set(f-s*1.29,1.4,zz);pane.scale.set(.042,2.46,l*.22);g.add(pane);face(1.30,1.4,zz-l*.11,.07,2.59,.07,metal);face(1.3,1.30,zz+(zz<0?1:-1)*l*.085,.105,.2,.04,0xced0c8);}
   face(.67,2.73,0,1.52,.15,l-.12,0x727d7d);
   const guard=makePerson(0x243d57,true,{style:'uniform'});guard.position.set(f-s*1.40,.13,l*.32);guard.rotation.y=s*Math.PI/2;g.add(guard);guard.name='ATM security guard';
   guard.scale.setScalar(1.28);
  }else{
   // Product displays are textures in the building world, not GUI overlays.
   this.panel(g,'shop:'+type,drawStorefront,type,f-s*.024,1.48,0,l-.56,2.70,-s*Math.PI/2,true);
   // Deep stone jambs, aluminum mullions, actual handles and plinth.
   for(const zz of [-l*.47,l*.47])face(.10,1.48,zz,.24,2.7,.20,metal);
   for(const yy of [.14,2.82])face(.11,yy,0,.24,.09,l-.4,metal);
   const bays=Math.max(3,Math.round(l/1.8));
   for(let i=1;i<bays;i++){const z=-l/2+i*l/bays;face(.075,1.48,z,.13,2.66,.065,metal);}
   face(.095,1.42,-.66,.16,2.52,.07,metal);face(.095,1.42,.66,.16,2.52,.07,metal);face(.11,2.68,0,.18,.08,1.37,metal);
   for(const zz of [-.12,.12])face(.17,1.20,zz,.12,.34,.045,0xc8cbc4,.55,.25);
   // Canopy, soffit, LED strips, and shop steps.
   face(.57,2.97,0,1.30,.14,l-.1,signColor);face(.61,2.88,0,1.05,.045,l-.33,0xbbbbb0);
   for(let i=0;i<Math.max(2,Math.floor(l/2));i++)face(.68,2.85,-l*.34+i*l*.68/Math.max(1,Math.floor(l/2)-1),.22,.045,.37,0xffeed0);
   if(type==='sweets'){
    // Shallow display case in one bay: glass, trays and individually modelled sweets.
    const z=-l*.27,w=Math.min(2.45,l*.30);
    face(.20,.53,z,.43,.72,w,0x776049);face(.24,.91,z,.50,.055,w,0xd0c6ae);
    const glass=this.extraMat({color:0xc5e5e6,transparent:true,opacity:.16,roughness:.12,depthWrite:false});
    const pane=new THREE.Mesh(this.boxGeo,glass);pane.position.set(f-s*.51,1.14,z);pane.scale.set(.035,.42,w);g.add(pane);
    const top=new THREE.Mesh(this.boxGeo,glass);top.position.set(f-s*.25,1.37,z);top.scale.set(.5,.035,w);g.add(top);
    for(const zz of [z-w*.49,z+w*.49])face(.48,1.14,zz,.06,.48,.045,0x8b9d9f);
    for(let j=0;j<4;j++){const zz=z-w*.39+j*w*.26;face(.28,.95,zz,.34,.04,w*.22,0xb7b0a2);for(let k=0;k<4;k++){const m=new THREE.Mesh(this.treeGeo,this.mat([0xe3bc70,0xb78a46,0xf1dfb3,0xc88c47][(j+k)%4]));m.position.set(f-s*(.19+(k%2)*.13),1.015,zz+(Math.floor(k/2)-.5)*w*.12);m.scale.set(.058,.043,.058);g.add(m);}}
   }
   if(type==='pharmacy'){
    for(let r=0;r<3;r++){const y=.68+r*.46,z=-l*.30;face(.16,y,z,.28,.055,1.55,0xe0e4d7);for(let i=0;i<8;i++)face(.19,y+.12,z-.65+i*.18,.19,.19,.125,[0xe9e7d8,0xc2d7d4,0xd1bf97,0xdba8a8][(i+r)%4]);}
   }
   if(type==='electronics'){
    for(let i=0;i<3;i++){const z=-l*.36+i*.75;face(.20,.58,z,.4,.10,.66,0x969da1);face(.19,.96,z,.12,.55,.63,0x252f36);face(.26,.96,z,.025,.48,.55,[0x6e98af,0x485c76,0x668c7e][i]);}
   }
   if(type==='supermarket'){
    for(let i=0;i<3;i++){const z=l*.20+i*.42;face(.38,.30,z,.56,.33,.36,0x8d6a42);face(.39,.51,z,.51,.07,.31,[0xbd7737,0x809648,0xc9a74d][i]);}
   }
   if(type==='sweets'||type==='restaurant'){
    // Frieze with painted wood and valance edges, distinct from glass supermarkets.
    for(let i=0;i<Math.floor(l/.55);i++)face(1.17,2.78,-l*.47+.28+i*.55,.05,.18,.52,i%2===0?signColor:0xe8d9b8);
    for(const zz of [-l*.37,l*.37])face(.38,.32,zz,.5,.50,.6,0xb4a891);
   }
   if(type==='pharmacy'||type==='hospital'){
    const z=-l*.39;face(.30,3.04,z,.15,.58,.19,0xeaf9f1);face(.31,3.04,z,.16,.19,.58,0xeaf9f1);
   }
   if(type==='bus'||type==='courier'){
    face(.42,.48,-l*.34,.72,.78,1.35,0x54656e);face(.80,.87,-l*.34,.08,.12,1.42,0xb9bdba);
    for(const z of [-l*.34,l*.34]){face(.38,1.0,z,.60,.12,.76,0x525353);face(.65,1.15,z,.08,.4,.76,0x8b9c9f);}
   }
   // Real raised storefront hardware: shutter blades, vent grilles,
   // threshold, service meters and weathered base trim.
   face(.20,.11,0,.36,.08,l-.50,0x676c66);
   for(const z of [-l*.43,l*.43]){
    face(.13,.42,z,.15,.48,.19,0xa2aba4);
    face(.22,.48,z,.04,.18,.11,0x30494f);
    face(.22,.28,z,.04,.06,.10,0xd5cbb2);
    face(.12,1.71,z,.10,1.83,.035,0x5f6966);
   }
   if(['retail','courier','bus','restaurant'].includes(type)){
    const zz=l*.39;face(.15,1.45,zz,.11,2.45,.55,0x969b93);
    for(let i=0;i<15;i++)face(.22,.31+i*.16,zz,.05,.022,.53,0x66716f);
   }
   if(type==='bus'){
    for(const zz of [-l*.18,l*.18]){face(.42,.47,zz,.46,.08,.68,0x657379);face(.26,.79,zz,.08,.54,.68,0x6b7b82);for(const a of [-.24,.24])face(.42,.23,zz+a,.36,.38,.055,0x465356);}
   }
   if(type==='restaurant'){
    for(const zz of [-l*.20,l*.20]){face(.12,1.18,zz,.08,.84,.62,0x4a4339);for(let i=0;i<4;i++)face(.17,.94+i*.13,zz,.025,.028,.51,i%2?0xbaa475:0xeee0bc);}
   }
   if(type==='cinema'){
    face(.76,4.94,0,1.52,.19,l-.1,0x896b42);
    for(let i=0;i<Math.floor(l/.6);i++)face(1.36,4.83,-l*.47+.3+i*.6,.13,.10,.11,0xffd889);
    for(const z of [-l*.39,l*.39])face(.46,2.22,z,.58,4.25,.36,0xb98d56);
   }
  }
  face(.17,signY,0,.36,signH+.16,l-.04,signColor);
  this.label(g,p,f-s*.365,signY,0,l-.44,signH,-s*Math.PI/2);
  if(type!=='atm'){
   const top=large?h:h+2.55*(1+(p.id.length%3===0?1:0));
   if(top>h)this.box(g,s*.15,(top+h)/2,0,d-.3,top-h,l,wall);
   const style=glassTower?'glass':masonry;
   // Upper stories are separate textured bays with real horizontal slabs and corner piers.
   for(let y=5.45;y<top-.45;y+=2.65){
    const height=Math.min(2.35,top-y+.10);
    if(height<.65)break;
    this.panel(g,'upper:'+style,drawUpper,style,f-s*.03,y,0,l-.46,height,-s*Math.PI/2,glassTower);
    face(.10,y-height/2,0,.26,.12,l-.12,wall);
    if(!glassTower&&y+height/2<top+.01){
      const z=l*.32;face(.25,y-.56,z,.36,.41,.63,0xd3d4ca);
      face(.44,y-.56,z,.025,.31,.48,0x87938d);
      for(let k=0;k<5;k++)face(.46,y-.68+k*.06,z,.02,.017,.45,0x555f5d);
      face(.18,y-.11,z+.41,.07,.86,.035,0x737c76);
    }
    if(!glassTower){
     for(let z=-l/2+1.1;z<l/2-.5;z+=2.25){face(.25,y-.72,z,.50,.13,1.54,0x968f82);if((Math.round(z+y)&1)===0){face(.15,y-.12,z,.27,.13,1.30,0x867f72);face(.32,y-.47,z,.36,.08,1.52,0x4f5a58);for(const a of [-.62,0,.62])face(.31,y-.65,z+a,.09,.33,.055,0x4f5a58);}}
    }else{
     for(let z=-l/2+1;z<l/2-.5;z+=2.3)face(.06,y,z,.12,height,.055,0x91a4aa);
    }
   }
   // Landmark-specific architectural framing.
   if(large)for(const zz of [-l*.47,l*.47])face(.19,(top+4.3)/2,zz,.44,top-4.3,.32,glassTower?0xa2b5ba:wall);
   if(type==='hospital'||type==='university')for(const z of [-l*.30,l*.30])face(.31,2.18,z,.55,4.09,.46,wall);
   if(type==='hospital'){
    face(.85,3.15,0,1.70,.15,l*.55,0x3b8c93);
    for(const z of [-l*.22,l*.22]){face(1.45,1.69,z,.14,2.92,.14,0xa2b5b7);face(.85,.42,z,.82,.12,.08,0x9eaab0);}
    const ramp=face(.77,.18,l*.23,1.40,.10,1.6,0xb9bdb6);ramp.rotation.z=s*.16;
    for(const z of [l*.17,l*.29]){face(.80,.75,z,1.36,.055,.055,0x6e8084);for(const x of [.22,1.38])face(x,.40,z,.06,.70,.06,0x6e8084);}
    face(.42,4.54,0,.10,.72,.22,0xe9f0e8);face(.43,4.54,0,.11,.22,.72,0xe9f0e8);
   }
   if(type==='university'){
    face(.54,4.25,0,1.15,.15,l*.63,0x9a8f7e);for(const z of [-l*.27,l*.27])face(.86,2.18,z,.24,4.0,.24,0xd3c8b0);
    for(const z of [-l*.37,l*.37])face(.43,.34,z,.71,.64,1.25,0x867c65);
   }
   if(type==='mall'||type==='tower')face(.40,4.32,0,.85,.12,l-.05,0x9daeb0);
   this.box(g,0,top+.13,0,d+.10,.26,l+.12,0x727a76);
   this.box(g,s*d*.18,top+.60,l*.22,Math.min(d*.48,2.4),.94,Math.min(l*.32,2.3),0x969c97);
   // Parapet and rooftop utility tank; no extending into street.
   for(const z of [-l*.46,l*.46])this.box(g,0,top+.45,z,d-.10,.60,.11,wall);
   for(const x of [-d*.43,d*.43])this.box(g,x,top+.45,0,.10,.60,l-.1,wall);
  }
 }
 park(g,p){
  const {length:l,depth:d}=p,s=p.side,f=-s*d/2;
  this.box(g,0,.08,0,d,.16,l,0x60894b);
  this.box(g,0,.18,0,d-1,.07,2.1,0xb6ad91);this.box(g,0,.18,0,2.1,.07,l-1,0xb6ad91);
  for(const xx of [-d/2+.15,d/2-.15])for(let z=-l/2;z<=l/2;z+=2){if(xx===f+.15&&Math.abs(z)<2)continue;this.box(g,xx,.65,z,.11,1.3,.11,0x475b48);}
  for(const z of [-l/2+.1,l/2-.1]){this.box(g,0,.75,z,d,.11,.12,0x475b48);for(let x=-d/2;x<=d/2;x+=2.1)this.box(g,x,.65,z,.11,1.3,.12,0x475b48);}
  for(const x of [-d/2+.15,d/2-.15])for(const z of [-l*.29,l*.29])this.box(g,x,.75,z,.12,.11,l*.43,0x475b48);
  const bark=this.mat(0x68513a),leafs=[0x365935,0x557b3a,0x668b44,0x3d6834].map(c=>this.mat(c));
  for(let i=0;i<8;i++){const x=(i%2?1:-1)*(4+(i%3)*.7),z=(Math.floor(i/2)-1.5)*5.3;
   const trunk=new THREE.Mesh(this.extraGeo(new THREE.CylinderGeometry(.12,.24,3.3,9)),bark);trunk.position.set(x,1.65,z);g.add(trunk);
   for(let j=0;j<4;j++){const a=j*Math.PI/2+i*.4;const limb=new THREE.Mesh(this.extraGeo(new THREE.CylinderGeometry(.045,.10,1.5,7)),bark);limb.position.set(x+Math.cos(a)*.42,2.7,z+Math.sin(a)*.42);limb.rotation.z=-Math.cos(a)*.6;limb.rotation.x=Math.sin(a)*.6;g.add(limb);}
   for(let j=0;j<12;j++){const a=j*2.4;const m=new THREE.Mesh(this.treeGeo,leafs[j%4]);m.position.set(x+Math.sin(a)*(.7+j%3*.23),3.38+Math.sin(j)*.40,z+Math.cos(a)*(.7+j%3*.22));m.scale.set(.85+j%3*.25,.72+j%2*.25,.86+j%3*.17);g.add(m);}
  }
  // Tiled intersecting walkways, raised planter beds and flower clusters.
  for(let z=-l/2+1;z<l/2;z+=.85)this.box(g,0,.222,z,2.05,.016,.016,0x847c68);
  for(let x=-d/2+1;x<d/2;x+=.85)this.box(g,x,.222,0,.016,.016,2.05,0x847c68);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const x=sx*3,z=sz*3;this.box(g,x,.12,z,1.85,.24,1.65,0xc4b5a0);this.box(g,x,.24,z,1.63,.07,1.43,0x426139);
   for(let j=0;j<7;j++){const a=j*2.4;const leaf=new THREE.Mesh(this.treeGeo,this.mat(j%2?0xb33446:0xe5bd47));leaf.position.set(x+Math.sin(a)*.55,.35,z+Math.cos(a)*.43);leaf.scale.set(.11,.12,.12);g.add(leaf);}
  }
  for(const z of [-8,8]){this.box(g,-s*1.6,1.35,z,.08,2.7,.08,0x414d4f);this.box(g,-s*1.6,2.75,z,.22,.18,.22,0xf7e7b6);}
  for(const z of [-5,5]){this.box(g,-s*2,.57,z,.72,.12,2.0,0x875b36);this.box(g,-s*2.36,.86,z,.12,.6,2,0x875b36);for(const zz of [-.72,.72])this.box(g,-s*2,.28,z+zz,.1,.56,.12,0x475b48);}
  for(const zz of [-2,2])this.box(g,f+s*.4,1.35,zz,.35,2.7,.35,0xc5ba9e);
  this.box(g,f+s*.4,2.85,0,.4,1.1,4.2,p.color);
  this.label(g,p,f+s*.16,2.85,0,4.0,1,-s*Math.PI/2);
 }
 bridge(g,p){
  // 5.3 m clear height over the full carriageway; stairs and support posts outside the lanes.
  const h=5.55, deck=0xb4b8b1, steel=0x52646c, z0=p.z, at=z=>center(z0+z)-center(z0);
  this.box(g,0,h,0,30.4,.48,2.9,deck);
  for(const z of [-1.38,1.38]){
   this.box(g,0,h+1.18,z,30.4,.11,.13,steel);
   this.box(g,0,h+.66,z,30.4,.07,.09,steel);
   for(let x=-14.8;x<=15;x+=1.2)this.box(g,x,h+.7,z,.09,1.35,.09,steel);
  }
  // Roof, translucent looking sheets, structural truss and drain fascia.
  this.box(g,0,h+2.65,0,30.6,.17,3.30,0x728f96);
  for(const z of [-1.45,1.45]){
   this.box(g,0,h+2.47,z,30.5,.16,.13,steel);
   for(let x=-14.8;x<15;x+=2.4){this.box(g,x,h+1.38,z,.11,2.27,.11,steel);const beam=this.box(g,x+1.12,h+1.85,z,.10,1.56,.10,steel);beam.rotation.z=-.70;}
  }
  for(const side of [-1,1]){
   this.box(g,side*13,2.62,0,.56,5.24,.56,deck);
   const dir=side;const steps=22;
   for(let i=0;i<steps;i++){
    const z=dir*(1.65+i*.48),y=h+.22-(i+1)*(h+.22)/steps,x=at(z)+side*13;
    this.box(g,x,y-.11,z,1.65,.22,.56,deck);
    for(const dx of [-.84,.84]){this.box(g,x+dx,y+.44,z,.075,.88,.075,steel);this.box(g,x+dx,y+.88,z,.095,.10,.57,steel);}
   }
   const signZ=side*1.51;this.label(g,p,side*5.9,h+.68,signZ,8,1.15,side>0?0:Math.PI);
  }
 }
 compact(g){
  // Batch static repeated boxes by material. This preserves every facade detail
  // while reducing the number of draw calls on phones.
  if(this.mobile96)batchColored126(g,new Set(this.mats.values()),this.colorBatches126);
  const batches=new Map();
  for(const m of g.children)if(!m.isInstancedMesh&&(m.geometry===this.boxGeo||m.geometry===this.treeGeo)&&!m.material.transparent){
   const key=m.geometry.uuid+':'+m.material.uuid;
   if(!batches.has(key))batches.set(key,[]);
   batches.get(key).push(m);
  }
  for(const items of batches.values()){
   if(items.length<2)continue;
   const inst=new THREE.InstancedMesh(items[0].geometry,items[0].material,items.length);
   items.forEach((m,i)=>{m.updateMatrix();inst.setMatrixAt(i,m.matrix);g.remove(m);});
   inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();g.add(inst);
  }
 }
 clear(){
  for(const s of this.signs){s.tex.dispose();s.mat.dispose();s.geom.dispose();}
  this.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
  for(const mat of this.extraMats)mat.dispose();for(const geo of this.extraGeos)geo.dispose();this.extraMats.clear();this.extraGeos.clear();
  this.signs=[];this.items=[];this.root.clear();this.layout=null;
 }
 setAnchor(anchor,direction){
  if(this.layout&&districtContains(this.layout,anchor,24))return false;
  return this.setLayout(makeShyamoliLayout(anchor,direction,undefined,{flyover130:this.flyover130}));
 }
 buildItem57(item){
  if(item.g)return;
  const p=item.p,g=new THREE.Group();g.name=p.en;g.position.set(p.x,0,p.z);this.root.add(g);
  if(p.type==='bridge')this.bridge(g,p);else if(p.type==='park')this.park(g,p);else if(['stadium','market','heritage','museum','terminal','metro','curzon','mosque'].includes(p.type))this.landmark56(g,p);else this.facade(g,p);
  this.compact(g);item.g=g;
 }
 setLayout(layout){
  this.clear();this.layout=layout;
  this.items=layout.places.map(p=>({g:null,p}));
  // Existing single-district layouts build synchronously; route layouts stream
  // distant custom geometry after nearby buildings are ready.
  for(const item of this.items)if(!layout.stream57||Math.abs(item.p.z-layout.anchor)<95+item.p.length/2)this.buildItem57(item);
  this.update(layout.anchor);return true;
 }
 update(z){
  const distance=this.quality==='low'?138:220;
  if(this.layout?.stream57){
   const pending=this.items.filter(({g,p})=>!g&&Math.abs(p.z-z)<distance+55+p.length/2).sort((a,b)=>Math.abs(a.p.z-z)-Math.abs(b.p.z-z));
   for(const item of pending.slice(0,this.mobile96?1:2))this.buildItem57(item);
  }
  for(const {g,p} of this.items)if(g)g.visible=Math.abs(p.z-z)<distance+p.length/2;
 }
 setNight(n){this.night=n;for(const {mat,nightLit} of this.panels.values())mat.emissiveIntensity=nightLit?n*.65:0;}
 dispose(){this.clear();for(const {tx,mat} of this.panels.values()){tx.dispose();mat.dispose();}this.panels.clear();this.planeGeo.dispose();this.boxGeo.dispose();this.treeGeo.dispose();for(const m of this.mats.values())m.dispose();for(const m of this.colorBatches126.values())m.dispose();this.root.removeFromParent();}
}
