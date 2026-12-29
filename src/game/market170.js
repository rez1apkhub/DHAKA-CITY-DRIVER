import {hash169} from '../core/streetLife169.js';
export const marketGoods170=Object.freeze({
 tea:[0xc89962,0xf0d8ae,0xb2723b],grocery:[0xd7a642,0x479b7f,0xbe6344],fruit:[0xe7aa34,0x6ba333,0xc9533b],food:[0xf1dcc0,0xb5834a,0x8eaf64],
 pharmacy:[0xb8e2df,0xffffff,0x75a6c0],clothes:[0x974b84,0x6688c3,0xd19e50],vegetables:[0x68a449,0x9bab42,0x537b36],bakery:[0xd4a465,0xefd391,0xab7144]
});
const hex=n=>'#'+n.toString(16).padStart(6,'0');
export function marketFacade170(c,type,labels){
 const [bn,en,trim]=labels,colors=marketGoods170[type]??marketGoods170.grocery,w=512,h=384;
 c.fillStyle='#c9b79e';c.fillRect(0,0,w,h);
 c.fillStyle=hex(trim);c.fillRect(0,0,w,100);
 c.fillStyle='#ffecc2';c.fillRect(8,8,w-16,3);c.fillRect(8,91,w-16,3);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff8e9';c.font='bold 43px sans-serif';c.fillText(bn,w/2,38,w-26);c.font='bold 21px sans-serif';c.fillText(en,w/2,75,w-26);
 // Woven canopy and recessed open display: painted shading in one existing draw.
 for(let i=0;i<16;i++){c.fillStyle=i%2?'#eee0bc':hex(trim);c.fillRect(i*32,100,32,27);}
 c.fillStyle='#172725';c.fillRect(13,127,486,226);
 c.fillStyle='#38463c';c.fillRect(24,137,464,174);
 for(let j=0;j<3;j++){
  for(let i=0;i<11;i++){const x=35+i*40,y=151+j*53,r=hash169(i+j*11,type.length),color=colors[(i+j)%colors.length];c.fillStyle=hex(color);
   if(type==='fruit'||type==='vegetables'){c.beginPath();c.arc(x+14,y+12,6+r*6,0,Math.PI*2);c.fill();c.fillStyle='#e4e4c55a';c.fillRect(x+11,y+5,5,3);}
   else{c.fillRect(x,y+8-r*8,23,25+r*8);c.fillStyle='#fff7d377';c.fillRect(x+3,y+11,17,5);c.fillStyle='#1225254d';c.fillRect(x+20,y+8,3,22);}
  }c.fillStyle='#a1825e';c.fillRect(25,188+j*53,462,6);
 }
 c.fillStyle='#b08a63';c.fillRect(12,316,488,40);c.fillStyle='#6f5946';c.fillRect(12,347,488,9);
 c.fillStyle='#d5c5a9';c.fillRect(0,127,12,257);c.fillRect(500,127,12,257);
}
