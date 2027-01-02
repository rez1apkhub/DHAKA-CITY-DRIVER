import {BYPASS_X} from './roadDimensions161.js';
import {groundLanes138,surfaceHeight130,elevated130,portal130} from './flyover130.js';
import {isShortcutConnector} from './urban46.js';
import {localX65,localJunction65} from './roadplay.js';
import {junctionAt} from './junctions.js';
// Keep AI, violation checks, lamps and countdown on the same 44-second cycle.
const cycleTime127=(seconds,z)=>((seconds+Math.round(z/180)*7)%44+44)%44;
const phaseAt127=(t,axis)=>axis==='main'?(t<18?'green':t<21?'amber':'red'):(t>=23&&t<39?'green':t>=39&&t<42?'amber':'red');
export function coordinatedPhase(seconds,z,axis='main'){
 return phaseAt127(cycleTime127(seconds,z),axis);
}
export function coordinatedSignal127(seconds,z,axis='main'){
 const t=cycleTime127(seconds,z),phase=phaseAt127(t,axis);
 // The cross-axis red phase spans the cycle boundary; show time until its
 // actual green phase, not an incorrect reset at the end of the cycle.
 const end=axis==='main'?(phase==='green'?18:phase==='amber'?21:44):(phase==='green'?39:phase==='amber'?42:t<23?23:67);
 const remaining=end-t;
 return {phase,remaining,countdown:Math.max(1,Math.ceil(remaining-1e-9))};
}
export function turnPlan(e,j){const bypass=e.x<-18;return {z:j,from:e.x,to:bypass?(e.dir<0?-4.5:4.5):(e.dir<0?BYPASS_X-1.5:BYPASS_X+1.5),dir:e.dir,progress:0};}
export function advanceTurn(t,meters){const length=Math.abs(t.to-t.from);t.progress=Math.min(1,t.progress+meters/length);const u=t.progress;const x=t.from+(t.to-t.from)*(u*u*(3-2*u));const z=t.z+t.dir*3*Math.sin(2*Math.PI*u);return {x,z,done:u>=1};}
export function trafficColor(count){return count>=5?'#e05247':count>=2?'#e9a42c':'#35a568';}
export function turnGuidance(path){for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];if(Math.abs(b.x-a.x)>10&&Math.abs(b.z-a.z)<=6){const dir=i>1?Math.sign(a.z-path[i-2].z):-1;return {distance:path.slice(1,i).reduce((sum,v,k)=>sum+Math.hypot(v.x-path[k].x,v.z-path[k].z),0),side:(b.x-a.x)*dir>0?'Left':'Right'};}}return null;}
export function trafficCost(list,a,b){if(a.z===b.z)return 0;const road=x=>x<BYPASS_X-10?2:x<-18?1:0;if(road(a.x)!==road(b.x))return 0;const lo=Math.min(a.z,b.z),hi=Math.max(a.z,b.z);return list.filter(e=>e.type==='veh'&&(!a.flyover130&&!b.flyover130?!e.flyover130:!!e.flyover130)&&e.z>=lo&&e.z<hi&&road(e.x)===road(a.x)&&e.speed<2).length*18;}
export function nextJunction(z,dir){let j=junctionAt(z).z;if((j-z)*dir<0)j+=dir*180;return j;}

// V55: arc-length sampled turns. Offset coordinates match procedural road geometry;
// headings are calculated in world space by the rendering/physics caller.
const point55=(x,z)=>({x,z});
function curve55(out,a,b,c,d){
 for(let i=1;i<=24;i++){const t=i/24,u=1-t;out.push({x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,z:u*u*u*a.z+3*u*u*t*b.z+3*u*t*t*c.z+t*t*t*d.z});}
}
export function makeTurn55(e,j,mode='connector',customTo=null){
 const dir=e.dir,from=e.x,side=mode==='spur'&&junctionAt(j).four&&from>-8&&from<8,alley=mode==='alley';
 const to=customTo??(side?from:from<-18?(e.flyoverEnabled130?groundLanes138(dir)[0]:dir<0?-4.5:4.5):(dir<0?BYPASS_X-1.5:BYPASS_X+1.5));
 const offset=alley?2.4:5.7,start=point55(from,j-dir*offset),end=point55(to,j+dir*offset),out=[start];
 const p=(x,dz)=>point55(x,j+dz);
 let holdIndex=-1;
 if(side){
  curve55(out,start,p(from,-dir*2.6),p(9,-2),p(13,-2));
  curve55(out,out.at(-1),p(18,-2),p(24,-2),p(25,-1.8));
  curve55(out,out.at(-1),p(27,-1.5),p(27,1.5),p(25,2));
  curve55(out,out.at(-1),p(21,2),p(16,2),p(13,2));holdIndex=out.length-1;
  curve55(out,out.at(-1),p(9,2),p(to,dir*2.6),end);
 }else{
  const laneZ=(to>from?-1:1)*(alley?1.2:2.2),span=to-from;
  curve55(out,start,p(from,-dir*offset*.28),p(from+span*.18,laneZ),p(from+span*.34,laneZ));
  curve55(out,out.at(-1),p(from+span*.52,laneZ),p(from+span*.72,laneZ),p(from+span*.82,laneZ));
  curve55(out,out.at(-1),p(to,laneZ),p(to,dir*offset*.36),end);
 }
 let length=0;for(let i=0;i<out.length;i++){if(i)length+=Math.hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z);out[i].s=length;}
 return {z:j,from,to,dir,mode:mode.startsWith('flyover-')?mode:side?'spur':alley?'alley':'connector',points:out,length,distance:0,hold:holdIndex<0?null:out[holdIndex].s};
}
export function sampleTurn55(t,distance=t.distance){
 const s=Math.max(0,Math.min(t.length,distance));let lo=0,hi=t.points.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(t.points[mid].s<=s)lo=mid;else hi=mid;}
 const a=t.points[lo],b=t.points[hi],f=(s-a.s)/Math.max(.0001,b.s-a.s);
 return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,done:s>=t.length};
}
export function nextTurnDistance55(t,step,seconds){
 let next=Math.min(t.length,t.distance+Math.max(0,step));
 // Right-spur vehicles await a safe cross-axis phase before returning to main.
 if(t.hold!==null&&t.distance<=t.hold+.0001&&next>t.hold&&coordinatedPhase(seconds,t.z,'cross')!=='green')next=t.hold;
 return Math.max(t.distance,next);
}
export function turnConflict55(e,actors,j){
 return actors.some(o=>o!==e&&o.type==='veh'&&o.turn&&Math.abs(o.turn.z-j)<1&&
   ((e.x<-18&&o.x<-18)||(e.x>=-18&&o.x>-18&&o.x<11))&&Math.abs(o.x-e.x)<15);
}
export function turnEntry55(e,t,actors,p){
 if(actors.some(o=>o!==e&&o.turn&&Math.abs(o.turn.z-t.z)<7))return false;
 // Do not initiate across an occupied connector or into a stopped exit lane.
 return [...actors,{...p,w:p.width||1.3,l:p.length||2.6,type:'player'}].every(o=>{
  if(o===e||elevated130(o)||o.type==='obs'&&!o.solid)return true;
  if(Math.abs(o.z-t.z)>9+(o.l||1)/2)return true;
  if(Math.abs(o.x-e.x)<1.5&&(o.z-e.z)*e.dir<0&&Math.abs(o.z-e.z)>(e.l+(o.l||1))/2)return true;
  // On a long neighbourhood link a player halfway along the street is
  // not blocking the entrance. The moving AI still checks its swept path;
  // keep the mouth and exit clear and serialize conflicting active turns.
  if(Math.abs(t.to-t.from)>55&&Math.abs(o.x-t.from)>22&&Math.abs(o.x-t.to)>13)return true;
  return Math.abs(o.x-t.from)>Math.abs(t.to-t.from)+5&&!(t.mode==='spur'&&o.x>0&&o.x<28);
 });
}
// Headway-based speed cap prevents the ordinary AI from repeatedly nudging
// a stationary queue while still allowing faster following on open road.
export function queueSpeed55(gap,lead,cruise,speed){
 const safe=1.35+Math.max(0,speed)*.45;
 if(gap<=1.2)return 0;
 return Math.min(cruise,Math.max(0,lead)+Math.sqrt(2*3.5*Math.max(0,gap-safe)));
}

// V66: outer local road <-> bypass turns on shared junction surfaces.
export function localTurn66(e,j){
 const narrow=isShortcutConnector(j);if(!localJunction65(j)&&!narrow)return null;
 const dir=e.dir,local=!!e.local65,offset=narrow?2.4:5.7,entry=j-dir*offset,exit=j+dir*offset;
 const from=local?localX65(entry)+dir*1.7: BYPASS_X+dir*1.5;
 const to=local?BYPASS_X+dir*1.5:localX65(exit)+dir*1.7;
 const span=to-from,laneZ=span>0?-(narrow?1.2:2.2):(narrow?1.2:2.2),p=(x,z)=>point55(x,j+z),start={x:from,z:entry},end={x:to,z:exit},out=[start];
 curve55(out,start,p(from,-dir*1.8),p(from+span*.14,laneZ),p(from+span*.34,laneZ));
 curve55(out,out.at(-1),p(from+span*.52,laneZ),p(from+span*.72,laneZ),p(from+span*.82,laneZ));
 curve55(out,out.at(-1),p(to,laneZ),p(to,dir*2.1),end);
 let length=0;for(let i=0;i<out.length;i++){if(i)length+=Math.hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z);out[i].s=length;}
 return {z:j,from,to,dir,mode:'local66',localExit:!local,points:out,length,distance:0,hold:null};
}

export function signalHUD89(p,clock){
 if(p.flyover130||Math.abs(p.x)>11||Math.abs(Math.cos(p.yaw))<.65)return null;
 const dir=-Math.sign(Math.cos(p.yaw))*(p.speed<-.1?-1:1),j=nextJunction(p.z-dir*6,dir),distance=(j-p.z)*dir;
 return distance>=-6&&distance<=90?{junction:j,distance:Math.max(0,distance),stopDistance:Math.max(0,distance-(p.flyoverEnabled130&&portal130(j)?15.35:9.35)),...coordinatedSignal127(clock,j)}:null;
}
