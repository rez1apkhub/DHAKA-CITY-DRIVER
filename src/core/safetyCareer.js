import {coordinatedPhase,nextJunction} from './trafficNetwork.js';
export const dhakaDay=(now=Date.now())=>new Date(now+6*3600000).toISOString().slice(0,10);
export function dailySafety(m,unsafe=false,day=dhakaDay()){
 if(m.day!==day){m.day=day;m.dayTrips=0;m.dayUnsafe=false;m.dayAward=false;}
 if(unsafe){m.dayUnsafe=true;return 0;}
 m.dayTrips++; if(m.dayTrips>=5&&!m.dayUnsafe&&!m.dayAward){m.dayAward=true;return 300;}return 0;
}
export function manualRepayment(d){const paid=Math.min(Math.max(0,d.wallet),Math.max(0,d.medical.debt));d.wallet-=paid;d.medical.debt-=paid;return paid;}
export function signalViolation(before,after,clock){
 if(before.x>=-1||before.x<-8.05||after.x>=-1||after.x<-8.05||after.z>=before.z||after.speed<.5)return null;
 const j=nextJunction(before.z-9,-1),line=j+9;
 return before.z>line&&after.z<=line&&coordinatedPhase(clock,j)==='red'?j:null;
}
export function chargeSignal(d){const paid=Math.min(150,Math.max(0,d.wallet));d.wallet-=paid;d.medical.trafficDebt+=150-paid;d.medical.redLights++;d.medical.streak=0;d.stats.reputation=Math.max(0,d.stats.reputation-3);dailySafety(d.medical,true);return paid;}
