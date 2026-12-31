import {byId} from '../data/locations.js';
import {business160,extraLock156} from './business160.js';
import {scaledFare143,extraReward156} from './career146.js';
const legs={
 'event-dawn':[['shyamoli','asad-gate',260],['asad-gate','farmgate',310]],
 'event-rain':[['dhanmondi','shahbag',360],['shahbag','new-market',310],['new-market','karwan-bazar',400]],
 'event-night':[['farmgate','karwan-bazar',460],['karwan-bazar','mohakhali',500],['mohakhali','banani',360]],
 'event-campus':[['nilkhet','shahbag',280],['shahbag','new-eskaton',310],['new-eskaton','dhanmondi',380]],
 'event-clinic':[['mirpur-10','agargaon',420],['agargaon','shyamoli',340],['shyamoli','dhanmondi',350]]
};
export const eventLegs200=id=>legs[id]??[];
export function eventSession200(d){
 const s=d.event200;return s&&legs[s.id]&&s.day===business160(d).day&&Number.isInteger(s.next)&&s.next>=0&&s.next<legs[s.id].length?{...s,earned:Number.isFinite(s.earned)?Math.max(0,s.earned):0,total:legs[s.id].length}:null;
}
export function eventLock200(d,id){
 if(!legs[id])return 'Unknown event';const s=eventSession200(d);if(s)return s.id===id&&!s.running?'':'Finish the active City Event first';
 return extraLock156(d);
}
export function eventStart200(d,id){
 if(eventLock200(d,id))return false;
 const s=eventSession200(d);
 d.event200=s?{...s,running:true}:{id,day:business160(d).day,next:0,running:true,earned:0};
 return true;
}
export function eventComplete200(d,id,payout){
 const s=eventSession200(d);if(!s||!s.running||s.id!==id||!(payout>0))return {done:false,bonus:0};
 const next=s.next+1,earned=s.earned+payout,done=next===s.total;
 const bonus=done?Math.min(180,Math.round(earned*.08/5)*5):0;
 d.event200=done?null:{id:s.id,day:s.day,next,running:false,earned};
 return {done,bonus,next,total:s.total};
}
export function eventAbort200(d){d.event200=null;}
export function reward200(q,d){
 const id=q.id??'',kind=id.startsWith('event-')?'event':id.startsWith('dispatch-')?'dispatch':'quick';
 const fair=scaledFare143(35+32*(q.meters/220),d.career?.active,d.upgrades),factor=kind==='event'?2.35:kind==='dispatch'?2:1.5;
 return Math.round(Math.max(fair*factor,extraReward156(q.reward,d.career?.active,d.upgrades)*1.10)/5)*5;
}
export function eventConfig200(cfg,d){
 if(!cfg?.event144)return cfg;
 const s=eventSession200(d),i=s?.id===cfg.id?s.next:0,list=eventLegs200(cfg.id);
 const [from,to,meters]=list[i]??list[0];
 const q={...cfg,from,to,meters,km:meters/220,pickup:byId[from],dest:byId[to],eventLeg200:i+1,eventTotal200:list.length,reward:reward200({...cfg,meters,reward:cfg.baseReward200??cfg.reward},d)};
 return q;
}
