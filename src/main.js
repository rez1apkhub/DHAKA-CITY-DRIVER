import {ResolutionGovernor} from './core/traffic49.js';
import {graphicsProfile} from './core/driving44.js';
import {buyVehicle,vehicleTier} from './core/career41.js';
import {reputationAfter} from './core/ridePhysics.js';
import { repairCost } from './core/advanced.js';
import * as THREE from 'three';
import './style.css';
import { store } from './core/state.js';
import { audio } from './core/audio.js';
import { bindKeyboard, releaseAll } from './core/controls.js';
import { screens } from './ui/screens.js';
import { mountMap, unmountMap } from './ui/mapScreen.js';
import { GarageView } from './game/garageView.js';
import { DriveGame } from './game/driveGame.js';
import { PoliceGame, INFRA, infraCost } from './game/policeGame.js';
import { createPassenger, counterOffer, startSatisfaction, fairFare } from './game/negotiate.js';
import { byId, roadKm, gameMeters } from './data/locations.js';
import { UPGRADES, upgradeCost } from './data/vehicleData.js';
import { MISSIONS, CHALLENGES, RANKS, rankIndex } from './data/missions.js';
import { round5, fmtMoney } from './core/util.js';

const $ = (id) => document.getElementById(id);
const data = store.data;
const canvas = $('gl'), uiEl = $('ui'), hudEl = $('hud');

/* ---------- renderer / loop ---------- */
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('boot').innerHTML = '<p>Sorry — WebGL is not available on this device/browser, so the 3D game cannot start.</p>'; throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const governor=new ResolutionGovernor();
const pr = () => Math.min(devicePixelRatio || 1, graphicsProfile(data.settings.quality).pixelRatio)*governor.scale;
function resize() {
  renderer.shadowMap.enabled=!!graphicsProfile(data.settings.quality).shadow; renderer.setPixelRatio(pr()); renderer.setSize(innerWidth, innerHeight, false);
  const a = engine.active; if (!a) return;
  if (a.fit) a.fit(innerWidth / innerHeight); else { a.camera.aspect = innerWidth / innerHeight; a.camera.updateProjectionMatrix(); }
}
const engine = { active: null, idle: false };
let updateAt=performance.now(), wasInactive=true, wasPaused=false;
let lastRender = 0, nextRender=0, shadowT=-Infinity, renderActive=null, renderInterval=0;
function applyControls(){hudEl.dataset.size=data.settings.controlSize;hudEl.dataset.layout=data.settings.controlLayout;}
function loop(now) {
  requestAnimationFrame(loop);
  const a=engine.active;
  if(!a||engine.idle||document.hidden){wasInactive=true;updateAt=now;return;}
  // Match expensive scene updates to the selected rendering cadence.
  const interval=a.paused?200:1000/(data.settings.frameLimit==='30'?30:60);
  if(wasInactive||wasPaused!==!!a.paused||renderActive!==a){updateAt=now;nextRender=now;wasInactive=false;wasPaused=!!a.paused;}

  if(renderActive!==a||renderInterval!==interval||now-nextRender>250){renderActive=a;renderInterval=interval;nextRender=now;lastRender=0;shadowT=-Infinity;}
  if(now+.7<nextRender)return;
  nextRender+=interval; if(nextRender<now-interval)nextRender=now+interval;
  const dt=Math.max(0,Math.min(.12,(now-updateAt)/1000));updateAt=now;
  if(a.stepFrame)a.stepFrame(dt);else a.update(Math.min(dt,.05));
  // Finish/fail can synchronously dispose the scene and switch to the garage.
  if(engine.active!==a||a.disposed)return;
  const frameMs=now-lastRender;
  if(!a.paused&&lastRender&&frameMs<250&&governor.sample(frameMs,interval)){renderer.setPixelRatio(pr());renderer.setSize(innerWidth,innerHeight,false);}
  lastRender=now;
  // Keep shadows cached between updates; mirror passes never redraw the shadow atlas.
  renderer.shadowMap.autoUpdate=false;a.renderMirrors?.(renderer,now,governor.scale);
  if(renderer.shadowMap.enabled&&now-shadowT>=(governor.scale<.8?140:85)){renderer.shadowMap.needsUpdate=true;shadowT=now;}
  renderer.render(a.scene,a.camera);
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 150));

/* ---------- app controller ---------- */
const app = {
  data, setup: { pickup: 'shyamoli', dest: 'mohammadpur', diff: 0, tod: 0.5, mode: 'ride' }, screen: 'menu', params: {}, game: null, mode: 'menu',
  garage: new GarageView(data), neg: null, brief: null, result: null, report: null, newAch: [], failReason: '', failInfo: {}, lastCfg: null,
  go(name, params = {}) {
    unmountMap(); this.screen = name; this.params = params;
    if (name === 'map') engine.idle = true; else engine.idle = false;
    if (!this.game) { engine.active = this.garage; this.garage.refresh(data); resize(); }
    this.render(); if (name === 'map') mountMap(this);
  },
  render() {
    const f = screens[this.screen]; uiEl.classList.remove('hidden');
    uiEl.innerHTML = f({ d: data, p: this.params, app: this }); const s = uiEl.querySelector('.scroll, .gpanel .scroll'); if (s) s.scrollTop = 0;
  },
  toast(msg, kind = '') {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; $('toasts').appendChild(t);
    setTimeout(() => t.remove(), 2600); while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  },
  /* --- shared launch/teardown --- */
  clearGame() { if (this.game) { if (this.mode === "drive") { this.game.cancelCharge?.(); data.condition = this.game.condition; data.battery=this.game.battery;data.driverEnergy=this.game.driverEnergy; store.save(); } this.game.dispose();renderer.renderLists.dispose(); this.game = null; } },
  launch(cfg) {
    if (data.battery <= 10 && cfg.kind!=='free' || data.battery <= 0) { this.toast('Battery too low — recharge in the Garage', 'bad'); return this.go('garage', { tab: 'charge' }); }
    this.clearGame(); this.lastCfg = cfg; this.mode = 'drive'; uiEl.innerHTML = ''; uiEl.classList.add('hidden'); engine.idle = false;
    const cb = { onDriverEnergy:v=>{data.driverEnergy=v;store.save();}, onRestPurchase:(id,kind,energy)=>store.buyRest58(id,kind,energy), onTheft: loss=>store.spend(loss,'Roadside incident'), onCharge: cost=>store.spend(cost,"Roadside charging"), onChargeRefund: n=>{data.wallet+=n;store.logTx(n,"Unused charging credit refund");store.save();}, onEnergy: (battery)=>{data.battery=battery;store.save();}, onCollisionFine: (fine)=>store.collisionFine(fine), onPedestrianHit: (speed) => store.accident(speed), onUnsafeDriving: () => store.unsafe(), onRedLight: () => store.redLight(), onDamage: (condition) => {data.condition=condition;store.save();}, toast: (m, k) => this.toast(m, k), onPause: () => this.pause(), onFinish: (r) => this.finishRide(r), onFail: (reason, part) => this.failRide(reason, part), onFarePaid: (amount, destination,sat,collisions,violations,placeId,km,payment) => { if (amount > 0) { store.earn(amount, `Roadside passenger: ${destination} (fare ৳${payment?.fare??amount}, tip ৳${payment?.tip??0})`); data.stats.rides++; data.stats.km+=km; if(placeId&&!data.stats.places.includes(placeId))data.stats.places.push(placeId); if(!collisions&&!violations&&sat>=90)data.stats.perfect++; store.safeRide(collisions,violations,sat); store.checkAchievements(); data.stats.reputation=reputationAfter(data.stats.reputation,sat,collisions); store.save(); audio.coin(); this.toast(`যাত্রা সম্পন্ন! +৳${amount}`, 'good'); } } };
    try {
      const nextGame = new DriveGame(data, cfg, cb, hudEl);
      this.screen = "game"; this.game = nextGame; engine.active = nextGame; resize();
    } catch (error) {
      console.error('[DHAKA TRAFFIC] Game launch failed:', error);
      this.clearGame(); engine.active = this.garage; this.mode = 'menu';
      hudEl.classList.remove('on'); hudEl.innerHTML = '';
      uiEl.classList.remove('hidden');
      uiEl.innerHTML = `<section class="screen overlay"><div class="dialog"><h2>Game could not start</h2><p class="sub">A startup error occurred. Please return to the menu and try again.</p><p class="note">${String(error?.message || error).replace(/[<>&"']/g, ch => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]))}</p><button class="btn big green" data-go="menu">Return to Menu</button></div></section>`;
    }
  },
  pause() {
    if (!this.game || this.game.done) return;
    if (this.screen === 'pause') return this.resume();
    this.game.setPaused(true); this.screen = 'pause'; this.render();
  },
  resume() { if (!this.game) return; this.game.setPaused(false); this.screen = 'game'; uiEl.innerHTML = ''; uiEl.classList.add('hidden'); },
  settleTrip(battery, collisions, fines) {
    if (battery !== undefined) data.battery = Math.max(0, Math.min(100, Math.round(battery)));
    if(collisions) {data.medical.streak=0;} data.stats.collisions += collisions; const paid = 0; store.save(); return paid;
  },
  finishRide(r) {
    this.clearGame(); const c = this.lastCfg;
    data.battery = Math.max(0, Math.round(r.battery)); data.stats.rides++; data.stats.collisions += r.collisions; data.stats.km += +(roadKm(c.pickup, c.dest)).toFixed(1);
    if(c.kind==='ride') data.stats.reputation=reputationAfter(data.stats.reputation,r.sat,r.collisions);
    if (r.perfect) data.stats.perfect++; if (!data.stats.places.includes(c.dest.id)) data.stats.places.push(c.dest.id);
    if (r.allOk && c.kind === 'ride' && c.id) data.missionsDone[c.id] = true;
    if (r.allOk && c.kind === 'challenge') data.challengesDone[c.id] = true;
    if (r.payout > 0) { store.earn(r.payout, (c.kind === 'ride' ? 'Ride: ' : 'Challenge: ') + c.title); audio.coin(); }
    if(c.kind==='ride') store.safeRide(r.collisions,r.violations,r.sat);
    this.newAch = store.checkAchievements(); store.save(); this.result = r; this.mode = 'menu'; this.go('result');
  },
  failRide(reason, part) {
    this.clearGame(); const g = part; const paid = this.settleTrip(data.battery, g.collisions, g.fines);
    this.failReason = reason; this.failInfo = { collisions: g.collisions, paid:g.paidFines??0, elapsed: g.elapsed }; this.mode = 'menu'; this.go('gameover');
  },
  lastBattery(p) { return this.lastCfg.kind === 'free' ? undefined : data.battery - p.battUsed; },
  quit() {
    if (this.mode === 'police') { this.clearGame(); this.mode = 'menu'; return this.go('police'); }
    const g = this.game, p = g.partial(), b = g.battery; this.clearGame(); this.settleTrip(b, p.collisions, p.fines); this.mode = 'menu'; this.go('menu');
  },
  /* --- ride setup --- */
  makeCfg(pickup, dest, extra) { const km = roadKm(pickup, dest); return { kind: 'ride', pickup, dest, meters: gameMeters(km), km, diff: this.setup.diff, tod: this.setup.tod, ...extra }; },
  openNegotiation(cfg, mission) {
    const p = createPassenger(cfg.km); this.neg = { p, cfg, mission, line: p.line, counter: round5(p.fair) }; this.go('negotiate');
  },
  startDrive(fare) {
    const { p, cfg, mission } = this.neg;
    this.launch({ ...cfg, title: mission ? mission.title : `${cfg.pickup.name} → ${cfg.dest.name}`, fare, trait: p.trait, startSat: startSatisfaction(fare, p.fair), obj: mission ? mission.obj : [], reward: mission ? mission.reward : 0, id: mission ? mission.id : null, passenger: p.name });
  },
};

/* ---------- actions (buttons) ---------- */
const A = {
  resetMusic: () => audio.setMusicMode('original'),
  nextMusic: () => audio.nextMusic(),
  originalMusic: () => audio.setMusicMode('original'),
  setDiff: (el) => { app.setup.diff = +el.dataset.v; app.render(); },
  setTod: (el) => { app.setup.tod = +el.dataset.v; app.render(); },
  openSetup: (el) => { app.setup.mode = el.dataset.v; app.go('setup', { mode: el.dataset.v }); },
  startFree: () => app.launch({ kind: 'free', title: 'Free Ride', pickup: byId[app.setup.pickup], diff: app.setup.diff, tod: app.setup.tod, obj: [] }),
  requestPassenger: () => { const s = app.setup; app.launch({kind:'free',title:'Roadside Passenger Career',pickup:byId[s.pickup],diff:s.diff,tod:s.tod,obj:[]}); },
  startMission: (el) => {
    const m = MISSIONS.find((x) => x.id === el.dataset.v); app.setup.diff = m.diff; app.setup.tod = m.tod;
    app.openNegotiation(app.makeCfg(byId[m.from], byId[m.to], { diff: m.diff, tod: m.tod }), m);
  },
  openChallenge: (el) => {
    const c = CHALLENGES.find((x) => x.id === el.dataset.v), km = roadKm(byId[c.from], byId[c.to]);
    app.brief = { ...c, kind: 'challenge', pickup: byId[c.from], dest: byId[c.to], km, meters: gameMeters(km) }; app.go('brief');
  },
  startChallenge: () => app.launch({ ...app.brief, fare: 0 }),
  acceptOffer: () => app.startDrive(app.neg.p.offer),
  cstep: (el) => { app.neg.counter = Math.max(5, app.neg.counter + +el.dataset.v); app.render(); },
  sendCounter: () => {
    const n = app.neg, res = counterOffer(n.p, n.counter); n.line = res.line;
    if (res.result === 'accept') app.startDrive(res.fare);
    else if (res.result === 'counter') { n.counter = Math.max(n.p.offer, Math.min(n.counter, n.p.offer + 20)); app.render(); }
    else { app.toast('The passenger walked away.', 'bad'); app.go('modes'); }
  },
  rejectRide: () => { app.toast('Ride rejected.'); app.go('modes'); },
  repayMedical: () => {const paid=store.repayMedical();app.toast(`Medical debt paid: ৳${paid}`);app.render();},
  buyUp: (el) => {
    if(data.medical.debt>0){app.toast("Repay medical debt before performance upgrades", "bad");return;}
    const k = el.dataset.v, l = data.upgrades[k]; if (l >= UPGRADES[k].max) return;
    if (store.spend(upgradeCost(k, l), 'Upgrade: ' + UPGRADES[k].name)) { data.upgrades[k]++; store.save(); app.garage.refresh(data); audio.coin(); store.checkAchievements().forEach((a) => app.toast('🎖 ' + a, 'good')); } else app.toast('Not enough money', 'bad');
    app.render();
  },
  buyVehicle: (el)=>{const old=data.wallet;if(buyVehicle(data,el.dataset.v)){if(data.wallet<old)store.logTx(data.wallet-old,"Bought "+vehicleTier(el.dataset.v).name);store.save();app.garage.refresh(data);audio.coin();}else app.toast("More cash or XP required","bad");app.render();},
  buyCustom: (el) => { if (store.buyCustom(el.dataset.cat, el.dataset.v)) { audio.click(); app.garage.refresh(data); } else app.toast('Not enough money', 'bad'); app.render(); },
  repair: () => { const cost = repairCost(data.condition); if (cost > 0 && store.spend(cost, 'Workshop repair')) { data.condition = 100; store.save(); audio.coin(); } app.render(); },
  recharge: () => { const cost = Math.ceil((100 - Math.round(data.battery)) * 0.6); if (store.spend(cost, 'Battery recharge')) { data.battery = 100; store.save(); audio.coin(); } app.render(); },
  startPolice: () => {
    app.clearGame(); app.mode = 'police'; uiEl.innerHTML = ''; uiEl.classList.add('hidden'); engine.idle = false;
    const cb = { toast: (m, k) => app.toast(m, k), onPause: () => app.pause(), onFinish: (r) => finishShift(r) };
    app.screen = "game"; app.game = new PoliceGame(data, cb, hudEl, canvas); engine.active = app.game; resize();
  },
  buyInfra: (el) => { const k = el.dataset.v, l = data.police.infra[k]; if (l >= 5) return; if (store.policeSpend(infraCost(k, l))) { data.police.infra[k]++; store.save(); audio.coin(); } else app.toast('Not enough money', 'bad'); app.render(); },
  resume: () => app.resume(),
  quit: () => app.quit(),
  again: () => { const c = app.lastCfg; if (c.kind === 'challenge') app.go('missions', { tab: 'challenges' }); else if (c.id) app.go('missions', { tab: 'career' }); else app.go('setup', { mode: 'ride' }); },
  retry: () => { const c = app.lastCfg; if (c.kind === 'ride') app.openNegotiation(c, c.id ? MISSIONS.find((m) => m.id === c.id) : null); else app.launch(c); },
  resetAll: () => { if (confirm('Delete all progress?')) { store.reset(); location.reload(); } },
};
function finishShift(r) {
  app.clearGame(); const P = data.police, before = rankIndex(P.points);
  P.points += r.points; P.shifts++; P.tickets += r.tickets; P.best = Math.max(P.best, r.passed); P.last = { passed: r.passed, target: r.target, flowAvg: r.flowAvg, accidents: r.accidents, tickets: r.tickets };
  const after = rankIndex(P.points); r.promoted = after > before; r.newRank = after; r.promoBonus = r.promoted ? 500 * after : 0;
  store.policeEarn(r.total + r.promoBonus); store.checkAchievements(); store.save(); app.report = r; app.mode = 'menu'; app.go('policeReport');
}
const C = {
  setPickup: (el) => { app.setup.pickup = el.value; app.render(); }, setDest: (el) => { app.setup.dest = el.value; app.render(); },
  setName: (el) => { data.name = el.value.trim().slice(0, 16) || 'Driver'; store.save(); },
  setLocalMusic: (el) => {if(el.files?.[0])audio.setLocalMusic(el.files[0]);},
  setMusic: (el) => {data.settings.music=el.checked;audio.setMusicEnabled(el.checked);store.save();},
  setMusicVolume: (el) => {data.settings.musicVolume=+el.value;audio.setMusicVolume(+el.value);store.save();},
  setSound: (el) => { data.settings.sound = el.checked; audio.setEnabled(el.checked); store.save(); },
  setVolume: (el) => { data.settings.volume = +el.value; audio.setVolume(+el.value); store.save(); },
  setCityVolume: (el) => { data.settings.cityVolume = +el.value; audio.setCityVolume(+el.value); store.save(); },
  setMotorVolume: (el) => { data.settings.motorVolume = +el.value; audio.setMotorVolume(+el.value); store.save(); },
  setControlSize: el=>{data.settings.controlSize=el.value;applyControls();store.save();},
  setControlLayout: el=>{data.settings.controlLayout=el.value;applyControls();store.save();},
  setFrameLimit: el=>{data.settings.frameLimit=el.value;store.save();},
  setQuality: (el) => { data.settings.quality = el.value; store.save(); resize(); }, setCam: (el) => { data.settings.cam = el.value; app.game?.updateCamera?.(0,true); store.save(); },
  setLanguage: (el) => { data.settings.language = el.value; store.save(); app.render(); },
};
uiEl.addEventListener('click', (e) => {
  audio.init(); const go = e.target.closest('[data-go]'), act = e.target.closest('[data-act]');
  if (act && !act.disabled) { audio.click(); A[act.dataset.act] && A[act.dataset.act](act); }
  else if (go && !go.disabled) { audio.click(); app.go(go.dataset.go, go.dataset.p ? JSON.parse(go.dataset.p) : {}); audio.updateMusicLabel(); }
});
uiEl.addEventListener('change', (e) => { const c = e.target.closest('[data-change]'); if (c && C[c.dataset.change]) C[c.dataset.change](c); });
addEventListener('pointerdown', () => audio.init(), { once: true });
addEventListener('keydown', () => audio.init(), { once: true });
// drag to rotate the showroom rickshaw
let dragX = null;
canvas.addEventListener('pointerdown', (e) => { if (engine.active === app.garage) dragX = e.clientX; });
addEventListener('pointermove', (e) => { if (dragX !== null && engine.active === app.garage) { app.garage.drag(e.clientX - dragX); dragX = e.clientX; } });
addEventListener('pointerup', () => (dragX = null));
bindKeyboard(() => app.pause());
audio.setEnabled(data.settings.sound); audio.setVolume(data.settings.volume); audio.setCityVolume(data.settings.cityVolume ?? 0.72); audio.setMotorVolume(data.settings.motorVolume ?? 0.22);

applyControls();
document.addEventListener('nativepause',()=>{releaseAll();if(app.game && app.screen==='game')app.pause();store.save();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(app.mode==='drive'&&app.game){data.battery=app.game.battery;data.condition=app.game.condition;}audio.music(false);releaseAll();if(app.game && app.screen==='game')app.pause();store.save();}else{audio.music(true);audio.init();}});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();releaseAll();if(app.game && app.screen==='game')app.pause();app.toast('Graphics context lost. Reload if the display does not recover.','bad');});
canvas.addEventListener('webglcontextrestored',()=>resize());
app.go('menu'); resize(); requestAnimationFrame(loop);
$('boot').remove();
if (import.meta.env.PROD && location.hostname!=='appassets.androidplatform.net' && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
window.__dhaka = app; // handy for debugging in the browser console

audio.setMusicEnabled(data.settings.music);audio.setMusicVolume(data.settings.musicVolume);audio.music(true);audio.init();

addEventListener('pagehide',()=>{if(app.mode==='drive'&&app.game){app.game.cancelCharge?.();data.battery=app.game.battery;data.condition=app.game.condition;store.save();}});
