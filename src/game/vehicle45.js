import {share125} from './optimization125.js';
// Original vehicle details; dimensions use the existing collision bounds.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {reflectiveGlass} from './visual44.js';
import {canvasTex} from './textures.js';
const geos=new Map(),mats=new Map();
const material=(color,roughness=.65,metalness=0)=>{const k=[color,roughness,metalness].join(':');if(!mats.has(k))mats.set(k,share125(new THREE.MeshStandardMaterial({color,roughness,metalness})));return mats.get(k);};
const plateGeo=share125(new THREE.PlaneGeometry(1,1)),boxGeo=share125(new THREE.BoxGeometry(1,1,1)),sphere=share125(new THREE.SphereGeometry(1,12,8));
export function roundedBody45(w,h,l,r){const k=[w,h,l,r].join(':');if(!geos.has(k))geos.set(k,share125(new RoundedBoxGeometry(w,h,l,2,r)));return geos.get(k);}
const part=(g,geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o;};
const box=(g,m,x,y,z,w,h,l)=>part(g,boxGeo,m,x,y,z,w,h,l);
const metal=material(0x9aa1a4,.42,.6),black=material(0x262a2c,.83),rubber=material(0x343536,.95);
const lens=(g,color,x,y,z,w,h,d)=>box(g,new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.1,roughness:.25}),x,y,z,w,h,d);
let plates=[];
function plate(g,z,y,width,front=false){
 const n=g.userData.plateVariant??=Math.floor(Math.random()*8);if(!plates[n]){
  const texture=canvasTex('vehicle-plate45-'+n,256,96,(c,w,h)=>{c.fillStyle='#dce5db';c.fillRect(0,0,w,h);c.strokeStyle='#284c3b';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#204a3a';c.textAlign='center';c.font='bold 30px sans-serif';c.fillText('ঢাকা মেট্রো',128,34);c.font='bold 36px sans-serif';c.fillText('গ '+(11+n)+'–'+(3270+n*91),128,76);});
  plates[n]=share125(new THREE.MeshStandardMaterial({map:texture,roughness:.9}));
 }
 const p=part(g,plateGeo,plates[n],0,y,z,width,width*.36,1);if(front)p.rotation.y=Math.PI;
}
export function vehicleDetail45(g,kind,k){
 const rear=kind==='cng'?(g.userData.traditionalCng210?1.14:1.08):kind==='truck'?3.8:k.l/2,front=kind==='cng'?-1.04:kind==='truck'?-3.72:-k.l/2;g.userData.visual45=kind;
 if(['bus','truck','car','cng','ambulance'].includes(kind)){
  const y=kind==='bus'?.98:kind==='truck'?.88:kind==='car'?.75:kind==='ambulance'?.9:.76;
  const tail=[],amber=[];
  for(const s of [-1,1]){
   const x=s*k.w*.36,z=rear+.045;
   tail.push(lens(g,0xcb1719,x,y,z,.22,.105,.035));
   amber.push({side:s,m:lens(g,0xf6a01a,s*k.w*.44,y+.13,z,.11,.075,.035)});
   if(kind==='car'||kind==='bus'||kind==='truck')amber.push({side:s,m:lens(g,0xf6a01a,s*k.w*.43,y+.04,front-.05,.12,.071,.035)});
  }
  plate(g,rear+(kind==='cng'&&g.userData.traditionalCng210 ? .065 : .105),y-.20,kind==='cng'?.34:.46);if(kind==='cng'&&g.userData.traditionalCng210)plate(g,-1.207,.754,.24,true);else plate(g,front-.12,.45,kind==='cng'?.3:.46,true);
  g.userData.trafficLights={tail,amber};
 }
 if(kind==='truck'){
  box(g,reflectiveGlass(),0,1.72,-3.716,1.90,.65,.042);
  box(g,metal,0,1.72,-3.75,.045,.67,.03);
  for(const s of [-1,1]){
   box(g,reflectiveGlass(),s*1.166,1.72,-2.72,.036,.62,1.12);
   box(g,metal,s*1.25,1.80,-3.15,.24,.08,.08);
   box(g,black,s*1.4,1.81,-3.15,.09,.3,.18);
   if(!g.userData.medicine117)for(let i=0;i<7;i++)box(g,material(0x96958a),s*1.214,1.6,-.89+i*.69,.045,2.27,.055);
   else for(const z of [-1.34,3.73])box(g,metal,s*1.215,1.6,z,.04,2.27,.055);
   box(g,black,s*1.10,.58,1.0,.16,.14,3.9);
   box(g,rubber,s*.98,.28,3.45,.38,.42,.055);
  }
  box(g,black,0,.73,-3.74,1.56,.34,.055);
  for(let i=0;i<4;i++)box(g,metal,0,.62+i*.07,-3.78,1.48,.026,.02);
  if(!g.userData.medicine117)box(g,metal,0,1.67,3.82,.07,2.17,.04);
  for(const s of [-1,1]){box(g,metal,s*(g.userData.medicine117?1.06:.55),1.68,3.84,.065,2.18,.045);box(g,black,s*.39,1.08,3.86,.24,.06,.04);}
 }
 if(kind==='bus'){
  for(const s of [-1,1]){
   box(g,black,s*1.266,.74,.8,.03,.1,5.4);
   for(let i=0;i<3;i++){box(g,metal,s*1.272,.93,-.9+i*1.43,.045,.028,1.27);box(g,black,s*1.286,1.1,-.9+i*1.43,.045,.044,.18);}
   box(g,black,s*1.42,2.19,-4.56,.11,.32,.28);
  }
  box(g,black,0,1.25,5.04,1.46,.31,.045);for(let i=0;i<4;i++)box(g,metal,0,1.14+i*.069,5.07,1.39,.018,.026);
  for(const s of [-1,1]){const w=box(g,black,s*.48,1.78,-5.09,.035,.48,.025);w.rotation.z=-s*.43;}
  box(g,metal,0,3.17,1.35,1.30,.18,.94);
 }
 if(kind==='car'){
  for(let i=0;i<3;i++)box(g,metal,0,.63+i*.052,-2.14,.79,.016,.015);
  for(const s of [-1,1]){
   box(g,black,s*.91,.49,.0,.035,.09,2.3);
   box(g,black,s*.91,.78,.52,.02,.31,.016);
   box(g,black,s*.91,.78,-.66,.02,.31,.016);
   box(g,metal,s*.56,.88,2.11,.35,.028,.04);
  }
 }
 if(kind==='cng'&&!g.userData.three154){
  const w=box(g,black,-.19,1.34,-.879,.023,.40,.024);w.rotation.z=.37;w.rotation.x=.29;
  for(const s of [-1,1]){box(g,metal,s*.70,.85,.06,.035,.05,1.69);box(g,black,s*.72,1.31,-.68,.15,.14,.15);}
  box(g,material(0x20392d),0,1.37,1.085,1.03,.39,.035);
  for(let i=0;i<6;i++)box(g,metal,-.42+i*.168,1.37,1.11,.022,.39,.025);
 }
 if(kind==='bike'||kind==='bicycle'){
  const fork=box(g,metal,0,.59,-.61,.06,.64,.055);fork.rotation.x=.2;
  box(g,black,0,.88,.15,.22,.075,.4);box(g,metal,0,.89,-.6,.58,.052,.07);
  if(kind==='bike'){part(g,sphere,material(0x25363d,.35,.3),0,.81,-.19,.22,.15,.33);part(g,sphere,material(0x30333b),0,.63,.75,.13,.07,.13);box(g,metal,-.22,.39,.38,.09,.1,.68);}
  box(g,material(0xe6e1c9),0,.8,-.76,.16,.10,.04);box(g,material(0xc52b2d),0,.71,.85,.13,.075,.035);
 }
 if(kind==='rickshaw'){
  box(g,material(0x533a27),0,.76,.54,.78,.12,.69);
  for(const s of [-1,1]){box(g,metal,s*.49,1.14,.54,.04,.68,.04);box(g,metal,s*.43,.40,.18,.04,.045,1.5);}
  box(g,material(0xb33432),0,.69,1.12,.88,.24,.035);
  for(let i=0;i<7;i++)part(g,sphere,material(i%2?0xe7c73d:0x50a16c),-.36+i*.12,.7,1.15,.041,.043,.013);
 }
}
export function signalTraffic45(g,braking,lane,clock){
 const l=g.userData.trafficLights;if(!l)return;
 l.tail.forEach(m=>m.material.emissiveIntensity=braking?1.55:.15);
 l.amber.forEach(({side,m})=>m.material.emissiveIntensity=side===lane&&Math.floor(clock*3)%2===0?2:.06);
}

export function disposeVehicleDetail45(g){const l=g.userData.trafficLights;if(!l)return;for(const m of [...l.tail,...l.amber.map(a=>a.m)])m.material.dispose();}
