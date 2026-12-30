import {WEATHER} from './advanced.js';
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
// Optional changing weather, driven by simulation time. Rain grip eases in
// over 14 active seconds; the existing atmosphere interpolates visual effects.
const CYCLE=[{kind:0,duration:90},{kind:1,duration:45},{kind:2,duration:85},{kind:1,duration:50},{kind:0,duration:90},{kind:3,duration:55},{kind:0,duration:50}];
export const WEATHER_CYCLE195=CYCLE.reduce((n,p)=>n+p.duration,0);
export function liveWeather195(elapsed){
 let time=((Number.isFinite(elapsed)?Math.max(0,elapsed):0)%WEATHER_CYCLE195),i=0;
 while(time>=CYCLE[i].duration){time-=CYCLE[i].duration;i++;}
 const next=WEATHER[CYCLE[i].kind],prev=WEATHER[CYCLE[(i+CYCLE.length-1)%CYCLE.length].kind];
 const k=clip(time/14,0,1),e=k*k*(3-2*k);
 return {...next,grip:prev.grip+(next.grip-prev.grip)*e};
}
// Orbit defaults are framed to include the entire vehicle, even in portrait.
export const initialPhoto195=()=>({yaw:Math.PI*.25,distance:8,height:3.5});
export function adjustPhoto195(p,action){
 const q={...p};
 if(action==='left')q.yaw-=Math.PI/8;
 if(action==='right')q.yaw+=Math.PI/8;
 if(action==='near')q.distance-=1.5;
 if(action==='far')q.distance+=1.5;
 if(action==='up')q.height+=1;
 if(action==='down')q.height-=1;
 q.yaw=((q.yaw%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
 q.distance=clip(q.distance,4.5,12.5);q.height=clip(q.height,1.8,7.5);return q;
}
export function photoOffset195(p,heading,aspect){
 const angle=p.yaw+heading,r=p.distance*(aspect<1?1.23:1);
 return {x:Math.sin(angle)*r,y:p.height,z:Math.cos(angle)*r};
}
