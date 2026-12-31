// Ride feedback is calculated from the actual trip facts. Clean driving can
// recover small comfort losses; a crash, fine or expensive fare is not erased.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function serviceFeedback205({sat=100,collisions=0,violations=0,elapsed=0,expected=0,profile,condition=100,credibility=1}={}){
 const safe=collisions===0&&violations===0,comfortable=sat>=84;
 const punctual=expected>0&&elapsed<=expected*1.12;
 const urgent=profile==='commuter'||profile==='urgent';
 const reason=!safe?'Unsafe driving':!comfortable?'More gentle driving':urgent&&!punctual?'Late arrival':profile==='vip'&&condition<70?'Vehicle condition':credibility<.8?'Unfair fare':'Requirements met';
 return {safe,comfortable,punctual,reason,eligible:reason==='Requirements met',status:!safe?'Safety affected':sat<84?'Drive smoothly':urgent&&!punctual?'Running late':'On track'};
}
export function recoverComfort205(r,dt,{speed=0,accel=0,steer=0,collisions=0,violations=0,wrongWay=false}={}){
 if(!r||!Number.isFinite(dt)||dt<=0)return;
 // A stop at a signal cannot farm satisfaction. Recovery only while moving
 // gently, with no new violation, and never above the initial negotiated cap.
 const cap=r.initialSat205??=clamp(Number(r.sat)||0,0,100);
 if(speed<2||Math.abs(accel)>1.5||Math.abs(steer)>.28||collisions||violations||wrongWay){
  r.clean205=0;return;
 }
 r.clean205=(r.clean205??0)+dt;
 if(r.clean205>=6&&r.sat<cap){
  const room=Math.max(0,10-(r.recovered205??0)),gain=Math.min(room,.30*dt,cap-r.sat);
  r.sat+=gain;r.recovered205=(r.recovered205??0)+gain;
 }
}

const text=v=>typeof v==='string'?v.slice(0,70):'';
const num=v=>Number.isFinite(v)?Math.max(0,Math.round(v)):0;
export function tripHistory205(d){
 return (Array.isArray(d.tripHistory205)?d.tripHistory205:[]).filter(x=>x&&typeof x==='object'&&typeof x.to==='string').slice(-12).map(x=>({
  from:text(x.from),to:text(x.to),sat:clamp(num(x.sat),0,100),stars:clamp(num(x.stars),0,5),
  fare:num(x.fare),tip:num(x.tip),bonus:num(x.bonus),net:num(x.net),seconds:num(x.seconds),safe:!!x.safe
 }));
}
export function recordTrip205(d,trip){
 if(!trip||typeof trip.to!=='string'||!trip.to||!(trip.net>=0))return false;
 d.tripHistory205=tripHistory205({tripHistory205:[...tripHistory205(d),trip]});return true;
}
