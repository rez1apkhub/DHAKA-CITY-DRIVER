import {DUTY_TIMES,clearanceReady,emergencyResult,dutyBonus} from '../core/policeDuty.js';
import * as THREE from 'three';
import { makeVehicle, KINDS } from './traffic.js';
import { makePerson } from './rickshawModel.js';
import { facadeTex, zebraTex } from './textures.js';
import { audio } from '../core/audio.js';
import { RANKS, rankIndex } from '../data/missions.js';
import { rand, pick, clamp, fmtMoney } from '../core/util.js';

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
    this.s = { passed: 0, tickets: 0, tows: 0, accidents: 0, runners: 0, jay: 0, pedsDone: 0, wrong: 0, flowSum: 0, flowN: 0, ticketPay: 0 };
    this.dutyIndex=0; this.emergency=null; this.s.emergencySaved=0; this.s.emergencyFailed=0; this.s.emergencyPay=0; this.target = 55 + 12 * this.rank; this.ray = new THREE.Raycaster();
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
    // officer on a podium
    this.officer = new THREE.Group();
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.4, 14), std(0xdddddd)); pod.position.y = 0.2; this.officer.add(pod);
    const person = makePerson(0xeeeeee); person.position.y = 0.4; person.scale.setScalar(1.6); this.officer.add(person);
    this.armL = new THREE.Group(); this.armR = new THREE.Group();
    this.armL.position.set(-0.22, 1.55, 0); this.armR.position.set(0.22, 1.55, 0); this.officer.add(this.armL, this.armR);
    const sleeve = std(0xe8edf2), skin = std(0xb9825b);
    for (const [arm, side] of [[this.armL,-1],[this.armR,1]]) { const upper = new THREE.Mesh(new THREE.CylinderGeometry(.065,.08,.48,8), sleeve); upper.position.set(side*.12,-.22,0); upper.rotation.z = side*.48; arm.add(upper); const hand = new THREE.Mesh(new THREE.SphereGeometry(.075,10,8), skin); hand.position.set(side*.25,-.43,0); arm.add(hand); }
    const radio = new THREE.Mesh(new THREE.BoxGeometry(.12,.2,.07), std(0x202a32)); radio.position.set(.22,1.15,-.12); this.officer.add(radio);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 10), std(0x2244aa)); cap.position.y = 2.0; this.officer.add(cap);
    S.add(this.officer);
  }
  fit(aspect) {
    const d = aspect < 1 ? 40 / Math.max(0.5, aspect) : 46; this.camera.aspect = aspect;
    this.camera.position.set(d * 0.55, d * 0.85, d * 0.55); this.camera.lookAt(0, 0, 0); this.camera.updateProjectionMatrix();
  }
  buildHud() {
    this.hudEl.innerHTML = `
    <div class="hud-top"><div class="hud-chip"><b id="p-clock">08:00</b><small>shift</small></div>
      <div class="hud-mid"><div class="route"><span id="p-rank"></span><div class="bar flow"><i id="p-flow"></i></div><span>Flow</span></div><div class="near" id="p-near"></div></div>
      <button class="hud-btn" id="h-pause" aria-label="Pause">⏸</button></div>
    <div class="hud-stats"><div class="chip">🚗 <b id="p-passed"></b></div><div class="chip">🎫 <b id="p-tix"></b></div><div class="chip">💥 <b id="p-acc"></b></div><div class="chip">🚶 <b id="p-ped"></b></div><div class="chip">৳ <b id="p-earn"></b></div></div>
    <div id="h-msg" class="hud-msg"></div>
    <div class="police-ctl"><button class="sigbtn" data-sig="NS">⬆⬇<span>N–S GO</span></button><button class="sigbtn ped" data-sig="PED">🚶<span>WALK</span></button><button class="sigbtn" data-sig="EW">⬅➡<span>E–W GO</span></button><button class="sigbtn radio" id="p-radio">📻<span>RADIO</span></button></div>`;
    this.hudEl.classList.add('on'); this.$ = (id) => this.hudEl.querySelector('#' + id);
    this.hudEl.querySelectorAll('[data-sig]').forEach((b) => (b.onclick = () => { audio.whistle(); this.request(b.dataset.sig); }));
    this.$('h-pause').onclick = () => this.cb.onPause();
    this.$('p-radio').onclick = () => { const crash = this.V.find(v => v.crashed), stalled = this.V.find(v => v.stalled && !v.towing), waiting = this.peds.filter(p => p.state === 'wait').length; const call = this.emergency ? `Emergency: ambulance from ${this.emergency.a.id}. Release ${this.emergency.a.g} after clearance.` : crash ? 'Control Room: collision at the junction. Keep the crossing clear.' : stalled ? 'Unit 7: vehicle breakdown reported. Arrange safe recovery.' : waiting > 2 ? 'Control Room: pedestrians waiting. Prepare the WALK phase.' : 'Control Room: maintain lane discipline and keep the junction clear.'; this.msg('📻 ' + call, 3600); audio.whistle(); };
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
    if (s.cur === 'RED') { s.timer -= dt; if (s.timer <= 0 && clearanceReady(this.V,this.peds)) { s.cur = s.next || s.last; s.next = null; if (s.cur === 'PED') s.timer = this.P.pedPhase; else s.last = s.cur; } }
    else if (s.cur === 'PED') { s.timer -= dt; if (s.timer <= 0) { s.prev = 'PED'; s.cur = 'RED'; s.timer = this.P.clearT; s.next = s.last; } }
  }
  /* ---------- simulation ---------- */
  update(dt) {
    dt = Math.min(dt, 0.05);
    if (!this.paused && !this.done) {
      this.t += dt; this.msgT -= dt; if (this.msgT < 0) this.msgEl.classList.remove('show');
      this.updateSignal(dt); this.spawn(dt); this.updateDuty(); this.stepVehicles(dt); this.stepPeds(dt); this.crashCheck();
      const hours = (this.t / SHIFT_LEN) * 8, clockH = 8 + hours;
      const newHour = Math.floor(hours); if (newHour > this.hour) { this.hour = newHour; this.payHour(); }
      this.sampleT += dt; if (this.sampleT > 0.5) { this.sampleT = 0; this.sampleFlow(); }
      this.clockH = clockH;
      if (this.t >= SHIFT_LEN) { this.finish(); return; }
    }
    this.visuals(dt);
    this.hudT += dt; if (this.hudT > 0.15) { this.hudT = 0; this.updateHud(); }
  }
  rush() { const h = 8 + (this.t / SHIFT_LEN) * 8; return (h >= 9 && h < 11) || (h >= 14 && h < 16) ? 1.4 : 1; }
  spawn(dt) {
    const rate = (0.15 + 0.02 * this.rank) * this.rush() * ({ low: 0.7, medium: 0.9, high: 1 }[this.data.settings.quality] ?? 0.9);
    APP.forEach((a, i) => {
      this.spawnT[i] -= dt; if (this.spawnT[i] > 0) return; this.spawnT[i] = rand(0.6, 1.4) / rate;
      const q = this.V.filter((v) => v.a === a);
      if (q.some((v) => v.s - v.l / 2 < -62)) { this.gridT += 1; return; }
      const kind = pick(['car', 'car', 'car', 'car', 'rickshaw', 'rickshaw', 'bus', 'bike', 'bike']), K = KINDS[kind];
      const mesh = makeVehicle(kind), id = this.nextId++; mesh.userData.vid = id;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff0000 })); beacon.position.y = (kind === 'bus' ? 3.6 : 2.2); beacon.visible = false; mesh.add(beacon);
      const v0 = { car: 8, rickshaw: 4.8, bus: 6.2, bike: 8.5 }[kind] * this.P.flowMul;
      const v = { id, a, kind, mesh, beacon, s: -75, l: K.l, w: K.w, speed: v0 * 0.7, v0, violator: false, cited: false, crossed: false, stalled: false, stallAt: null, crashed: false, crashT: 0, towT: 0, counted: false, ran: false };
      if (Math.random() < 0.07 * this.P.violMul * this.rush()) v.violator = true;
      else if (kind !== 'bike' && Math.random() < 0.035 * this.P.stallMul) v.stallAt = rand(-40, -24);
      this.V.push(v); this.scene.add(mesh);
    });
  }
  updateDuty() {
    if(this.emergency){
      const v=this.emergency, elapsed=this.t-v.started;
      if(v.crashed||elapsed>35||v.counted){const r=emergencyResult(elapsed,v.crashed); if(r.success&&v.counted){this.s.emergencySaved++;this.s.emergencyPay+=r.pay;this.cb.toast(`Ambulance cleared +৳${r.pay}`,'good');}else{this.s.emergencyFailed++;this.cb.toast('Emergency response failed','bad');}this.emergency=null;}
      return;
    }
    if(this.dutyIndex>=DUTY_TIMES.length||this.t<DUTY_TIMES[this.dutyIndex])return;
    const a=APP[this.dutyIndex%APP.length]; if(this.V.some(v=>v.a===a&&v.s<-61))return;
    this.dutyIndex++;const mesh=makeVehicle('ambulance'),id=this.nextId++,K=KINDS.ambulance;mesh.userData.vid=id;
    const beacon=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:0x3388ff}));beacon.position.y=2.6;mesh.add(beacon);
    const v={id,a,kind:'ambulance',mesh,beacon,s:-75,l:K.l,w:K.w,speed:8,v0:11,violator:false,cited:false,crossed:false,stalled:false,stallAt:null,crashed:false,crashT:0,towT:0,counted:false,ran:false,started:this.t};this.V.push(v);this.scene.add(mesh);this.emergency=v;this.msg(`📻 Ambulance approaching from ${a.id}. Clear ${a.g} safely!`,4500);audio.whistle();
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
        const mustStop = !v.crossed && !(v.violator && !v.cited ? true : false) && (!green || this.busy[ai] || boxBlocked || this.peds.some(p=>p.state==='cross'&&p.u<6.4&&p.u>-6.4));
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
      if (!v.counted && v.s - v.l / 2 > 8) { v.counted = true; this.s.passed++; }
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
        this.pedSpawnT[i] = rand(4, 9);
        if (this.peds.filter((p) => p.arm === i && p.state === 'wait').length < 7) {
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
    else if(v.kind==='ambulance'){this.msg(`Emergency vehicle: clear ${v.a.g} safely.`);}
    else if (!v.crashed) { this.s.wrong++; this.cb.toast('That driver did nothing wrong (−score)', 'bad'); audio.warn(); }
  }
  /* ---------- visuals & HUD ---------- */
  visuals(dt) {
    const sig = this.sig;
    for (const v of this.V) {
      const p = pos(v.a, v.s, LANE_U); v.mesh.position.set(p.x, 0, p.z); v.mesh.rotation.y = v.a.yaw;
      v.beacon.visible = (v.kind==='ambulance'||(v.violator && !v.cited) || (v.stalled && !v.towing) || v.crashed || v.towing) && Math.sin(this.t * 12) > -0.2;
      if(v.kind==='ambulance'){v.beacon.material.color.setHex(Math.floor(this.t*6)%2?0xff2222:0x3388ff);}
      else if (v.stalled && !v.towing) v.beacon.material.color.setHex(0xffb000); else if (v.violator && !v.cited) v.beacon.material.color.setHex(0xff1111); else if (v.crashed) v.beacon.material.color.setHex(0xffffff);
    }
    for (const a of APP) {
      const green = sig.cur === a.g, yellow = sig.cur === 'RED' && sig.prev === a.g && sig.timer > this.P.clearT - 0.9;
      a.lampMats[0].emissiveIntensity = !green && !yellow ? 2 : 0.05; a.lampMats[1].emissiveIntensity = yellow ? 2 : 0.05; a.lampMats[2].emissiveIntensity = green ? 2 : 0.05;
    }
    const target = sig.cur === 'NS' ? 0 : sig.cur === 'EW' ? Math.PI / 2 : this.officer.rotation.y;
    this.officer.rotation.y += (target - this.officer.rotation.y) * Math.min(1, 6 * dt);
    // Clear, readable on-foot traffic-police gestures: extend the arm toward the released approach.
    const phase = sig.cur; const leftTarget = phase === 'NS' ? -1.05 : phase === 'EW' ? -0.25 : -0.75;
    const rightTarget = phase === 'EW' ? 1.05 : phase === 'NS' ? 0.25 : 0.75;
    this.armL.rotation.z += (leftTarget - this.armL.rotation.z) * Math.min(1, 4*dt);
    this.armR.rotation.z += (rightTarget - this.armR.rotation.z) * Math.min(1, 4*dt);
  }
  updateHud() {
    if (this.disposed || !this.hudEl.querySelector('#p-clock')) return;
    const $ = this.$, sig = this.sig, h = this.clockH || 8, hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
    $('p-clock').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    $('p-flow').style.width = Math.round(this.flow * 100) + '%'; $('p-flow').style.background = this.flow > 0.6 ? '#2bd36b' : this.flow > 0.3 ? '#f2c230' : '#ff4a4a';
    $('p-passed').textContent = `${this.s.passed}/${this.target}`; $('p-tix').textContent = this.s.tickets; $('p-acc').textContent = this.s.accidents;
    $('p-ped').textContent = this.peds.filter((p) => p.state === 'wait').length; $('p-earn').textContent = Math.round(this.earned);
    const hint = this.emergency ? `🚑 ${this.emergency.a.id} → ${this.emergency.a.g} GO · ${Math.max(0,Math.ceil(35-(this.t-this.emergency.started)))}s` : this.V.some((v) => v.violator && !v.cited && !v.crossed) ? '🔴 Red-flashing car approaching: TAP it to ticket!' : this.V.some((v) => v.stalled && !v.towing) ? '🟠 Amber-flashing car broke down: TAP to tow' : sig.cur === 'RED' ? 'All red…' : sig.cur === 'PED' ? 'Pedestrians crossing' : sig.cur === 'NS' ? 'North–South traffic moving' : 'East–West traffic moving';
    $('p-near').textContent = hint;
    this.hudEl.querySelectorAll('[data-sig]').forEach((b) => b.classList.toggle('on', b.dataset.sig === sig.cur || b.dataset.sig === sig.next));
  }
  finish() {
    if (this.done) return; this.done = true;
    const s = this.s, rank = this.rank, flowAvg = s.flowN ? s.flowSum / s.flowN : this.flow;
    const bonusThru = s.passed >= this.target ? 150 * (rank + 1) : 0, bonusSafe = s.accidents === 0 ? 100 * (rank + 1) : 0;
    const total = Math.round(this.earned + s.ticketPay + bonusThru + bonusSafe + s.emergencyPay);
    const points = Math.max(0, Math.round(dutyBonus(s) + s.passed * 0.5 + s.tickets * 6 + s.tows * 4 + flowAvg * 60 - s.accidents * 40 - s.runners * 8 - s.jay * 2 - s.wrong * 3));
    this.cb.onFinish({ hourly: Math.round(this.earned), ticketPay: s.ticketPay, bonusThru, bonusSafe, total, points, flowAvg, target: this.target, ...s, rank });
  }
}
