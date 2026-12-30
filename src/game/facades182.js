import * as THREE from 'three';
import {canvasTex} from './textures.js';
import {share125} from './optimization125.js';
// One compact atlas: detailed side walls and a lightly weathered plain
// surface for the front (which already has its own modeled shop windows).
// All six faces still use one material and one draw submission.
export function facadeSideAtlas182(){
 return canvasTex('side-facade-atlas182',512,256,(c,w,h)=>{
  c.fillStyle='#eae6dd';c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){c.fillStyle=i%2?'#d3cec4':'#f0ede7';c.fillRect(i*16,0,1,h);}
  for(let y=0;y<256;y+=64){
   c.fillStyle='#d1cdc3';c.fillRect(0,y+56,w,6);c.fillStyle='#f9f7ed';c.fillRect(0,y+56,w,2);
   for(let i=0;i<3;i++){
    const x=267+i*79;
    c.fillStyle='#a9a69d';c.fillRect(x,y+9,63,40);
    c.fillStyle='#f5f4eb';c.fillRect(x+2,y+9,59,36);
    c.fillStyle='#3e5059';c.fillRect(x+5,y+12,53,31);
    c.fillStyle='#758e97';c.fillRect(x+7,y+14,24,10);
    c.fillStyle='#566d76';c.fillRect(x+34,y+14,22,22);
    c.fillStyle='#c9cec8';c.fillRect(x+31,y+12,3,31);
    c.fillStyle='#aaa9a1';c.fillRect(x-2,y+46,67,4);
   }
  }
  c.fillStyle='#ddd8cd';c.fillRect(248,0,14,256);
 });
}
export function sideBox182(){
 const g=new THREE.BoxGeometry(1,1,1),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){const face=Math.floor(i/4),side=face===4||face===5;uv.setX(i,side?.515+uv.getX(i)*.47:.015+uv.getX(i)*.47);}
 uv.needsUpdate=true;return g;
}
let sharedGeo,sharedMats=new Map();
export function sideShell182(mesh,color){
 sharedGeo??=share125(sideBox182());
 if(!sharedMats.has(color))sharedMats.set(color,share125(new THREE.MeshStandardMaterial({map:facadeSideAtlas182(),color,roughness:.87})));
 mesh.geometry=sharedGeo;mesh.material=sharedMats.get(color);return mesh;
}
