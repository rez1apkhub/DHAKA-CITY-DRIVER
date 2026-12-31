import {hash169} from '../core/streetLife169.js';
export const marketGoods170=Object.freeze({
 tea:[0xc89962,0xf0d8ae,0xb2723b],grocery:[0xd7a642,0x479b7f,0xbe6344],fruit:[0xe7aa34,0x6ba333,0xc9533b],food:[0xf1dcc0,0xb5834a,0x8eaf64],
 pharmacy:[0xb8e2df,0xffffff,0x75a6c0],clothes:[0x974b84,0x6688c3,0xd19e50],vegetables:[0x68a449,0x9bab42,0x537b36],bakery:[0xd4a465,0xefd391,0xab7144]
});
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const fill=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function gradient(c,x,y,x2,y2,stops,fallback){
 const g=c.createLinearGradient(x,y,x2,y2);
 if(!g?.addColorStop)return fallback;
 for(const [p,color] of stops)g.addColorStop(p,color);return g;
}
function dot(c,color,x,y,rx,ry=rx){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
}
// All motifs are baked into the existing 512 x 384 sign/front texture.
function goods(c,type,x,y,color,r,j){
 const base=hex(color);
 if(type==='fruit'||type==='vegetables'){
  for(let i=0;i<3;i++){
   const dx=x+7+i*9,dy=y+25-(i%2)*6;
   dot(c,'#00000042',dx+1,dy+2,6,5);dot(c,base,dx,dy,5+r*3,6+r*3);
   dot(c,'#fff8bc69',dx-2,dy-3,2,1.6);fill(c,'#465b32',dx,dy-8,1.7,3);
  }
 }else if(type==='tea'||type==='food'){
  const yy=y+7+r*8;
  fill(c,'#e1e4d6',x+3,yy,22,15);dot(c,'#d5d9cb',x+14,yy+15,11,5);
  dot(c,'#635749',x+14,yy,11,4);dot(c,base,x+14,yy,8,2.5);
  if(type==='tea'){c.strokeStyle='#e1e4d6';c.lineWidth=3;c.beginPath();c.arc(x+25,yy+7,5,0,Math.PI*2);c.stroke();}
  else{for(let i=0;i<3;i++)dot(c,'#f1ce90',x+8+i*5,yy-1,2.6,2);}
 }else if(type==='clothes'){
  for(let k=0;k<3;k++){
   fill(c,base,x+1,y+6+k*8,28,7);fill(c,'#ffffff55',x+1,y+6+k*8,28,2);fill(c,'#00000040',x+23,y+6+k*8,6,7);
  }
 }else if(type==='bakery'){
  dot(c,'#503729',x+15,y+23,15,8);dot(c,base,x+14,y+20,14,9);
  for(let k=0;k<3;k++)fill(c,'#f1d5a2',x+7+k*5,y+14,2,7);
 }else if(type==='pharmacy'||j%2===0){
  const h=18+r*10;fill(c,base,x+3,y+31-h,24,h);fill(c,'#ffffffb0',x+5,y+34-h,19,5);
  fill(c,'#22342e45',x+23,y+31-h,4,h);fill(c,'#fff9e0a0',x+6,y+24,13,2);
  if(type==='pharmacy'){fill(c,'#326e72',x+11,y+15,8,2);fill(c,'#326e72',x+14,y+12,2,8);}
 }else{
  const h=20+r*10;fill(c,base,x+6,y+31-h,19,h);fill(c,'#c8c3ac',x+10,y+27-h,11,5);
  fill(c,'#fff9d175',x+8,y+20-h+12,14,7);fill(c,'#ffffff35',x+7,y+33-h,2,h-3);
 }
}
export function marketFacade170(c,type,labels){
 const [bn,en,trim]=labels,colors=marketGoods170[type]??marketGoods170.grocery,w=512,h=384,primary=hex(trim);
 fill(c,'#c5b294',0,0,w,h);
 fill(c,'#1f2926',0,0,w,100);fill(c,primary,5,5,w-10,90);
 fill(c,gradient(c,0,5,0,95,[[0,'#ffffff25'],[.5,'#00000000'],[1,'#00000044']],'#00000013'),5,5,w-10,90);
 fill(c,'#ffeac4',10,10,w-20,2);fill(c,'#ffeac4',10,89,w-20,2);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fffbea';
 c.font='bold 43px sans-serif';c.fillText(bn,w/2,37,w-30);c.font='bold 21px sans-serif';c.fillText(en,w/2,74,w-30);
 // Light catches the fabric folds, with a dark cast-shadow below the canopy.
 for(let i=0;i<16;i++){
  fill(c,i%2?'#eee0bc':primary,i*32,100,32,27);
  fill(c,'#ffffff38',i*32+2,100,5,24);fill(c,'#00000028',i*32+26,100,6,27);
 }
 fill(c,'#171d1b',0,126,w,7);
 fill(c,'#3c433a',13,133,486,220);
 fill(c,gradient(c,0,133,0,316,[[0,'#12221e'],[.55,'#435044'],[1,'#29342d']],'#293b32'),23,134,466,183);
 for(let j=0;j<3;j++){
  const y=148+j*52;
  fill(c,'#18231f',25,y+36,462,5);
  for(let i=0;i<13;i++){
   const x=29+i*35,r=hash169(i+j*13,type.length);goods(c,type,x,y,colors[(i+j)%colors.length],r,j);
  }
  fill(c,'#ad8b63',25,y+34,462,5);fill(c,'#dac4a0',25,y+34,462,1);
 }
 // Price-card strips, crates and natural shadows make the displays read as
 // real local stalls rather than a flat repeating wall. Baked into same atlas.
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  const x=39+i*76,y=188+j*52;
  fill(c,'#241e1855',x+1,y+1,20,9);fill(c,'#e8ddbd',x,y,20,8);
  fill(c,'#84745e',x+3,y+2,11,2);fill(c,'#73614d',x+4,y+5,8,1);
 }
 // Wood counter grain and recessed framing.
 fill(c,'#c5a579',12,316,488,7);fill(c,'#99724d',12,323,488,31);
 for(let i=0;i<17;i++)fill(c,i%2?'#b0865c':'#81613f',17+i*29,325,1,25);
 fill(c,'#594b3b',12,352,488,6);
 fill(c,'#e0cfb2',0,133,12,251);fill(c,'#e0cfb2',500,133,12,251);
 fill(c,'#6c6354',9,133,3,224);fill(c,'#6c6354',500,133,3,224);
 fill(c,'#ab9b7d',0,358,w,26);fill(c,'#c6b79b',0,358,w,3);
}
