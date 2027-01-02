import * as THREE from 'three';
import {buildCockpit41,animateCockpitHands} from './cockpit41.js';
import {roundedBody45} from './vehicle45.js';

const standard=(color,roughness=.68,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function part(g,geometry,material,x,y,z,name,order=1003){
 const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.name=name;o.renderOrder=order;g.add(o);return o;
}
function panel(g,m,x,y,z,w,h,d,name,order=1003){
 return part(g,roundedBody45(w,h,d,Math.min(w,h,d)*.3),m,x,y,z,name,order);
}
export function buildCockpit51(tier='rickshaw',mobile=false){
 const g=buildCockpit41(mobile);g.userData.tier=tier;
 if(tier==='rickshaw'||tier==='premium'){
  const frame=standard(0x24383a,.55,.25);
  // Camera-local steering head and front apron extend beyond the lower viewport.
  part(g,new THREE.CylinderGeometry(.045,.065,.82,16),frame,0,-1.08,-1.14,'rickshaw steering head',1002);
  return g;
 }
 const stem=g.getObjectByName('handlebar stem');if(stem){stem.scale.y=.35/.94;stem.position.y=-.22;}
 const rubber=standard(0x202526,.95),trim=standard(0x8e959a,.32,.55),dash=standard(tier==='car'?0x31383d:0x174b35),screen=standard(0x17252a,.27);
 const bar=g.userData.handlebar;
 const dashPlane=g.children.find(o=>o.material?.map===g.userData.dash.tx);
 const bezel=g.getObjectByName('dashboard physical housing');
 const car=tier==='car';
 const x=car?.22:0;
 // Windshield framing and textured moulded dashboard keep the central road visible.
 panel(g,dash,0,-.69,-1.18,2.16,.30,.18,'dashboard fascia',1000);
 panel(g,trim,0,-.55,-1.07,2.05,.035,.04,'dashboard trim',1001);
 for(const s of [-1,1]){
  const pillar=panel(g,car?rubber:dash,s*.98,.04,-1.25,.065,1.35,.09,'windscreen pillar',1001);
  pillar.rotation.z=s*.13;
  const vent=panel(g,rubber,s*.65,-.48,-1.16,.25,.13,.06,'air vent',1002);
  for(let j=0;j<4;j++)panel(vent,trim,0,-.043+j*.027,.037,.21,.008,.009,'vent slat',1003);
 }
 if(car){
  // Original right-hand-drive wheel with hub and spokes. The hands track the rim.
  dashPlane.scale.set(.64,.64,1);bezel.scale.set(.68,.68,1);
  dashPlane.position.set(x,-.265,-1.025);bezel.position.set(x,-.265,-1.074);
  for(const o of [...bar.children])if(!g.userData.hands.some(h=>h.hand===o))o.removeFromParent();
  bar.position.set(x,-.585,-.90);
  const wheel=part(bar,new THREE.TorusGeometry(.225,.035,12,48),rubber,0,0,0,'steering wheel',1021);
  for(const s of [-1,1]){
   const spoke=panel(bar,trim,s*.112,-.035,-.016,.22,.047,.045,'wheel spoke',1020);spoke.rotation.z=s*.22;
  }
  panel(bar,rubber,0,-.13,-.015,.075,.20,.06,'lower spoke',1020);
  panel(bar,rubber,0,0,.012,.18,.14,.075,'airbag hub',1022);
  for(const {hand,side} of g.userData.hands){
   hand.position.set(side*.211,.052,.015);hand.scale.setScalar(.68);hand.rotation.z=-side*.22;
  }
  panel(g,screen,-.38,-.46,-1.04,.28,.18,.05,'center console',1005);
  for(let i=0;i<3;i++)part(g,new THREE.CylinderGeometry(.025,.025,.017,18),trim,-.47+i*.075,-.59,-1.01,'climate dial',1006).rotation.x=Math.PI/2;
  g.userData.steeringWheel=wheel;
 }else{
  // CNG: a differently styled central pod, simple meter, and rubber handlebar.
  dashPlane.scale.set(.80,.80,1);bezel.scale.set(.81,.81,1);
  const rod=bar.children.find(o=>o.material?.map);
  if(rod){rod.material.map=null;rod.material.color.setHex(0x424b48);rod.material.needsUpdate=true;}
  panel(g,screen,.51,-.40,-1.02,.19,.13,.05,'CNG fare meter',1008);
  const cv=document.createElement('canvas');cv.width=256;cv.height=96;const c=cv.getContext('2d',{willReadFrequently:true});c.fillStyle='#102521';c.fillRect(0,0,256,96);c.fillStyle='#a0fbba';c.textAlign='center';c.font='bold 27px sans-serif';c.fillText('CNG · METER',128,37);c.font='22px sans-serif';c.fillText('CITY RIDE',128,70);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;g.userData.resources.push(tx);
  part(g,new THREE.PlaneGeometry(.17,.085),new THREE.MeshBasicMaterial({map:tx}),.51,-.4,-.988,'meter display',1011);
 }
 return g;
}
export function animateCockpit51(g,steer,brake,gas,t,speed){
 if(g.userData.tier!=='car'){animateCockpitHands(g,steer,brake,gas,t,speed);return;}
 const bar=g.userData.handlebar;
 bar.rotation.z=-steer*.68;bar.position.y=-.585+Math.sin(t*13)*.002*Math.min(1,speed/10);
 // Do not move hands away from rim when accelerating or braking.
 for(const {hand,fingers,side} of g.userData.hands){hand.rotation.x=0;hand.rotation.z=-side*.22;fingers.forEach(f=>f.rotation.x=brake?-.04:0);}
}
export function cockpitEye51(tier){
 return tier==='car'?{height:1.33,offset:.34,forward:.12}:tier==='cng'?{height:1.48,offset:0,forward:.11}:{height:1.48,offset:0,forward:.08};
}
export function disposeCockpit51(g){
 for(const m of g.userData.mirrors)m.target.dispose();
 for(const t of g.userData.resources)t.dispose();
 const geometries=new Set(),materials=new Set();
 g.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});
 // Rounded boxes are globally cached by vehicle45 and must remain alive.
 for(const geo of geometries)if(geo.type!=='RoundedBoxGeometry')geo.dispose();
 for(const m of materials)m.dispose();
}
