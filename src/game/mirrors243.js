import * as THREE from 'three';
import {center,yaw as roadYaw} from '../core/roadplay.js';
// Two small camera-local displays with actual rear traffic positions. No
// render targets, reflection camera, additional world traversal or GPU pass.
export function rearTraffic243(p,actors,side){
 const angle=(p.yaw||0)+roadYaw(p.z),c=Math.cos(angle),s=Math.sin(angle),px=center(p.z)+p.x;
 return actors.flatMap(a=>{
  if(a.type!=='veh'||!!a.flyover130!==!!p.flyover130)return [];
  const dx=center(a.z)+a.x-px,dz=a.z-p.z,rear=dx*s+dz*c,lateral=dx*c-dz*s;
  if(rear<1.2||rear>48||Math.abs(lateral)>12||lateral*side < -3.5)return [];
  return [{rear,lateral,kind:a.kind,width:a.w||1.4}];
 }).sort((a,b)=>b.rear-a.rear).slice(-10);
}
export function attachMirrors243(cabin){
 const list=[];
 for(const side of [-1,1]){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=72;const context=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;
  const group=new THREE.Group();const frame=new THREE.Mesh(new THREE.PlaneGeometry(.34,.146),new THREE.MeshBasicMaterial({color:0x202c33,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(.314,.122),new THREE.MeshBasicMaterial({map:texture,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));glass.position.z=.004;frame.renderOrder=1001;glass.renderOrder=1002;
  group.position.set(side*.805,.30,.20);group.add(frame,glass);cabin.add(group);list.push({side,canvas,context,texture,group});
 }
 cabin.userData.mirrors243=list;cabin.userData.mirrorTime243=-Infinity;return list;
}
export function updateMirrors243(cabin,p,actors,elapsed,aspect,night=0){
 const list=cabin.userData.mirrors243;if(!list)return;
 for(const m of list)m.group.scale.x=aspect>1?Math.max(.6,1.3/aspect):1;
 if(elapsed-cabin.userData.mirrorTime243<.15)return;
 cabin.userData.mirrorTime243=elapsed;
 for(const {context:g,side,texture} of list){if(!g)continue;
  const W=128,H=72,sky=night>.45?'#394452':'#b9cbd2',road=night>.45?'#323e44':'#566164';
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  g.fillStyle=night>.45?'#526064':'#87938b';g.fillRect(0,23,W,49);
  g.fillStyle=road;g.beginPath();g.moveTo(46,24);g.lineTo(85,24);g.lineTo(128,H);g.lineTo(0,H);g.closePath();g.fill();
  g.strokeStyle='#cbd6d7';g.lineWidth=1.5;for(const x of [10,118]){g.beginPath();g.moveTo(64+(x-64)*.29,24);g.lineTo(x,H);g.stroke();}
  g.strokeStyle='#ede2b6';g.setLineDash([5,5]);g.beginPath();g.moveTo(64,25);g.lineTo(64,H);g.stroke();g.setLineDash([]);
  for(const a of rearTraffic243(p,actors,side)){
    const k=16/(a.rear+5),x=64-a.lateral*9*k+side*7,y=25+46*k*.52,w=Math.max(5,a.width*10*k),h=Math.max(4,(a.kind==='bus'||a.kind==='truck'?13:8)*k);
    if(x+w<0||x-w>W)continue;
    g.fillStyle=a.kind==='cng'?'#278052':a.kind==='bus'?'#416fb9':a.kind==='rickshaw'||a.kind==='erickshaw'?'#be983a':a.kind==='ambulance'?'#e7ebdf':'#758b96';g.fillRect(x-w/2,y-h,w,h);
    g.fillStyle='#b9d7e5';g.fillRect(x-w*.37,y-h*.80,w*.74,h*.32);
    g.fillStyle='#fff0b7';g.fillRect(x-w*.45,y-h*.20,w*.16,2);g.fillRect(x+w*.29,y-h*.20,w*.16,2);
  }
  g.fillStyle='#1b3029';g.fillRect(side<0?0:W-9,35,9,H-35);g.fillStyle='#eff7f1';g.font='bold 9px sans-serif';g.fillText(side<0?'L':'R',side<0?3:W-10,11);
  texture.needsUpdate=true;
 }
}
