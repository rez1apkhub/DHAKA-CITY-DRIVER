// Fictional game compensation, not real-world legal fines. Speed in m/s.
export function severity(speed) {
  const s=Math.abs(Number(speed)||0);
  return s<3?{name:'Minor',fine:200,rep:2}:s<6?{name:'Moderate',fine:500,rep:5}:s<9?{name:'Major',fine:1000,rep:10}:{name:'Severe',fine:2000,rep:20};
}
export function medicalCharge(d,speed) {
  const a=severity(speed), paid=Math.min(Math.max(0,d.wallet),a.fine);
  d.wallet-=paid; d.medical.debt+=a.fine-paid; d.medical.total+=a.fine; d.medical.count++; d.medical.streak=0;
  d.stats.reputation=Math.max(0,(d.stats.reputation??75)-a.rep);
  d.medical.history.unshift({...a,paid,t:Date.now()}); d.medical.history.length=Math.min(30,d.medical.history.length);
  return {...a,paid,debt:d.medical.debt};
}
export function debtPayment(debt,income) {return Math.min(Math.max(0,debt),Math.ceil(Math.max(0,income)*.3));}
export function safeTrip(m,collisions) {if(collisions){m.streak=0;return 0;} m.streak++; return ({5:100,10:250,25:500,50:1000})[m.streak]||0;}
