import * as THREE from 'three';
import {canvasTex} from './textures.js';
import {share125} from './optimization125.js';
// One compact atlas: detailed side walls and a lightly weathered plain
// surface for the front (which already has its own modeled shop windows).
// All six faces still use one material and one draw submission.
export function facadeSideAtlas182(){
 return canvasTex('side-facade-atlas182',512,256,(c,w,h)=>{
  const f=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  f('#e9e5dc',0,0,w,h);
  // Fine plaster variation remains on the neutral half of the common atlas.
  for(let i=0;i<16;i++)f(i%2?'#d3cec4':'#f0ede7',i*16,0,1,h);
  for(let i=0;i<600;i++){
   const x=(i*71)%512,y=(i*83)%256;
   f(i%2?'#4a46391a':'#ffffff36',x,y,1+i%3,1+i%4);
  }
  for(let y=0;y<256;y+=64){
   f('#c8c3b7',0,y+55,w,7);f('#fbf9ee',0,y+55,w,2);
   f('#efebe1',262,y,250,4);
   for(let i=0;i<3;i++){
    const x=267+i*79,k=y/64*3+i;
    // Deep frame/reveal, reflective panes, uneven curtains and metal sills.
    f('#aaa399',x-2,y+7,67,44);f('#706c66',x,y+9,63,40);
    f('#ebe9df',x+2,y+9,59,36);f('#233b48',x+5,y+12,53,31);
    f('#587685',x+7,y+14,24,27);f('#496472',x+34,y+14,22,27);
    f('#8ba1a6',x+7,y+14,24,8);f('#88a2aa66',x+34,y+14,22,8);
    f('#a8cad344',x+9,y+16,6,23);
    f('#d4d1c5',x+31,y+12,3,31);
    if(k%3===1){f('#c4b59e',x+7,y+14,10,27);f('#e3d5bd',x+8,y+14,3,27);f('#a99883',x+16,y+14,2,27);}
    if(k%4===2){f('#a1a19a',x+34,y+31,22,8);for(let z=0;z<4;z++)f('#4b5b61',x+35,y+32+z*2,20,1);}
    f('#9c978d',x-2,y+46,67,4);f('#f5f0df',x-2,y+46,67,1);
    f('#58514930',x+3,y+50,57,3);
    if(k%4===0){f('#8e8b83',x+43,y+48,16,10);f('#d6d3ca',x+43,y+47,16,8);for(let z=0;z<5;z++)f('#686c68',x+45+z*2,y+49,1,4);}
   }
  }
  f('#d8d3c8',248,0,14,256);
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
 if(!sharedMats.has(color)){
  const map=facadeSideAtlas182(),m=new THREE.MeshStandardMaterial({map,color,roughness:.87,emissive:color,emissiveMap:map,emissiveIntensity:.38});
  m.userData.facade220=true;sharedMats.set(color,share125(m));
 }
 mesh.geometry=sharedGeo;mesh.material=sharedMats.get(color);return mesh;
}
