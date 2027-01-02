import * as THREE from 'three';
import {center,yaw as roadYaw} from '../core/roadplay.js';
import {mirrorLayout249,mirrorInterval249} from '../core/driverView249.js';
// Camera-local rear-traffic displays. No additional world render, reflection
// cameras or render targets. Alternate updates and skip unchanged textures.
export function rearTraffic243(p,actors,side){
 const angle=(p.yaw||0)+roadYaw(p.z),c=Math.cos(angle),s=Math.sin(angle),px=center(p.z)+p.x,out=[];
 for(const a of actors){
  if(a.type!=='veh'||!!a.flyover130!==!!p.flyover130||Math.abs(a.z-p.z)>55)continue;
  const dx=center(a.z)+a.x-px,dz=a.z-p.z,rear=dx*s+dz*c,lateral=dx*c-dz*s;
  if(rear<1.2||rear>48||Math.abs(lateral)>12||lateral*side < -3.5)continue;
  out.push({rear,lateral,kind:a.kind,width:a.w||1.4});
 }
 return out.sort((a,b)=>b.rear-a.rear).slice(-10);
}
export function attachMirrors243(cabin){
 const list=[];
 for(const side of [-1,1]){
  const canvas=document.createElement('canvas');canvas.width=144;canvas.height=88;const context=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;
  const group=new THREE.Group(),glass=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
  glass.name=side<0?'left live mirror249':'right live mirror249';glass.renderOrder=1002;group.add(glass);cabin.add(group);list.push({side,canvas,context,texture,group,lastKey:null});
 }
 cabin.userData.mirrors243=list;cabin.userData.mirrorTime243=-Infinity;cabin.userData.mirrorNext249=0;return list;
}
function rounded(g,x,y,w,h,r){
 g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}
function paintMirror(m,p,actors,night){
 const {context:g,side,texture}=m;if(!g)return;
 const W=144,H=88,dark=night>.45,traffic=rearTraffic243(p,actors,side);
 const bend=Math.round(Math.sin(roadYaw(p.z+18)-roadYaw(p.z))*35),key=[dark,bend,...traffic.map(a=>[a.kind,Math.round(a.rear*2),Math.round(a.lateral*3),a.width].join(':'))].join('|');
 if(m.lastKey===key)return;m.lastKey=key;
 g.clearRect(0,0,W,H);
 const outer=side<0?0:W,gx=side<0?9:2,gw=W-11;
 // Short arm at the exterior edge and dark rubber-edged mirror housing.
 g.strokeStyle='#354349';g.lineWidth=7;g.beginPath();g.moveTo(outer,H-5);g.lineTo(side<0?20:W-20,H-23);g.stroke();
 rounded(g,gx,3,gw,H-11,12);g.fillStyle='#18252c';g.fill();g.strokeStyle='#82979f';g.lineWidth=1.5;g.stroke();
 g.save();rounded(g,gx+4,7,gw-8,H-19,8);g.clip();
 g.fillStyle=dark?'#405061':'#b9cbd2';g.fillRect(0,0,W,H);
 g.fillStyle=dark?'#53635e':'#8f9c92';g.fillRect(0,27,W,H);
 const horizon=72+bend;g.fillStyle=dark?'#303b42':'#566164';g.beginPath();g.moveTo(horizon-22,27);g.lineTo(horizon+22,27);g.lineTo(W+10,H);g.lineTo(-10,H);g.closePath();g.fill();
 g.strokeStyle='#dce4df';g.lineWidth=1.3;for(const x of [10,W-10]){g.beginPath();g.moveTo(horizon+(x-W/2)*.28,27);g.lineTo(x,H);g.stroke();}
 g.strokeStyle='#e5dcb8';g.setLineDash([5,5]);g.beginPath();g.moveTo(horizon,27);g.lineTo(W/2,H);g.stroke();g.setLineDash([]);
 for(const a of traffic){
  const k=16/(a.rear+5),x=72-a.lateral*9*k+side*7,y=29+45*k*.63,w=Math.min(48,Math.max(5,a.width*10*k)),h=Math.min(40,Math.max(4,(a.kind==='bus'||a.kind==='truck'?13:8)*k));
  if(x+w<0||x-w>W)continue;
  g.fillStyle=a.kind==='cng'?'#278052':a.kind==='bus'?'#416fb9':a.kind==='rickshaw'||a.kind==='erickshaw'?'#be983a':a.kind==='ambulance'?'#e7ebdf':'#758b96';
  g.fillRect(x-w/2,y-h,w,h);g.fillStyle='#b9d7e5';g.fillRect(x-w*.37,y-h*.80,w*.74,h*.32);
  g.fillStyle='#fff0b7';g.fillRect(x-w*.45,y-h*.20,w*.16,2);g.fillRect(x+w*.29,y-h*.20,w*.16,2);
 }
 g.restore();g.fillStyle='#e6f3ef';g.font='bold 9px sans-serif';g.fillText(side<0?'L':'R',gx+8,19);
 texture.needsUpdate=true;
}
export function updateMirrors243(cabin,p,actors,elapsed,aspect,night=0,options={}){
 const list=cabin.userData.mirrors243;if(!list)return;
 if(cabin.userData.mirrorAspect249!==aspect){
  cabin.userData.mirrorAspect249=aspect;
  // Account for camera-local depth so the projected position and aspect
  // exactly match the screen-space design.
  for(const m of list){const a=mirrorLayout249(aspect,m.side),z=.14,k=(1.2-z)/1.2;m.group.position.set(a.x*k,a.y*k,z);m.group.scale.set(a.width*k,a.height*k,1);}
 }
 const initial=list.some(m=>m.lastKey===null);
 if(!initial&&elapsed>=cabin.userData.mirrorTime243&&elapsed-cabin.userData.mirrorTime243<mirrorInterval249(options))return;
 cabin.userData.mirrorTime243=elapsed;
 if(initial){for(const m of list)paintMirror(m,p,actors,night);return;}
 const i=cabin.userData.mirrorNext249??0;paintMirror(list[i],p,actors,night);cabin.userData.mirrorNext249=1-i;
}
