// Original baked graphics refinements. World-space asphalt UVs remain anchored
// during streaming and require no extra geometry, materials or draw calls.
import * as THREE from 'three';
export const ASPHALT_TILE94=12;
export function asphaltUV94(geometry,originX=0,originZ=0){
 const pos=geometry.getAttribute('position'),uv=new Float32Array(pos.count*2);
 for(let i=0;i<pos.count;i++){uv[i*2]=(pos.getX(i)+originX)/ASPHALT_TILE94;uv[i*2+1]=(pos.getZ(i)+originZ)/ASPHALT_TILE94;}
 geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));return geometry;
}
export function seeded94(seed=94){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;}
function tileFill(c,w,h,x,y,ww,hh){
 c.fillRect(x,y,ww,hh);
 // Cross the edges of the periodic tile without introducing seams.
 if(x+ww>w)c.fillRect(x-w,y,ww,hh);
 if(y+hh>h)c.fillRect(x,y-h,ww,hh);
 if(x+ww>w&&y+hh>h)c.fillRect(x-w,y-h,ww,hh);
}
export function drawAsphalt94(c,w,h){
 const r=seeded94(331);c.fillStyle='#626563';c.fillRect(0,0,w,h);
 // Low-frequency weathering is tile-safe and baked once, rather than extra decals.
 for(let i=0;i<38;i++){const x=r()*w,y=r()*h,ww=35+r()*75,hh=18+r()*38;const v=83+Math.floor(r()*35);c.fillStyle='rgba('+v+','+(v-2)+','+(v-5)+',.07)';tileFill(c,w,h,x,y,ww,hh);}
 // Irregular tarmac repairs and worn edges, baked below the aggregate.
 // Keep the contrast subtle so a repeated tile never resembles road markings.
 for(let i=0;i<18;i++){
  const x=r()*w,y=r()*h,ww=w*(.025+r()*.06),hh=h*(.012+r()*.045);
  c.fillStyle='#373d3c19';tileFill(c,w,h,x,y,ww,hh);
  c.fillStyle='#92918a14';tileFill(c,w,h,x,y+hh-1,ww,.9);
 }
 // Subtle aggregate, sand and bitumen at three scales, without painted holes.
 for(let i=0;i<15000;i++){
  const x=r()*w,y=r()*h,sz=.6+r()*2.4;
  const n=60+Math.floor(r()*90);
  c.fillStyle='rgba('+n+','+(n+1)+','+n+',.32)';
  tileFill(c,w,h,x,y,sz,sz*(.6+r()));
 }
 for(let i=0;i<8000;i++){const x=r()*w,y=r()*h,n=45+Math.floor(r()*105);c.fillStyle='rgba('+n+','+n+','+n+',.24)';tileFill(c,w,h,x,y,.4+r()*.9,.4+r()*.9);}
 // Low-contrast repair seams, baked into the periodic tile. No extra decals.
 for(let i=0;i<24;i++){
  const x=r()*w,y=r()*h,l=16+r()*46;
  c.fillStyle='#343a3920';tileFill(c,w,h,x,y,l,1.15);
  c.fillStyle='#9a9b9220';tileFill(c,w,h,x,y+1.2,l,.75);
 }
 for(let i=0;i<98;i++){
  const x=r()*w,y=r()*h,d=8+r()*32;
  c.fillStyle=i%2?'#8b847515':'#232b2b12';tileFill(c,w,h,x,y,d,d*.55);
 }
}
export function drawBark94(c,w,h){
 c.fillStyle='#77624c';c.fillRect(0,0,w,h);const r=seeded94(931);
 for(let i=0;i<170;i++){
  const x=r()*w,y=r()*h,l=5+r()*65,ww=.7+r()*3.6;
  c.fillStyle=i%3?'#382c235c':'#b49a7860';
  tileFill(c,w,h,x,y,ww,l);
 }
}
export function drawTread94(c,w,h){
 c.fillStyle='#25272a';c.fillRect(0,0,w,h);
 for(let i=0;i<24;i++){
  const x=i*w/24;
  for(const [y,shift] of [[0,0],[h*.55,w/48]]){
   c.fillStyle='#161819';tileFill(c,w,h,x+shift,y,Math.max(1,w/100),h*.45);
   c.fillStyle='#535657';tileFill(c,w,h,x+shift+1,y,1,h*.45);
  }
 }
 c.fillStyle='#161819';c.fillRect(0,h*.46,w,h*.08);
}
// User-selected day/night stays intact; only clarity gets adjusted. Fog remains
// well inside the streamed world length, and genuine adverse weather still fogs.
export function visibility94(visibility=240,night=0){
 const v=Math.max(1,Number.isFinite(visibility)?visibility:240);
 if(v<220)return {near:Math.min(110,v*.46),far:v+Math.max(0,v-160)*.7};
 const n=Math.max(0,Math.min(1,night));
 return {near:150-45*n,far:296-40*n};
}
