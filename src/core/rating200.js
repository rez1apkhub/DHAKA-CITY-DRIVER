const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function ratingSummary200(d){
 const s=d.rating200??{},values=Array.isArray(s.recent)?s.recent.filter(v=>Number.isInteger(v)&&v>=1&&v<=5).slice(-20):[];
 const average=values.length?values.reduce((a,b)=>a+b,0)/values.length:0;
 return {values,average,count:Math.max(values.length,Math.floor(Number(s.count)||0)),rank:!values.length?'Unrated':average<2?'Poor':average<3?'Beginner':average<4?'Experienced':average<4.5?'Professional':average<4.95?'Expert':'Elite Driver'};
}
export function assessRide200({sat,collisions=0,violations=0,elapsed,expected,profile,condition=100,credibility=1,fare=0}){
 const timely=elapsed<=expected*(profile==='commuter'||profile==='urgent'?1.12:1.55);
 const safe=collisions===0&&violations===0,comfortable=sat>=84;
 const fulfilled=safe&&comfortable&&(!['commuter','urgent'].includes(profile)||timely)&&(profile!=='vip'||condition>=70)&&credibility>=.8;
 const score=clamp(Math.round((Number(sat)||0)/20)-(safe?0:1),1,fulfilled?5:4);
 const bonus=fulfilled?Math.max(0,Math.round(fare*(score===5?.10:.05))):0;
 return {stars:score,fulfilled,bonus};
}
export function recordRating200(d,stars){
 const s=ratingSummary200(d);if(!Number.isInteger(stars)||stars<1||stars>5)return s;
 d.rating200={recent:[...s.values,stars].slice(-20),count:s.count+1};return ratingSummary200(d);
}
// Reputation improves willingness to negotiate but never guarantees acceptance.
export function negotiation200(p,d){
 const s=ratingSummary200(d),factor=s.values.length<3?1:1+clamp((s.average-3)/2,0,1)*.24;
 return {...p,maxPay:Math.max(p.offer,Math.round(p.maxPay*factor/5)*5),offer:Math.round(p.offer*(1+(factor-1)*.4)/5)*5};
}
