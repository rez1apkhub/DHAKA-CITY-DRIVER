// One calibrated response for all devices: bounded yaw is proportional to
// effort, not the old saturated product of steering gain and steering upgrade.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const steeringState203=()=>({effort:0});
export function resetSteering203(s){s.effort=0;return 0;}
export function steeringStep203(s,input,dt,speed=0,tier='rickshaw'){
 if(!Number.isFinite(dt)||dt<=0)return s.effort;
 const goal=clamp(Number(input)||0,-1,1),initial=clamp(s.effort||0,-1,1);
 const attack=({rickshaw:.23,premium:.24,cng:.26,car:.28}[tier]??.24)+.12*clamp(Math.abs(speed)/12,0,1);
 const tau=goal===0||initial*goal<0?.043:attack;
 const e=Math.exp(-dt/tau);
 s.effort=goal+(initial-goal)*e;
 if(Math.abs(s.effort)<.006&&goal===0)s.effort=0;
 return clamp(goal+(initial-goal)*tau*(1-e)/dt,-1,1);
}
export function steeringYaw203(speed,effort,tier='rickshaw',grip=1,upgrade=1){
 const v=Math.abs(speed),r=({rickshaw:1.65,premium:1.85,cng:2.05,car:2.8}[tier]??2.05);
 // A tight turning radius at crawling speeds; the highway response is
 // deliberately limited by speed, not capped after multiplying input.
 const cap=1.43/(1+(v/4.9)**1.8);
 const full=Math.min(v/r,cap)*clamp(grip,.65,1)*clamp(upgrade,.85,1.12);
 const u=clamp(effort,-1,1), shaped=u*(.60+.40*Math.abs(u));
 return Math.sign(speed)*full*shaped;
}
