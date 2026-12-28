import {BUS_STYLES} from './pickup.js';

// Procedural designs inspired by the supplied Dhaka vehicle references.
// Stable catalogue: no texture, material or random paint variant per spawned vehicle.
const configs=[
 ['striped','BRTC','ঢাকা',0xe6e4db],
 ['savar','সাভার পরিবহন','সাভার · শ্যামলী',0xb63332],
 ['wave','লাব্বাইক','ঢাকা',0xc6d3d5],
 ['yellow','পরিস্থান','মিরপুর',0xe0b62d],
 ['wave','বিকাশ','ঢাকা',0xe5e9e3],
 ['striped','শিকড়','ঢাকা',0xc1c3b9],
 ['double','BRTC','DOUBLE DECKER',0xdeddd2],
 ['office','INCEPTA','STAFF BUS',0xe9eeec],
 ['office','INCEPTA VACCINE','STAFF BUS',0xe9eeec],
 ['office','BEXIMCO','STAFF BUS',0xe9eeec],
 ['office','SQUARE PHARMACEUTICALS','STAFF BUS',0xe9eeec],
 ['office','OFFICE BUS','STAFF TRANSPORT',0xe0e4e6],
 ['pink','BRTC','CITY SERVICE',0xd63183],
 ['dip','ডি.আই.পি','ঢাকা',0x8d6597],
 ['silver','ঢাকা চাকা','CITY SERVICE',0xd2d5d7],
 ['yellow','ঢাকা সিটি','ঢাকা',0xe3bd28],
 ['birds','সিটি সার্ভিস','ঢাকা',0x225ca2],
 ['hearts','নগর পরিবহন','ঢাকা',0x23528c],
];
export const FLEET153=BUS_STYLES.map((style,i)=>{
 const [pattern,label,board,roof]=configs[i];
 return Object.freeze({style,pattern,label,board,roof,modern:['pink','silver','office'].includes(pattern),double:pattern==='double'});
});
export function busDesign153(style){return FLEET153.find(b=>b.style[0]===(Array.isArray(style)?style[0]:style))??FLEET153[0];}
const corridors=[
 {areas:['shyamoli','mohammadpur','asad-gate','sangsad-bhaban','agargaon'],fleet:[1,1,1,2,4,5,0,6,15]},
 {areas:['uttara','banani','mohakhali','gulshan-1'],fleet:[12,12,13,13,14,6,0,7,8,9]},
 {areas:['mirpur-10','pallabi'],fleet:[3,3,15,1,2,5,6,16]},
 {areas:['motijheel','karwan-bazar','farmgate','new-eskaton','bashundhara-city'],fleet:[0,6,12,14,7,8,9,10,11]},
];
const city=[0,6,12,4,5,13,16,17,2,14,15];
const index=(a,r)=>a[Math.min(a.length-1,Math.max(0,Math.floor(r*a.length)))];
export function routeBus153(area,random=Math.random,bucket=null){
 const preferred=corridors.find(c=>c.areas.includes(area))?.fleet??city;
 const reusable=bucket?.filter(g=>preferred.some(i=>FLEET153[i].style[0]===g.userData.busStyle?.[0]));
 if(reusable?.length&&random()<.48)return index(reusable,random()).userData.busStyle;
 const i=random()<.68?index(preferred,random()):Math.min(FLEET153.length-1,Math.max(0,Math.floor(random()*FLEET153.length)));
 return FLEET153[i].style;
}
export function routeTruck153(area,random=Math.random){
 const office=['shyamoli','mohakhali','banani','uttara','karwan-bazar','motijheel','farmgate'].includes(area);
 const r=random();return r<(office?.23:.16)?'vaccine':r<(office?.42:.35)?'medicine':'cargo';
}
export function takeFleetMesh153(bucket,kind,variant){
 if(!bucket?.length)return null;
 if(kind!=='bus'&&kind!=='truck')return bucket.pop();
 const i=bucket.findIndex(g=>kind==='bus'?g.userData.busStyle?.[0]===variant[0]:g.userData.truckStyle153===variant);
 return i<0?null:bucket.splice(i,1)[0];
}
