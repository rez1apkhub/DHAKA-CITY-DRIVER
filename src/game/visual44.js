import {share125} from './optimization125.js';
import {drawBark94} from './visual94.js';
import * as THREE from 'three';
import {canvasTex} from './textures.js';
import {branchOpen} from '../core/junctions.js';
const boxGeo=share125(new THREE.BoxGeometry(1,1,1)), mats=new Map();
const mat=(color,roughness=.85)=>{const k=color+':'+roughness;if(!mats.has(k))mats.set(k,share125(new THREE.MeshStandardMaterial({color,roughness})));return mats.get(k);};
const box=(g,x,y,z,w,h,d,m)=>{const a=new THREE.Mesh(boxGeo,m);a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a;};
export function roadBump(){return canvasTex('asphalt-relief44',512,512,(c,w,h)=>{
 c.fillStyle='#888';c.fillRect(0,0,w,h);let seed=44;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<23000;i++){const v=85+Math.floor(r()*90);c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
},{repeat:true});}
export function curbTexture(){return canvasTex('curb44',32,256,(c,w,h)=>{
 c.fillStyle='#d8ae37';c.fillRect(0,0,w,h);c.fillStyle='#282a27';c.fillRect(0,h/2,w,h/2);c.fillStyle='#0002';c.fillRect(w-5,0,5,h);c.fillStyle='#fff3';c.fillRect(0,0,3,h);
},{repeat:true});}
export function glassSurface(){return canvasTex('glass44',256,128,(c,w,h)=>{
 const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#9cb2be');gr.addColorStop(.35,'#4b6577');gr.addColorStop(.65,'#273b49');gr.addColorStop(1,'#576b74');c.fillStyle=gr;c.fillRect(0,0,w,h);
 c.fillStyle='#dce7dd14';c.fillRect(0,h*.22,w,2);c.fillStyle='#b3becb28';c.beginPath();c.moveTo(20,0);c.lineTo(92,0);c.lineTo(180,h);c.lineTo(108,h);c.closePath();c.fill();
});}
let glassMat;
export function reflectiveGlass(){return glassMat??=share125(new THREE.MeshStandardMaterial({map:glassSurface(),color:0xc0d5e5,roughness:.26,metalness:.18}));}
// Contact shadow independent of the camera and shadow-map quality.
let shadowMat;
const shadowGeos120=new Map();
export function contactShadow(w,l){const tx=canvasTex('contact-shadow44',64,64,(c,W,H)=>{const gr=c.createRadialGradient(W/2,H/2,2,W/2,H/2,W*.49);gr.addColorStop(0,'rgba(15,17,16,.62)');gr.addColorStop(.5,'rgba(15,17,16,.42)');gr.addColorStop(1,'rgba(15,17,16,0)');c.fillStyle=gr;c.fillRect(0,0,W,H);});
 shadowMat??=share125(new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 const key=w+':'+l;if(!shadowGeos120.has(key))shadowGeos120.set(key,share125(new THREE.PlaneGeometry(w*1.55,l*1.20)));const m=new THREE.Mesh(shadowGeos120.get(key),shadowMat);m.rotation.x=-Math.PI/2;m.position.y=.026;m.name='soft-contact-shadow';return m;}
const leafGeo=share125(new THREE.PlaneGeometry(1,1));
let bark94;
export function barkMaterial94(){return bark94??=share125(new THREE.MeshStandardMaterial({map:canvasTex('bark94',128,256,drawBark94,{repeat:true}),roughness:.97}));}

function leafTexture(flower=false){return canvasTex('leaf44'+flower,256,256,(c,w,h)=>{
 c.clearRect(0,0,w,h);let s=193;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<330;i++){const a=r()*Math.PI*2,d=Math.sqrt(r())*110,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d;
 c.fillStyle=flower&&i%6===0?['#de642d','#e9953d','#c34e27'][i%3]:['#294d31','#426e36','#5e843e','#84994d','#2c5934'][i%5];
 c.save();c.translate(x,y);c.rotate(r()*Math.PI);c.beginPath();const lw=4+r()*10,lh=2+r()*4;c.ellipse(0,0,lw,lh,0,0,Math.PI*2);c.fill();
 if(i%3===0){c.strokeStyle='#a5bd6c66';c.lineWidth=.55;c.beginPath();c.ellipse(0,0,lw*.90,lh*.8,0,Math.PI,Math.PI*1.8);c.stroke();}
 if(i%4===0){c.strokeStyle='#cee0a650';c.lineWidth=.6;c.beginPath();c.moveTo(-lw*.78,0);c.lineTo(lw*.78,0);c.stroke();}
 c.restore();}
 });}
// Feather-shaped palm crown with leaflets, rather than stretched banyan cards.
function palmTexture62(){return canvasTex('palm-frond62',256,128,(c,w,h)=>{
 c.clearRect(0,0,w,h);c.strokeStyle='#8b9a46';c.lineWidth=2.5;c.beginPath();c.moveTo(5,66);c.quadraticCurveTo(130,44,250,68);c.stroke();
 for(let i=0;i<25;i++){const x=12+i*9.5,dy=Math.sin((i+1)/26*Math.PI)*53;
  for(const side of [-1,1]){c.fillStyle=['#365c2b','#62833c','#77934a'][(i+(side+1))%3];c.beginPath();c.moveTo(x,58);c.quadraticCurveTo(x+19,58+side*dy*.5,x+28,58+side*dy);c.quadraticCurveTo(x+11,58+side*dy*.55,x-3,58);c.closePath();c.fill();}
 }
});}
export function avenueTree(type='banyan',detail=1){
 const g=new THREE.Group();g.name=type+'-tree44';const bark=barkMaterial94(),isPalm=type==='palm',flower=type==='krishnachura';
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(isPalm?.12:.16,isPalm?.24:.4,isPalm?7:4,12),bark);trunk.position.y=isPalm?3.5:2;trunk.castShadow=detail>=2;g.add(trunk);
 const end=(x,y,z,base)=>{const a=new THREE.Vector3(x,y,z),b=new THREE.Vector3(...base),v=a.clone().sub(b);const m=new THREE.Mesh(new THREE.CylinderGeometry(.045,.10,v.length(),8),bark);m.position.copy(a.add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());g.add(m);};
 const material=new THREE.MeshStandardMaterial({map:isPalm?palmTexture62():leafTexture(flower),side:THREE.DoubleSide,alphaTest:.44,roughness:1,color:0xffffff});
 const n=detail===0?18:detail===3?60:38;const leaves=new THREE.InstancedMesh(leafGeo,material,n),d=new THREE.Object3D();
 for(let i=0;i<n;i++){const a=i*2.39996,r=isPalm?1.4+(i%4)*.26:.65+(i%7)*.26;
  d.position.set(Math.sin(a)*r,isPalm?6.9+Math.sin(i)*.5:3.65+Math.sin(i*1.2)*.65,Math.cos(a)*r);
  d.rotation.set(isPalm?-.95+Math.sin(i)*.5:Math.sin(i*1.7)*1.1,a,Math.cos(i)*.7);
  d.scale.set(isPalm?3.5:2.2,isPalm?.85:2.1,1);d.updateMatrix();leaves.setMatrixAt(i,d.matrix);}
 for(let i=0;i<5;i++){const a=i*1.256;end(Math.sin(a)*(isPalm?2.2:1.7),isPalm?6.9:4,Math.cos(a)*(isPalm?2.2:1.7),[0,isPalm?6.5:2.6,0]);}
 if(type==='banyan')for(let i=0;i<5;i++){const a=i*1.3;end(Math.cos(a)*1.3,.15,Math.sin(a)*1.3,[Math.cos(a)*1.6,3.8,Math.sin(a)*1.6]);}
 leaves.computeBoundingSphere();leaves.castShadow=detail>=2;g.add(leaves);return g;
}
// Small building between the left sidewalk and bypass, outside the drivable corridor.
export function narrowFrontage(variant,roofMat,facadeMat){
 const g=new THREE.Group();g.name='street-frontage44';g.userData.allowLeftFront=true;
 const h=9+variant%3*2.6;box(g,0,h/2,0,4,h,7.6,facadeMat);
 box(g,0,h+.12,0,4.15,.24,7.8,roofMat);box(g,0,h+.7,1.8,1.1,1.2,1.3,mat(0x737878));
 const trim=mat([0x9e715b,0x6d9793,0x8d9a9e,0xc2a681][variant%4]),glass=reflectiveGlass();
 for(let floor=0;floor<3;floor++){const y=2.2+floor*2.45;if(y>=h-1)continue;
  for(const z of [-2.4,0,2.4]){box(g,2.05,y,z,.10,1.52,1.52,glass);box(g,2.16,y-.86,z,.45,.13,1.7,trim);for(let j=0;j<3;j++)box(g,2.12,y,z-.45+j*.45,.07,1.48,.035,mat(0x414748));}}
 box(g,2.15,1.15,0,.18,2.3,7.3,glass);box(g,2.38,2.67,0,.7,.45,7.5,trim);
 const name=['চায়ের দোকান','ইলেকট্রনিক্স','মুদি বাজার','বেকারি'][variant%4];
 const tex=canvasTex('frontage44'+variant%4,512,96,(c,w,h)=>{c.fillStyle=['#7f4834','#295968','#385939','#94532c'][variant%4];c.fillRect(0,0,w,h);c.fillStyle='#fff3db';c.font='bold 48px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,w/2,h/2);});
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(6.9,.4),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(2.75,2.67,0);sign.rotation.y=Math.PI/2;g.add(sign);
 // Batch static boxes by material; preserve sign and reduce draw calls.
 const buckets=new Map();for(const mesh of g.children){if(mesh.geometry!==boxGeo)continue;const list=buckets.get(mesh.material)||[];list.push(mesh);buckets.set(mesh.material,list);}
 for(const [material,items] of buckets){if(items.length<2)continue;const batch=new THREE.InstancedMesh(boxGeo,material,items.length);items.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);g.remove(m);});batch.computeBoundingSphere();g.add(batch);}
 return g;
}
