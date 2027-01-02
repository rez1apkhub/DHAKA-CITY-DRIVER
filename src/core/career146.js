import {reward200,eventConfig200} from './event200.js';
import {DISPATCH150,dispatchLock150} from './dispatch150.js';
import {byId} from '../data/locations.js';
import {round5} from './util.js';
import {dhakaDay} from './safetyCareer.js';
export const FARE_TIERS143=Object.freeze({rickshaw:1,premium:1.25,cng:1.60,car:2.10});
export function fareMultiplier143(tier='rickshaw',upgrades={}){
 const levels=['motor','battery','speed','brake','suspension','steering','lighting'].reduce((n,k)=>n+Math.min(5,Math.max(0,Number(upgrades?.[k])||0)),0);
 return (FARE_TIERS143[tier]??1)*(1+Math.min(.20,levels*.0075));
}
export const scaledFare143=(fare,tier,upgrades)=>Math.max(20,round5(Math.max(0,Number(fare)||0)*fareMultiplier143(tier,upgrades)));
export const QUICK_JOBS142=Object.freeze([
 {id:'q-market',title:'Bazaar delivery',bn:'বাজারের মাল পৌঁছে দিন',icon:'🧺',from:'shyamoli',to:'mohammadpur',meters:97,reward:325,diff:0,tod:.37,weather:0},
 {id:'q-shop',title:'Shop restock',bn:'দোকানে পণ্য পৌঁছে দিন',icon:'📦',from:'asad-gate',to:'sangsad-bhaban',meters:177,reward:475,diff:0,tod:.50,weather:0},
 {id:'q-food',title:'Food parcel delivery',bn:'খাবার পৌঁছে দিন',icon:'🍲',from:'dhanmondi',to:'new-market',meters:240,reward:650,diff:1,tod:.62,weather:0}
]);
export const CITY_EVENTS144=Object.freeze([
 {id:'event-dawn',title:'Sunrise Market Run',bn:'ভোরের বাজার',icon:'🌅',from:'shyamoli',to:'asad-gate',meters:260,reward:650,diff:0,tod:.25,weather:0},
 {id:'event-rain',title:'Monsoon Courier',bn:'বৃষ্টির মধ্যে ডেলিভারি',icon:'🌧️',from:'dhanmondi',to:'shahbag',meters:360,reward:850,diff:1,tod:.52,weather:2},
 {id:'event-night',title:'Night City Delivery',bn:'রাতের শহর',icon:'🌃',from:'farmgate',to:'karwan-bazar',meters:460,reward:1100,diff:2,tod:.04,weather:0},
 {id:'event-campus',title:'Campus Supply Circuit',bn:'বিশ্ববিদ্যালয় এলাকায় সরবরাহ',icon:'🎓',from:'nilkhet',to:'shahbag',meters:280,reward:750,diff:1,tod:.38,weather:0},
 {id:'event-clinic',title:'Medical Supply Run',bn:'চিকিৎসা সামগ্রী সরবরাহ',icon:'🏥',from:'mirpur-10',to:'agargaon',meters:420,reward:950,diff:2,tod:.67,weather:1}
]);
// V172: raise the payout factor only. The 1.35 vehicle cap and all
// shared Game Day eligibility, attempt limits and cooldowns stay unchanged.
export const EXTRA_PAYOUT_FACTOR172=.72;
export const extraReward156=(reward,tier,upgrades)=>Math.max(5,round5(Math.max(0,Number(reward)||0)*EXTRA_PAYOUT_FACTOR172*Math.min(1.35,fareMultiplier143(tier,upgrades))));
export function contractConfig142(id,d){
 const q=[...QUICK_JOBS142,...CITY_EVENTS144,...DISPATCH150].find(v=>v.id===id);if(!q)return null;
 const dispatch=id.startsWith('dispatch-');if(dispatch&&dispatchLock150(q,d))return null;
 const event=id.startsWith('event-');const passenger=dispatch&&q.passenger;
 const cfg={...q,baseReward200:q.reward,kind:'challenge',quick142:true,event144:event,dispatch150:dispatch,passenger150:passenger,cargo142:!passenger,pickup:byId[q.from],dest:byId[q.to],km:q.meters/220,reward:reward200(q,d),obj:[{type:'noCollision'},{type:'noViolation'},...(passenger?[{type:'satisfaction',min:85}]:[])],fare:0};return eventConfig200(cfg,d);
}
export const DAILY_GOALS144=Object.freeze([{count:2,bonus:150},{count:4,bonus:250},{count:6,bonus:400}]);
export function goalState144(d,day=dhakaDay()){
 const s=d.goals144;
 // Do not roll progress back if the local clock moves backwards.
 if(s?.day>=day&&/^\d{4}-\d{2}-\d{2}$/.test(s.day))return {day:s.day,safe:Math.min(6,Math.max(0,Math.floor(Number(s.safe)||0))),claimed:Math.min(3,Math.max(0,Math.floor(Number(s.claimed)||0)))};
 return {day,safe:0,claimed:0};
}
// Called once per settled successful trip. Grants each daily milestone once.
export function progressGoal144(d,day=dhakaDay()){
 const s=goalState144(d,day);s.safe=Math.min(6,s.safe+1);
 let reward=0;while(s.claimed<DAILY_GOALS144.length&&s.safe>=DAILY_GOALS144[s.claimed].count)reward+=DAILY_GOALS144[s.claimed++].bonus;
 d.goals144=s;return {reward,...s};
}
