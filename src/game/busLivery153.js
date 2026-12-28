import * as THREE from 'three';
import {canvasTex} from './textures.js';
import {share125} from './optimization125.js';
import {busDesign153} from '../core/fleet153.js';

const css=n=>'#'+n.toString(16).padStart(6,'0');
const materials=new Map(),plane=share125(new THREE.PlaneGeometry(1,1));
function ribbon(ctx,color,w,h,at,thick,curve){
 ctx.strokeStyle=color;ctx.lineWidth=thick*h;ctx.beginPath();ctx.moveTo(-w*.04,h*at);
 ctx.bezierCurveTo(w*.35,h*(at-curve),w*.57,h*(at+curve),w*1.04,h*(at-.20));ctx.stroke();
}
function stripe(c,color,w,h,at,thick){c.fillStyle=color;c.fillRect(0,h*at,w,h*thick);}
function star(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,t=i%2?r*.43:r;c[i?'lineTo':'moveTo'](x+t*Math.cos(a),y+t*Math.sin(a));}c.closePath();c.fill();}
function drawSide(c,w,h,d){
 const main=css(d.style[1]),accent=css(d.style[2]),p=d.pattern;
 c.fillStyle=main;c.fillRect(0,0,w,h);
 if(p==='savar'){
  stripe(c,'#183f92',w,h,.67,.33);ribbon(c,'#f2cb39',w,h,.38,.16,.32);ribbon(c,'#1653a2',w,h,.51,.24,.31);ribbon(c,'#e14b25',w,h,.19,.08,.13);
  c.fillStyle='#f9e7bb';for(let i=0;i<5;i++)star(c,w*(.09+i*.2),h*.83,h*.075);
 }else if(p==='wave'||p==='yellow'){
  ribbon(c,p==='yellow'?'#faf4da':'#e8f1e5',w,h,.59,.41,.36);ribbon(c,accent,w,h,.69,.28,.39);
  ribbon(c,p==='yellow'?'#283b69':'#238f62',w,h,.85,.15,.22);
 }else if(p==='dip'){
  stripe(c,'#223965',w,h,.26,.45);stripe(c,'#e2d0b8',w,h,.72,.04);
  c.fillStyle='#d8b2b7';for(let i=0;i<30;i++)c.fillRect((i*127)%w,h*(.18+(i*23%62)/100),w*(.018+i%4*.012),h*.017);
 }else if(p==='birds'||p==='hearts'){
  ribbon(c,'#183d74',w,h,.75,.31,.14);c.fillStyle=p==='birds'?'#f6f1d9':'#e84151';
  for(let i=0;i<5;i++){const x=w*(.10+.2*i),y=h*.68,s=h*.23;c.beginPath();c.moveTo(x,y);
   if(p==='birds'){c.quadraticCurveTo(x-s*.8,y-s*1.2,x-s*1.3,y-s*.45);c.quadraticCurveTo(x-s*.45,y-s*.25,x,y+s*.15);c.quadraticCurveTo(x+s*.55,y-s*.6,x+s*1.1,y-s*.65);c.quadraticCurveTo(x+s*.7,y+s*.55,x,y+s*.32);}
   else{c.bezierCurveTo(x-s*1.9,y-s*.95,x-s*.4,y-s*1.35,x,y-s*.48);c.bezierCurveTo(x+s*.5,y-s*1.35,x+s*1.8,y-s*.75,x,y+s*.55);}
   c.closePath();c.fill();
  }
 }else if(p==='silver'){stripe(c,accent,w,h,.12,.47);stripe(c,'#f7f8f6',w,h,.6,.07);}
 else if(p==='office'){ribbon(c,accent,w,h,.72,.23,.17);stripe(c,'#c7d5d7',w,h,.94,.06);}
 else {stripe(c,accent,w,h,.36,.20);stripe(c,accent,w,h,.64,.10);if(p==='pink')stripe(c,'#a82b69',w,h,.90,.10);}
 stripe(c,'#202b32',w,h,.96,.04);
}
function drawFront(c,w,h,d){
 c.fillStyle=css(d.style[1]);c.fillRect(0,0,w,h);
 if(d.pattern==='savar'){
  stripe(c,'#1459a0',w,h,.62,.38);ribbon(c,'#e6b92d',w,h,.36,.16,.46);ribbon(c,'#cf3029',w,h,.76,.18,-.45);
  c.fillStyle='#f6e9ae';for(const x of [.16,.31,.69,.84])star(c,w*x,h*.77,h*.105);
 } else if(d.pattern==='dip'){stripe(c,'#263e78',w,h,.32,.38);}
 else {stripe(c,css(d.style[2]),w,h,.68,.12);}
 c.fillStyle='#223038';c.beginPath();c.moveTo(w*.26,h*.33);c.lineTo(w*.74,h*.33);c.lineTo(w*.66,h*.56);c.lineTo(w*.34,h*.56);c.closePath();c.fill();
 c.fillStyle='#d0d1c9';c.fillRect(w*.335,h*.46,w*.33,h*.025);
}
// 2 small shared textures per style, used for close and distant traffic.
export function busPaint153(style){
 const d=busDesign153(style),key=d.style[0];
 if(!materials.has(key)){
  const side=share125(new THREE.MeshStandardMaterial({map:canvasTex('fleet153-side-'+key,512,128,(c,w,h)=>drawSide(c,w,h,d)),roughness:.65}));
  const front=share125(new THREE.MeshStandardMaterial({map:canvasTex('fleet153-front-'+key,256,128,(c,w,h)=>drawFront(c,w,h,d)),roughness:.65}));
  materials.set(key,{side,front});
 }
 return materials.get(key);
}
function panel(g,mat,x,y,z,w,h,rot,name){const m=new THREE.Mesh(plane,mat);m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.y=rot;m.name=name;g.add(m);return m;}
export function applyBusPaint153(g,style,proxy=false){
 const d=busDesign153(style),m=busPaint153(style);
 for(const side of [-1,1])panel(g,m.side,side*(proxy?1.265:1.268),1.06,0,9.54,1.02,side*Math.PI/2,'bus side livery153');
 panel(g,m.front,0,1.04,proxy?-5.012:-5.026,2.28,1.02,Math.PI,'bus front fascia153');
 if(d.double)for(const side of [-1,1])panel(g,m.side,side*(proxy?1.265:1.249),3.29,0,9.45,.30,side*Math.PI/2,'double deck stripe153');
 return m;
}
