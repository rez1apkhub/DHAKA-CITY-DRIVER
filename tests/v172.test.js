import {reward200,eventPackage231} from '../src/core/event200.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Store} from '../src/core/state.js';
import {QUICK_JOBS142,CITY_EVENTS144,EXTRA_PAYOUT_FACTOR172,extraReward156,contractConfig142,fareMultiplier143,scaledFare143} from '../src/core/career146.js';
import {DISPATCH150} from '../src/core/dispatch150.js';
import {EXTRA_LIMIT,LOCAL_REQUIRED,EXTRA_COOLDOWN,GAME_DAY_SECONDS,business160,extraLock156} from '../src/core/business160.js';
import {CHALLENGES,MISSIONS} from '../src/data/missions.js';
import {round5,fmtMoney} from '../src/core/util.js';
import {screens} from '../src/ui/screens.js';
import {contractsScreen146} from '../src/ui/contracts146.js';
import {DriveGame} from '../src/game/driveGame.js';
import {byId} from '../src/data/locations.js';

function fixture(t){
 const previous=globalThis.localStorage, values=new Map();
 globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
 t.after(()=>{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;});
 return new Store();
}
const maxUpgrades=Object.fromEntries(['motor','battery','speed','brake','suspension','steering','lighting'].map(k=>[k,5]));

test('V172 all side jobs receive approximately 31% more before rounding; vehicle cap stays 1.35',()=>{
 assert.equal(EXTRA_PAYOUT_FACTOR172,.72);
 for(const j of [...QUICK_JOBS142,...CITY_EVENTS144,...DISPATCH150,...CHALLENGES]){
  for(const tier of ['rickshaw','premium','cng','car'])for(const upgrades of [{},maxUpgrades]){
   const m=Math.min(1.35,fareMultiplier143(tier,upgrades));
   const before=round5(j.reward*.55*m),after=extraReward156(j.reward,tier,upgrades);
   assert.equal(after,round5(j.reward*.72*m),j.id);
   assert(after>before&&after<j.reward,j.id);
   assert(after<=round5(j.reward*.72*1.35),j.id);
  }
 }
 assert.equal(extraReward156(150,'rickshaw'),110);
 assert.equal(extraReward156(300,'rickshaw'),215);
 assert.equal(extraReward156(675,'rickshaw'),485);
 assert.equal(extraReward156(850,'car'),825);
 assert.equal(extraReward156(1200,'car',maxUpgrades),1165);
 assert.equal(scaledFare143(100,'rickshaw'),100);
 assert.equal(scaledFare143(100,'premium'),125);
 assert.equal(scaledFare143(100,'cng'),160);
 assert.equal(scaledFare143(100,'car'),210);
});

test('V172 job cards, launch configs, challenge list and challenge brief show the same actual reward',t=>{
 const store=fixture(t),d=store.data;
 d.career.owned=['rickshaw','car'];d.career.active='car';d.career.xp=10000;d.stats.reputation=90;d.stats.rides=40;d.upgrades=maxUpgrades;
 business160(d).localToday=5;
 for(const [tab,jobs] of [['quick',QUICK_JOBS142],['events',CITY_EVENTS144],['dispatch',DISPATCH150]]){
  const cards=contractsScreen146({d,p:{tab}}).split('<article class="contract-card142').slice(1);
  assert.equal(cards.length,jobs.length);
  for(const [index,j] of jobs.entries()){
   const cfg=contractConfig142(j.id,d);
   assert(cfg);assert(cards[index].includes('<strong>'+fmtMoney(tab==='events'?eventPackage231(j,d).total:cfg.reward)+'</strong>'),j.id);
   assert.equal(cfg.reward,reward200(j,d));if(tab==='events')assert(cards[index].includes('Ride 1: <b>'+fmtMoney(cfg.reward)+'</b>'));
   assert.equal(cfg.fare,0);
  }
 }
 const rows=screens.missions({d,p:{tab:'challenges'}}).split('<div class="card mission ').slice(1);
 assert.equal(rows.length,CHALLENGES.length);
 for(const [i,c] of CHALLENGES.entries()){
  const reward=extraReward156(c.reward,'car',maxUpgrades);
  assert(rows[i].includes(' · '+fmtMoney(reward)+'</small>'),c.id);
  const brief={...c,pickup:byId[c.from],dest:byId[c.to],meters:300,reward};
  assert(screens.brief({d,app:{brief}}).includes('<span>Reward</span><b>'+fmtMoney(reward)+'</b>'));
 }
 const stories=screens.missions({d,p:{tab:'career'}}).split('<div class="card mission ').slice(1);
 assert.equal(stories.length,MISSIONS.length);
 for(const [i,m] of MISSIONS.entries())assert(stories[i].includes(' · '+fmtMoney(m.reward)+'</small>'));
});

test('V172 increased actual successful delivery payout, no payout on failed objective, no extra paid local ride credit',t=>{
 const s=fixture(t),d=s.data,b=business160(d);
 for(let i=0;i<5;i++)s.localRide160(150,true);
 const balance=d.wallet;assert(s.startExtra156());
 const cfg=contractConfig142('q-food',d);
 let result;
 const simulateFinish=(collisions=0,violations=0)=>DriveGame.prototype.finish.call({
  cfg,collisions,violations,sat:100,elapsed:35,L:cfg.meters,battery:95,energyConsumed:5,score:0,nearMisses:0,fines:0,
  cb:{onFinish:r=>{result=r;}}
 });
 simulateFinish(0,0);assert(result.allOk);assert.equal(result.payout,cfg.reward);
 const payment=s.finishContract142(result.payout,cfg.title);
 assert.equal(payment.gross,cfg.reward);assert.equal(payment.net,cfg.reward);
 assert.equal(d.wallet,balance+cfg.reward);assert.equal(b.localToday,5);assert.equal(b.extraToday,1);
 const saved=new Store();assert.equal(saved.data.wallet,balance+cfg.reward);assert.equal(saved.data.contracts142.earned,cfg.reward);
 simulateFinish(1,0);assert(!result.allOk);assert.equal(result.payout,0);assert.equal(s.finishContract142(result.payout,cfg.title),false);
 simulateFinish(0,1);assert(!result.allOk);assert.equal(result.payout,0);
 assert.equal(d.wallet,balance+cfg.reward);
});

test('V172 limit, unlock requirement, cooldown and attempts survive reloading with higher reward',t=>{
 assert.deepEqual([LOCAL_REQUIRED,EXTRA_LIMIT,EXTRA_COOLDOWN,GAME_DAY_SECONDS],[5,3,600,3600]);
 let s=fixture(t),d=s.data;
 for(let i=0;i<4;i++)s.localRide160(100,false);
 assert(!s.startExtra156());assert.match(extraLock156(d),/1 more/);
 s.localRide160(100,false);assert(s.startExtra156());s.endExtra156();s.save();
 s=new Store();d=s.data;
 const b=business160(d);assert.equal(b.extraToday,1);assert.match(extraLock156(d),/Cooldown/);
 b.seconds=599.99;assert(!s.startExtra156());b.seconds=600;assert(s.startExtra156());
 b.seconds=605;s.endExtra156();assert.equal(b.nextExtra,1205);
 b.seconds=1204.99;assert(!s.startExtra156());b.seconds=1205;assert(s.startExtra156());
 b.seconds=1805;assert(!s.startExtra156());assert.match(extraLock156(d),/limit reached/);
 s.save();s=new Store();assert.equal(business160(s.data).extraToday,3);assert(!s.startExtra156());
});
