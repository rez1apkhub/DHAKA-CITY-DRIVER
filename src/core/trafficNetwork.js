import {junctionAt} from './junctions.js';
export function coordinatedPhase(seconds,z,axis='main') {
 const t=((seconds+Math.round(z/180)*7)%44+44)%44;
 if(axis==='main') return t<18?'green':t<21?'amber':'red';
 return t>=23&&t<39?'green':t>=39&&t<42?'amber':'red';
}
export function turnPlan(e,j){const bypass=e.x<-18;return {z:j,from:e.x,to:bypass?(e.dir<0?-4.5:4.5):(e.dir<0?-30.5:-27.5),dir:e.dir,progress:0};}
export function advanceTurn(t,meters){const length=Math.abs(t.to-t.from);t.progress=Math.min(1,t.progress+meters/length);const u=t.progress;const x=t.from+(t.to-t.from)*(u*u*(3-2*u));const z=t.z+t.dir*3*Math.sin(2*Math.PI*u);return {x,z,done:u>=1};}
export function trafficColor(count){return count>=5?'#e05247':count>=2?'#e9a42c':'#35a568';}
export function turnGuidance(path){for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];if(Math.abs(b.x-a.x)>10&&Math.abs(b.z-a.z)<1){const dir=i>1?Math.sign(a.z-path[i-2].z):-1;return {distance:path.slice(1,i).reduce((sum,v,k)=>sum+Math.hypot(v.x-path[k].x,v.z-path[k].z),0),side:(b.x-a.x)*dir>0?'Left':'Right'};}}return null;}
export function trafficCost(list,a,b){if(a.x!==b.x)return 0;const lo=Math.min(a.z,b.z),hi=Math.max(a.z,b.z);return list.filter(e=>e.type==='veh'&&e.z>=lo&&e.z<hi&&Math.abs(e.x-a.x)<9&&e.speed<2).length*18;}
export function nextJunction(z,dir){let j=junctionAt(z).z;if((j-z)*dir<0)j+=dir*180;return j;}
