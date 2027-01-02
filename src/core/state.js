import {tripHistory205} from './service205.js';
import {recordRating200,ratingSummary200} from './rating200.js';
import {customKey194,customItems194,equippedCustom194,setCustom194,initCustomization194} from './customization194.js';
import {blankLeague195,normalizeLeague195,recordLeague195} from './league195.js';
import {blankService189,normalizeService189,recordService189} from './service189.js';
import {blankOwnership190,normalizeOwnership190,addMileage190,markService190,forgetSold190} from './ownership190.js';
import {blankPassport191,normalizePassport191,awardPassport191} from './passport191.js';
import {blankExplorer170,normalizeExplorer170} from './explorer170.js';
import {CAR_PRICE,blankBusiness160,normalizeBusiness160,syncPersonal160,buyCar160,selectCar160,hireCar160,serviceCar160,sellCar160,startExtra156,endExtra156,localRide160,tickBusiness160} from './business160.js';
import {progressDispatch150} from './dispatch150.js';
import {progressGoal144} from './career146.js';
import {normalizeOrientation134} from './orientation134.js';
import {normalizeSteering82} from './controls.js';
import {repairQuote80} from './workshop80.js';
import {chargeRefund} from './release53.js';
import {stamina58,restQuote58} from './streetLife.js';
import {careerXP} from './career41.js';
import {dailySafety,manualRepayment,chargeSignal,dhakaDay} from './safetyCareer.js';
import {medicalCharge,debtPayment,safeTrip} from './medical.js';
// Persistent player state (localStorage) with safe fallbacks when storage is unavailable.
import { ACHIEVEMENTS } from '../data/missions.js';

import {chargeQuote,isGas236,fuelLabels236} from './charging41.js';
const KEY = 'dhaka-traffic-save-v1';
const RECOVERY84=Object.freeze({
 battery:{field:'battery',critical:10,target:35,credit:25,label:'Emergency charging',bn:'জরুরি চার্জ',seconds:25},
 repair:{field:'condition',critical:20,target:40,credit:60,label:'Emergency repair',bn:'জরুরি মেরামত',seconds:35},
 food:{field:'driverEnergy',critical:20,target:55,credit:25,label:'Emergency meal',bn:'জরুরি খাবার',seconds:20}
});
export const recoveryDebt84=d=>Math.max(0,Math.min(60,Math.round(Number(d?.recovery84?.debt)||0)));
export const serviceDebt89=d=>Math.max(0,Math.round(Number(d?.serviceDebt89)||0));
export const totalDebt89=d=>serviceDebt89(d)+recoveryDebt84(d)+Math.max(0,Number(d?.medical?.debt)||0)+Math.max(0,Number(d?.medical?.trafficDebt)||0);
export const creditRoom89=(d,level)=>level<20?Math.max(0,80-serviceDebt89(d)-recoveryDebt84(d)):0;
export function chargeQuote89(d,battery,target){
 const cash=Math.max(0,Math.floor(d.wallet)),full=chargeQuote(battery,target,cash);
 if(full.target>=Math.min(100,target)||battery>=20)return full;
 const credit=chargeQuote(battery,Math.min(target,35),cash+creditRoom89(d,battery));
 return credit.gain>full.gain?credit:full;
}
export function foodQuote89(d,id,energy,kind){return restQuote58(id,energy,Math.max(0,d.wallet)+creditRoom89(d,energy),kind);}
export function garageCharge84(d,maxGain=100){
 const start=stamina58(d.battery),wallet=Math.max(0,Math.floor(Number(d.wallet)||0));
 const gain=Math.min(100-start,Math.max(0,maxGain),wallet/0.6);
 const cost=Math.ceil(gain*.6-1e-8);return gain>1e-6&&cost>0?{gain,target:Math.min(100,start+gain),cost}:null;
}
export function recoveryQuote84(d,kind){
 if(!Object.hasOwn(RECOVERY84,kind))return null;
 const cfg=RECOVERY84[kind],start=stamina58(d[cfg.field]);
 if(start>cfg.critical)return null;
 const cost=kind==='battery'?Math.ceil((cfg.target-start)*.6-1e-8):kind==='repair'?Math.ceil((cfg.target-start)*3-1e-8):25;
 const mode=d.wallet>=cost?'cash':(recoveryDebt84(d)+serviceDebt89(d))>0?'work':'credit';
 return {...cfg,...(kind==='battery'&&isGas236(d.career?.active)?{label:'Emergency gas refill',bn:'জরুরি গ্যাস ভরানো'}:{}),kind,start,cost:mode==='cash'?cost:mode==='credit'?cfg.credit:0,mode};
}
export const recoveryNeeded84=d=>Object.keys(RECOVERY84).some(k=>!!recoveryQuote84(d,k));


const defaults = () => ({
  business160:blankBusiness160(),league195:blankLeague195(),tripHistory205:[],
  explorer170:blankExplorer170(),service189:blankService189(),ownership190:blankOwnership190(),passport191:blankPassport191(),
  career: {xp:0,owned:["rickshaw"],active:"rickshaw"},
  contracts142:{done:0,earned:0},dispatch150:{done:0,earned:0,claimed:0},goals144:{day:"",safe:0,claimed:0},
  name: 'Driver',
  wallet: 500,
  medical: { debt:0,total:0,count:0,streak:0,history:[], day:"",dayTrips:0,dayUnsafe:false,dayAward:false,trafficDebt:0,redLights:0 },
  battery: 100, condition: 100, driverEnergy:100, chargeCredit63:null, serviceDebt89:0, recovery84:{debt:0,lastLogin:"",shift:null},
  stats: { reputation: 75, rides: 0, earned: 0, collisions: 0, perfect: 0, km: 0, places: [] },
  upgrades: { motor: 0, battery: 0, speed: 0, brake: 0, suspension: 0, steering: 0, lighting: 0 },
  custom: { body: 'lime', seat: 'black', roof: 'green', finish:'stock194',trim:'stock194',wheels:'stock194',decal:'stock194', acc: [] },vehicleCustom194:{},
  owned: ['body:blue', 'seat:orange', 'body:lime', 'seat:black', 'roof:green'],
  missionsDone: {},
  challengesDone: {},
  achievements: {},
  daily: {},
  log: [],
  rating200:{recent:[],count:0},event200:null,lastSpawn199:{},sessionSerial203:0,
  settings: {orientation134:'portrait', music: true, musicVolume: .35, sound: true, volume: 0.7, cityVolume: 0.72, motorVolume: 0.22, quality: 'medium', autoGraphics167:true, controlSize: 'normal', controlLayout: 'standard', steeringMode:'arrows', vibration116:true, frameLimit: '90', showFps75: false, cam: 'chase', language: 'en' },
});

function merge(base, saved) {
  for (const k of Object.keys(base)) {
    if (saved && saved[k] !== undefined) {
      if (base[k] && typeof base[k] === "object" && !Array.isArray(base[k]) && Object.keys(base[k]).length === 0 && saved[k] && typeof saved[k] === "object" && !Array.isArray(saved[k])) { base[k] = {...saved[k]}; continue; }
      if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && saved[k] && typeof saved[k] === 'object') merge(base[k], saved[k]);
      else base[k] = saved[k];
    }
  }
  return base;
}

export class Store {
  constructor() {
    this.data = defaults();let legacy160=true,legacy191=true,legacy194=false;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        merge(this.data, saved);legacy160=!saved.business160;legacy191=!saved.passport191;legacy194=!saved.vehicleCustom194;
        // Archive the discontinued mode separately; never add its wallet to driving cash.
        if (saved.police) {
          try {
            const archive = 'dhaka-traffic-police-archive-v1';
            if (!localStorage.getItem(archive)) localStorage.setItem(archive, JSON.stringify({police:saved.police, achievements:{officer:saved.achievements?.officer,chief:saved.achievements?.chief}}));
          } catch (_) { /* unavailable storage must not prevent driving */ }
        }
      }
    } catch (e) { console.warn('Save load failed', e); }
    for (const id of Object.keys(this.data.achievements)) if (!ACHIEVEMENTS.some(a => a.id === id)) delete this.data.achievements[id];
    // A legitimate blue/orange selection now survives save reloads.
    delete this.data.settings.steering197;this.data.settings.steeringMode='arrows';if(this.data.event200?.running)this.data.event200=null;const rating=ratingSummary200(this.data);this.data.rating200={recent:rating.values,count:rating.count};this.data.tripHistory205=tripHistory205(this.data);
    this.data.settings.orientation134=normalizeOrientation134(this.data.settings.orientation134);
    if(this.data.settings.cam==="side")this.data.settings.cam="driver";
    if(!["chase","driver"].includes(this.data.settings.cam))this.data.settings.cam="chase";
    this.data.driverEnergy=stamina58(this.data.driverEnergy);this.listeners = [];
    this.data.serviceDebt89=serviceDebt89(this.data);
    const r=this.data.recovery84;
    this.data.recovery84={debt:recoveryDebt84(this.data),lastLogin:typeof r?.lastLogin==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.lastLogin)?r.lastLogin:'',shift:r?.shift&&Object.hasOwn(RECOVERY84,r.shift.kind)&&Number.isFinite(r.shift.readyAt)?{kind:r.shift.kind,readyAt:r.shift.readyAt}:null};
    // A reload after prepayment settles unused charging credit once, against last saved charge.
    normalizeBusiness160(this.data,legacy160);this.data.league195=normalizeLeague195(this.data.league195,this.data.business160.day);initCustomization194(this.data,legacy194);this.data.explorer170=normalizeExplorer170(this.data.explorer170);this.data.service189=normalizeService189(this.data.service189);this.data.ownership190=normalizeOwnership190(this.data.ownership190);this.data.passport191=normalizePassport191(this.data.passport191,this.data.explorer170.stamps.length,legacy191);
    if(this.data.chargeCredit63)this.finishCharge63(this.data.battery);
  }
  save() { syncPersonal160(this.data);this.businessSaveT160=0;try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* private mode: progress will not persist */ } this.listeners.forEach((f) => f(this.data)); }
  buyCar160(){const c=buyCar160(this.data);if(c){this.logTx(-CAR_PRICE,'Purchased fleet car #'+c.id);this.save();}return c;}
  selectCar160(id){const ok=selectCar160(this.data,id);if(ok)this.save();return ok;}
  hireCar160(id,hired){const ok=hireCar160(this.data,id,hired);if(ok)this.save();return ok;}
  serviceCar160(id){const cost=serviceCar160(this.data,id);if(cost){markService190(this.data,cost,100,"car:"+id);this.logTx(-cost,'Fleet car #'+id+' maintenance');this.save();}return cost;}
  sellCar160(id){const cash=sellCar160(this.data,id);if(cash){forgetSold190(this.data,id);if(this.data.vehicleCustom194)delete this.data.vehicleCustom194['car:'+id];this.logTx(cash,'Sold fleet car #'+id);this.save();}return cash;}
  recordRating200(stars){const r=recordRating200(this.data,stars);this.save();return r;}
  policeFine201(amount,reason){const n=Math.max(0,Math.min(100,Math.round(amount))),paid=Math.min(this.data.wallet,n);this.data.wallet-=paid;this.data.medical.trafficDebt+=n-paid;this.data.stats.reputation=Math.max(0,this.data.stats.reputation-1);this.data.medical.streak=0;this.logTx(-paid,reason);this.save();return paid;}
  recordService189(details){const clean=recordService189(this.data.service189,details);this.save();return clean;}
  abandonService189(){this.data.service189.streak=0;recordRating200(this.data,1);this.save();}
  mileage190(meters){const condition=addMileage190(this.data,meters);return condition;}
  repairGarage190(){const q=repairQuote80(this.data.condition,this.data.wallet,100);if(!q)return false;this.data.wallet-=q.cost;this.data.condition=q.target;markService190(this.data,q.cost,q.target);this.logTx(-q.cost,'Workshop repair');this.save();return q;}
  passportProgress191(value,found){this.data.explorer170=normalizeExplorer170(value);const awards=awardPassport191(this.data,found);this.save();return awards;}
  startExtra156(){const ok=startExtra156(this.data);if(ok)this.save();return ok;}
  endExtra156(){endExtra156(this.data);this.save();}
  localLeague195(details){const award=recordLeague195(this.data,details);this.save();return award;}
  localRide160(amount,safe){const bonus=localRide160(this.data,amount,safe);if(bonus)this.earn(bonus,'Game Day safe local rides bonus');else this.save();return bonus;}
  tickBusiness160(credit){if(!credit)return null;const s=tickBusiness160(this.data,credit);if(s){if(s.net>0)this.earn(s.net,'Game Day '+s.day+' AI fleet commission');else this.save();}else if((this.businessSaveT160=(this.businessSaveT160??0)+credit.dt)>=15)this.save();return s;}
  onChange(f) { this.listeners.push(f); }
  reset() { Object.assign(this.data, defaults()); this.save(); }
  logTx(amount, reason) {
    this.data.log.unshift({ t: Date.now(), amount, reason });
    this.data.log.length = Math.min(this.data.log.length, 30);
  }
  earn(n, reason) {
    n = Math.round(n); if (!Number.isFinite(n)||n <= 0) return;
    this.data.wallet += n; this.data.stats.earned += n;
    const k = dhakaDay(); this.data.daily[k] = (this.data.daily[k] || 0) + n;
    const keys = Object.keys(this.data.daily).sort(); while (keys.length > 14) delete this.data.daily[keys.shift()];
    this.logTx(n, reason); const paid=debtPayment(this.data.medical.debt,n); if(paid){this.data.wallet-=paid;this.data.medical.debt-=paid;this.logTx(-paid,"Medical debt repayment");} const trafficPaid=Math.min(this.data.medical.trafficDebt,Math.max(0,Math.ceil(n*.15)-paid)); if(trafficPaid){this.data.wallet-=trafficPaid;this.data.medical.trafficDebt-=trafficPaid;this.logTx(-trafficPaid,"Traffic fine repayment");}
    // Additional recovery repayment capped at 30% of gross income, after existing deductions.
    const recovery=Math.min(recoveryDebt84(this.data),Math.floor(n*.30),Math.max(0,n-paid-trafficPaid),this.data.wallet);
    if(recovery>0){this.data.wallet-=recovery;this.data.recovery84.debt-=recovery;this.logTx(-recovery,"Emergency service debt repayment");}
    const service=Math.min(serviceDebt89(this.data),Math.max(0,Math.floor(n*.30)-recovery),Math.max(0,this.data.wallet));
    if(service){this.data.wallet-=service;this.data.serviceDebt89-=service;this.logTx(-service,"Charging / food debt repayment");}
    this.save();
    return {gross:n,medical:paid,traffic:trafficPaid,recovery,...(service?{service}:{}),net:n-paid-trafficPaid-recovery-service};
  }
  safeGoal144(){
    const q=progressGoal144(this.data);
    if(q.reward)this.earn(q.reward,'Daily safe delivery / ride goal');else this.save();
    return q;
  }
  finishContract142(payout,title){
    if(!Number.isFinite(payout)||payout<=0)return false;
    const receipt=this.earn(payout,'Delivery: '+title);
    this.data.contracts142.done++;this.data.contracts142.earned+=receipt.gross;
    this.data.career.xp+=45;this.save();
    return {...receipt,goal:0};
  }
  finishDispatch150(payout,title,passenger=false,sat=100){
    if(!Number.isFinite(payout)||payout<=0)return false;
    const receipt=this.earn(payout,'Dispatch: '+title),p=progressDispatch150(this.data,payout);
    if(p.bonus)this.earn(p.bonus,'Commercial dispatch milestone');
    this.data.career.xp+=passenger?80:65;
    if(passenger){this.data.stats.rides++;if(sat>=90)this.data.stats.perfect++;this.data.stats.reputation=Math.min(100,this.data.stats.reputation+2);}
    this.save();return {...receipt,goal:0,dispatchBonus:p.bonus};
  }
  dailyLogin84(day=dhakaDay()){
    const r=this.data.recovery84;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||r.lastLogin>=day)return false;
    r.lastLogin=day;this.data.wallet+=50;this.logTx(50,'Daily login reward');this.save();return true;
  }
  rechargeGarage84(maxGain=100){
    if(this.data.chargeCredit63||!Number.isFinite(maxGain)||maxGain<=0)return false;
    const q=garageCharge84(this.data,maxGain);if(!q)return false;
    this.data.wallet-=q.cost;this.data.battery=q.target;this.logTx(-q.cost,'Garage '+fuelLabels236(this.data.career?.active).service);this.save();return q;
  }
  emergency84(kind){
    const q=recoveryQuote84(this.data,kind);
    if(!q||q.mode==='work'||this.data.recovery84.shift||this.data.chargeCredit63)return false;
    if(q.mode==='cash'){this.data.wallet-=q.cost;this.logTx(-q.cost,q.label);}
    else{this.data.recovery84.debt+=q.cost;this.logTx(0,q.label+' on credit · debt ৳'+q.cost);}
    this.data[q.field]=q.target;this.save();return q;
  }
  startRecoveryWork84(kind,now=Date.now()){
    const q=recoveryQuote84(this.data,kind),r=this.data.recovery84;
    if(!q||q.mode!=='work'||r.shift||!Number.isFinite(now)||this.data.chargeCredit63)return false;
    r.shift={kind,readyAt:now+q.seconds*1000};this.save();return r.shift;
  }
  finishRecoveryWork84(now=Date.now()){
    const r=this.data.recovery84,shift=r.shift;
    if(!shift||!Number.isFinite(now)||now<shift.readyAt||this.data.chargeCredit63)return false;
    const q=recoveryQuote84(this.data,shift.kind);
    r.shift=null;
    if(!q){this.save();return false;}
    // In-kind service only: never deposit cash, forgive debt, or improve above the emergency target.
    this.data[q.field]=q.target;this.logTx(0,q.label+' earned through garage assistance');this.save();return q;
  }
  cancelRecoveryWork84(){
    if(!this.data.recovery84.shift)return false;
    this.data.recovery84.shift=null;this.save();return true;
  }
  repayRecovery84(){
    const amount=Math.min(recoveryDebt84(this.data),Math.max(0,Math.floor(this.data.wallet)));
    if(!amount)return 0;
    this.data.wallet-=amount;this.data.recovery84.debt-=amount;this.logTx(-amount,'Manual emergency debt repayment');this.save();return amount;
  }
  garageMeal84(){
    if(this.data.wallet<25||this.data.driverEnergy>=100)return false;
    const gain=Math.min(35,100-this.data.driverEnergy);
    this.data.wallet-=25;this.data.driverEnergy+=gain;this.logTx(-25,'Garage meal and rest');this.save();return gain;
  }
  accident(speed) { const a=medicalCharge(this.data,speed); dailySafety(this.data.medical,true); this.logTx(-a.paid,`Pedestrian medical compensation (${a.name})`); this.save(); return a; }
  safeRide(collisions,violations=0,sat=100) { this.data.career.xp+=careerXP(sat,collisions,violations); const unsafe=collisions+violations; const bonus=safeTrip(this.data.medical,unsafe); dailySafety(this.data.medical,!!unsafe); if(bonus)this.earn(bonus,"Safe driving bonus"); this.save(); return bonus; }
  unsafe(){this.data.medical.streak=0;dailySafety(this.data.medical,true);this.save();}
  collisionFine(fine){const amount=Math.max(0,Math.round(fine));const paid=Math.min(this.data.wallet,amount);this.data.wallet-=paid;this.data.medical.trafficDebt+=amount-paid;this.logTx(-paid,"Collision fine");this.save();return paid;}
  redLight(){const paid=chargeSignal(this.data);this.logTx(-paid,"Red light violation");this.save();return paid;}
  repayMedical(){const paid=manualRepayment(this.data);if(paid)this.logTx(-paid,"Manual medical repayment");this.save();return paid;}
  buyRest58(id,kind,energy) { const q=foodQuote89(this.data,id,energy,kind); if(!q)return false;const paid=Math.min(this.data.wallet,q.cost),borrowed=q.cost-paid;this.data.wallet-=paid;this.data.serviceDebt89+=borrowed;this.data.driverEnergy=q.target;this.logTx(-paid,"Driver break: "+q.name+(borrowed?" · credit ৳"+borrowed:""));this.save();return {...q,paid,borrowed}; }
  beginCharge63(cost,start) {
    if(this.data.chargeCredit63||!Number.isInteger(cost)||cost<=0||cost>100||!Number.isFinite(start)||start<0||start>100 )return false;
    const paid=Math.min(this.data.wallet,cost),borrowed=cost-paid;
    if(borrowed&&(borrowed>creditRoom89(this.data,start)||start+cost>36))return false;
    this.data.wallet-=paid;this.data.serviceDebt89+=borrowed;this.data.battery=start;this.data.chargeCredit63={cost,start,...(borrowed?{borrowed}: {})};
    this.logTx(-paid,'Roadside '+fuelLabels236(this.data.career?.active).service+(borrowed?' · credit ৳'+borrowed:''));this.save();return true;
  }
  finishCharge63(battery) {
    const credit=this.data.chargeCredit63;if(!credit)return 0;
    const valid=Number.isInteger(credit.cost)&&credit.cost>0&&credit.cost<=100&&Number.isFinite(credit.start)&&credit.start>=0&&credit.start<=100;
    const end=valid?Math.max(credit.start,Math.min(100,credit.start+credit.cost,Number.isFinite(battery)?battery:credit.start)):this.data.battery;
    const refund=valid?chargeRefund(credit,end):0;
    this.data.chargeCredit63=null;this.data.battery=end;
    const cancelled=Math.min(refund,Math.max(0,Number(credit.borrowed)||0),serviceDebt89(this.data));this.data.serviceDebt89-=cancelled;const cashRefund=refund-cancelled;
    if(cashRefund){this.data.wallet+=cashRefund;this.logTx(cashRefund,'Unused '+fuelLabels236(this.data.career?.active).service+' cash refund');}
    this.save();return cashRefund;
  }
  repair80(gain,start){
    if(!Number.isFinite(start)||Math.abs(start-this.data.condition)>1e-6)return false;
    const q=repairQuote80(this.data.condition,this.data.wallet,gain);if(!q)return false;
    this.data.wallet-=q.cost;this.data.condition=q.target;markService190(this.data,q.cost,q.target);this.logTx(-q.cost,'Roadside workshop repair');this.save();return q;
  }
  spend(n, reason) {
    if (!Number.isFinite(n)||n<0||this.data.wallet < n) return false;
    this.data.wallet -= n; this.logTx(-n, reason); this.save(); return true;
  }
  todayIncome() { return this.data.daily[dhakaDay()] || 0; }
  owns(key) { return this.data.owned.includes(key); }
  buyCustom(cat,id){
    const vehicle=customKey194(this.data),item=customItems194(vehicle,cat).find(i=>i.id===id);
    if(!item)return false;
    const key=cat+':'+id,profile=equippedCustom194(this.data,vehicle);
    if(!this.owns(key)){
      if(item.price>0){if(recoveryDebt84(this.data)>0||this.data.wallet<item.price)return false;this.data.wallet-=item.price;this.logTx(-item.price,'Bought '+item.name);}
      this.data.owned.push(key);
    }
    if(cat==='acc'){const i=profile.acc.indexOf(id);if(i>=0)profile.acc.splice(i,1);else profile.acc.push(id);}
    else profile[cat]=id;
    setCustom194(this.data,vehicle,profile);this.save();return true;
  }
  /** Award newly unlocked achievements (+৳100 each); returns their names. */
  checkAchievements() {
    const out = [];
    for (const a of ACHIEVEMENTS) {
      if (!this.data.achievements[a.id] && a.test(this.data)) { this.data.achievements[a.id] = Date.now(); out.push(a.name); this.earn(100, "Achievement: " + a.name); }
    }
    if (out.length) this.save();
    return out;
  }
}
export const store = new Store();
