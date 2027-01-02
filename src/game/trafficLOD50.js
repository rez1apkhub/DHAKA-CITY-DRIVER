import {carShell245,openWheel245,bakeTwoWheel245} from './vehicleShape245.js';
import {bikeBody245,bicycleBody245,riderProxy245} from './vehicle49.js';
import {compactCng217} from './compactCng217.js';
import {rickshawRoof154} from './vehicle49.js';
import {threeDesign154,THREE_WHEELS154} from '../core/threeFleet154.js';
import {applyThreeArt154,buildCngProxy210} from './threeWheeler154.js';
import {applyBusPaint153} from './busLivery153.js';
import {busDesign153} from '../core/fleet153.js';
import {mergeProxyPaint129} from './optimization129.js';
import {share125} from './optimization125.js';
import * as THREE from 'three';
import {batchStaticChildren} from './batching50.js';
import {freezeStatic100} from './static100.js';
const box=share125(new THREE.BoxGeometry(1,1,1)),tyre=share125(new THREE.CylinderGeometry(.5,.5,1,10));
const dark=share125(new THREE.MeshStandardMaterial({color:0x222a2d,roughness:.88})),glass=share125(new THREE.MeshStandardMaterial({color:0x394f5a,roughness:.4})),rubber=share125(new THREE.MeshStandardMaterial({color:0x111315,roughness:1}));
const palette=new Map(),paintMats129=new Set();
const labels122=new WeakMap(),labelPlane122=share125(new THREE.PlaneGeometry(1,1));
export function registerVehicleLabel122(g,mat){labels122.set(g,mat);}
function paint(c){if(!palette.has(c)){const m=share125(new THREE.MeshStandardMaterial({color:c,roughness:.65}));palette.set(c,m);paintMats129.add(m);}return palette.get(c);}
function part(g,m,x,y,z,w,h,l,geo=box){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,l);g.add(o);return o;}
export function simpleVehicle50(g,kind,compact=false){
 const simple=new THREE.Group();simple.name='traffic-proxy50';const {w=1.3,l=2.6}=g.userData;
 const big=kind==='bus'||kind==='truck',car=kind==='car',cng=kind==='cng',rick=kind==='rickshaw'||kind==='erickshaw',bike=kind==='bike'||kind==='bicycle';
 const main=g.userData.paint62??(kind==='cng'?0x148447:g.userData.busStyle?.[1]??(rick?0xb84d50:0x697e8b));
 const c=paint(main);
 // Low-cost silhouettes keep the same vehicle dimensions and paint.
 const pale=paint(0xe8e5d4),red=paint(0xb5222a),metal=paint(0x929a99);
 if(g.userData.three154&&kind==='cng'){buildCngProxy210(simple,threeDesign154(kind,g.userData.three154),paint);}
 else if(g.userData.three154){
  const d=threeDesign154(kind,g.userData.three154),top=paint(d.roof),trim=paint(d.trim),seat=paint(d.seat),cng=kind==="cng",covered=d.style==="covered";
  part(simple,c,0,.51,.15,cng?1.27:1.20,.32,1.98);
  part(simple,c,0,.79,-.78,cng?1.13:covered?1.05:.72,.44,.52);
  part(simple,top,0,cng?1.84:1.91,.14,cng?1.35:1.28,cng?.21:.19,cng?1.96:1.83);
  part(simple,c,0,1.08,cng?1.005:1.055,cng?1.24:1.19,cng?.96:.75,.23);
  if(cng||covered){const ws=part(simple,glass,0,cng?1.34:1.38,-.87,cng?1.04:.96,.69,.035);ws.rotation.x=.38;}
  for(const side of [-1,1]){
   part(simple,c,side*(cng?.631:.608),cng?.91:.75,.43,.043,cng?.31:.24,1.06);
   part(simple,trim,side*(cng?.656:.634),cng?1.06:.87,.43,.024,.035,1.08);
   for(const z of [-.67,.96])part(simple,cng?dark:trim,side*.55,1.27,z,.055,1.08,.055);
   if(cng)for(const z of [.1,.32,.54,.76])part(simple,metal,side*.647,1.3,z,.025,.37,.025);
   else if(covered)part(simple,top,side*.613,1.72,.45,.04,.20,1.00);
   if(!cng)part(simple,red,side*.41,.79,1.19,.16,.12,.06);
  }
  part(simple,seat,0,.76,.57,.99,.16,.53);part(simple,dark,0,1.22,-.35,.32,.72,.27);
  part(simple,pale,0,.91,-1.067,.36,.16,.07);applyThreeArt154(simple,d);
 }else if(bike){
  const wheel=(root,x,y,z,r,width)=>openWheel245(root,x,y,z,r,width,true);
  if(kind==='bicycle')bicycleBody245(simple,wheel,true);
  else bikeBody245(simple,wheel,Math.max(0,['sport','scooter','commuter','delivery'].indexOf(g.userData.bikeVariant)),true);
  const rider=riderProxy245(simple,g.getObjectByName('seated traffic rider'),kind==='bicycle');batchStaticChildren(rider);
 }
 else if(rick){part(simple,c,0,.54,.25,1.04,.18,1.83);part(simple,g.userData.realistic49==='pedal-rickshaw'?rickshawRoof154():c,0,1.89,.35,1.19,.18,1.52);part(simple,c,0,1.28,1.05,1.12,1.04,.15);part(simple,dark,0,1.10,-.42,.37,.85,.35);for(const x of [-.47,.47])for(const z of [-.25,.96])part(simple,metal,x,1.22,z,.055,1.34,.055);}
 else if(cng){part(simple,c,0,.85,0,w,.95,l*.89);part(simple,glass,0,1.42,-l*.43,w*.85,.55,.06);part(simple,dark,0,1.82,0,w,.14,l*.69);for(const x of [-w*.47,w*.47])part(simple,dark,x,1.38,.14,.065,.68,l*.57);}
 else if(kind==='truck'){
  part(simple,c,0,1.3,-2.7,w*.96,1.8,2);
  part(simple,paint(g.userData.cargoPaint153??main),0,1.7,1.2,w,2.4,5.2);
  if(g.userData.truckStyle153==='vaccine'){part(simple,pale,0,2.82,-1.62,1.76,.53,.42);part(simple,dark,0,2.78,-1.85,1.35,.19,.04);}
  part(simple,glass,0,1.72,-3.716,w*.82,.62,.045);part(simple,dark,0,.45,0,w*.9,.18,l*.93);
 }
 else if(kind==='bus'){
  part(simple,c,0,1.63,0,w,2.55,l);part(simple,glass,0,2.15,0,w*1.008,.66,l*.91);part(simple,glass,0,2.12,-l*.505,w*.87,.67,.04);
  const stripe=paint(g.userData.busStyle?.[2]??0xd2d7cc);
  for(const side of [-1,1]){if(!g.userData.fleetDesign153)part(simple,stripe,side*w*.505,1.46,0,.035,.19,l*.93);for(const q of [-.32,-.16,0,.16,.32])part(simple,pale,side*w*.515,2.15,q*l,.035,.66,.045);}
  if(g.userData.fleetDesign153){applyBusPaint153(simple,g.userData.busStyle,true);const d=busDesign153(g.userData.busStyle);part(simple,paint(d.roof),0,2.98,0,w*.94,.16,l*.98);}
  if(g.userData.busStyle?.[0]==='BRTC DOUBLE DECKER'){part(simple,c,0,3.65,0,w,1.25,l*.98);part(simple,glass,0,3.79,0,w*1.008,.63,l*.92);}
 }
 else if(car){
  const suv=!!g.userData.suv62,shell=carShell245(1.8,suv,false),cabin=carShell245(1.55,suv,true);
  const nearBody=g.children.find(o=>o.geometry===shell),nearCabin=g.children.find(o=>o.geometry===cabin);
  const body=part(simple,nearBody?.material??c,0,0,0,1,1,1,shell);body.name='matching-car-shell245';
  const glazing=part(simple,nearCabin?.material??glass,0,0,0,1,1,1,cabin);glazing.name='matching-car-cabin245';
  part(simple,nearBody?.material??c,0,suv?1.77:1.52,.25,1.45,.075,1.05);
  for(const side of [-1,1]){
   part(simple,nearBody?.material??c,side*.79,suv?1.35:1.24,.05,.045,suv?.76:.53,.065);
   part(simple,nearBody?.material??c,side*.98,1.12,-.75,.17,.12,.21);
   part(simple,pale,side*.60,.70,-2.10,.30,.12,.05);part(simple,red,side*.60,.70,2.10,.30,.12,.05);
  }
  part(simple,dark,0,.42,-2.08,1.65,.12,.12);part(simple,dark,0,.64,2.09,1.42,.11,.045);
  part(simple,pale,0,.68,2.17,.36,.13,.025);
 }else {part(simple,c,0,.77,0,w,.69,l);part(simple,glass,0,1.23,-l*.02,w*.80,.43,l*.49);part(simple,c,0,1.47,-l*.025,w*.78,.09,l*.43);part(simple,dark,0,.48,0,w*.92,.13,l*1.01);}
 if(!car&&!bike&&!rick&&!g.userData.three154){for(const side of [-1,1]){part(simple,pale,side*w*.34,.79,-l*.502,w*.19,.11,.035);part(simple,red,side*w*.34,.79,l*.502,w*.19,.11,.035);}}
 if(car&&g.userData.fleetCar160)part(simple,paint(0x14a66e),0,.58,l*.514,.46,.15,.045);
 const label=labels122.get(g);
 if(label&&(kind==='bus'||kind==='truck')){
  const bus=kind==='bus',y=bus?1.38:1.85;
  for(const side of [-1,1]){const sign=part(simple,label,side*(w*.505+.012),y,bus?.12:1.2,bus?l*.48:l*.61,bus?.49:1.15,1,labelPlane122);sign.rotation.y=side*Math.PI/2;sign.name='retained side name122';}
  const rear=part(simple,label,0,bus?2.79:1.85,bus?l*.505+.035:3.83,w*.79,bus?.35:.58,1,labelPlane122);rear.name='retained rear name122';
  if(bus){const front=part(simple,label,0,2.72,-l*.505-.035,w*.79,.35,1,labelPlane122);front.rotation.y=Math.PI;}
 }
 const radius=big?.43:.30;
 const cngWheels217=[];
 if(THREE_WHEELS154[kind]){for(const [x,y,z,r,wheelWidth] of THREE_WHEELS154[kind]){const q=part(simple,rubber,x,y,z,r*2,wheelWidth,r*2,tyre);q.rotation.z=Math.PI/2;q.name='three-wheeler tyre154';if(cng)cngWheels217.push(q);}}
 else if(!bike){
  const wheels=g.userData.wheels?.length?g.userData.wheels.map(({axle,r,width})=>[axle.position.x,axle.position.y,axle.position.z,r,width??.22]):[-l*.32,l*.31].flatMap(z=>[-w*.45,w*.45].map(x=>[x,radius,z,radius,.18]));
  for(const [x,y,z,r,ww] of wheels){
   const q=part(simple,rubber,x,y,z,r*2,ww,r*2,tyre);q.rotation.z=Math.PI/2;q.name='matched-tyre245';
   if(car){const rim=part(simple,metal,x+Math.sign(x)*(ww*.5+.007),y,z,r*1.2,.015,r*1.2,tyre);rim.rotation.z=Math.PI/2;}
  }
 }
 // Preserve first painted body for existing color metadata/tests; batch other repeated pieces.
 if(bike)bakeTwoWheel245(simple);else if(compact)mergeProxyPaint129(simple,m=>paintMats129.has(m));
 batchStaticChildren(simple,new Set([simple.children[0],...(simple.userData.headlamps210??[]),...cngWheels217,...simple.children.filter(o=>o.name?.endsWith('mudguard210'))]));if(cng&&g.userData.three154)compactCng217(simple,null,cngWheels217);freezeStatic100(simple);
 return simple;
}
export function updateTrafficLOD50(g,kind,distance,quality='medium',compact=false,scale=1){
 if(kind==='ambulance'||kind==='police')return;
 const threshold=compact&&scale<.40?(scale<.32?22:29):({low:39,medium:62,high:88,ultra:115}[quality]??62);
 const far=distance>threshold+(g.userData.far50?-8:8);
 if(far===!!g.userData.far50)return;
 if(far){
  if(!g.userData.proxy50){g.userData.full50=g.children.slice();g.userData.proxy50=simpleVehicle50(g,kind,compact);}
  // Detach expensive subtrees: Three still visits invisible children during world-matrix updates.
  g.remove(...g.userData.full50);g.add(g.userData.proxy50);g.userData.proxy50.visible=true;
 }else if(g.userData.proxy50){g.remove(g.userData.proxy50);g.userData.proxy50.visible=false;if(g.userData.full50.length)g.add(...g.userData.full50);}
 g.userData.far50=far;
}
