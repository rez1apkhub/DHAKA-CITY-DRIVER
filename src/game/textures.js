import {share125} from './optimization125.js';
import {drawAsphalt94,seeded94} from './visual94.js';
import * as THREE from 'three';
// Procedural canvas textures (cached) - keeps the project free of binary asset dependencies.
const cache = {};
// Preserve texture coordinates while rendering fine detail into a larger canvas.
export function textureScale74(key,w,h){
  if(key.startsWith('road'))return 2;
  if(/^fac\d+$|^lit\d+$/.test(key))return 1.5;
  if(/^(sign|banner|shop52-|upper52-|vehicle-plate|ambulance49-sign|rickshaw51-folk|storefront74|frontage44|seat|carpet)/.test(key))return Math.min(2,1280/Math.max(w,h));
  return 1;
}
let anisotropy74=4, hdTextures74=false, mobileText74=false;
export function textureMultiplier74(key,w,h){return hdTextures74?textureScale74(key,w,h):mobileText74&&/^(sign|banner|shop52-|upper52-|vehicle-plate|ambulance49-sign|storefront74|frontage44)/.test(key)?Math.max(1,Math.min(1.5,1024/Math.max(w,h))):1;}
export function textureFilter74(){return anisotropy74;}
export function setTextureFiltering74(max,desktop=false,mobile=false){hdTextures74=desktop;mobileText74=mobile;anisotropy74=Math.max(1,Math.min(8,max||1));for(const t of Object.values(cache)){t.anisotropy=anisotropy74;t.needsUpdate=true;}}

export function canvasTex(key, w, h, draw, opts = {}) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); const scale=textureMultiplier74(key,w,h);c.width = Math.round(w*scale); c.height = Math.round(h*scale);
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.scale(c.width/w,c.height/h);draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy74; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  cache[key] = share125(t); return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

/** Asphalt road, 18 m wide x 24 m long per tile. Lanes: 6 x 3 m, double yellow median line. */
export const roadTex = (markings=true) => canvasTex(markings?'road':'road50-clean', 1024, 1024, (g, w, h) => {
  if(!markings){drawAsphalt94(g,w,h);return;}
  g.fillStyle='#595b5b';g.fillRect(0,0,w,h);
  let state=44;const r=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<42000;i++){const v=48+Math.floor(r()*90);g.fillStyle='rgba('+v+','+v+','+v+',.38)';g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}
  for(let i=0;i<24;i++){const x=16+r()*(w-90),y=r()*h,ww=22+r()*100,hh=18+r()*76;
    g.fillStyle=i%2?'#252a2e38':'#77746d38';g.beginPath();g.moveTo(x,y);g.lineTo(x+ww,y+3);g.lineTo(x+ww-5,y+hh);g.lineTo(x+4,y+hh+4);g.closePath();g.fill();
    g.strokeStyle='#25272938';g.lineWidth=2;g.stroke();}
  for(let i=0;i<65;i++){let x=r()*w,y=r()*h;g.strokeStyle='#22282b60';g.lineWidth=.8+r()*1.5;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){x+=(r()-.5)*16;y+=3+r()*11;g.lineTo(x,y);}g.stroke();}
  for(const x of [w*.19,w*.36,w*.64,w*.81]){const gr=g.createLinearGradient(x-22,0,x+22,0);gr.addColorStop(0,'#19191900');gr.addColorStop(.5,'#1d1d1d25');gr.addColorStop(1,'#19191900');g.fillStyle=gr;g.fillRect(x-22,0,44,h);}
  // Scattered fine aggregate and faint tire wear; baked into one texture.
  for(let i=0;i<(hdTextures74?48000:10000);i++){const v=80+Math.floor(r()*55);g.fillStyle='rgba('+v+','+v+','+v+',.30)';g.fillRect(r()*w,r()*h,.35+r()*.8,.35+r()*.8);}
  if(!markings)return;
  const X = (m) => ((m + 9) / 18) * w;
  g.fillStyle = '#dcded9';
  g.fillRect(X(-8.9), 0, 6, h); g.fillRect(X(8.9) - 6, 0, 6, h);
  for (const m of [-6, -3, 3, 6]) for (let y = 0; y < h; y += 256) g.fillRect(X(m) - 3, y, 6, 128);
  g.fillStyle = '#f2c230'; g.fillRect(X(-0.18) - 2, 0, 4, h); g.fillRect(X(0.18) - 2, 0, 4, h);
}, { repeat: true });

export const zebraTex = () => canvasTex('zebra', 256, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(240,240,240,0.92)';
  for (let x = 6; x < w; x += 28) g.fillRect(x, 0, 14, h);
});

export const seatTex = () => canvasTex('seat', 128, 128, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3;
  for (let i = -h; i < w + h; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); }
});

export const fringeTex = () => canvasTex('fringe', 256, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, 10);
  for (let x = 2; x < w; x += 5) { g.fillRect(x, 8, 3, rnd(30, 56)); }
});

// Original Bangladeshi-inspired textile canopy artwork: painted flowers and vines,
 // baked into one reusable texture (no extra draw calls).
export const carpetTex = () => canvasTex('carpet', 384, 384, (g,w,h)=>{
  const r=seeded94(120);g.fillStyle='#124c49';g.fillRect(0,0,w,h);
  g.fillStyle='#9e2744';g.fillRect(13,13,w-26,h-26);
  g.fillStyle='#195b4e';g.fillRect(35,35,w-70,h-70);
  for(let i=0;i<2200;i++){g.fillStyle=i%2?'#f8dda013':'#141e281c';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*3);}
  for(const [inset,color,width] of [[7,'#e9bd63',3],[23,'#ffd68d',3],[31,'#246b5b',4],[42,'#e9bd63',2],[48,'#922d43',5]]){
    g.strokeStyle=color;g.lineWidth=width;g.strokeRect(inset,inset,w-2*inset,h-2*inset);
  }
  const flower=(x,y,radius,petals,color)=>{
    g.save();g.translate(x,y);
    for(let k=0;k<petals;k++){g.rotate(2*Math.PI/petals);g.fillStyle=color;g.beginPath();g.ellipse(radius*.58,0,radius*.48,radius*.20,0,0,Math.PI*2);g.fill();g.strokeStyle='#ffcd74';g.lineWidth=1.4;g.stroke();}
    g.fillStyle='#f8ca58';g.beginPath();g.arc(0,0,radius*.27,0,Math.PI*2);g.fill();
    g.fillStyle='#752b32';g.beginPath();g.arc(0,0,radius*.12,0,Math.PI*2);g.fill();g.restore();
  };
  g.strokeStyle='#b6cf75';g.lineWidth=4;g.beginPath();g.moveTo(79,305);g.bezierCurveTo(270,290,111,95,306,79);g.moveTo(79,79);g.bezierCurveTo(270,95,111,290,306,305);g.stroke();
  for(const [x,y] of [[90,90],[294,90],[90,294],[294,294]])flower(x,y,31,8,'#d74855');
  flower(w/2,h/2,74,12,'#eb7453');flower(w/2,h/2,39,8,'#77ba77');
  for(let t=60;t<=324;t+=33){for(const [x,y] of [[t,24],[t,360],[24,t],[360,t]])flower(x,y,9,5,'#ebad57');}
});

export const flagTex = () => canvasTex('flag', 128, 80, (g, w, h) => {
  g.fillStyle = '#006a4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f42a41'; g.beginPath(); g.arc(w * 0.45, h / 2, h * 0.3, 0, 7); g.fill();
});

/** Window facade, colour index decides the wall tint; the matching emissive map lights random windows at night. */
// Shared window coordinates ensure night illumination never lands on solid walls.
export function facadeWindows62(i){
 const cols=i%3===0?3:i%3===1?4:5,rows=i%4===0?4:5;
 const cw=512/cols,ch=512/rows,out=[];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const x=col*cw+cw*(i===9?.06:.18),y=row*ch+ch*(i===9?.08:.14);
  out.push({x,y,ww:cw*(i===9?.88:i%3===0?.64:.60),wh:ch*(i===9?.78:i%2?.62:.56),row,col,lit:(row*7+col*3+i)%5<2});
 }
 return out;
}
export const facadeTex = (i) => canvasTex('fac' + i, 512, 512, (g, w, h) => {
  const walls = ['#e4dfd0', '#b9c6d2', '#b7764e', '#aab59d', '#d2ae92', '#a6a4b7','#a34c35','#b7d2c1','#d9c9ad','#49717f'];
  const wall = walls[i % walls.length];
  g.fillStyle = wall; g.fillRect(0, 0, w, h);
  if(i===6||i===2){for(let y=0;y<h;y+=17)for(let x=-20;x<w;x+=40){const xx=x+(y%34?20:0);g.fillStyle=(x+y)%3?'#6e2c1d20':'#f5a17a32';g.fillRect(xx+1,y+1,38,15);g.strokeStyle='#d2b5a2';g.strokeRect(xx,y,39,16);}}
  if(i===9){const curtain=g.createLinearGradient(0,0,w,h);curtain.addColorStop(0,'#38566b');curtain.addColorStop(.34,'#678a93');curtain.addColorStop(.62,'#2a4657');curtain.addColorStop(1,'#56797f');g.fillStyle=curtain;g.fillRect(0,0,w,h);}
  // Weathered plaster/concrete grain and subtle vertical staining.
  const rng=seeded94(440+i);
  for (let n = 0; n < 7500; n++) {
    const v = rng() < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${v},${v},${v},${.008+rng()*.037})`;
    g.fillRect(rng()*w,rng()*h,1+rng()*4,1+rng()*4);
  }
  for (let x = 0; x < w; x += 128) {
    g.fillStyle = 'rgba(50,43,35,0.09)'; g.fillRect(x, 0, 5, h);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 5, 0, 3, h);
  }
  // Repeated apartment/shop windows with concrete reveals, glass reflections and balcony rails.
  for (const {x,y,ww,wh,row,col} of facadeWindows62(i)) {
    g.fillStyle = 'rgba(45,39,32,0.24)'; g.fillRect(x - 7, y - 7, ww + 14, wh + 16);
    g.fillStyle = '#6c7475'; g.fillRect(x - 4, y - 4, ww + 8, wh + 8);
    g.fillStyle='#403d3445';g.fillRect(x-5,y-5,ww+10,4);
    g.fillStyle='#fff5dc50';g.fillRect(x-5,y+wh+2,ww+10,3);
    // Weather streak beneath the window sill, baked on the plaster.
    const streak=g.createLinearGradient(x,y+wh,x,y+wh+20);
    streak.addColorStop(0,'#423b2c24');streak.addColorStop(1,'#423b2c00');
    g.fillStyle=streak;g.fillRect(x+2,y+wh+7,ww-4,13);
    const grad = g.createLinearGradient(x, y, x + ww, y + wh);
    grad.addColorStop(0, i % 2 ? '#526b79' : '#455b69');
    grad.addColorStop(0.45, '#182c3b'); grad.addColorStop(1, '#71818a');
    g.fillStyle = grad; g.fillRect(x, y, ww, wh);
    // Baked reflection of sky / neighboring rooftops, no environment-map pass.
    const reflection=g.createLinearGradient(x,y,x,y+wh);
    reflection.addColorStop(0,'#c5e4e763');reflection.addColorStop(.40,'#7599ae30');reflection.addColorStop(.43,'#142b4240');reflection.addColorStop(1,'#243a4a15');
    g.fillStyle=reflection;g.fillRect(x+2,y+2,ww-4,wh-4);
    if((row+col+i)%5===2){g.fillStyle='#d0e7e336';g.fillRect(x+ww*.18,y+2,ww*.14,wh-4);}
    g.fillStyle = 'rgba(220,232,230,0.32)'; g.fillRect(x + 5, y + 5, 5, wh - 10);
    g.fillStyle = 'rgba(10,18,24,0.72)'; g.fillRect(x + ww * .49, y, 4, wh);
    if((row+col+i)%4===0){
      g.fillStyle='#c9b49c88';g.fillRect(x+ww*.08,y+3,ww*.23,wh-6);g.fillRect(x+ww*.69,y+3,ww*.22,wh-6);
      g.fillStyle='#4e514b66';for(let k=1;k<5;k++)g.fillRect(x+ww*k/5,y,1,wh);
    }
    if(i===9){
      // Broad blue-green curtain glazing, reflected sky and subtle structural mullions.
      const glass=g.createLinearGradient(x,y,x+ww,y+wh);glass.addColorStop(0,'#a9c9cf75');glass.addColorStop(.32,'#8eb9cf30');glass.addColorStop(.52,'#20384c55');glass.addColorStop(1,'#d5dbd533');
      g.fillStyle=glass;g.fillRect(x+2,y+2,ww-4,wh-4);g.fillStyle='#d8ebec41';g.fillRect(x+ww*.19,y+5,ww*.13,wh*.78);g.fillStyle='#182d3b80';g.fillRect(x+ww*.48,y,3,wh);g.fillStyle='#e1eee34d';g.fillRect(x,y+wh*.62,ww,2);
    }
    // Window sill shadow and glazing highlights, without more scene objects.
    g.fillStyle='#172b344d';g.fillRect(x+ww-5,y,5,wh);
    g.fillStyle='#f5eee333';g.fillRect(x,y+1,ww,2);
    g.fillStyle = i===9?'#647c85':'#b6b0a4'; g.fillRect(x - (i===9?2:7), y + wh + 5, ww + (i===9?4:14), i===9?4:7);
    // Some windows have projecting balcony slabs and metal railings.
    if (i!==9 && (row + col + i) % 3 !== 0) {
      g.fillStyle = '#a59c8e'; g.fillRect(x - 9, y + wh + 12, ww + 18, 8);
      g.fillStyle = '#454e50'; g.fillRect(x - 7, y + wh + 19, ww + 14, 3);
      for (let k = 0; k < 8; k++) { g.fillStyle = '#5a6262'; g.fillRect(x + k * (ww / 8), y + wh + 15, 2, 9); }
    }
    // Occasional external AC compressor units.
    if (i!==9 && (row * 7 + col * 3 + i) % 5 === 0) {
      g.fillStyle = '#777d7b'; g.fillRect(x + ww - 5, y + wh + 22, 25, 18);
      g.fillStyle = '#303a3e'; g.fillRect(x + ww, y + wh + 26, 13, 10);
      g.strokeStyle = '#c4c5bd'; g.lineWidth = 2; g.strokeRect(x + ww - 5, y + wh + 22, 25, 18);
    }
  }
  // Floor bands and a slightly darker ground-floor plinth.
  g.fillStyle = 'rgba(70,62,52,0.22)'; g.fillRect(0, h - 16, w, 16);
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, w, 5);
});
export const facadeLit = (i) => canvasTex('lit' + i, 512, 512, (g, w, h) => {
  // Retain the wall's real color and window details in shade; the emissive
  // atlas is no longer a completely black wall with only scattered lit windows.
  g.fillStyle='#393c3d';g.fillRect(0,0,w,h);
  g.globalAlpha=.52;g.drawImage(facadeTex(i).image,0,0,w,h);g.globalAlpha=1;
  for(const {x,y,ww,wh,row,col,lit} of facadeWindows62(i))if(lit){
   g.fillStyle=(row+col+i)%3?'#ffd88a':'#bfe3ff';
   g.fillRect(x+3,y+3,ww*.45-4,wh-6);g.fillRect(x+ww*.53,y+3,ww*.45-4,wh-6);
  }
});

const SIGNS = [['ঢাকা হোটেল', '#a3121f'], ['ফার্মেসি', '#0b7a3e'], ['মোবাইল বাজার', '#1b4fd1'], ['মিষ্টি ও বেকারি', '#c26a00'], ['বইয়ের দোকান', '#5a2a8c'], ['ফাস্ট ফুড', '#d4a017'],['হাসপাতাল','#176875'],['ব্যাংক','#254782'],['বিশ্ববিদ্যালয়','#326c4e'],['ATM','#166e6a'],['শপিং মল','#824047'],['কাঁচাবাজার','#47783c'],['পার্ক','#247244'],['বাস কাউন্টার','#9e2a25']];
export const signTex = (i) => canvasTex('sign' + i, 256, 64, (g, w, h) => {
  const [t, c] = SIGNS[i % SIGNS.length];
  g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#fff'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 2);
});
export const SIGN_COUNT = SIGNS.length;

/** Banner for pickup / drop-off gantries. */
export function bannerTex(title, sub, color) {
  return canvasTex('banner' + title + sub, 512, 128, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!title) { g.font = 'bold 58px sans-serif'; g.fillText(sub, w / 2, h / 2, w - 32); } else { g.font = 'bold 30px sans-serif'; g.fillText(title, w / 2, 40); g.font = 'bold 44px sans-serif'; g.fillText(sub, w / 2, 88); }
  });
}
