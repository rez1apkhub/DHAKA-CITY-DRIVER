// Deterministic civic frontage variants, inserted only in eligible commercial slots.
export const CIVIC_LOTS148=Object.freeze([
 {kind:'bus-counter',bn:'বাস টিকিট কাউন্টার',en:'CITY BUS COUNTER',wall:0xd4d1b9,trim:0x30634e,style:'cream',height:5.7},
 {kind:'clinic',bn:'পাড়া স্বাস্থ্যসেবা',en:'COMMUNITY CLINIC',wall:0xcfd9d8,trim:0x2e8088,style:'glass',height:8.2},
 {kind:'stationery',bn:'বই ও স্টেশনারি',en:'BOOKS & STATIONERY',wall:0xd7baa0,trim:0x8c5637,style:'render',height:5.5}
]);
const mod=(n,m)=>(n%m+m)%m;
export function civicVariant148(n,side,slot,local){
 if(local||![3,5,9,11,13].includes(slot))return null;
 const k=mod(Math.floor(n/14)+(side>0?2:0),5);
 if(k===0&&slot===3)return 'bus-counter';
 if(k===1&&slot===9)return 'clinic';
 if(k===2&&slot===11)return 'stationery';
 return null;
}
// Small bounded browsing motions; existing collision/reservation check owns movement.
export function browse148(role,time,index){
 const t=time*.7+index*1.71;
 if(role==='queue')return {z:(index%2?.72:-.72)+Math.sin(t*.35)*.075,walk:0,gesture:.12};
 if(role==='shopping'||role==='medicine')return {z:Math.sin(t*.45)*.52,walk:Math.abs(Math.cos(t*.45))*.29,gesture:.28+.20*Math.sin(t)};
 if(role==='eating'||role==='food')return {z:Math.sin(t*.24)*.14,walk:0,gesture:.43+.15*Math.sin(t*1.6)};
 return {z:0,walk:0,gesture:.10};
}
