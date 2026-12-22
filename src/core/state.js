import {normalizeSteering82} from './controls.js';
import {repairQuote80} from './workshop80.js';
import {chargeRefund} from './release53.js';
import {stamina58,restQuote58} from './streetLife.js';
import {careerXP} from './career41.js';
import {dailySafety,manualRepayment,chargeSignal} from './safetyCareer.js';
import {medicalCharge,debtPayment,safeTrip} from './medical.js';
// Persistent player state (localStorage) with safe fallbacks when storage is unavailable.
import { todayKey } from './util.js';
import { ACHIEVEMENTS } from '../data/missions.js';
import { CUSTOMS } from '../data/vehicleData.js';

const KEY = 'dhaka-traffic-save-v1';

const defaults = () => ({
  career: {xp:0,owned:["rickshaw"],active:"rickshaw"},
  name: 'Driver',
  wallet: 500,
  medical: { debt:0,total:0,count:0,streak:0,history:[], day:"",dayTrips:0,dayUnsafe:false,dayAward:false,trafficDebt:0,redLights:0 },
  battery: 100, condition: 100, driverEnergy:100, chargeCredit63:null,
  stats: { reputation: 75, rides: 0, earned: 0, collisions: 0, perfect: 0, km: 0, places: [] },
  upgrades: { motor: 0, battery: 0, speed: 0, brake: 0, suspension: 0, steering: 0, lighting: 0 },
  custom: { body: 'lime', seat: 'black', roof: 'green', acc: [] },
  owned: ['body:blue', 'seat:orange', 'body:lime', 'seat:black', 'roof:green'],
  missionsDone: {},
  challengesDone: {},
  achievements: {},
  daily: {},
  log: [],
  settings: { music: true, musicVolume: .35, sound: true, volume: 0.7, cityVolume: 0.72, motorVolume: 0.22, quality: 'medium', controlSize: 'normal', controlLayout: 'standard', steeringMode:'arrows', frameLimit: '60', showFps75: false, cam: 'chase', language: 'en' },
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
    this.data = defaults();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        merge(this.data, saved);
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
    if(this.data.custom.body==="blue"&&this.data.custom.seat==="orange"){this.data.custom.body="lime";this.data.custom.seat="black";for(const k of ["body:lime","seat:black"])if(!this.data.owned.includes(k))this.data.owned.push(k);}
    this.data.settings.steeringMode=normalizeSteering82(this.data.settings.steeringMode);
    if(this.data.settings.cam==="side")this.data.settings.cam="driver";
    this.data.driverEnergy=stamina58(this.data.driverEnergy);this.listeners = [];
    // A reload after prepayment settles unused charging credit once, against last saved charge.
    if(this.data.chargeCredit63)this.finishCharge63(this.data.battery);
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* private mode: progress will not persist */ } this.listeners.forEach((f) => f(this.data)); }
  onChange(f) { this.listeners.push(f); }
  reset() { Object.assign(this.data, defaults()); this.save(); }
  logTx(amount, reason) {
    this.data.log.unshift({ t: Date.now(), amount, reason });
    this.data.log.length = Math.min(this.data.log.length, 30);
  }
  earn(n, reason) {
    n = Math.round(n); if (n <= 0) return;
    this.data.wallet += n; this.data.stats.earned += n;
    const k = todayKey(); this.data.daily[k] = (this.data.daily[k] || 0) + n;
    const keys = Object.keys(this.data.daily).sort(); while (keys.length > 14) delete this.data.daily[keys.shift()];
    this.logTx(n, reason); const paid=debtPayment(this.data.medical.debt,n); if(paid){this.data.wallet-=paid;this.data.medical.debt-=paid;this.logTx(-paid,"Medical debt repayment");} const trafficPaid=Math.min(this.data.medical.trafficDebt,Math.max(0,Math.ceil(n*.15)-paid)); if(trafficPaid){this.data.wallet-=trafficPaid;this.data.medical.trafficDebt-=trafficPaid;this.logTx(-trafficPaid,"Traffic fine repayment");} this.save();
  }
  accident(speed) { const a=medicalCharge(this.data,speed); dailySafety(this.data.medical,true); this.logTx(-a.paid,`Pedestrian medical compensation (${a.name})`); this.save(); return a; }
  safeRide(collisions,violations=0,sat=100) { this.data.career.xp+=careerXP(sat,collisions,violations); const unsafe=collisions+violations; const bonus=safeTrip(this.data.medical,unsafe); const daily=dailySafety(this.data.medical,!!unsafe); if(bonus)this.earn(bonus,"Safe driving bonus"); if(daily)this.earn(daily,"Safe driver of the day"); this.save(); return bonus+daily; }
  unsafe(){this.data.medical.streak=0;dailySafety(this.data.medical,true);this.save();}
  collisionFine(fine){const amount=Math.max(0,Math.round(fine));const paid=Math.min(this.data.wallet,amount);this.data.wallet-=paid;this.data.medical.trafficDebt+=amount-paid;this.logTx(-paid,"Collision fine");this.save();return paid;}
  redLight(){const paid=chargeSignal(this.data);this.logTx(-paid,"Red light violation");this.save();return paid;}
  repayMedical(){const paid=manualRepayment(this.data);if(paid)this.logTx(-paid,"Manual medical repayment");this.save();return paid;}
  buyRest58(id,kind,energy) { const q=restQuote58(id,energy,this.data.wallet,kind); if(!q)return false;this.data.wallet-=q.cost;this.data.driverEnergy=q.target;this.logTx(-q.cost,"Driver break: "+q.name);this.save();return q; }
  beginCharge63(cost,start) {
    if(this.data.chargeCredit63||!Number.isInteger(cost)||cost<=0||cost>100||!Number.isFinite(start)||start<0||start>100||this.data.wallet<cost)return false;
    this.data.wallet-=cost;this.data.battery=start;this.data.chargeCredit63={cost,start};
    this.logTx(-cost,'Roadside charging');this.save();return true;
  }
  finishCharge63(battery) {
    const credit=this.data.chargeCredit63;if(!credit)return 0;
    const valid=Number.isInteger(credit.cost)&&credit.cost>0&&credit.cost<=100&&Number.isFinite(credit.start)&&credit.start>=0&&credit.start<=100;
    const end=valid?Math.max(credit.start,Math.min(100,credit.start+credit.cost,Number.isFinite(battery)?battery:credit.start)):this.data.battery;
    const refund=valid?chargeRefund(credit,end):0;
    this.data.chargeCredit63=null;this.data.battery=end;
    if(refund){this.data.wallet+=refund;this.logTx(refund,'Unused charging credit refund');}
    this.save();return refund;
  }
  repair80(gain,start){
    if(!Number.isFinite(start)||Math.abs(start-this.data.condition)>1e-6)return false;
    const q=repairQuote80(this.data.condition,this.data.wallet,gain);if(!q)return false;
    this.data.wallet-=q.cost;this.data.condition=q.target;this.logTx(-q.cost,'Roadside workshop repair');this.save();return q;
  }
  spend(n, reason) {
    if (!Number.isFinite(n)||n<0||this.data.wallet < n) return false;
    this.data.wallet -= n; this.logTx(-n, reason); this.save(); return true;
  }
  todayIncome() { return this.data.daily[todayKey()] || 0; }
  owns(key) { return this.data.owned.includes(key); }
  buyCustom(cat, id) {
    const item = CUSTOMS[cat].items.find((i) => i.id === id);
    if (!item) return false;
    const key = cat + ':' + id;
    if (!this.owns(key)) {
      if (!this.spend(item.price, 'Bought ' + item.name)) return false;
      this.data.owned.push(key);
    }
    if (cat === 'acc') {
      const a = this.data.custom.acc; const i = a.indexOf(id);
      if (i >= 0) a.splice(i, 1); else a.push(id);
    } else this.data.custom[cat] = id;
    this.save(); return true;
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
