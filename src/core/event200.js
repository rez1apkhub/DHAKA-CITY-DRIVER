import {byId} from '../data/locations.js';
import {business160,extraLock156,EVENT_LIMIT231} from './business160.js';
import {fareMultiplier143} from './career146.js';
const legs={
 'event-dawn':[['shyamoli','asad-gate',260],['asad-gate','farmgate',310]],
 'event-rain':[['dhanmondi','shahbag',360],['shahbag','new-market',310],['new-market','karwan-bazar',400]],
 'event-night':[['farmgate','karwan-bazar',460],['karwan-bazar','mohakhali',500],['mohakhali','banani',360]],
 'event-campus':[['nilkhet','shahbag',280],['shahbag','new-eskaton',310],['new-eskaton','dhanmondi',380]],
 'event-clinic':[['mirpur-10','agargaon',420],['agargaon','shyamoli',340],['shyamoli','dhanmondi',350]]
};
export const eventLegs200=id=>legs[id]??[];
export function eventSession200(d){
 const s=d.event200;return s&&legs[s.id]&&Number.isInteger(s.day)&&s.day>0&&s.day<=business160(d).day&&Number.isInteger(s.next)&&s.next>=0&&s.next<legs[s.id].length?{...s,earned:Number.isFinite(s.earned)?Math.max(0,s.earned):0,total:legs[s.id].length}:null;
}
export function eventLock200(d,id){
 if(!legs[id])return 'Unknown event';const s=eventSession200(d);if(s)return s.id===id&&!s.running?'':'Finish the active City Event first';
 const b=business160(d);if((b.eventToday231??0)>=EVENT_LIMIT231)return 'City Event daily limit reached · 1 package/Game Day';
 return extraLock156(d);
}
export function eventStart200(d,id){
 if(eventLock200(d,id))return false;
 const s=eventSession200(d);
 const b=business160(d);b.eventToday231=EVENT_LIMIT231;
 d.event200=s?{...s,running:true}:{id,day:business160(d).day,next:0,running:true,earned:0};
 return true;
}
export function eventComplete200(d,id,payout){
 const s=eventSession200(d);if(!s||!s.running||s.id!==id||!(payout>0))return {done:false,bonus:0};
 const next=s.next+1,earned=s.earned+payout,done=next===s.total;business160(d).eventToday231=EVENT_LIMIT231;
 const bonus=done?eventCompletionBonus231(earned):0;
 d.event200=done?null:{id:s.id,day:s.day,next,running:false,earned};
 return {done,bonus,next,total:s.total};
}
export function eventAbort200(d){d.event200=null;}
// The headline is the actual gross cash paid on a clean completion. Keep
// scaling narrow so upgraded vehicles cannot multiply the premium package.
export const eventCompletionBonus231=earned=>Math.min(600,Math.round(Math.max(0,earned)*.15/5)*5);
export function reward200(q,d){
 const base=Math.max(0,Number(q.baseReward200??q.reward)||0);
 const m=Math.min(1.20,fareMultiplier143(d.career?.active,d.upgrades));
 const first=eventLegs200(q.id)[0]?.[2],leg=first?Math.max(.75,Math.min(1.25,q.meters/first)):1;
 return Math.round(base*m*leg/5)*5;
}
// Quote total and remaining rewards using the same calculation as launch.
// A continuation reflects the money already earned, not the first-leg price.
export function eventPackage231(q,d){
 const list=eventLegs200(q.id),s=eventSession200(d),active=s?.id===q.id?s:null;
 const amounts=list.map(([, ,meters])=>reward200({...q,meters},d));
 const next=active?.next??0,earned=active?.earned??0,remaining=amounts.slice(next).reduce((a,b)=>a+b,0);
 const bonus=eventCompletionBonus231(earned+remaining);
 return {amounts,next,earned,remaining,bonus,total:earned+remaining+bonus};
}
export function eventConfig200(cfg,d){
 if(!cfg?.event144)return cfg;
 const s=eventSession200(d),i=s?.id===cfg.id?s.next:0,list=eventLegs200(cfg.id);
 const [from,to,meters]=list[i]??list[0];
 const q={...cfg,from,to,meters,km:meters/220,pickup:byId[from],dest:byId[to],eventLeg200:i+1,eventTotal200:list.length,reward:reward200({...cfg,meters,reward:cfg.baseReward200??cfg.reward},d)};
 return q;
}
