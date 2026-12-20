import * as THREE from 'three';
import {roundedBody45} from './vehicle45.js';
// Camera-mounted instruments, inspired by the supplied 26537 reference.
export function buildCockpit41(){
 const g=new THREE.Group(), mat=(color,metalness=.2,roughness=.55)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const add=(parent,geo,m,x,y,z,order=1000)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.renderOrder=order;parent.add(o);return o;};
 const black=mat(0x181c1e),chrome=mat(0x9ca4a5,.8,.24),rubber=mat(0x111212,0,.9),skin=mat(0xa97651,0,.76);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=360;
 const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
 add(g,new THREE.PlaneGeometry(.98,.345),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false}),0,-.48,-1.02,1010);
 const bezel=add(g,roundedBody45(1.015,.36,.095,.048),black,0,-.48,-1.074,1009);bezel.name='dashboard physical housing';
 const bar=new THREE.Group();bar.position.set(0,-.46,-1.13);g.add(bar);g.userData.handlebar=bar;
 const wrap=document.createElement('canvas');wrap.width=512;wrap.height=128;const c=wrap.getContext('2d');c.fillStyle='#1b742e';c.fillRect(0,0,512,128);
 for(let x=0;x<512;x+=64){c.fillStyle='#b72429';c.fillRect(x,0,28,128);for(let y=20;y<128;y+=36){c.fillStyle='#f7d24c';c.beginPath();c.arc(x+30,y,11,0,Math.PI*2);c.fill();c.fillStyle='#ffe4b7';c.beginPath();c.arc(x+30,y,4,0,Math.PI*2);c.fill();}}
 const wt=new THREE.CanvasTexture(wrap);wt.colorSpace=THREE.SRGBColorSpace;
 const rod=add(bar,new THREE.CylinderGeometry(.035,.035,1.36,16),chrome,0,0,0);rod.rotation.z=Math.PI/2;
 for(const s of [-1,1]){
  const grip=add(bar,new THREE.CylinderGeometry(.056,.056,.22,16),rubber,s*.59,0,0,1020);grip.rotation.z=Math.PI/2;
  for(let i=0;i<7;i++){const ring=add(bar,new THREE.TorusGeometry(.056,.005,6,16),black,s*(.49+i*.029),0,0,1021);ring.rotation.y=Math.PI/2;}
  const hand=new THREE.Group();hand.name=s<0?'left-human-hand':'right-human-hand';hand.position.set(s*.58,0,0);bar.add(hand);
  const palm=add(hand,new THREE.SphereGeometry(.08,16,12),skin,0,.014,.073,1030);palm.scale.set(1.15,.69,.82);
  const wrist=add(hand,new THREE.SphereGeometry(.057,18,12),skin,-s*.014,-.07,.14,1028);wrist.scale.set(.94,1.35,1.15);
  const arm=add(hand,new THREE.CylinderGeometry(.054,.083,.42,18),skin,-s*.048,-.21,.24,1027);arm.rotation.x=-.75;arm.rotation.z=-s*.19;
  const cuff=add(hand,new THREE.CylinderGeometry(.082,.086,.13,16),mat(0x344658,0,.95),-s*.07,-.35,.34,1026);cuff.rotation.copy(arm.rotation);
  const fingers=[];const nail=mat(0xc49a83,0,.54);
  for(let i=0;i<4;i++){
   const f=new THREE.Group();f.name='finger-'+i;f.position.set(s*(-.058+i*.038),.047,.043);hand.add(f);fingers.push(f);
   const len=[1,1.08,1,.8][i],points=[[0,0,0],[0,.022,-.039*len],[0,.005,-.082*len],[0,-.034,-.087*len]].map(p=>new THREE.Vector3(...p));
   const curve=new THREE.CatmullRomCurve3(points);add(f,new THREE.TubeGeometry(curve,12,.018-i*.001,8,false),skin,0,0,0,1031);
   const kn=add(f,new THREE.SphereGeometry(.019,12,8),skin,0,.016,-.025,1032);kn.scale.set(1,.8,1);
   const n=add(f,new THREE.SphereGeometry(.013,12,8),nail,0,-.024,-.085*len,1032);n.scale.set(.78,.37,1.25);
  }
  const thumbCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-s*.065,-.018,.084),new THREE.Vector3(-s*.096,-.038,.035),new THREE.Vector3(-s*.065,-.052,-.021)]);
  add(hand,new THREE.TubeGeometry(thumbCurve,14,.022,10,false),skin,0,0,0,1033).name='thumb';
  const lever=add(bar,new THREE.CylinderGeometry(.012,.012,.22,10),chrome,s*.47,.07,-.03,1021);lever.rotation.z=Math.PI/2+s*.15;
  (g.userData.hands??=[]).push({hand,fingers,lever,side:s});

 }
 const collar=add(bar,new THREE.CylinderGeometry(.042,.042,.48,12),new THREE.MeshStandardMaterial({map:wt}),0,0,0);collar.rotation.z=Math.PI/2;
 const mirrors=[];
 for(const s of [-1,1]){
  const stem=add(g,new THREE.CylinderGeometry(.016,.022,.49,12),black,s*.61,-.29,-1.08);stem.rotation.z=-s*.48;
  const housing=new THREE.Shape();housing.moveTo(-.22,-.113);housing.quadraticCurveTo(-.25,-.113,-.26,-.065);housing.lineTo(-.23,.09);housing.quadraticCurveTo(-.22,.135,-.16,.135);housing.lineTo(.18,.115);housing.quadraticCurveTo(.23,.11,.23,.06);housing.lineTo(.21,-.08);housing.quadraticCurveTo(.2,-.12,.15,-.12);housing.closePath();
  const b=add(g,new THREE.ShapeGeometry(housing),new THREE.MeshBasicMaterial({color:0x101214,side:THREE.DoubleSide}),s*.77,-.065,-1.12,1004);b.scale.x=s;
  const target=new THREE.WebGLRenderTarget(256,128,{depthBuffer:true});target.texture.colorSpace=THREE.SRGBColorSpace;target.texture.repeat.x=-1;target.texture.offset.x=1;
  const screen=add(g,new THREE.PlaneGeometry(.405,.194),new THREE.MeshBasicMaterial({map:target.texture,depthTest:false,depthWrite:false}),s*.77,-.065,-1.105,1005);
  mirrors.push({s,target,camera:new THREE.PerspectiveCamera(64,2,.2,180),screen});
 }
 g.userData.mirrors=mirrors;g.userData.dash={cv,tx,last:''};g.userData.resources=[wt,tx];
 drawDashboard41(g,0,100,0,false);return g;
}
export function drawDashboard41(g,speed,batt,signal,blink,mode='D'){
 speed=Math.max(0,Math.round(Number.isFinite(speed)?speed:0));batt=Math.max(0,Math.min(100,Number.isFinite(batt)?batt:0));
 const d=g.userData.dash,key=[speed,Math.ceil(batt),signal,blink,mode].join();if(d.last===key)return;d.last=key;
 const c=d.cv.getContext('2d');c.clearRect(0,0,1024,360);
 const shape=()=>{c.beginPath();c.moveTo(32,330);c.quadraticCurveTo(0,310,20,190);c.quadraticCurveTo(38,15,160,16);c.lineTo(864,16);c.quadraticCurveTo(984,15,1004,190);c.quadraticCurveTo(1024,310,992,330);c.closePath();};
 shape();let v=c.createLinearGradient(0,0,0,360);v.addColorStop(0,'#636969');v.addColorStop(.15,'#24292b');v.addColorStop(.85,'#101416');v.addColorStop(1,'#424849');c.fillStyle=v;c.fill();c.strokeStyle='#101212';c.lineWidth=12;c.stroke();
 c.fillStyle='#b5c3c4';c.fillRect(97,67,830,221);
 c.fillStyle='#070f15';c.fillRect(105,75,814,205);c.strokeStyle='#56636a';c.lineWidth=6;c.strokeRect(105,75,814,205);
 // Segmented live speed band above the digital readout.
 for(let i=0;i<20;i++){c.fillStyle=i<Math.ceil(Math.min(115,speed)/115*20)?(i<14?'#39e1ac':i<17?'#e9c848':'#ff7556'):'#1b303a';c.fillRect(344+i*16.8,90,13,8);}
 c.textAlign='center';c.fillStyle='#53dfff';c.font='bold 118px monospace';c.fillText(String(speed).padStart(2,'0'),512,220);c.font='bold 29px sans-serif';c.fillText('km/h',512,254);
 c.font='bold 17px sans-serif';c.fillStyle='#b7c9ce';c.fillText('ELECTRIC DRIVE',512,304);
 c.strokeStyle=batt<=10?'#ff6250':'#70ef62';c.lineWidth=7;c.strokeRect(156,111,107,51);c.fillStyle=c.strokeStyle;c.fillRect(266,126,10,21);c.fillRect(164,119,91*Math.max(0,batt)/100,35);c.font='bold 44px sans-serif';c.fillText(Math.ceil(batt)+'%',213,218);
 c.fillStyle='#56dcff';c.font='bold 60px sans-serif';c.fillText(mode,816,180);
 c.fillStyle=blink&&(signal===1||signal===3)?'#79ff65':'#294a36';c.font='bold 42px sans-serif';c.fillText('◀',765,245);c.fillStyle=blink&&(signal===2||signal===3)?'#79ff65':'#294a36';c.fillText('▶',867,245);
 d.tx.needsUpdate=true;
}

export function animateCockpitHands(g,steer,brake,gas,t,speed){
 const bar=g.userData.handlebar;bar.rotation.z=-steer*.18;
 bar.position.y=-.46+Math.sin(t*13)*.003*Math.min(1,speed/10);
 for(const {hand,fingers,lever,side} of g.userData.hands){
  hand.rotation.x=gas&&side>0?-.12:0;
  fingers.forEach((f,i)=>f.rotation.x=brake&&i<2?-.25:0);
  lever.rotation.x=brake?.22:0;
 }
}
