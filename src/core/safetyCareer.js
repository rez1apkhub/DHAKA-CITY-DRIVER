import {portal130} from './flyover130.js';
import {coordinatedPhase,nextJunction} from './trafficNetwork.js';
export const dhakaDay=(now=Date.now())=>new Date(now+6*3600000).toISOString().slice(0,10);
export function dailySafety(m,unsafe=false,day=dhakaDay()){
 if(m.day!==day){m.day=day;m.dayTrips=0;m.dayUnsafe=false;m.dayAward=false;}
 if(unsafe){m.dayUnsafe=true;return 0;}
 m.dayTrips++; if(m.dayTrips>=5&&!m.dayUnsafe&&!m.dayAward){m.dayAward=true;return 300;}return 0;
}
export function manualRepayment(d){const paid=Math.min(Math.max(0,d.wallet),Math.max(0,d.medical.debt));d.wallet-=paid;d.medical.debt-=paid;return paid;}
export function signalViolation(before,after,clock){
 if(before.flyover130||after.flyover130)return null;
 const dir=Math.sign(after.z-before.z);
 if(!dir||after.speed<.5||before.x*dir<1||before.x*dir>9.05||after.x*dir<1||after.x*dir>9.05)return null;
 const j=nextJunction(before.z,dir),distance=before.flyoverEnabled130&&portal130(j)?15:9,line=j-dir*distance;
 return (before.z-line)*dir<0&&(after.z-line)*dir>=0&&coordinatedPhase(clock,j)==='red'?j:null;
}
export function chargeSignal(d){const paid=Math.min(50,Math.max(0,d.wallet));d.wallet-=paid;d.medical.trafficDebt+=50-paid;d.medical.redLights++;d.medical.streak=0;d.stats.reputation=Math.max(0,d.stats.reputation-3);dailySafety(d.medical,true);return paid;}
