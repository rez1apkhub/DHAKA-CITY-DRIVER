import {traditionalCng210} from './traditionalCng210.js';
import * as THREE from 'three';
import {share125} from './optimization125.js';
import {roundedBody45} from './vehicle45.js';
import {canvasTex} from './textures.js';
import {seatTrafficRider94} from './human45.js';
import {THREE_WHEELS154} from '../core/threeFleet154.js';

// Same bounded geometries and materials reused by every actor; no external models.
const box=share125(new THREE.BoxGeometry(1,1,1)),plane=share125(new THREE.PlaneGeometry(1,1));
const mats=new Map(),arts=new Map();
const mat=(color,roughness=.66,metalness=.12)=>{const k=[color,roughness,metalness].join(':');if(!mats.has(k))mats.set(k,share125(new THREE.MeshStandardMaterial({color,roughness,metalness})));return mats.get(k);};
const black=mat(0x262b2b,.9),rubber=mat(0x202224,.95),silver=mat(0xb4c1c2,.37,.64),darkMetal=mat(0x455150,.55,.36),cream=mat(0xfff2cf,.30),tail=mat(0xb9252d,.45),amber=mat(0xe9a62c,.40);
const glass=share125(new THREE.MeshStandardMaterial({color:0x94b5ba,roughness:.28,metalness:.08,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide}));
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function mesh(g,geo,m,x,y,z,w=1,h=1,l=1,name=''){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,l);o.name=name;g.add(o);return o;}
const b=(g,m,x,y,z,w,h,l,name)=>mesh(g,box,m,x,y,z,w,h,l,name);
const r=(g,m,x,y,z,w,h,l,rad,name)=>mesh(g,roundedBody45(w,h,l,rad),m,x,y,z,1,1,1,name);
function beam(g,m,a,end,t,name){const u=new THREE.Vector3(...a),v=new THREE.Vector3(...end),dir=v.clone().sub(u);const o=b(g,m,...u.add(v).multiplyScalar(.5).toArray(),t,dir.length(),t,name);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return o;}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
// Original artwork, not sampled from photographs. A small, fixed atlas per model.
export function artMaterial154(d,personal=false){
 const key=d.id+(personal?"-personal194":"");if(!arts.has(key)){
  const tex=canvasTex('three154-'+key,256,128,(c,w,h)=>{
   if(!personal){c.fillStyle=hex(d.paint);c.fillRect(0,0,w,h);}else c.clearRect(0,0,w,h);
   c.fillStyle=hex(d.trim);c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8);
   if(d.kind==='erickshaw'){
    for(const x of [26,230]){
     for(let i=0;i<6;i++){const a=i*Math.PI/3;ellipse(c,x+Math.cos(a)*12,64+Math.sin(a)*12,7,7,i%2?'#f4bd3a':'#d84a48');}
     ellipse(c,x,64,5,5,'#fff0b7');
    }
    c.fillStyle='#fff5d7';c.fillRect(48,25,160,3);
   }else{
    c.fillStyle='#c7e1bb';c.fillRect(12,20,232,4);c.fillRect(12,104,232,3);
   }
   c.fillStyle='#fdf4d2';c.font='bold 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(d.label,w/2,h*.52,d.kind==='cng'?220:164);
  });
  arts.set(key,share125(new THREE.MeshStandardMaterial({map:tex,roughness:.72,metalness:0,...(personal?{transparent:true,alphaTest:.45}: {})})));
 }
 return arts.get(key);
}
export function applyThreeArt154(g,d,personal=false){
 const a=artMaterial154(d,personal),cng=d.kind==='cng';
 for(const s of [-1,1]){const sign=mesh(g,plane,a,s*(cng?.632:.634),cng?.88:.762,cng?.88:.43,cng?.26:.68,cng?.14:.24,1,'three-wheeler side artwork154');sign.rotation.y=s*Math.PI/2;}
 mesh(g,plane,a,0,cng?.965:1.17,cng?1.146:1.187,cng?.58:.87,cng?.125:.38,1,'three-wheeler rear artwork154');
 return a;
}
let canopy183,window183,lens183;
function finishes183(){
 if(!canopy183){
  const tex=canvasTex('cng-canopy183',128,128,(c,w,h)=>{
   c.fillStyle='#303432';c.fillRect(0,0,w,h);for(let i=0;i<32;i++){c.fillStyle=i%2?'#373a37':'#292d2b';c.fillRect(0,i*4,w,1);}
   c.fillStyle='#4b4e49';for(const x of [7,120])c.fillRect(x,0,2,h);
  });
  canopy183=share125(new THREE.MeshStandardMaterial({map:tex,roughness:.92}));
  const wt=canvasTex('cng-rear-glass183',256,96,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#51676b');g.addColorStop(.45,'#263e43');g.addColorStop(1,'#15252b');c.fillStyle=g;c.fillRect(0,0,w,h);
   c.fillStyle='#a0b0ab26';c.beginPath();c.moveTo(18,0);c.lineTo(99,0);c.lineTo(182,h);c.lineTo(101,h);c.closePath();c.fill();c.strokeStyle='#17272a';c.lineWidth=7;c.strokeRect(4,4,w-8,h-8);
  });
  window183=share125(new THREE.MeshStandardMaterial({map:wt,roughness:.32,metalness:.12}));
  const lt=canvasTex('cng-headlamp-lens183',128,64,(c,w,h)=>{
   c.fillStyle='#727b77';c.fillRect(0,0,w,h);c.fillStyle='#f7f1d9';c.fillRect(5,5,w-10,h-10);
   const g=c.createLinearGradient(0,5,0,h-5);g.addColorStop(0,'#f9f8ed');g.addColorStop(.46,'#e9e0be');g.addColorStop(1,'#8d9288');c.fillStyle=g;c.fillRect(8,8,w-16,h-16);c.strokeStyle='#c6c6b5';c.lineWidth=1.4;
   for(let x=12;x<w-8;x+=7){c.beginPath();c.moveTo(x,9);c.lineTo(x,h-9);c.stroke();}
  });
  lens183=share125(new THREE.MeshStandardMaterial({map:lt,emissiveMap:lt,emissive:0xffe5b5,emissiveIntensity:.08,roughness:.34}));
 }
 return {canopy:canopy183,window:window183,lens:lens183};
}
// A per-player material clone: turning on the CNG light cannot change
// the headlights of other CNGs that share visual assets.
export function bindThreePlayerLights183(g){
 const lamps=g.userData.headlamps210??[g.getObjectByName('headlamp-lens183')].filter(Boolean);if(!lamps.length)return ()=>{};
 const local=lamps[0].material.clone();for(const lamp of lamps)lamp.material=local;
 const tail=g.userData.trafficLights?.tail??[];
 return on=>{local.emissiveIntensity=on?1.22:.08;for(const m of tail)m.material.emissiveIntensity=on?.72:.15;};
}
function windscreen(g,paint,wide,bottom,top){
 const [y0,z0]=bottom,[y1,z1]=top,dy=y1-y0,dz=z1-z0,len=Math.hypot(dy,dz),angle=Math.atan2(dz,dy);
 const w=mesh(g,plane,glass,0,(y0+y1)/2,(z0+z1)/2,wide,len,1,'windscreen');w.rotation.x=angle;
 for(const s of [-1,1])beam(g,paint,[s*wide/2,y0,z0],[s*wide/2,y1,z1],.055,'windscreen frame');
 b(g,paint,0,y0,z0,wide+.055,.055,.055,'windscreen sill');b(g,paint,0,y1,z1,wide+.055,.055,.055,'windscreen header');
 const blade=b(g,black,-.19,y0+dy*.37,z0+dz*.37-.010,.022,len*.63,.021,'windscreen wiper');blade.rotation.set(angle,0,.44);
}
function driverAndSeats(g,person,d,seat){
 // Bench top 0.84m, matching the purchased CNG passenger anchor.
 r(g,seat,0,.76,.57,.99,.16,.53,.055,'passenger bench');
 r(g,seat,0,1.02,.84,1.01,.39,.115,.047,'passenger backrest');
 b(g,black,0,.62,.57,.76,.17,.41,'bench base');
 r(g,seat,0,.76,-.35,.45,.16,.41,.05,'driver seat cushion');
 b(g,black,0,.61,-.35,.32,.18,.28,'driver seat pedestal');
 const driver=seatTrafficRider94(person(0x344f64,false,{driver72:true,style:'shirt'}),.04);
 driver.scale.setScalar(.68);driver.position.set(0,.84-.43*.68,-.35);g.add(driver);
 // Fit handlebar to the actual posed hands rather than guessing a floating grip.
 driver.updateMatrixWorld(true);const hands=driver.userData.walkParts?.hands72??[];
 const grips=hands.map(h=>g.worldToLocal(h.getWorldPosition(new THREE.Vector3())));
 if(grips.length===2){
  const [a,z]=grips;beam(g,black,a.toArray(),z.toArray(),.048,'handlebar');const mid=a.clone().add(z).multiplyScalar(.5);
  beam(g,darkMetal,[0,.53,-.74],mid.toArray(),.045,'steering column');
 }else b(g,black,0,1.0,-.65,.54,.055,.08,'handlebar');
 return driver;
}
export function cngMaterials210(d,compact=false){
 const f=finishes183(),paint=mat(d.paint,.40,.20),seat=mat(d.seat,.82,0);
 return {paint,seat,canopy:f.canopy,window:f.window,lens:f.lens,black,rubber,silver,darkMetal,cream,amber,glass:compact?mat(0x3b555d,.42,.08):glass};
}
export function buildCngProxy210(g,d,palette){
 const m=cngMaterials210(d,true);
 if(palette)for(const key of ["paint","seat","black","rubber","silver","darkMetal","cream","amber","glass"])m[key]=palette(m[key].color.getHex());
 traditionalCng210(g,m,true);
 b(g,m.seat,0,.76,.57,.99,.16,.53,'passenger bench');
 b(g,m.black,0,1.22,-.35,.32,.68,.27,'driver silhouette');
 // Retain rear lamps and art in the distance silhouette.
 for(const side of [-1,1]){b(g,palette?palette(tail.color.getHex()):tail,side*.43,.78,1.153,.18,.10,.04,'rear tail lamp');b(g,m.amber,side*.54,.89,1.154,.10,.07,.035,'rear indicator');}
 applyThreeArt154(g,d);return g;
}
export function buildThree154(g,wheel,person,d,personal=false){
 const cng=d.kind==='cng',covered=d.style==='covered',paint=mat(d.paint,.43,.23),roof=mat(d.roof,.91,.02),trim=mat(d.trim,.54,.17),seat=mat(d.seat,.82,0);
 g.userData.three154=d.id;g.userData.paint62=d.paint;g.userData.roof154=d.roof;
 g.userData.realistic49=cng?'cng':'electric-rickshaw';g.userData.premium51=cng?'enclosed Dhaka CNG':'electric auto folk trim';
 for(const [x,y,z,rad,width] of THREE_WHEELS154[d.kind])wheel(g,x,y,z,rad,width);
 if(cng){
  const m=cngMaterials210(d);
  traditionalCng210(g,m,false);
  driverAndSeats(g,person,d,m.seat);
  applyThreeArt154(g,d,personal);
  if(personal)g.personalSource194={body:m.paint,roof:m.canopy,seat:m.seat,trim:[silver]};
  return g;
 }
 // Compact lower shell, real footwell, rounded apron and protected wheel arch.
 r(g,paint,0,.51,.15,cng?1.27:1.20,.32,1.98,.09,'lower body');
 b(g,rubber,0,.64,-.30,cng?1.13:1.06,.055,1.08,'rubber floor');
 r(g,paint,0,.79,-.78,cng?1.13:covered?1.05:.72,.44,.52,.12,'front apron');
 r(g,cng?paint:roof,0,.59,-1.03,.37,.13,.46,.062,'front mudguard');
 r(g,cng?finishes183().canopy:roof,0,cng?1.84:1.91,.14,cng?1.35:1.28,cng?.21:.19,cng?1.96:1.83,.093,'canopy');
 // Cloth valance, bright edge trim and rear engine/battery cover.
 for(const s of [-1,1]){
  b(g,cng?black:trim,s*(cng?.656:.625),cng?1.74:1.81,.15,.036,.085,cng?1.85:1.72,'canopy edge');
  r(g,paint,s*(cng?.60:.56),.66,.76,.18,.17,.61,.075,'rear mudguard');
  b(g,black,s*(cng?.65:.61),.52,.16,.075,.055,1.45,'boarding step');
  beam(g,cng?black:paint,[s*.55,.64,.96],[s*.55,cng?1.75:1.82,.96],.056,'rear support');
  beam(g,cng?paint:trim,[s*.56,.66,-.10],[s*.56,cng?1.75:1.82,-.10],.054,'cabin support');
  b(g,paint,s*(cng?.631:.608),cng?.91:.75,.43,.043,cng?.31:.24,1.06,'side panel');
  b(g,trim,s*(cng?.656:.634),cng?1.06:.87,.43,.024,.035,1.08,'side trim');
  b(g,silver,s*(cng?.65:.62),1.02,.08,.035,.035,.16,'door handle');
  if(cng){
   // Curved fabric rear quarter; close the upper rear cabin without erasing
   // the passenger entry opening. Painted panel shares original custom paint.
   r(g,finishes183().canopy,s*.607,1.56,.88,.075,.35,.34,.034,'CNG canvas rear quarter203');
   r(g,paint,s*.639,.94,.77,.055,.40,.39,.025,'CNG rear quarter panel203');
   b(g,black,s*.65,1.67,.43,.045,.07,1.0,'CNG canopy seam203');
   // Open forward cab, framed passenger safety grille only.
   b(g,black,s*.642,1.49,.45,.042,.045,.94,'grille upper rail');
   b(g,black,s*.642,1.12,.45,.042,.045,.94,'grille lower rail');
   for(let i=0;i<(d.style==='grille'?6:4);i++)b(g,darkMetal,s*.647,1.30,.05+i*(d.style==='grille'?.158:.24),.025,.37,.025,'safety grille');
  }else if(covered){
   // Covered auto uses a shallow upper curtain strip, not a solid passenger wall.
   b(g,roof,s*.613,1.72,.45,.04,.20,1.00,'canopy side curtain');
  }else{
   b(g,trim,s*.625,1.60,.44,.028,.035,.97,'open cabin rail');
  }
  beam(g,darkMetal,[s*.47,1.29,-.80],[s*.66,1.46,-.72],.034,'mirror stalk');
  r(g,black,s*.69,1.48,-.73,.14,.15,.10,.035,'side mirror');
  b(g,silver,s*.69,1.48,-.669,.11,.115,.018,'mirror glass');
 }
 if(cng){
  r(g,paint,0,1.08,1.005,1.24,.96,.23,.07,'rear body');
  r(g,paint,0,.85,-.96,1.18,.47,.22,.105,'rounded CNG nose203');
  r(g,black,0,.70,-1.084,.30,.20,.025,.012,'CNG front air intake203');
  b(g,finishes183().window,0,1.46,1.127,1.01,.30,.024,'rear window');
  for(let i=0;i<4;i++)b(g,darkMetal,0,.62+i*.050,1.127,.70,.021,.022,'engine louvre');
  windscreen(g,paint,1.04,[1.01,-1.0],[1.67,-.72]);
  r(g,cream,0,.91,-1.067,.40,.19,.074,.039,'headlamp');
  const lens=mesh(g,plane,finishes183().lens,0,.91,-1.106,.34,.14,1,'headlamp-lens183');lens.rotation.y=Math.PI;
  b(g,silver,0,.59,-1.10,.87,.046,.045,'front bumper trim');
  for(const side of [-1,1])r(g,amber,side*.43,.84,-1.085,.15,.105,.035,.018,'CNG front indicator203');
  r(g,black,0,.53,1.12,.91,.095,.07,.025,'rear bumper183');
 }else{
  r(g,paint,0,1.08,1.055,1.19,.75,.23,.065,'rear battery body');
  b(g,trim,0,1.47,1.173,1.15,.055,.027,'rear decorative rail');
  if(covered){
   windscreen(g,trim,.96,[1.00,-1.0],[1.76,-.69]);
   r(g,cream,0,.89,-1.066,.37,.19,.075,.044,'headlamp');
   b(g,trim,0,.98,-1.052,.77,.036,.029,'front accent');
  }else{
   for(const s of [-1,1])beam(g,paint,[s*.51,.79,-.68],[s*.52,1.82,-.68],.055,'front roof support');
   b(g,trim,0,1.79,-.68,1.08,.085,.08,'open canopy header');
   r(g,cream,0,.90,-1.068,.30,.19,.08,.035,'headlamp');
   for(const s of [-1,1])r(g,amber,s*.24,.87,-1.055,.12,.10,.07,.026,'front indicator');
  }
  for(const s of [-1,1])r(g,tail,s*.41,.79,1.19,.16,.12,.06,.025,'rear tail lamp');
  b(g,darkMetal,0,.62,1.178,.84,.085,.07,'rear bumper');
 }
 driverAndSeats(g,person,d,seat);
 applyThreeArt154(g,d,personal);
 if(personal)g.personalSource194={body:paint,roof:cng?finishes183().canopy:roof,seat,trim:[trim,silver]};
 return g;
}
