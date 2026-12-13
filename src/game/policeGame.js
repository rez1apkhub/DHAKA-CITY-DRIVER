import * as THREE from 'three';
import { makeVehicle, KINDS } from './traffic.js';
import { makePerson } from './rickshawModel.js';
import { facadeTex, zebraTex } from './textures.js';
import { audio } from '../core/audio.js';
import { RANKS, rankIndex } from '../data/missions.js';
import { rand, pick, clamp, fmtMoney } from '../core/util.js';
import { t } from '../core/i18n.js';

// Traffic Police mode: the player runs one 4-way intersection. Signals, pedestrians, red-light runners,
// breakdowns and crashes are all simulated; infrastructure upgrades change real simulation parameters.
export const INFRA = {
  signals: { name: 'Traffic Signals', icon: '🚦', base: 400, desc: 'Faster all-red clearance and quicker traffic discharge.', effect: (l) => `clearance ${(1.8 - 0.15 * l).toFixed(2)}s, traffic +${l * 6}% faster` },
  markings: { name: 'Road Markings', icon: '🛣️', base: 300, desc: 'Clear lanes mean fewer breakdowns blocking the road.', effect: (l) => `${l * 15}% fewer stalled vehicles` },
  crossings: { name: 'Pedestrian Crossings', icon: '🚸', base: 350, desc: 'Raised crossings: pedestrians cross faster, shorter walk phase.', effect: (l) => `pedestrians walk ${l * 10}% faster, walk phase ${(15.2 / (1.8 * (1 + 0.1 * l)) + 0.8).toFixed(1)}s` },
  barriers: { name: 'Traffic Barriers', icon: '🚧', base: 350, desc: 'Fences keep pedestrians on the kerb longer.', effect: (l) => `+${l * 25}% pedestrian patience` },
  signage: { name: 'Road Signage', icon: '🪧', base: 300, desc: 'Clear signs reduce red-light running.', effect: (l) => `${l * 12}% fewer red-light runners` },
  management: { name: 'Intersection Management', icon: '🧭', base: 500, desc: 'Better box discipline: tighter gaps, faster start-up.', effect: (l) => `${l * 8}% higher discharge rate` },
};
export const infraCost = (k, l) => Math.round((INFRA[k].base * 1.6 ** l) / 10) * 10;
export function infraParams(i) {
  return { clearT: 1.8 - 0.15 * i.signals, flowMul: 1 + 0.06 * i.signals, stallMul: 1 - 0.15 * i.markings, pedPhase: 15.2 / (1.8 * (1 + 0.1 * i.crossings)) + 0.8, pedSpeed: 1.8 * (1 + 0.1 * i.crossings), patience: 32 * (1 + 0.25 * i.barriers), violMul: 1 - 0.12 * i.signage, acc: 3 * (1 + 0.08 * i.management), gap: 2.0 - 0.1 * i.management };
}

const APP = [{ id: 'N', d: [0, 1], g: 'NS' }, { id: 'S', d: [0, -1], g: 'NS' }, { id: 'E', d: [-1, 0], g: 'EW' }, { id: 'W', d: [1, 0], g: 'EW' }];
APP.forEach((a) => { a.left = [a.d[1], -a.d[0]]; a.yaw = Math.atan2(-a.d[0], -a.d[1]); });
const pos = (a, s, u) => ({ x: a.d[0] * s + a.left[0] * u, z: a.d[1] * s + a.left[1] * u });
const STOP = -11, BOX = 6.2, CROSS_S = -9.5, LANE_U = 2.4, SHIFT_LEN = 180;

export class PoliceGame {
  constructor(data, cb, hudEl, canvas) {
    this.data = data; this.cb = cb; this.hudEl = hudEl; this.canvas = canvas;
    this.rank = rankIndex(data.police.points); this.P = infraParams(data.police.infra);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x9fc8ff); this.scene.fog = new THREE.Fog(0x9fc8ff, 90, 220);
    this.camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 1, 400);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x667766, 1.0)); const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(30, 60, 20); this.scene.add(sun);
    this.buildMap(); this.V = []; this.peds = []; this.nextId = 1;
    this.sig = { cur: 'NS', next: null, timer: 0, last: 'NS', prev: 'NS' };
    this.t = 0; this.paused = false; this.done = false; this.flow = 0.8; this.hudT = 0; this.sampleT = 0; this.hour = 0; this.earned = 0; this.spawnT = APP.map(() => rand(0, 2));
    this.pedSpawnT = APP.map(() => rand(2, 8)); this.busy = [false, false, false, false]; this.msgT = 0; this.gridT = 0;
    this.s = { amb: 0, ambLate: 0, radio: 0, passed: 0, tickets: 0, tows: 0, accidents: 0, runners: 0, jay: 0, pedsDone: 0, wrong: 0, flowSum: 0, flowN: 0, ticketPay: 0 };
    this.target = 55 + 12 * this.rank; this.ray = new THREE.Raycaster(); this.cam = 'top'; this.rally = 0; this.radioShow = 0; this.radioT = rand(10, 16); this.radioLog = '';
    this.onPtr = (e) => this.pointer(e); canvas.addEventListener('pointerdown', this.onPtr);
    this.buildHud(); this.fit(innerWidth / innerHeight); audio.ambience(true);
  }
  /* ---------- scene ---------- */
  buildMap() {
    const S = this.scene, std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, ...o });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), std(0x5d6b4f)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; S.add(ground);
    const asph = std(0x3b3d42);
    for (const [w, d] of [[12.4, 400], [400, 12.4]]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asph); r.rotation.x = -Math.PI / 2; r.position.y = 0.01; S.add(r); }
    const white = new THREE.MeshBasicMaterial({ color: 0xeeeeee }), yel = new THREE.MeshBasicMaterial({ color: 0xf2c230 });
    for (const a of APP) {
      const stop = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 6), white); stop.rotation.x = -Math.PI / 2; const sp = pos(a, STOP + 0.3, 3); stop.position.set(sp.x, 0.03, sp.z); stop.rotation.z = a.d[0] ? 0 : Math.PI / 2; S.add(stop);
      const zb = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 2), new THREE.MeshBasicMaterial({ map: zebraTex(), transparent: true, depthWrite: false })); zb.rotation.x = -Math.PI / 2; const zp = pos(a, CROSS_S, 0); zb.position.set(zp.x, 0.03, zp.z); zb.rotation.z = a.d[0] ? Math.PI / 2 : 0; S.add(zb);
      const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 50), yel); cl.rotation.x = -Math.PI / 2; const cp = pos(a, -32, 0); cl.position.set(cp.x, 0.03, cp.z); cl.rotation.z = a.d[0] ? Math.PI / 2 : 0; S.add(cl);
      // kerbs/footpaths along each arm
      for (const sd of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 90), std(0xa8a49c)); const kp = pos(a, -50, sd * 7.7); k.position.set(kp.x, 0.12, kp.z); if (a.d[0]) k.rotation.y = Math.PI / 2; S.add(k); }
      // signal pole + head
      const head = new THREE.Group(), p = pos(a, STOP - 1.5, 7.0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 5, 6), std(0x44484e)); pole.position.y = 2.5; head.add(pole);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.9, 0.5), std(0x111111)); box.position.y = 5.3; head.add(box);
      a.lamps = [0xff2a2a, 0xffc400, 0x28e060].map((c, i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05 })); l.position.set(0, 5.85 - i * 0.55, 0.3); head.add(l); const l2 = l.clone(); l2.material = l.material; l2.position.z = -0.3; head.add(l2); return l; });
      a.lampMats = a.lamps.map((l) => l.material);
      head.position.set(p.x, 0, p.z); S.add(head);
    }
    // corner buildings
    for (const [sx, sz] of [[1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < 3; i++) {
      const h = rand(8, 22), w = rand(12, 20), m = new THREE.MeshStandardMaterial({ map: facadeTex((i + (sx > 0 ? 1 : 0) + (sz > 0 ? 2 : 0)) % 6), roughness: 0.9 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); b.position.set(sx * (14 + i * 18 + w / 2), h / 2, sz * (14 + (i % 2) * 12 + w / 2)); S.add(b);
    }
    // officer on foot at the centre: uniform, hi-vis vest, cap, articulated arms (stop / wave / whistle)
    this.officer = new THREE.Group(); const O = this.officer, mk = (g, c, o = {}) => new THREE.Mesh(g, std(c, o));
    const pod = mk(new THREE.CylinderGeometry(0.9, 1.0, 0.35, 16), 0xdddddd); pod.position.y = 0.17; O.add(pod);
    const body = new THREE.Group(); body.position.y = 0.35; body.scale.setScalar(1.55); O.add(body); this.officerBody = body;
    for (const x of [-0.09, 0.09]) { const l = mk(new THREE.BoxGeometry(0.15, 0.75, 0.17), 0x1d2a4a); l.position.set(x, 0.38, 0); body.add(l); const sh = mk(new THREE.BoxGeometry(0.17, 0.08, 0.28), 0x111111); sh.position.set(x, 0.04, 0.04); body.add(sh); }
    const torso = mk(new THREE.BoxGeometry(0.44, 0.6, 0.26), 0x2f58b0); torso.position.y = 1.05; body.add(torso);
    const vest = mk(new THREE.BoxGeometry(0.46, 0.5, 0.28), 0xb8ff1a, { emissive: 0x4a6a00, emissiveIntensity: 0.4 }); vest.position.y = 1.07; body.add(vest);
    const band = mk(new THREE.BoxGeometry(0.47, 0.06, 0.29), 0xeeeeee); band.position.y = 0.95; body.add(band);
    const belt = mk(new THREE.BoxGeometry(0.46, 0.07, 0.28), 0x151515); belt.position.y = 0.76; body.add(belt);
    const head = mk(new THREE.SphereGeometry(0.13, 12, 8), 0xc68b5f); head.position.y = 1.5; body.add(head); this.officerHead = head;
    const cap = mk(new THREE.CylinderGeometry(0.15, 0.16, 0.1, 12), 0x16264d); cap.position.y = 1.62; body.add(cap); const peak = mk(new THREE.BoxGeometry(0.2, 0.02, 0.12), 0x111111); peak.position.set(0, 1.58, 0.14); body.add(peak);
    this.arms = [-1, 1].map((sd) => { const pv = new THREE.Group(); pv.position.set(sd * 0.28, 1.3, 0); const upper = mk(new THREE.CylinderGeometry(0.06, 0.055, 0.6, 8), 0x2f58b0); upper.position.y = -0.3; pv.add(upper); const glove = mk(new THREE.SphereGeometry(0.07, 8, 6), 0xf2f2f2); glove.position.y = -0.62; pv.add(glove); body.add(pv); return pv; });
    S.add(O);
  }
  fit(aspect) {
    const d = aspect < 1 ? 40 / Math.max(0.5, aspect) : 46; this.camera.aspect = aspect;
    this.camera.position.set(d * 0.55, d * 0.85, d * 0.55); this.camera.lookAt(0, 0, 0); this.camera.updateProjectionMatrix();
  }
  buildHud() {
    this.hudEl.innerHTML = `
    <div class="hud-top"><div class="hud-chip"><b id="p-clock">08:00</b><small>shift</small></div>
      <div class="hud-mid"><div class="route"><span id="p-rank"></span><div class="bar flow"><i id="p-flow"></i></div><span>Flow</span></div><div class="near" id="p-near"></div></div>
      <button class="hud-btn" id="h-cam" aria-label="Camera">🎥</button><button class="hud-btn" id="h-pause" aria-label="Pause">⏸</button></div>
    <div class="radio" id="p-radio"></div>
    <div class="hud-stats"><div class="chip">🚗 <b id="p-passed"></b></div><div class="chip">🎫 <b id="p-tix"></b></div><div class="chip">💥 <b id="p-acc"></b></div><div class="chip">🚶 <b id="p-ped"></b></div><div class="chip">৳ <b id="p-earn"></b></div></div>
    <div id="h-msg" class="hud-msg"></div>
    <div class="police-ctl"><button class="sigbtn" data-sig="NS">⬆⬇<span>${t('nsGo')}</span></button><button class="sigbtn ped" data-sig="PED">🚶<span>${t('walk')}</span></button><button class="sigbtn" data-sig="EW">⬅➡<span>${t('ewGo')}</span></button></div>`;
    this.hudEl.classList.add('on'); this.$ = (id) => this.hudEl.querySelector('#' + id);
    this.hudEl.querySelectorAll('[data-sig]').forEach((b) => (b.onclick = () => { audio.whistle(); this.request(b.dataset.sig); }));
    this.$('h-pause').onclick = () => this.cb.onPause(); this.$('h-cam').onclick = () => { this.cam = this.cam === 'top' ? 'officer' : 'top'; this.msg(this.cam === 'top' ? 'Overview camera' : 'Officer’s view', 1200); };
    this.$('p-rank').textContent = RANKS[this.rank].name; this.msgEl = this.$('h-msg');
  }
  msg(t, ms = 1800) { this.msgEl.textContent = t; this.msgEl.classList.add('show'); this.msgT = ms / 1000; }
  setPaused(v) { this.paused = v; }
  dispose() { this.disposed = true; this.canvas.removeEventListener('pointerdown', this.onPtr); this.hudEl.classList.remove('on'); this.hudEl.innerHTML = ''; audio.ambience(false); }
  /* ---------- signal control ---------- */
  request(ph) {
    const s = this.sig; if (this.paused || this.done) return;
    if (s.cur === 'PED') { if (ph !== 'PED') s.last = ph; return; }
    if (s.cur === 'RED') { s.next = ph; return; }
    if (ph === s.cur) return;
    s.prev = s.cur; s.last = s.cur; s.next = ph; s.cur = 'RED'; s.timer = this.P.clearT;
  }
  updateSignal(dt) {
    const s = this.sig;
    if (s.cur === 'RED') { s.timer -= dt; if (s.timer <= 0) { s.cur = s.next || s.last; s.next = null; if (s.cur === 'PED') s.timer = this.P.pedPhase; else s.last = s.cur; } }
    else if (s.cur === 'PED') { s.timer -= dt; if (s.timer <= 0) { s.prev = 'PED'; s.cur = 'RED'; s.timer = this.P.clearT; s.next = s.last; } }
  }
  /* ---------- simulation ---------- */
  update(dt) {
    dt = Math.min(dt, 0.05);
    if (!this.paused && !this.done) {
      this.t += dt; this.msgT -= dt; if (this.msgT < 0) this.msgEl.classList.remove('show');
      this.updateSignal(dt); this.radioUpdate(dt); this.spawn(dt); this.stepVehicles(dt); this.stepPeds(dt); this.crashCheck();
      const hours = (this.t / SHIFT_LEN) * 8, clockH = 8 + hours;
      const newHour = Math.floor(hours); if (newHour > this.hour) { this.hour = newHour; this.payHour(); }
      this.sampleT += dt; if (this.sampleT > 0.5) { this.sampleT = 0; this.sampleFlow(); }
      this.clockH = clockH;
      if (this.t >= SHIFT_LEN) { this.finish(); return; }
    }
    this.visuals(dt);
    this.hudT += dt; if (this.hudT > 0.15) { this.hudT = 0; this.updateHud(); }
  }
  /** Control-room radio: every message creates a real event that must be handled. */
  radioUpdate(dt) {
    this.rally -= dt; this.radioT -= dt; const el = this.$('p-radio');
    if (el && this.radioShow > 0) { this.radioShow -= dt; if (this.radioShow <= 0) el.classList.remove('on'); }
    if (this.radioT > 0) return; this.radioT = rand(22, 34);
    const ev = pick(['ambulance', 'ambulance', 'rally', 'breakdown']), a = pick(APP), name = { N: 'North', S: 'South', E: 'East', W: 'West' }[a.id];
    let text = '';
    if (ev === 'ambulance') { const v = this.spawnVehicle(a, 'car'); if (v) { v.amb = true; v.violator = false; v.stallAt = null; v.v0 = 9.5 * this.P.flowMul; v.speed = 7; v.beacon.material.color.setHex(0x2288ff); for (const m of v.mesh.children.slice(0, 2)) { m.material = m.material.clone(); m.material.color.setHex(0xf4f4f4); } this.amb = v; audio.siren(5); } text = `📻 Control: ambulance coming from the ${name} — give it a green light!`; }
    else if (ev === 'rally') { this.rally = 25; text = `📻 Control: rally near the ${name} road — heavy traffic expected for a while.`; }
    else { const v = this.spawnVehicle(a, 'car'); if (v) { v.stallAt = -30; } text = `📻 Control: vehicle breakdown on the ${name} arm — send a tow (tap the amber car).`; }
    this.s.radio++; audio.radio(); if (el) { el.textContent = text; el.classList.add('on'); this.radioShow = 7; }
  }
  rush() { const h = 8 + (this.t / SHIFT_LEN) * 8; return ((h >= 9 && h < 11) || (h >= 14 && h < 16) ? 1.4 : 1) * (this.rally > 0 ? 1.7 : 1); }
  spawn(dt) {
    const rate = (0.15 + 0.02 * this.rank) * this.rush() * ({ low: 0.7, medium: 0.9, high: 1 }[this.data.settings.quality] ?? 0.9);
    APP.forEach((a, i) => {
      this.spawnT[i] -= dt; if (this.spawnT[i] > 0) return; this.spawnT[i] = rand(0.6, 1.4) / rate;
      const q = this.V.filter((v) => v.a === a);
      if (q.some((v) => v.s - v.l / 2 < -62)) { this.gridT += 1; return; }
      const v = this.spawnVehicle(a);
      if (Math.random() < 0.07 * this.P.violMul * this.rush()) v.violator = true;
      else if (v.kind !== 'bike' && Math.random() < 0.035 * this.P.stallMul) v.stallAt = rand(-40, -24);
    });
  }
  spawnVehicle(a, forceKind) {
    const kind = forceKind || pick(['car', 'car', 'car', 'car', 'rickshaw', 'rickshaw', 'bus', 'bike', 'bike']), K = KINDS[kind];
    const mesh = makeVehicle(kind), id = this.nextId++; mesh.userData.vid = id;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff0000 })); beacon.position.y = (kind === 'bus' ? 3.6 : 2.2); beacon.visible = false; mesh.add(beacon);
    const v0 = { car: 8, rickshaw: 4.8, bus: 6.2, bike: 8.5 }[kind] * this.P.flowMul;
    const v = { id, a, kind, mesh, beacon, s: -75, l: K.l, w: K.w, speed: v0 * 0.7, v0, violator: false, cited: false, crossed: false, stalled: false, stallAt: null, crashed: false, crashT: 0, towT: 0, counted: false, ran: false };
    this.V.push(v); this.scene.add(mesh); return v;
  }

  stepVehicles(dt) {
    const sig = this.sig, P = this.P;
    const boxBlocked = this.V.some((v) => v.crashed);
    for (let ai = 0; ai < APP.length; ai++) {
      const a = APP[ai], q = this.V.filter((v) => v.a === a).sort((x, y) => y.s - x.s); let lead = null;
      for (const v of q) {
        const front = v.s + v.l / 2;
        if (!v.crossed && front > STOP + 0.2) v.crossed = true;
        if (v.crashed) { v.speed = 0; v.crashT -= dt; lead = v; continue; }
        if (v.towT > 0) { v.speed = 0; v.towT -= dt; v.beacon.material.color.setHex(0x22dd66); lead = v; continue; }
        if (v.stallAt !== null && !v.stalled && v.s >= v.stallAt) { v.stalled = true; }
        if (v.stalled) { v.speed = Math.max(0, v.speed - 9 * dt); v.s += v.speed * dt; lead = v; continue; }
        let dist = lead ? lead.s - lead.l / 2 - front - P.gap : 1e9;
        const green = sig.cur === a.g;
        const mustStop = !v.crossed && !(v.violator && !v.cited ? true : false) && (!green || this.busy[ai] || (boxBlocked && true));
        if (mustStop) dist = Math.min(dist, STOP - front);
        const allowed = Math.sqrt(Math.max(0, 2 * 7 * Math.max(dist, 0)));
        const target = Math.min(v.v0, allowed);
        v.speed = target > v.speed ? Math.min(target, v.speed + P.acc * dt) : Math.max(target, v.speed - 9 * dt);
        v.s += v.speed * dt;
        // red-light runner passed the line
        if (v.violator && !v.cited && !v.ran && v.s + v.l / 2 > STOP + 0.5 && !green) { v.ran = true; this.s.runners++; this.cb.toast('A driver ran the red light!', 'bad'); audio.warn(); }
        lead = v;
      }
    }
    for (let i = this.V.length - 1; i >= 0; i--) {
      const v = this.V[i];
      if (v.amb && !v.crossed && v.speed < 0.5 && (v.ambWait = (v.ambWait || 0) + dt) > 12 && !v.ambLate) { v.ambLate = true; this.s.ambLate++; this.cb.toast('Ambulance delayed! −score', 'bad'); audio.warn(); }
      if (!v.counted && v.s - v.l / 2 > 8) { v.counted = true; this.s.passed++; if (v.amb) { this.s.amb++; this.s.ticketPay += 100; this.cb.toast('Ambulance cleared +৳100', 'good'); audio.coin(); } }
      if (v.s > 75 || (v.crashed && v.crashT <= 0) || (v.towT <= 0 && v.towing)) { if (v.towing) { this.s.tows++; this.s.ticketPay += 30; this.cb.toast('Vehicle towed +৳30', 'good'); audio.coin(); } this.scene.remove(v.mesh); this.V.splice(i, 1); }
    }
  }
  crashCheck() {
    const inBox = (v) => { const p = pos(v.a, v.s, LANE_U); return Math.abs(p.x) < BOX + 1.5 && Math.abs(p.z) < BOX + 1.5; };
    const inside = this.V.filter((v) => !v.crashed && inBox(v));
    for (let i = 0; i < inside.length; i++) for (let j = i + 1; j < inside.length; j++) {
      const a = inside[i], b = inside[j]; if (a.a.g === b.a.g || a.crashed || b.crashed) continue;
      const pa = pos(a.a, a.s, LANE_U), pb = pos(b.a, b.s, LANE_U);
      if (Math.hypot(pa.x - pb.x, pa.z - pb.z) < (a.l + b.l) * 0.26 + 0.6) {
        a.crashed = b.crashed = true; a.crashT = b.crashT = 7; a.speed = b.speed = 0; this.s.accidents++; this.cb.toast('Accident in the intersection! −score', 'bad'); audio.crash(); this.msg('💥 Accident! Cross traffic blocked for a moment.', 2500);
      }
    }
  }
  stepPeds(dt) {
    const sig = this.sig, P = this.P;
    APP.forEach((a, i) => {
      this.pedSpawnT[i] -= dt;
      if (this.pedSpawnT[i] <= 0) {
        this.pedSpawnT[i] = rand(7, 16);
        if (this.peds.filter((p) => p.arm === i && p.state === 'wait').length < 4) {
          const mesh = makePerson(pick([0x2a6f4e, 0xb23a5a, 0x335c99, 0xd0a020, 0x6b4a8a])); mesh.scale.setScalar(1.3); this.scene.add(mesh);
          this.peds.push({ mesh, arm: i, state: 'wait', u: 7.6 + Math.random() * 0.6, wait: 0, home: 7.6 + Math.random() * 0.6 });
        }
      }
    });
    this.busy = [false, false, false, false];
    for (let k = this.peds.length - 1; k >= 0; k--) {
      const p = this.peds[k];
      if (p.state === 'wait') {
        p.wait += dt;
        if (sig.cur === 'PED' && sig.timer > 15.2 / P.pedSpeed - 0.4) { p.state = 'cross'; }
        else if (p.wait > P.patience) { p.state = 'jay'; p.dir = -1; p.wait = 0; this.s.jay++; this.cb.toast('Pedestrian crossing illegally!', 'bad'); audio.warn(); }
      } else if (p.state === 'cross') {
        p.u -= P.pedSpeed * dt; if (p.u < -7.6) { this.scene.remove(p.mesh); this.peds.splice(k, 1); this.s.pedsDone++; continue; }
      } else if (p.state === 'jay') {
        p.u += p.dir * P.pedSpeed * dt; if (p.u < 3.2) p.dir = 1;
        if (p.u >= p.home) { p.u = p.home; p.state = 'wait'; p.wait = 0; }
        else if (p.u < 6.4) this.busy[p.arm] = true;
      }
      if (p.state === 'cross' && p.u < 6.4 && p.u > -6.4) { /* all vehicle approaches are red during PED */ }
    }
    this.peds.forEach((p) => { const w = pos(APP[p.arm], CROSS_S, p.u); p.mesh.position.set(w.x, p.state === 'wait' ? 0.25 : 0.05, w.z); });
  }
  sampleFlow() {
    let q = 0; for (const v of this.V) if (!v.crashed && v.speed < 1 && v.s < STOP) q++;
    const stall = this.V.some((v) => v.stalled && !v.towing) ? 0.12 : 0;
    const score = clamp(1 - (q - 5) / 14 - stall, 0, 1);
    this.flow += (score - this.flow) * 0.12; this.s.flowSum += this.flow; this.s.flowN++;
  }
  payHour() {
    const pay = Math.round(RANKS[this.rank].hourly * (0.4 + 0.6 * this.flow)); this.earned += pay; this.cb.toast(`Hour ${this.hour} salary +${fmtMoney(pay)} (flow ${Math.round(this.flow * 100)}%)`, 'good'); audio.coin();
  }
  /* ---------- taps: ticket violators, tow stalled cars ---------- */
  pointer(e) {
    if (this.paused || this.done) return;
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.camera);
    const hits = this.ray.intersectObjects(this.V.map((v) => v.mesh), true); if (!hits.length) return;
    let o = hits[0].object; while (o && !o.userData.vid) o = o.parent; if (!o) return;
    const v = this.V.find((x) => x.id === o.userData.vid); if (!v) return;
    if (v.violator && !v.cited) {
      if (v.crossed) { this.msg('Too late — it already crossed the line.'); return; }
      v.cited = true; v.violator = false; this.s.tickets++; this.s.ticketPay += 80; this.cb.toast('Ticket issued +৳80', 'good'); audio.whistle(); audio.coin();
    } else if (v.stalled && !v.towing) { v.towing = true; v.towT = 2.5; this.msg('Tow truck called…'); audio.whistle(); }
    else if (!v.crashed) { this.s.wrong++; this.cb.toast('That driver did nothing wrong (−score)', 'bad'); audio.warn(); }
  }
  /* ---------- visuals & HUD ---------- */
  visuals(dt) {
    const sig = this.sig;
    for (const v of this.V) {
      const p = pos(v.a, v.s, LANE_U); v.mesh.position.set(p.x, 0, p.z); v.mesh.rotation.y = v.a.yaw;
      v.beacon.visible = ((v.violator && !v.cited) || (v.stalled && !v.towing) || v.crashed || v.towing) && Math.sin(this.t * 12) > -0.2;
      if (v.stalled && !v.towing) v.beacon.material.color.setHex(0xffb000); else if (v.violator && !v.cited) v.beacon.material.color.setHex(0xff1111); else if (v.crashed) v.beacon.material.color.setHex(0xffffff);
    }
    for (const a of APP) {
      const green = sig.cur === a.g, yellow = sig.cur === 'RED' && sig.prev === a.g && sig.timer > this.P.clearT - 0.9;
      a.lampMats[0].emissiveIntensity = !green && !yellow ? 2 : 0.05; a.lampMats[1].emissiveIntensity = yellow ? 2 : 0.05; a.lampMats[2].emissiveIntensity = green ? 2 : 0.05;
    }
    // officer poses: green phases = both arms held out sideways to stop the crossing traffic; WALK = one arm beckons pedestrians
    const target = sig.cur === 'NS' ? 0 : sig.cur === 'EW' ? Math.PI / 2 : this.officer.rotation.y;
    this.officer.rotation.y += (target - this.officer.rotation.y) * Math.min(1, 6 * dt);
    const t = this.t, [aL, aR] = this.arms; let tzL = 0.12, tzR = -0.12, txR = 0;
    if (sig.cur === 'NS' || sig.cur === 'EW') { tzL = Math.PI / 2; tzR = -Math.PI / 2; }
    else if (sig.cur === 'PED') { tzL = 0.1; tzR = -1.4; txR = Math.sin(t * 6) * 0.7; }
    else { tzL = Math.PI / 2; tzR = -Math.PI / 2; }
    aL.rotation.z += (tzL - aL.rotation.z) * Math.min(1, 8 * dt); aR.rotation.z += (tzR - aR.rotation.z) * Math.min(1, 8 * dt); aR.rotation.x += (txR - aR.rotation.x) * Math.min(1, 10 * dt);
    this.officerHead.rotation.y = Math.sin(t * 0.8) * 0.5;
    // camera: overview or officer's own eyes (looks toward the busiest approach)
    if (this.cam === 'officer') {
      let best = APP[0], bq = -1; for (const a of APP) { const q = this.V.filter((v) => v.a === a && v.speed < 1).length; if (q > bq) { bq = q; best = a; } }
      const tp = pos(best, -22, LANE_U); this.look = this.look || new THREE.Vector3(tp.x, 1.2, tp.z); this.look.lerp(new THREE.Vector3(tp.x, 1.2, tp.z), Math.min(1, 1.5 * dt));
      this.camera.position.set(0, 2.55, 0); this.camera.lookAt(this.look); if (this.camera.fov !== 70) { this.camera.fov = 70; this.camera.updateProjectionMatrix(); }
    } else if (this.camera.fov !== 42) { this.camera.fov = 42; this.camera.updateProjectionMatrix(); this.fit(this.camera.aspect); }
    this.officerHead.visible = this.cam !== 'officer'; this.officerBody.visible = this.cam !== 'officer';
  }
  updateHud() {
    if (this.disposed || !this.hudEl.querySelector('#p-clock')) return;
    const $ = this.$, sig = this.sig, h = this.clockH || 8, hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
    $('p-clock').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    $('p-flow').style.width = Math.round(this.flow * 100) + '%'; $('p-flow').style.background = this.flow > 0.6 ? '#2bd36b' : this.flow > 0.3 ? '#f2c230' : '#ff4a4a';
    $('p-passed').textContent = `${this.s.passed}/${this.target}`; $('p-tix').textContent = this.s.tickets; $('p-acc').textContent = this.s.accidents;
    $('p-ped').textContent = this.peds.filter((p) => p.state === 'wait').length; $('p-earn').textContent = Math.round(this.earned);
    const hint = this.V.some((v) => v.amb && !v.counted) ? '🚑 Ambulance approaching — give its road GREEN now!' : this.V.some((v) => v.violator && !v.cited && !v.crossed) ? '🔴 Red-flashing car approaching: TAP it to ticket!' : this.V.some((v) => v.stalled && !v.towing) ? '🟠 Amber-flashing car broke down: TAP to tow' : sig.cur === 'RED' ? 'All red…' : sig.cur === 'PED' ? 'Pedestrians crossing' : sig.cur === 'NS' ? 'North–South traffic moving' : 'East–West traffic moving';
    $('p-near').textContent = hint;
    this.hudEl.querySelectorAll('[data-sig]').forEach((b) => b.classList.toggle('on', b.dataset.sig === sig.cur || b.dataset.sig === sig.next));
  }
  finish() {
    if (this.done) return; this.done = true;
    const s = this.s, rank = this.rank, flowAvg = s.flowN ? s.flowSum / s.flowN : this.flow;
    const bonusThru = s.passed >= this.target ? 150 * (rank + 1) : 0, bonusSafe = s.accidents === 0 ? 100 * (rank + 1) : 0;
    const total = Math.round(this.earned + s.ticketPay + bonusThru + bonusSafe);
    const points = Math.max(0, Math.round(s.passed * 0.5 + s.tickets * 6 + s.tows * 4 + flowAvg * 60 - s.accidents * 40 - s.runners * 8 - s.jay * 2 - s.wrong * 3 + s.amb * 10 - s.ambLate * 10));
    this.cb.onFinish({ hourly: Math.round(this.earned), ticketPay: s.ticketPay, bonusThru, bonusSafe, total, points, flowAvg, target: this.target, ...s, rank });
  }
}
