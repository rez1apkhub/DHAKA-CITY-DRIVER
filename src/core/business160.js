// V156–160: one persistent active-game clock, controlled side jobs and fleet business.
// All prices and earnings are fictional DCD currency.
export const GAME_DAY_SECONDS=3600, EXTRA_LIMIT=3, EVENT_LIMIT231=1, LOCAL_REQUIRED=5, EXTRA_COOLDOWN=600, CAR_PRICE=23000;
export const FLEET_LEVELS160=Object.freeze([
 {name:'Beginner Owner',max:1,rides:0,xp:3000,rep:0},
 {name:'Experienced Owner',max:2,rides:40,xp:4500,rep:60},
 {name:'Professional Owner',max:4,rides:80,xp:8000,rep:72},
 {name:'Business Owner',max:6,rides:140,xp:14000,rep:82},
 {name:'Transport Tycoon',max:10,rides:240,xp:24000,rep:90}
]);
const PAINTS=[0xe5e8e9,0x2d4054,0x9da7af,0x861f34,0x28695b,0x315ba8,0x34363a,0xd3ac72,0x66548b,0x475c63];
const finite=(v,def=0)=>Number.isFinite(Number(v))?Number(v):def;
const bounded=(v,lo,hi,def=lo)=>Math.max(lo,Math.min(hi,finite(v,def)));
const integer=(v,lo=0,hi=1e9)=>Math.floor(bounded(v,lo,hi));
export const blankBusiness160=()=>({day:1,seconds:0,waitToday:0,localToday:0,localSafe:0,localIncome:0,localTotal:0,extraToday:0,eventToday231:0,nextExtra:0,bonusClaimed:false,earned:0,cars:[],activeId:null,nextId:1,personal:{condition:100,battery:100,gas236:100},statements:[]});
const carRecord=(id,condition=100,battery=100)=>({id,paint:PAINTS[(id-1)%PAINTS.length],suv:id%4===0,condition,battery,hired:false,work:0,earned:0});
export function normalizeBusiness160(d,legacy=false){
 const b={...blankBusiness160(),...(d.business160??{})};
 b.day=integer(b.day,1,1000000);b.seconds=bounded(b.seconds,0,GAME_DAY_SECONDS-.000001);b.waitToday=bounded(b.waitToday,0,180);
 b.localToday=integer(b.localToday);b.localSafe=integer(b.localSafe,0,b.localToday);b.localIncome=integer(b.localIncome);b.localTotal=integer(b.localTotal);
 if(legacy)b.localTotal=Math.max(b.localTotal,integer((d.stats?.rides??0)-(d.dispatch150?.done??0)-Object.keys(d.challengesDone??{}).length));
 b.extraToday=integer(b.extraToday,0,EXTRA_LIMIT);b.eventToday231=integer(b.eventToday231,0,EVENT_LIMIT231);if(d.event200?.day===b.day)b.eventToday231=EVENT_LIMIT231;b.nextExtra=bounded(b.nextExtra,0,(b.day+1)*GAME_DAY_SECONDS);
 b.bonusClaimed=!!b.bonusClaimed;b.earned=integer(b.earned);
 const uniq=new Set();b.cars=(Array.isArray(b.cars)?b.cars:[]).filter(c=>c&&Number.isSafeInteger(c.id)&&c.id>0&&!uniq.has(c.id)&&uniq.add(c.id)).slice(0,10).map(c=>({...carRecord(c.id),condition:bounded(c.condition,0,100,100),battery:bounded(c.battery,0,100,100),hired:!!c.hired,work:bounded(c.work,0,b.seconds),earned:integer(c.earned)}));
 if(d.career?.owned?.includes('car')&&!b.cars.length){b.cars.push(carRecord(1,d.condition??100,d.battery??100));}
 b.nextId=Math.max(1,integer(b.nextId,1),...b.cars.map(c=>c.id+1));
 if(!b.cars.some(c=>c.id===b.activeId))b.activeId=b.cars[0]?.id??null;
 const sel=b.cars.find(c=>c.id===b.activeId);if(sel)sel.hired=false;
 b.personal={condition:bounded(b.personal?.condition,0,100,100),battery:bounded(b.personal?.battery,0,100,100),gas236:bounded(b.personal?.gas236,0,100,d.career?.active==='cng'?d.battery??100:100)};
 if(legacy){b.personal={condition:d.condition??100,battery:d.battery??100,gas236:d.career?.active==='cng'?d.battery??100:100};}
 b.statements=Array.isArray(b.statements)?b.statements.filter(s=>s&&Number.isFinite(s.day)&&Number.isFinite(s.net)&&Array.isArray(s.rows)).slice(0,10):[];
 d.business160=b;return b;
}
export const business160=d=>d.business160??normalizeBusiness160(d,true);
export const clock160=b=>(b.day-1)*GAME_DAY_SECONDS+b.seconds;
export const activeCar160=d=>business160(d).cars.find(c=>c.id===business160(d).activeId)??null;
export const hiredCars160=d=>business160(d).cars.filter(c=>c.id!==business160(d).activeId&&c.hired&&c.condition>=35);
export function level160(d){
 const b=business160(d);let level=FLEET_LEVELS160[0];
 for(const l of FLEET_LEVELS160)if(b.localTotal>=l.rides&&(d.career?.xp??0)>=l.xp&&(d.stats?.reputation??0)>=l.rep)level=l;
 return level;
}
export function purchaseLock160(d){
 const b=business160(d);
 if((d.recovery84?.debt??0)>0)return 'Repay emergency debt';
 if((d.career?.xp??0)<3000)return '3000 Career XP required';
 if(b.cars.length>=level160(d).max)return 'Fleet limit reached — complete more local rides';
 if(d.wallet<CAR_PRICE)return 'Not enough cash';
 return '';
}
export function syncPersonal160(d){
 const b=business160(d),car=d.career.active==='car'?activeCar160(d):null,target=car??b.personal;
 target.condition=bounded(d.condition,0,100,100);if(!car&&d.career.active==='cng')target.gas236=bounded(d.battery,0,100,100);else target.battery=bounded(d.battery,0,100,100);
}
export function selectCar160(d,id){
 const b=business160(d),c=b.cars.find(c=>c.id===id);if(!c)return false;
 syncPersonal160(d);b.activeId=c.id;c.hired=false;d.career.active='car';
 d.condition=c.condition;d.battery=c.battery;return true;
}
export function leaveCar160(d,id){const before=d.career.active;syncPersonal160(d);const personal=business160(d).personal;if(before==='car')d.condition=personal.condition;if(before!==id)d.battery=bounded(id==='cng'?personal.gas236:personal.battery,0,100,100);d.career.active=id;}
export function buyCar160(d){
 if(purchaseLock160(d))return false;
 const b=business160(d),c=carRecord(b.nextId++);d.wallet-=CAR_PRICE;b.cars.push(c);
 if(!d.career.owned.includes('car')){d.career.owned.push('car');selectCar160(d,c.id);}
 return c;
}
export function hireCar160(d,id,hired){
 const b=business160(d),c=b.cars.find(v=>v.id===id);
 if(!c||c.id===b.activeId||hired&&c.condition<35)return false;c.hired=!!hired;return true;
}
export const servicePrice160=c=>Math.ceil((100-c.condition)*8-1e-8);
export function serviceCar160(d,id){
 const b=business160(d),c=b.cars.find(v=>v.id===id);
 if(!c||c.id===b.activeId)return false;const cost=servicePrice160(c);
 if(cost<=0||d.wallet<cost)return false;d.wallet-=cost;c.condition=100;return cost;
}
export const resale160=c=>Math.floor(CAR_PRICE*.65*(.5+.5*c.condition/100));
export function sellCar160(d,id){
 const b=business160(d),c=b.cars.find(v=>v.id===id);
 if(!c||c.id===b.activeId||c.hired)return false;const value=resale160(c);
 b.cars.splice(b.cars.indexOf(c),1);d.wallet+=value;return value;
}
export function extraLock156(d){
 const b=business160(d);
 if(b.localToday<LOCAL_REQUIRED)return 'Complete '+(LOCAL_REQUIRED-b.localToday)+' more local ride(s) this Game Day';
 if(b.extraToday>=EXTRA_LIMIT)return 'Game Day extra-job limit reached';
 const remaining=Math.ceil(b.nextExtra-clock160(b));
 if(remaining>0)return 'Cooldown: '+Math.floor(remaining/60)+'m '+remaining%60+'s of active play';
 return '';
}
export function startExtra156(d){if(extraLock156(d))return false;const b=business160(d);b.extraToday++;b.nextExtra=clock160(b)+EXTRA_COOLDOWN;return true;}
export function endExtra156(d){const b=business160(d);b.nextExtra=Math.max(b.nextExtra,clock160(b)+EXTRA_COOLDOWN);}
export function localRide160(d,amount,safe){
 if(!(Number.isFinite(amount)&&amount>0))return 0;
 const b=business160(d);b.localToday++;b.localTotal++;b.localIncome+=Math.round(amount);if(safe)b.localSafe++;
 if(b.localSafe>=LOCAL_REQUIRED&&!b.bonusClaimed){b.bonusClaimed=true;return 150;}return 0;
}
// Active physical driving only, plus bounded legitimate signal waits. No clock timestamps.
export function driveCredit160({dt,distance,phase,paused,dialog,redWait=false}){
 if(!Number.isFinite(dt)||dt<=0||dt>.075001||phase!=='drive'||paused||dialog)return null;
 if(Number.isFinite(distance)&&distance>=dt*.35&&distance<=dt*40)return {dt,waiting:false};
 return redWait?{dt,waiting:true}:null;
}
export function settleDay160(d){
 const b=business160(d),rows=[];
 for(const c of b.cars){
  if(c.work<=0)continue;
  const fraction=Math.min(1,c.work/GAME_DAY_SECONDS),gross=Math.round(1800*fraction),driver=Math.round(600*fraction),fuel=Math.round(400*fraction),maintenance=Math.round(150*fraction);
  const profit=Math.max(0,gross-driver-fuel-maintenance);rows.push({id:c.id,minutes:Math.round(c.work/60),gross,driver,fuel,maintenance,profit,net:0});
  c.work=0;
  if(c.condition<35)c.hired=false;
 }
 const potential=rows.reduce((n,r)=>n+r.profit,0),limit=b.localToday>=LOCAL_REQUIRED?Math.floor(b.localIncome*.5):0;
 const net=Math.min(limit,potential);let remaining=net;
 for(let i=0;i<rows.length;i++){const r=rows[i];r.net=i===rows.length-1?remaining:Math.min(remaining,Math.floor(net*r.profit/Math.max(1,potential)));remaining-=r.net;const c=b.cars.find(c=>c.id===r.id);c.earned+=r.net;}
 const statement={day:b.day,localRides:b.localToday,localIncome:b.localIncome,potential,net,limit,rows};
 b.earned+=net;b.statements.unshift(statement);b.statements.length=Math.min(b.statements.length,10);
 b.day++;b.seconds=0;b.waitToday=0;b.localToday=0;b.localSafe=0;b.localIncome=0;b.extraToday=0;b.eventToday231=0;b.bonusClaimed=false;
 return statement;
}
export function tickBusiness160(d,credit){
 if(!credit)return null;
 const b=business160(d);let dt=bounded(credit.dt,0,.075);
 if(credit.waiting){dt=Math.min(dt,Math.max(0,180-b.waitToday));b.waitToday+=dt;}
 if(dt<=0)return null;
 function add(n){b.seconds+=n;for(const c of b.cars)if(c.hired&&c.id!==b.activeId&&c.condition>=35){c.work=Math.min(GAME_DAY_SECONDS,c.work+n);c.condition=Math.max(0,c.condition-8*n/GAME_DAY_SECONDS);if(c.condition<35)c.hired=false;}}
 const first=Math.min(dt,GAME_DAY_SECONDS-b.seconds);add(first);
 if(b.seconds+1e-7<GAME_DAY_SECONDS)return null;
 const s=settleDay160(d);if(dt>first)add(dt-first);return s;
}
