// Original, locally generated facade textures. No remote assets, logos or photographs.
import * as THREE from 'three';
import {textureMultiplier74,textureFilter74} from './textures.js';
const W=768,H=384;
const profiles={
 sweets:{wall:'#e6d4ad',floor:'#b8aba0',trim:'#78472f',light:'#fff1c5',kind:'sweets'},
 pharmacy:{wall:'#e6eeee',floor:'#bec6c6',trim:'#6d9f9a',light:'#e2fffa',kind:'medicine'},
 supermarket:{wall:'#eeece0',floor:'#ada99d',trim:'#9b3433',light:'#fff5db',kind:'grocery'},
 fashion:{wall:'#dbc5aa',floor:'#9d8c77',trim:'#846245',light:'#ffe2b9',kind:'fashion'},
 restaurant:{wall:'#a27855',floor:'#765746',trim:'#6b3d2c',light:'#ffb96a',kind:'restaurant'},
 electronics:{wall:'#d2dde2',floor:'#878f9b',trim:'#3c5d72',light:'#e3f6ff',kind:'electronics'},
 optical:{wall:'#dddfe0',floor:'#c1b8aa',trim:'#446769',light:'#f4f4d9',kind:'optical'},
 furniture:{wall:'#c9ad84',floor:'#98795a',trim:'#674a35',light:'#ffe4b8',kind:'furniture'},
 bus:{wall:'#d6dfdc',floor:'#b0b6ac',trim:'#405b76',light:'#eaf5f4',kind:'counter'},
 courier:{wall:'#e1dfc8',floor:'#a89d86',trim:'#4a6953',light:'#f0f6da',kind:'parcel'},
 bank:{wall:'#d3dce0',floor:'#bdc0c0',trim:'#3c586f',light:'#ecf4ff',kind:'counter'},
 mall:{wall:'#ddd5c3',floor:'#afa89b',trim:'#927956',light:'#ffe6be',kind:'lobby'},
 tower:{wall:'#d1d8da',floor:'#a4afb4',trim:'#52717b',light:'#edfaff',kind:'lobby'},
 office:{wall:'#d7e1e3',floor:'#a9b5b6',trim:'#415b69',light:'#e9f4ff',kind:'lobby'},
 university:{wall:'#e2d4bb',floor:'#aea79a',trim:'#74766c',light:'#fff5df',kind:'lobby'},
 hospital:{wall:'#e1f0eb',floor:'#b8c6be',trim:'#558d90',light:'#e6fffa',kind:'hospital'},
 cinema:{wall:'#60414a',floor:'#735458',trim:'#ae7e45',light:'#ffc471',kind:'cinema'},
 retail:{wall:'#d8c9b4',floor:'#a3a49c',trim:'#736b60',light:'#fff0cd',kind:'grocery'}
};
export const storefrontProfile=type=>profiles[type]||profiles.retail;
function gradient(c,x,y,x2,y2,a,b){const g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
function stock(c,kind,row,x,y,w,h,i){
 const cols=['#aa5643','#d4ab52','#598663','#dce4d5','#547d9e','#ad986b','#b9a6a6'];
 const color=cols[(i+row*3)%cols.length];
 const shadow='#0003';
 if(kind==='sweets'){
  rect(c,'#4c3528',x,y+h-5,w,5);
  for(let k=0;k<4;k++){c.beginPath();c.ellipse(x+(k+.5)*w/4,y+h-10,Math.max(2,w/9),6,0,0,7);c.fillStyle=['#efd28a','#ad743c','#db9951','#f3e9ce'][(i+k+row)%4];c.fill();}
 }else if(kind==='optical'){
  for(let k=0;k<2;k++){c.strokeStyle=['#271e21','#755442','#273747'][i%3];c.lineWidth=2;c.strokeRect(x+4+k*w/2,y+h*.3,w*.34,h*.3);}rect(c,'#444',x+w*.37,y+h*.43,w*.22,2);
 }else if(kind==='electronics'){
  rect(c,'#25292b',x+3,y+1,w-6,h-5);rect(c,gradient(c,x,y,x+w,y+h,'#7797ae','#142c42'),x+6,y+4,w-12,h-12);rect(c,'#4c5258',x+w*.4,y+h-5,w*.2,5);
 }else if(kind==='medicine'||kind==='grocery'||kind==='parcel'){
  rect(c,shadow,x+3,y+3,w-3,h);rect(c,kind==='medicine'?'#edf1e8':kind==='parcel'?'#c49b68':color,x,y,w-4,h);
  rect(c,kind==='medicine'?color:'#f3ead0',x+2,y+h*.23,w-8,Math.max(3,h*.16));rect(c,'#30383066',x+3,y+h*.56,w-10,2);
  // Tiny packaging stripes and folded edges, without additional scene meshes.
  rect(c,'#fff6',x+1,y+1,w-6,2);rect(c,'#302d2b33',x+w-7,y+2,3,h-3);
  if(w>24)for(let b=0;b<5;b++)rect(c,'#242e2a77',x+4+b*2,y+h*.78,1,h*.12);
  if(kind==='medicine'||kind==='grocery'){rect(c,'#4b4f4655',x+3,y+h*.68,w-13,2);}
 }else{
  rect(c,color,x,y,w-4,h);rect(c,'#fff3',x+3,y+3,w-10,4);
 }
}
export function drawStorefront(c,type){
 const p=storefrontProfile(type),kind=p.kind;
 rect(c,gradient(c,0,0,0,H,p.wall,'#50443b'),0,0,W,H);
 // perspective ceiling, side walls and tiled floor
 c.fillStyle='#b6aea1';c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W*.82,62);c.lineTo(W*.18,62);c.closePath();c.fill();
 rect(c,gradient(c,0,270,0,H,p.floor,'#7b7772'),0,280,W,104);
 // Side-wall perspective shadows create a recessed shop, not a flat poster.
 rect(c,gradient(c,0,0,80,0,'#1b201d75','#1b201d00'),0,46,80,234);
 rect(c,gradient(c,W-80,0,W,0,'#1b201d00','#1b201d75'),W-80,46,80,234);
 c.strokeStyle='#524a4148';c.lineWidth=1.5;for(let x=-160;x<W+200;x+=90){c.beginPath();c.moveTo(W/2+(x-W/2)*.52,280);c.lineTo(x,H);c.stroke();}for(const y of [298,320,347,378])rect(c,'#5c554d44',0,y,W,1.5);
 // recessed display / service interior, each type visually distinctive
 if(['sweets','medicine','grocery','electronics','optical','parcel'].includes(kind)){
  const rows=kind==='electronics'||kind==='sweets'?3:4, count=kind==='electronics'?7:kind==='sweets'?12:kind==='medicine'?23:15;
  rect(c,'#403d36',27,62,W-54,216);
  for(let row=0;row<rows;row++){
   const yy=66+row*51;rect(c,gradient(c,0,yy,0,yy+42,'#e9e0cb','#7e7464'),34,yy,W-68,45);
   for(let i=0;i<count;i++){const ww=(W-82)/count,hh=kind==='medicine'?23+(i%3)*4:kind==='sweets'?31:28+(i%3)*4;stock(c,kind,row,41+i*ww,yy+40-hh,ww,hh,i);}
   rect(c,'#68584b',30,yy+44,W-60,6);rect(c,'#fff4dc77',32,yy+44,W-64,1.5);
  }
  if(kind==='sweets'){rect(c,'#53646a',0,234,W,12);rect(c,'#b8d5d54d',0,246,W,59);rect(c,'#746454',0,304,W,25);}
 }else if(kind==='fashion'){
  rect(c,'#5c4839',50,68,W-100,9);
  for(let i=0;i<9;i++){const x=65+i*72,y=89+(i%3)*6; c.fillStyle=['#9f3c42','#e1b97e','#47736d','#617594','#c99358','#c2b4a1'][i%6];c.beginPath();c.moveTo(x+20,y);c.lineTo(x+4,y+24);c.lineTo(x+18,y+45);c.lineTo(x+26,y+35);c.lineTo(x+22,y+126);c.lineTo(x+53,y+126);c.lineTo(x+49,y+35);c.lineTo(x+57,y+45);c.lineTo(x+71,y+24);c.lineTo(x+52,y);c.closePath();c.fill();rect(c,'#e3d7c877',x+29,y+12,2,104);}
  rect(c,'#574d42',0,244,W,8);for(let i=0;i<7;i++){rect(c,['#594944','#b18559','#d4c1ab'][i%3],i*110+25,252,63,18);}
 }else if(kind==='restaurant'||kind==='furniture'){
  for(let i=0;i<3;i++){const x=65+i*236;rect(c,'#3d2c26',x,106,170,105);rect(c,gradient(c,x,100,x+170,215,'#bd845f','#654231'),x+5,111,160,95);rect(c,'#4a372e',x-4,225,185,15);rect(c,'#6b4632',x+16,239,9,65);rect(c,'#6b4632',x+146,239,9,65);if(kind==='restaurant'){for(let k=0;k<3;k++){c.beginPath();c.ellipse(x+35+k*48,228,16,4,0,0,7);c.fillStyle='#e7d6b7';c.fill();}}}
 }else if(kind==='cinema'){
  for(let i=0;i<4;i++){const x=48+i*185;rect(c,'#291e29',x,65,130,185);rect(c,gradient(c,x,65,x+130,250,['#c67a42','#4e859f','#ac4056','#6d7a4c'][i],'#251b2d'),x+5,70,120,175);c.fillStyle='#f4d6aa';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText('NOW SHOWING',x+65,228);}
 }else{
  rect(c,'#64777a',W*.36,85,W*.28,160);rect(c,'#c9dad6',W*.38,90,W*.24,150);
  for(const x of [90,W-230]){rect(c,'#796e5d',x,215,140,55);rect(c,'#b7b0a2',x-6,207,152,9);rect(c,'#37454c',x+37,174,62,33);rect(c,'#aec3c5',x+41,178,54,22);}
  if(kind==='hospital'){rect(c,'#fff',W*.44,108,W*.12,73);rect(c,'#4c9c92',W*.485,117,W*.03,55);rect(c,'#4c9c92',W*.462,137,W*.076,15);}
  if(kind==='counter'){for(let i=0;i<3;i++){rect(c,'#203e54',38+i*90,70,78,44);rect(c,'#d7e7d9',43+i*90,81,68,3);rect(c,'#d7e7d9',43+i*90,92,57,3);}}
 }
 // ceiling fixtures and reflected sunlight; never a flat solid-color window
 for(let x=80;x<W;x+=180){rect(c,p.light,x,22,92,5);rect(c,'#fff9e66a',x-6,27,104,3);}
 // Readable shop interiors behind subtle glazing, with frame highlights.
 rect(c,gradient(c,0,0,W,H,'#d6edf730','#c8f8f306'),0,0,W,H);
 rect(c,'#263b3b55',0,0,W,5);rect(c,'#eee9d235',0,5,W,2);
 rect(c,'#253c3d50',0,H-5,W,5);
 c.fillStyle='#f3ffff15';c.beginPath();c.moveTo(0,30);c.lineTo(W*.17,0);c.lineTo(W*.7,H);c.lineTo(W*.55,H);c.closePath();c.fill();
}
export function drawUpper(c,style){
 const palettes={glass:['#28404e','#adc6cb','#263d4c'],brick:['#93462e','#b9694f','#41545e'],redbrick:['#773b2d','#bd7358','#344a56'],cream:['#c0a788','#f0debd','#4b6571'],sage:['#7b9484','#c0c9a5','#435960'],blue:['#738d9f','#c4d8df','#314f60'],white:['#a5a9a5','#eeeae2','#475c64'],render:['#bcb6a7','#e8ddca','#4b6571']};
 const palette=palettes[style]||palettes.render;
 rect(c,gradient(c,0,0,0,H,palette[1],palette[0]),0,0,W,H);
 if(style==='brick'||style==='redbrick'){for(let y=0;y<H;y+=24){rect(c,'#d7b49c',0,y,W,2);for(let x=-40;x<W;x+=80){rect(c,'#d7b49c',x+(y%48?40:0),y,2,24);rect(c,(x+y)%3?'#753e2d22':'#edb38b25',x+(y%48?40:0)+2,y+2,77,21);}}}
 // Baked building seams and lower-edge weathering; preserve material,
 // resolution and draw count across all facade styles.
 if(style!=='glass'){for(let i=0;i<7;i++)rect(c,i%2?'#3c40371a':'#f2e9d528',i*W/7+9,4,2,H-8);rect(c,'#49423b1c',0,H-18,W,18);}
 else {rect(c,'#d4e9ed26',0,8,W,3);rect(c,'#263f5040',0,H-9,W,8);}
 const bays=style==='glass'?5:3;
 for(let i=0;i<bays;i++){const x=i*W/bays+12,w=W/bays-24,y=style==='glass'?22:45,h=style==='glass'?H-44:246;rect(c,'#292b2880',x-7,y-7,w+14,h+17);
 rect(c,'#272f34',x-4,y-4,w+8,h+8);rect(c,gradient(c,x,y,x+w,y+h,'#a6c7d2',palette[2]),x,y,w,h);
 rect(c,'#f1e9d244',x-5,y+h+5,w+10,3);
 // Baked pane reflections, depth at the reveals and window sills.
 rect(c,'#11263166',x+2,y+2,w-4,6);rect(c,'#f5f8ec38',x+3,y+9,3,h-15);
 c.fillStyle='#d7eef31b';c.beginPath();c.moveTo(x+w*.12,y+2);c.lineTo(x+w*.34,y+2);c.lineTo(x+w*.82,y+h-2);c.lineTo(x+w*.62,y+h-2);c.closePath();c.fill();

 rect(c,'#f1f7ed3a',x+w*.13,y+8,w*.12,h-16);rect(c,'#c3d1d3',x+w*.49,y,3,h);rect(c,'#c3d1d3',x,y+h*.64,w,3);
 if(style!=='glass'&&i%2===1){
  rect(c,'#d7c6ad80',x+5,y+5,w*.19,h-10);rect(c,'#d7c6ad80',x+w*.76,y+5,w*.19,h-10);
  for(let k=1;k<6;k++)rect(c,'#2c3f4855',x+w*k/6,y+4,2,h-8);
 }
 if(style!=='glass'){rect(c,'#918b7d',x-6,y+h+2,w+12,14);if(i%2===0){rect(c,'#cacbc3',x+w*.56,y+h+28,w*.4,39);for(let k=0;k<5;k++)rect(c,'#686d69',x+w*.58,y+h+31+k*6,w*.35,2);}}
 }
}
export function makeFacadeTexture(draw,...args){const cv=document.createElement('canvas');const scale=textureMultiplier74("storefront74",W,H);cv.width=Math.round(W*scale);cv.height=Math.round(H*scale);const c=cv.getContext('2d',{willReadFrequently:true});c.scale(cv.width/W,cv.height/H);draw(c,...args);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=textureFilter74();tx.minFilter=THREE.LinearMipmapLinearFilter;return tx;}
