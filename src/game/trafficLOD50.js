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
 if(bike){part(simple,c,0,.7,0,.32,.45,l*.64);part(simple,dark,0,1.22,.12,.34,.70,.28);part(simple,metal,0,.55,-l*.31,.10,.65,.10);}
 else if(rick){part(simple,c,0,.64,.30,w,.22,l*.65);part(simple,c,0,1.73,.38,w,.2,l*.66);part(simple,c,0,1.20,l*.39,w,.95,.15);part(simple,dark,0,1.10,-.55,.37,.85,.35);for(const x of [-w*.44,w*.44])part(simple,metal,x,1.06,.24,.055,1.18,.055);}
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
 else {part(simple,c,0,.77,0,w,.69,l);part(simple,glass,0,1.23,-l*.02,w*.80,.43,l*.49);part(simple,c,0,1.47,-l*.025,w*.78,.09,l*.43);part(simple,dark,0,.48,0,w*.92,.13,l*1.01);}
 if(!bike&&!rick){for(const side of [-1,1]){part(simple,pale,side*w*.34,.79,-l*.502,w*.19,.11,.035);part(simple,red,side*w*.34,.79,l*.502,w*.19,.11,.035);}}
 const label=labels122.get(g);
 if(label&&(kind==='bus'||kind==='truck')){
  const bus=kind==='bus',y=bus?1.38:1.85;
  for(const side of [-1,1]){const sign=part(simple,label,side*(w*.505+.012),y,bus?.12:1.2,bus?l*.48:l*.61,bus?.49:1.15,1,labelPlane122);sign.rotation.y=side*Math.PI/2;sign.name='retained side name122';}
  const rear=part(simple,label,0,bus?2.79:1.85,bus?l*.505+.035:3.83,w*.79,bus?.35:.58,1,labelPlane122);rear.name='retained rear name122';
  if(bus){const front=part(simple,label,0,2.72,-l*.505-.035,w*.79,.35,1,labelPlane122);front.rotation.y=Math.PI;}
 }
 const radius=big?.43:.30;
 for(const z of [-l*.32,l*.31])for(const x of (bike?[0]:cng&&z<0?[0]:[-w*.45,w*.45])){const q=part(simple,rubber,x,radius,z,radius*2,.18,radius*2,tyre);q.rotation.z=Math.PI/2;}
 // Preserve first painted body for existing color metadata/tests; batch other repeated pieces.
 if(compact)mergeProxyPaint129(simple,m=>paintMats129.has(m));
 batchStaticChildren(simple,new Set([simple.children[0]]));freezeStatic100(simple);
 return simple;
}
export function updateTrafficLOD50(g,kind,distance,quality='medium',compact=false){
 if(kind==='ambulance'||kind==='police')return;
 const threshold={low:39,medium:62,high:88,ultra:115}[quality]??62;
 const far=distance>threshold+(g.userData.far50?-8:8);
 if(far===!!g.userData.far50)return;
 if(far){
  if(!g.userData.proxy50){g.userData.full50=g.children.slice();g.userData.proxy50=simpleVehicle50(g,kind,compact);}
  // Detach expensive subtrees: Three still visits invisible children during world-matrix updates.
  g.remove(...g.userData.full50);g.add(g.userData.proxy50);g.userData.proxy50.visible=true;
 }else if(g.userData.proxy50){g.remove(g.userData.proxy50);g.userData.proxy50.visible=false;if(g.userData.full50.length)g.add(...g.userData.full50);}
 g.userData.far50=far;
}
