import * as THREE from 'three';
const box=new THREE.BoxGeometry(1,1,1),tyre=new THREE.CylinderGeometry(.5,.5,1,10);
const dark=new THREE.MeshStandardMaterial({color:0x222a2d,roughness:.88}),glass=new THREE.MeshStandardMaterial({color:0x394f5a,roughness:.4}),rubber=new THREE.MeshStandardMaterial({color:0x111315,roughness:1});
const palette=new Map();
function paint(c){if(!palette.has(c))palette.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.65}));return palette.get(c);}
function part(g,m,x,y,z,w,h,l,geo=box){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,l);g.add(o);return o;}
export function simpleVehicle50(g,kind){
 const simple=new THREE.Group();simple.name='traffic-proxy50';const {w=1.3,l=2.6}=g.userData;
 const big=kind==='bus'||kind==='truck',car=kind==='car',cng=kind==='cng',rick=kind==='rickshaw'||kind==='erickshaw',bike=kind==='bike'||kind==='bicycle';
 const main=g.userData.paint62??(kind==='cng'?0x148447:g.userData.busStyle?.[1]??(rick?0xb84d50:0x697e8b));
 const c=paint(main);
 if(bike){part(simple,c,0,.7,0,.32,.45,l*.64);part(simple,dark,0,1.22,.12,.34,.70,.28);}
 else if(rick){part(simple,c,0,.64,.30,w,.22,l*.65);part(simple,c,0,1.73,.38,w,.2,l*.66);part(simple,c,0,1.20,l*.39,w,.95,.15);part(simple,dark,0,1.10,-.55,.37,.85,.35);}
 else if(cng){part(simple,c,0,1,0,w,1.1,l*.89);part(simple,glass,0,1.42,-l*.43,w*.85,.55,.06);part(simple,dark,0,1.82,0,w,.14,l*.69);}
 else {const h=big?2.55:0.72;part(simple,c,0,.42+h/2,0,w,h,l);part(simple,glass,0,big?2.15:1.24,car?-.05:0,w*.82,big?.62:.52,car?l*.49:l*.91);if(kind==='bus'&&g.userData.busStyle?.[0]==='BRTC DOUBLE DECKER')part(simple,c,0,3.65,0,w,1.25,l*.98);}
 const radius=big?.43:.30;
 for(const z of [-l*.32,l*.31])for(const x of bike?[0]:[-w*.45,w*.45]){const q=part(simple,rubber,x,radius,z,radius*2,.18,radius*2,tyre);q.rotation.z=Math.PI/2;}
 return simple;
}
export function updateTrafficLOD50(g,kind,distance,quality='medium'){
 if(kind==='ambulance'||kind==='police')return;
 const threshold={low:39,medium:62,high:88,ultra:115}[quality]??62;
 const far=distance>threshold+(g.userData.far50?-8:8);
 if(far===!!g.userData.far50)return;
 if(far){
  if(!g.userData.proxy50){g.userData.full50=g.children.slice();g.userData.proxy50=simpleVehicle50(g,kind);}
  // Detach expensive subtrees: Three still visits invisible children during world-matrix updates.
  g.remove(...g.userData.full50);g.add(g.userData.proxy50);g.userData.proxy50.visible=true;
 }else if(g.userData.proxy50){g.remove(g.userData.proxy50);g.userData.proxy50.visible=false;if(g.userData.full50.length)g.add(...g.userData.full50);}
 g.userData.far50=far;
}
