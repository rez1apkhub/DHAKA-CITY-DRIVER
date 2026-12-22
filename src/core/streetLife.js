import {callProfiles} from './driveAudio.js';
export const calls=callProfiles.map(p=>p.line);
export function canCall({distance,occupied,visible,used,last,now}) {return !occupied&&visible&&!used&&distance<=18&&now-last>=12;}
export function cashLabel(wallet){return '৳ '+Math.round(Number(wallet)||0).toLocaleString('en-BD');}
export function hornProfile(kind,distance){const f={bus:180,cng:490,car:350,truck:150,bike:550}[kind]||350;return {f,volume:.13*Math.max(0,1-distance/35),duration:kind==='bus'?.48:.22};}

// V58 fictional game economy; driver stamina is independent of vehicle charge.
export const REST_MENU58=Object.freeze([
 {id:'paan',name:'তামাকবিহীন পান ও পানি',cost:10,gain:9,seconds:4,kinds:['paan']},
 {id:'tea',name:'চা ও বিস্কুট',cost:18,gain:18,seconds:6,kinds:['tea','restaurant']},
 {id:'snack',name:'সিঙ্গারা ও চা',cost:30,gain:28,seconds:8,kinds:['tea','restaurant']},
 {id:'rice',name:'ভাত, ডাল ও সবজি',cost:55,gain:50,seconds:12,kinds:['hotel','restaurant']},
 {id:'meal',name:'ভাত, মাছ/মাংস ও সবজি',cost:85,gain:75,seconds:16,kinds:['hotel','restaurant']}
]);
export const stamina58=v=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(100,v)):100;
export const fatigue58=(energy,seconds,speed,trip=false)=>stamina58(stamina58(energy)-(trip?12:Math.max(0,Number.isFinite(seconds)?seconds:0)*(Math.abs(speed)>.5?.035:0)));
export const staminaFactor58=energy=>.62+.38*Math.min(1,stamina58(energy)/25);
export function restQuote58(id,energy,wallet,kind){
 const item=REST_MENU58.find(x=>x.id===id&&x.kinds.includes(kind));if(!item||!Number.isFinite(wallet)||wallet<item.cost)return null;
 const gain=Math.min(100-stamina58(energy),item.gain);if(gain<.01)return null;
 return {...item,gain,target:stamina58(energy)+gain};
}
export function restReady58(p,lot){
 if(!lot||Math.abs(p.speed)>=.7||Math.abs(p.z-lot.z)>7)return false;
 if(Number.isFinite(lot.bayX))return Math.abs(p.x-lot.bayX)<=1.05;
 const x=p.x,side=lot.side;
 return side===-1?x>=-8.45&&x<=-7.15:side===1&&x>=7.15&&x<=8.45;
}

// Walk time depends on the actual curb-to-door distance, meal time remains unchanged.
export function restStage59(t,walk,eat){
 const w=Math.max(.1,walk),e=Math.max(0,eat);
 if(t<w)return {stage:'enter',progress:Math.max(0,t/w)};
 if(t<w+e)return {stage:'eat',progress:1};
 if(t<2*w+e)return {stage:'return',progress:1-(t-w-e)/w};
 return {stage:'done',progress:0};
}
