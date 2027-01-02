import {share125} from './optimization125.js';
import * as THREE from 'three';
import {roundedBody45} from './vehicle45.js';
import {reflectiveGlass} from './visual44.js';
import {canvasTex} from './textures.js';
const cube=share125(new THREE.BoxGeometry(1,1,1)),torus=share125(new THREE.TorusGeometry(1,.09,6,24,Math.PI));
const mats=new Map();
function mat(c,r=.65,m=0){const k=[c,r,m].join();if(!mats.has(k))mats.set(k,share125(new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m})));return mats.get(k);}
const black=mat(0x22272a,.85),chrome=mat(0xa9b5ba,.27,.65),rubber=mat(0x202025,.94),light=mat(0xe1e9eb,.25,.2);
function mesh(g,geo,m,x,y,z,w=1,h=1,d=1,name=''){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.name=name;g.add(o);return o;}
const b=(g,m,x,y,z,w,h,d,name)=>mesh(g,cube,m,x,y,z,w,h,d,name);
const round=(g,m,x,y,z,w,h,d,r,name)=>mesh(g,roundedBody45(w,h,d,r),m,x,y,z,1,1,1,name);
function beam(g,m,a,z,r){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...z),dir=end.clone().sub(start);const o=b(g,m,...start.add(end).multiplyScalar(.5).toArray(),r,dir.length(),r);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return o;}
// Auto-rickshaw with separate lower body, open safety grille and windshield framing.
export function cng51(g,wheel,person,paint){
 round(g,paint,0,.55,.19,1.32,.38,1.95,.14,'lower body');
 round(g,paint,0,.85,-.73,1.18,.38,.55,.13,'front apron');
 round(g,black,0,1.83,.10,1.37,.19,1.91,.095,'canopy');
 round(g,paint,0,1.15,.94,1.32,1.02,.26,.08,'rear body');
 for(const s of [-1,1]){
  wheel(g,s*.68,.34,.73,.31,.12);
  beam(g,paint,[s*.57,.84,-.91],[s*.59,1.75,-.59],.07);
  beam(g,black,[s*.64,.75,.92],[s*.64,1.78,.92],.06);
  beam(g,paint,[s*.64,.85,-.05],[s*.64,1.77,-.05],.055);
  b(g,paint,s*.65,.91,.38,.065,.27,1.05,'side panel');
  b(g,black,s*.67,1.49,.43,.055,.042,1.0);
  for(let j=0;j<5;j++)b(g,chrome,s*.68,1.32,.03+j*.19,.026,.60,.026,'safety grille');
  b(g,black,s*.79,1.35,-.63,.17,.14,.14,'side mirror');
 }
 wheel(g,0,.34,-1.18,.29,.12);
 round(g,black,0,.58,-1.18,.37,.12,.49,.06,'front mudguard');
 round(g,light,0,.94,-1.04,.42,.22,.095,.04,'headlamp');
 const glass=b(g,reflectiveGlass(),0,1.34,-.76,1.11,.69,.035,'windscreen');glass.rotation.x=.29;
 b(g,chrome,0,1.04,-.89,1.12,.045,.06);b(g,chrome,0,1.67,-.63,1.17,.045,.05);
 b(g,black,0,.76,.57,1.0,.16,.55,'passenger bench');
 b(g,black,0,.99,.84,1.02,.44,.10,'bench back');
 b(g,black,0,.78,-.38,.49,.12,.44,'driver seat cushion');b(g,black,0,.66,-.38,.31,.23,.28,'driver seat support');b(g,black,0,.98,-.12,.49,.32,.09,'driver seat back');const driver=person(0x344b72,false);driver.position.set(0,.56,-.38);driver.scale.setScalar(.68);g.add(driver);
 g.userData.premium51='open-cabin CNG';
}
// Shared surface details use the same box/torus geometry and are bulk-batched by traffic.
export function vehicleFinish51(g,kind){
 if(kind==='car'){
  for(const s of [-1,1]){
   b(g,black,s*.88,.39,0,.04,.08,2.0,'rocker sill');
   b(g,chrome,s*.91,.94,-.33,.035,.026,.24,'front door handle');
   b(g,chrome,s*.91,.94,.74,.035,.026,.24,'rear door handle');
   const arch1=mesh(g,torus,rubber,s*.907,.34,-1.30,.36,.36,.34,'wheel arch');arch1.rotation.y=Math.PI/2;
   const arch2=mesh(g,torus,rubber,s*.907,.34,1.30,.36,.36,.34,'wheel arch');arch2.rotation.y=Math.PI/2;
   b(g,light,s*.64,.79,-2.12,.28,.06,.045,'daytime running lamp');
   b(g,black,s*.62,.47,2.12,.37,.09,.04,'rear diffuser');
  }
  b(g,black,0,.55,-2.15,.96,.115,.035,'lower air intake');
  b(g,chrome,0,.61,-2.18,.91,.018,.025);
  for(const s of [-1,1]){b(g,black,s*.47,.56,-2.19,.10,.105,.03,'intake vent');b(g,chrome,s*.90,.90,.30,.027,.025,1.72,'window sill trim');}
  b(g,light,0,.68,2.17,.36,.13,.025,'rear number plate');
  g.userData.premium51='sedan/SUV trim';
 }
 if(kind==='bus'||kind==='truck'||kind==='ambulance'){
  const z=kind==='bus'?5.09:kind==='truck'?3.84:2.41;
  for(const s of [-1,1]){
   b(g,black,s*(kind==='ambulance'?.78:1.03),.31,z-.26,.30,.34,.045,'mud flap');
   b(g,light,s*(kind==='ambulance'?.63:.93),.52,z,.15,.06,.035,'reflector');
  }
  b(g,black,0,.48,z,.75,.18,.035,'rear bumper insert');
  b(g,light,0,.71,z+.025,.38,.14,.035,'registration plate');
  g.userData.premium51='commercial trim';
 }
 if(kind==='rickshaw'||kind==='erickshaw'&&!g.userData.three154){
  const art=canvasTex('rickshaw51-folk',384,192,(c,w,h)=>{c.fillStyle='#16634f';c.fillRect(0,0,w,h);c.strokeStyle='#f5bf49';c.lineWidth=9;c.strokeRect(9,9,w-18,h-18);for(let j=0;j<3;j++){const x=65+j*126;for(let k=0;k<8;k++){const a=k*Math.PI/4;c.fillStyle=k%2?'#ffae4e':'#e85565';c.beginPath();c.ellipse(x+Math.cos(a)*23,83+Math.sin(a)*23,21,10,a,0,Math.PI*2);c.fill();}c.fillStyle='#ffde7a';c.beginPath();c.arc(x,83,10,0,Math.PI*2);c.fill();}c.fillStyle='#fff0bd';c.font='bold 27px sans-serif';c.textAlign='center';c.fillText('ঢাকা সিটি রাইড',w/2,158);});
  // Independent cached artwork material, not a shared plain white material.
  if(!mats.has('folk51'))mats.set('folk51',share125(new THREE.MeshStandardMaterial({map:art,roughness:.7})));
  mesh(g,cube,mats.get('folk51'),0,1.30,1.147,1.02,.55,.018,'painted folk panel');
  g.userData.premium51='painted rickshaw';
 }
 if(kind==='bike'){
  for(const s of [-1,1])b(g,chrome,s*.15,.48,-.3,.025,.19,.25,'engine guard');
  g.userData.premium51='motorcycle trim';
 }
}

// Extra geometry on the player's traditional rickshaw without replacing its custom paint/roof.
export function playerRickshawFinish51(model){
 const g=model.group;
 for(const s of [-1,1]){
  b(g,rubber,s*.59,.44,.39,.10,.06,.92,'ribbed boarding step');
  for(let i=0;i<6;i++)b(g,chrome,s*.59,.478,.02+i*.14,.10,.012,.025,'step grip');
  b(g,chrome,s*.57,.73,.64,.045,.045,.56,'polished side rail');
  const f=mesh(g,torus,chrome,s*.62,.30,.85,.34,.34,.34,'rear mudguard trim');f.rotation.y=Math.PI/2;
  b(g,light,s*.37,.72,1.22,.12,.06,.035,'rear reflector');
 }
 g.userData.premium51='custom electric rickshaw';
}
