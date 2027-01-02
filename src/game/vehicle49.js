import {share125} from './optimization125.js';
import {seatTrafficRider94} from './human45.js';
import * as THREE from 'three';
import {roundedBody45} from './vehicle45.js';
import {reflectiveGlass} from './visual44.js';
import {canvasTex,carpetTex} from './textures.js';
const box=share125(new THREE.BoxGeometry(1,1,1)),sphere=share125(new THREE.SphereGeometry(1,12,8)),cylinder=share125(new THREE.CylinderGeometry(1,1,1,12));
const mats=new Map();
const mat=(color,roughness=.65,metalness=0)=>{const key=[color,roughness,metalness].join();if(!mats.has(key))mats.set(key,share125(new THREE.MeshStandardMaterial({color,roughness,metalness})));return mats.get(key);};
const black=mat(0x1f2629),rubber=mat(0x121517,.95),chrome=mat(0xb2bdc3,.32,.7),white=mat(0xf9f7ee,.33,.12),red=mat(0xc51d2c);
const glass=()=>reflectiveGlass();
function mesh(g,geo,m,x,y,z,w=1,h=1,d=1){const a=new THREE.Mesh(geo,m);a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a;}
const b=(g,m,x,y,z,w,h,d)=>mesh(g,box,m,x,y,z,w,h,d);
const round=(g,m,x,y,z,w,h,d,r=.12)=>mesh(g,roundedBody45(w,h,d,r),m,x,y,z);
function tube(g,m,a,end,r){const v=new THREE.Vector3(...end).sub(new THREE.Vector3(...a));const o=mesh(g,cylinder,m,(a[0]+end[0])/2,(a[1]+end[1])/2,(a[2]+end[2])/2,r,v.length(),r);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
let ambulanceSign,roofMaterial120;
export const rickshawRoof154=()=>roofMaterial120??=share125(new THREE.MeshStandardMaterial({map:carpetTex(),roughness:.75}));const ambulancePlane120=share125(new THREE.PlaneGeometry(1.62,.405));
export function ambulance49(g,wheel){
 round(g,white,0,.92,0,1.88,1.05,4.65,.17);
 round(g,white,0,1.63,.57,1.87,1.62,3.47,.17);
 round(g,white,0,1.12,-1.92,1.82,.32,.85,.12);
 const windshield=b(g,glass(),0,1.56,-1.28,1.63,.88,.055);windshield.rotation.x=-.31;
 b(g,black,0,.72,-2.38,1.48,.30,.06);for(let i=0;i<3;i++)b(g,chrome,0,.63+i*.085,-2.42,1.42,.035,.02);
 b(g,black,0,.43,-2.36,1.77,.17,.13);b(g,black,0,.45,2.37,1.77,.15,.11);
 if(!ambulanceSign){const t=canvasTex('ambulance49-sign',512,128,(c,w,h)=>{c.fillStyle='#f5f3e9';c.fillRect(0,0,w,h);c.fillStyle='#bd1024';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText('AMBULANCE',w/2,43);c.font='bold 38px sans-serif';c.fillText('অ্যাম্বুলেন্স',w/2,93);});ambulanceSign=share125(new THREE.MeshBasicMaterial({map:t}));}
 for(const s of [-1,1]){
  wheel(g,s*.94,.36,-1.5);wheel(g,s*.94,.36,1.49);
  round(g,glass(),s*.94,1.62,-.83,.045,.64,.90,.02);round(g,glass(),s*.943,1.72,.65,.045,.65,1.30,.02);
  b(g,red,s*.95,1.04,.0,.045,.20,4.45);b(g,red,s*.96,1.60,1.54,.04,.58,.16);b(g,red,s*.96,1.60,1.54,.04,.16,.58);
  b(g,chrome,s*.97,1.13,-.57,.06,.05,.23);b(g,black,s*1.05,1.64,-1.24,.18,.20,.21);
  b(g,white,s*.65,.96,-2.39,.39,.24,.06);
  b(g,red,s*.81,1.17,2.36,.16,.46,.06);
  b(g,glass(),s*.43,1.82,2.345,.67,.62,.045);b(g,chrome,s*.43,1.18,2.38,.17,.055,.04);
  const sign=mesh(g,ambulancePlane120,ambulanceSign,s*.954,1.33,.55);sign.rotation.y=s*Math.PI/2;
 }
 b(g,black,0,1.63,2.37,.035,1.53,.025);b(g,red,0,1.01,2.38,1.65,.15,.045);
 g.userData.beacons=[-1,1].map(s=>round(g,new THREE.MeshBasicMaterial({color:0x182035}),s*.42,2.53,-.85,.73,.18,.38,.06));
 b(g,black,0,2.43,-.85,1.65,.07,.40);
 g.userData.realistic49='ambulance';
}
export function bikeBody245(g,wheel,variant,low=false){
 const colors=[0xc42932,0x286589,0x353b42,0xe6b537],paint=mat(colors[variant],.28,.35);g.userData.paint62=colors[variant];
 wheel(g,0,.34,-.70,.34,.115);wheel(g,0,.34,.70,.34,.135);
 tube(g,chrome,[-.10,.33,-.7],[-.10,1.00,-.46],.045);tube(g,chrome,[.10,.33,-.7],[.10,1,-.46],.045);
 tube(g,black,[0,.47,.55],[0,.84,-.28],.065);
 round(g,rubber,0,.53,.05,.29,.33,.45,.09);if(!low)for(let j=0;j<3;j++)b(g,chrome,0,.47+j*.055,.025,.30,.018,.38);
 mesh(g,sphere,paint,0,.83,-.18,.25,.22,.40);
 round(g,black,0,.88,.37,.25,.12,.56,.06);
 mesh(g,sphere,paint,0,.56,-.7,.18,.07,.33);mesh(g,sphere,paint,0,.59,.70,.17,.08,.32);
 tube(g,chrome,[-.22,.43,.12],[-.22,.40,.80],.055);
 b(g,black,0,1.02,-.48,.63,.045,.075);
 for(const s of [-1,1]){tube(g,chrome,[s*.22,1.01,-.48],[s*.32,1.19,-.51],.018);b(g,black,s*.34,1.19,-.51,.15,.085,.06);}
 round(g,white,0,.94,-.66,.29,.19,.10,.06);b(g,red,0,.79,.90,.26,.10,.06);
 if(variant===0){round(g,paint,0,.73,-.47,.46,.38,.42,.10);b(g,low?mat(0xc0d5e5,.26,.18):glass(),0,1.14,-.59,.30,.19,.04);}
 if(variant===1){round(g,paint,0,.65,-.4,.41,.63,.36,.14);round(g,paint,0,.49,.25,.38,.25,.88,.12);}
 if(variant===3)round(g,paint,0,1.07,.69,.49,.45,.45,.08);
 g.userData.bikeVariant=['sport','scooter','commuter','delivery'][variant];
 g.userData.realistic49='motorcycle';
}
export function bike49(g,wheel,person,variant){
 bikeBody245(g,wheel,variant);
 const rider=seatTrafficRider94(person(variant===3?0x315c52:0x42536b,false,{driver72:true}),.16);rider.scale.setScalar(.8);rider.position.set(0,.58,.13);g.add(rider);
 // Helmet with tinted visor; model is an original, non-branded interpretation.
 const helmet=rider.userData.walkParts.head;const shell=mesh(helmet,sphere,mat(0x26313a,.35),0,.082,.016,.116,.090,.111);shell.name='rider helmet shell';
 g.userData.bikeVariant=['sport','scooter','commuter','delivery'][variant];
 g.userData.realistic49='motorcycle';
}
// Both LODs share the same diagonal diamond frame, narrow rims, fork,
 // saddle and handlebars. No painted rectangular engine on a bicycle.
export function bicycleBody245(g,wheel,low=false){
 const frame=mat(0x1986a3,.42,.25);g.userData.paint62=0x1986a3;
 wheel(g,0,.34,-.70,.34,.055);wheel(g,0,.34,.70,.34,.055);
 const A=[0,.35,.13],B=[0,.82,.28],C=[0,.78,-.46],D=[0,.34,.70],E=[0,.34,-.70];
 for(const [a,c] of [[A,B],[B,C],[C,A],[D,A],[D,B]])tube(g,frame,a,c,.029);
 for(const s of [-1,1])tube(g,chrome,[s*.045,.34,-.70],[s*.045,.9,-.47],.018);
 tube(g,chrome,C,[0,.98,-.48],.022);
 b(g,black,0,.98,-.48,.48,.045,.07);b(g,black,0,.85,.27,.19,.065,.23);
 b(g,black,0,.35,.13,.27,.065,.065);
 if(!low){for(const s of [-1,1])b(g,black,s*.14,.35,.13,.09,.038,.13);}
}
export function riderProxy245(g,source,bicycle=false){
 const rider=new THREE.Group(),id=source?.userData.identity??{},shirt=mat(id.shirt??(bicycle?0x587b42:0x42536b)),skin=mat(id.skin??0x98603b),pants=mat(id.pants??0x29323f);
 rider.position.copy(source?.position??new THREE.Vector3(0,bicycle?.52:.58,bicycle?.1:.13));
 rider.rotation.copy(source?.rotation??new THREE.Euler(-.15,0,0));rider.scale.copy(source?.scale??new THREE.Vector3(.8,.8,.8));
 mesh(rider,sphere,shirt,0,.71,0,.18,.26,.115);
 mesh(rider,sphere,bicycle?skin:mat(0x26313a,.35),0,1.12,0,.114,.145,.12);
 if(bicycle)mesh(rider,sphere,mat(id.hair??0x302a26),0,1.205,.02,.109,.062,.111);
 else b(rider,black,0,1.135,-.108,.18,.07,.025);
 for(const s of [-1,1]){
  tube(rider,shirt,[s*.13,.86,0],[s*.20,.71,-.19],.052);
  tube(rider,skin,[s*.20,.71,-.19],[s*.23,.68,-.48],.041);
  tube(rider,pants,[s*.09,.46,0],[s*.14,.34,-.25],.064);
  tube(rider,pants,[s*.14,.34,-.25],[s*.14,.12,.02],.055);
 }
 rider.name='seated rider proxy245';g.add(rider);return rider;
}
export function rickshaw49(g,wheel,person,electric=false){
 const color=[0x0d8158,0x2578ad,0xad233c,0xd5a331][Math.floor(Math.random()*4)];g.userData.paint62=color;const paint=mat(color,.42,.3);
 const roof=rickshawRoof154();
 round(g,paint,0,.54,.25,1.04,.18,1.83,.08);round(g,black,0,.77,.62,.91,.18,.81,.07);
 wheel(g,-.55,.36,.73,.36,.095);wheel(g,.55,.36,.73,.36,.095);wheel(g,0,.36,-.98,.36,.095);
 for(const s of [-1,1]){
  tube(g,chrome,[s*.47,.55,.96],[s*.47,1.88,.96],.036);tube(g,chrome,[s*.47,.55,-.25],[s*.47,1.88,-.25],.036);
  b(g,paint,s*.52,.78,.38,.065,.25,1.08);
 }
 round(g,roof,0,1.89,.35,1.19,.18,1.52,.085);round(g,paint,0,1.28,1.05,1.12,1.04,.15,.07);
 for(let i=0;i<7;i++)mesh(g,sphere,mat(i%2?0xfacc52:0xe43a55),-.45+i*.15,1.25,1.14,.06,.06,.025);
 tube(g,chrome,[0,.42,-.98],[0,1.04,-.62],.045);b(g,black,0,1.04,-.62,.64,.055,.075);
 if(electric){round(g,paint,0,.75,-.55,.57,.40,.68,.1);round(g,white,0,.91,-.88,.31,.18,.08,.04);}
 round(g,black,0,.82,-.42,.45,.12,.39,.055);
 const rider=seatTrafficRider94(person(0x4c785d,false,{driver72:true}),.08);rider.position.set(0,.54,-.42);rider.scale.setScalar(.8);g.add(rider);
 g.userData.realistic49=electric?'electric-rickshaw':'pedal-rickshaw';
}
