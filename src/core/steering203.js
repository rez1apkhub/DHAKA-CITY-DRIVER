// One calibrated response for all devices. V204 gives small taps a little
// more authority, while high-speed full-lock remains tightly bounded.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const RELEASE=.043;
export const steeringState203=()=>({effort:0});
export function resetSteering203(s){s.effort=0;return 0;}
// Exact exponential integral keeps response consistent across frame rates.
function advance(initial,goal,dt,tau){
 const change=-Math.expm1(-dt/tau);
 return {end:initial+(goal-initial)*change,
  area:goal*dt+(initial-goal)*tau*change};
}
export function steeringStep203(s,input,dt,speed=0,tier='rickshaw'){
 if(!Number.isFinite(dt)||dt<=0)return s.effort;
 const goal=clamp(Number(input)||0,-1,1),initial=clamp(s.effort||0,-1,1);
 const attack=({rickshaw:.199,premium:.209,cng:.229,car:.249}[tier]??.215)+.12*clamp(Math.abs(speed)/12,0,1);
 let result;
 // Release old steering promptly, but build opposite steering progressively
 // after crossing neutral instead of snapping to the opposite lock.
 if(initial*goal<0){
  const cross=RELEASE*Math.log1p(Math.abs(initial/goal));
  if(dt<=cross)result=advance(initial,goal,dt,RELEASE);
  else{
   const before=advance(initial,goal,cross,RELEASE);
   const after=advance(0,goal,dt-cross,attack);
   result={end:after.end,area:before.area+after.area};
  }
 }else result=advance(initial,goal,dt,goal===0?RELEASE:attack);
 s.effort=clamp(result.end,-1,1);
 if(Math.abs(s.effort)<.006&&goal===0)s.effort=0;
 return clamp(result.area/dt,-1,1);
}
export function steeringYaw203(speed,effort,tier='rickshaw',grip=1,upgrade=1){
 const v=Math.abs(speed),r=({rickshaw:1.58,premium:1.78,cng:1.96,car:2.68}[tier]??1.96);
 // Slightly more low-speed authority; fade out additional lock at speed.
 const boost=.05*(1-clamp((v-3)/7,0,1));
 const cap=1.43*(1+boost)/(1+(v/4.9)**1.8);
 const full=Math.min(v/r,cap)*clamp(grip,.65,1)*clamp(upgrade,.85,1.12);
 const u=clamp(effort,-1,1), shaped=u*(.677+.323*Math.abs(u));
 return Math.sign(speed)*full*shaped;
}
