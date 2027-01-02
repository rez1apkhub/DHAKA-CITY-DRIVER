import {civicVariant148} from '../core/street148.js';
// Original residential architecture and roadside market frontages. Fixed lot
// assignment means no changing buildings or extra streamed slots during trips.
export const NEIGHBORHOODS139=[
 {kind:'home-terrace',bn:'আবাসিক ভবন',en:'RESIDENCE',wall:0xe1d0b7,trim:0x5f8580,height:8.1,residential:true},
 {kind:'home-brick',bn:'আবাসিক বাড়ি',en:'RESIDENCE',wall:0xb37962,trim:0x645957,height:5.4,residential:true},
 {kind:'home-courtyard',bn:'পাড়া বাড়ি',en:'RESIDENCE',wall:0xc5d2b7,trim:0x598071,height:3.3,residential:true},
 {kind:'home-apartment',bn:'আবাসিক অ্যাপার্টমেন্ট',en:'RESIDENCE',wall:0xc0c5c9,trim:0x5e728b,height:10.8,residential:true},
 {kind:'mudi',bn:'মুদি দোকান',en:'GROCERY · RICE · DAL',wall:0xbcaa8a,trim:0x23634b,style:'cream',height:3.9,market139:true},
 {kind:'foodcart',bn:'চা ও চটপটির ভ্যান',en:'STREET FOOD · TEA',wall:0xb8a68b,trim:0xa84d29,height:3.2,market139:true},
 {kind:'produce',bn:'ফল ও সবজি বাজার',en:'FRUIT · VEGETABLES',wall:0xb8a68b,trim:0x517c38,height:3.3,market139:true}
];
const mod=(n,m)=>(n%m+m)%m;
function baseLotVariant243(n,s,local,types,profile=null){
 const idx=k=>types.findIndex(t=>t.kind===k);
 const workshop=local?mod(n,12)===10:s<0&&mod(n,24)===20;
 if(workshop)return idx('workshop');
 if(!local&&mod(n+(s>0?2:0),9)===1)return idx('tea');
 // Original civic landmarks spaced between ordinary storefronts.
 if(!local&&mod(n+(s>0?11:0),28)===6)return idx('hospital');
 if(!local&&mod(n+(s>0?7:0),32)===14)return idx('university');
 // Residential pockets alternate with market/civic blocks. Opposing sides
 // have different patterns; four consecutive homes never hide every service.
 const zone=mod(Math.floor(n/7)+(s>0?1:0),3),slot=mod(n+(s>0?3:0),14);
 const homes=['home-terrace','home-brick','home-courtyard','home-apartment'];
 // Preserve service cadence; change the mix of the remaining reusable lots.
 const variants={residential:[...homes,'school','mudi','pharmacy','playground'],modern:['office','home-apartment','bank','supermarket','mall','fashion','home-terrace'],commercial:['office','bank','mall','fashion','retail','electronics','home-apartment'],market:['market','produce','fruit','mudi','paan','foodcart','retail','sweets'],transit:['hotel','restaurant','retail','mudi','office','market','pharmacy'],civic:['school','university','hospital','playground','home-courtyard','flower'],heritage:['home-brick','home-courtyard','market','paan','fruit','mudi','sweets']};
 const theme=variants[profile];if(theme&&slot%4!==1&&slot%4!==3){const v=idx(theme[mod(n*3+(s>0?5:0),theme.length)]);if(v>=0)return v;}

 if(local?mod(n,6)<2:(zone===0?slot%2===0:zone===1?(slot+1)%4===0:(slot+2)%3===0))return idx(homes[mod(n+(s>0?2:0),4)]);
 // Preserve the four food categories at predictable intervals.
 const mix=['tea','mudi','hotel','market','paan','fruit','restaurant','foodcart','produce','pharmacy','school','flower','playground','supermarket'];
 const civic=civicVariant148(n,s,slot,local);if(civic&&idx(civic)>=0)return idx(civic);
 const k=mix[slot];
 if(zone===1&&[5,9,11,13].includes(slot)){const other=['bank','electronics','fashion','sweets','retail','university','office','mall'];return idx(other[mod(Math.floor(n/14)*3+slot+(s>0?5:0),other.length)]);}
 if(zone===2&&slot===11)return idx('stadium');
 if(zone===2&&slot===13)return idx('office');
 if(zone===0&&slot===10)return idx('hospital');
 if(zone===1&&slot===12)return idx('mall');
 return idx(k);
}
export function drawResidence139(c,w,h,t){
 c.fillStyle='#'+t.wall.toString(16).padStart(6,'0');c.fillRect(0,0,w,h);
 const floors=Math.max(1,Math.round(t.height/2.7)),fh=h/floors;
 // Brick joints or rendered plaster, shaded window recesses and balcony lines.
 if(t.kind==='home-brick'){c.fillStyle='#8e6254';for(let y=12;y<h;y+=17){c.fillRect(0,y,w,2);for(let x=(y%34?16:0);x<w;x+=34)c.fillRect(x,y-15,2,15);}}
 for(let floor=0;floor<floors;floor++){
  const top=floor*fh; c.fillStyle='#00000020';c.fillRect(0,top+fh-6,w,5);
  for(let j=0;j<3;j++){const x=37+j*156,y=top+fh*.19,ww=109,hh=fh*.56;
   if(floor===floors-1&&j===1){c.fillStyle='#463d34';c.fillRect(x+18,y-4,ww-36,fh*.8);c.fillStyle='#a58d67';c.fillRect(x+27,y+5,ww-54,fh*.68);continue;}
   c.fillStyle='#666b66';c.fillRect(x-5,y-4,ww+10,hh+8);c.fillStyle='#2a3e47';c.fillRect(x,y,ww,hh);
   c.fillStyle='#57747b';c.fillRect(x+6,y+6,ww*.47-9,hh-12);c.fillStyle='#9bada9';c.fillRect(x+ww*.56,y+6,ww*.36,hh*.27);
   c.fillStyle='#b8bcb0';for(let b=1;b<4;b++)c.fillRect(x+b*ww/4,y,3,hh);c.fillRect(x,y+hh*.49,ww,3);
  }
 }
}

// Add workshops in ordinary commercial sites without removing food, homes or civic landmarks.
export function lotVariant139(n,s,local,types,profile=null){const i=baseLotVariant243(n,s,local,types,profile);const kind=types[i]?.kind;if(['retail','office','bank','fashion','electronics','sweets','supermarket'].includes(kind)&&(s>0?mod(n+2,3)!==1:mod(n,3)===0))return types.findIndex(t=>t.kind==='workshop');return i;}
