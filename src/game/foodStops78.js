import * as THREE from 'three';
import {center,yaw} from '../core/roadplay.js';
import {canvasTex} from './textures.js';
export const foodDistance78=(p,l)=>Math.hypot(center(l.z)+(l.bayX??l.side*7.75)-center(p.z)-p.x,l.z-p.z);
export const nearbyFood78=(p,lots)=>lots.map(l=>({l,d:foodDistance78(p,l)})).filter(a=>a.d<=45).sort((a,b)=>a.d-b.d).map(a=>a.l);
export class FoodStops78{
 constructor(scene,kind="food"){
  this.group=new THREE.Group();scene.add(this.group);
  this.geo=new THREE.PlaneGeometry(2.1,7);this.pad=new THREE.MeshBasicMaterial({color:kind==="repair"?0x3ddce7:0xffb348,transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide});
  const t=canvasTex(kind+'-marker80',128,128,(c)=>{if(kind==='repair'){c.fillStyle='#125664';c.beginPath();c.arc(64,64,60,0,Math.PI*2);c.fill();c.strokeStyle='#7af3ff';c.lineWidth=8;c.stroke();c.strokeStyle='#fff';c.lineWidth=13;c.beginPath();c.moveTo(39,90);c.lineTo(78,48);c.stroke();c.beginPath();c.arc(83,42,18,.3,4.8);c.stroke();return;}c.fillStyle='#9b4d0b';c.beginPath();c.arc(64,64,60,0,Math.PI*2);c.fill();c.fillStyle='#ffc35e';c.beginPath();c.arc(64,64,54,0,Math.PI*2);c.fill();c.fillStyle='#2c240e';c.fillRect(40,30,6,33);c.fillRect(50,30,6,33);c.fillRect(60,30,6,33);c.fillRect(40,56,26,8);c.fillRect(50,61,6,36);c.beginPath();c.arc(84,45,11,0,Math.PI*2);c.fill();c.fillRect(81,46,6,51);});
  this.icon=new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false});
  this.slots=Array.from({length:3},()=>{const g=new THREE.Group(),pad=new THREE.Mesh(this.geo,this.pad),icon=new THREE.Sprite(this.icon);pad.rotation.x=-Math.PI/2;pad.position.y=.055;icon.position.y=2.25;icon.scale.set(kind==='repair'?.78:1.05,kind==='repair'?.78:1.05,1);g.add(pad,icon);g.visible=false;this.group.add(g);return g;});
 }
 update(p,lots,active){const near=active?nearbyFood78(p,lots).slice(0,this.slots.length):[];this.activeLots227=near;this.slots.forEach((g,i)=>{const l=near[i];g.visible=!!l;if(l){g.position.set(center(l.z)+(l.bayX??l.side*7.75),0,l.z);g.rotation.y=yaw(l.z);}});}
 dispose(){this.group.removeFromParent();this.geo.dispose();this.pad.dispose();this.icon.dispose();}
}
