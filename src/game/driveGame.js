import * as THREE from 'three';
import { World, ROAD_HALF, WALK_EDGE } from './world.js';
import { buildRickshaw } from './rickshawModel.js';
import { Traffic } from './traffic.js';
import { Crowd } from './crowd.js';
import { input, bindTouch, releaseAll } from '../core/controls.js';
import { audio } from '../core/audio.js';
import { vehicleStats } from '../data/vehicleData.js';
import { DIFFICULTIES } from '../data/missions.js';
import { interpolate, nearestLocation } from '../data/locations.js';
import { clamp, fmtTime, esc, rand } from '../core/util.js';
import { t } from '../core/i18n.js';

/** Evaluate mission/challenge objectives against the finished trip. Every type is a real measured value. */
export function evaluateObjectives(objs, tr) {
  return objs.map((o) => {
    if (o.type === 'noCollision') return { text: 'No collisions', ok: tr.collisions === 0 };
    if (o.type === 'satisfaction') return { text: `Passenger satisfaction ≥ ${o.min}%`, ok: tr.sat >= o.min };
    if (o.type === 'time') return { text: `Arrive within ${fmtTime(tr.meters / o.avg + 12)}`, ok: tr.elapsed <= tr.meters / o.avg + 12 };
    if (o.type === 'battery') return { text: `Use under ${o.maxUse}% battery`, ok: tr.battUsed <= o.maxUse };
    return { text: o.type, ok: false };
  });
}
export const timeLimitFor = (cfg) => { const o = (cfg.obj || []).find((x) => x.type === 'time'); return o && cfg.kind === 'challenge' ? cfg.meters / o.avg + 12 : null; };
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
export const CAMS = ['chase', 'far', 'side', 'fp'];

export class DriveGame {
  /**
   * cfg: { kind:'ride'|'free'|'challenge', title, pickup, dest, meters, diff, tod, weather, fare, trait, startSat, obj, reward }
   * cb:  { onFinish(result), onFail(reason, partial), onPause(), toast(msg, kind) }
   */
  constructor(data, cfg, cb, hudEl) {
    this.data = data; this.cfg = cfg; this.cb = cb; this.hudEl = hudEl;
    this.free = cfg.kind === 'free'; this.L = this.free ? 1e9 : cfg.meters;
    this.diff = DIFFICULTIES[cfg.diff || 0]; this.stats = vehicleStats(data.upgrades);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 500);
    this.crowd = new Crowd(this.scene, data.settings.quality);
    this.world = new World(this.scene, { crowd: this.crowd }); this.nightOn = null;
    this.model = buildRickshaw(); this.model.apply(data); this.scene.add(this.model.group);
    this.model.passenger.visible = !this.free;
    this.traffic = new Traffic(this.scene, this.diff, data.settings.quality);
    this.p = { x: -4.5, z: 0, yaw: 0, speed: 0 }; this.steer = 0; this.battery = data.battery; this.battStart = data.battery; this.damage = data.damage || 0;
    this.elapsed = 0; this.sat = cfg.startSat ?? 100; this.collisions = 0; this.fines = 0; this.hitCd = 0; this.potCd = 0; this.pedCd = 0; this.shake = 0;
    this.phase = this.free ? 'drive' : 'boarding'; this.phaseT = 0; this.stopT = 0; this.paused = false; this.done = false; this.hudT = 0; this.wrongSide = false; this.audT = 0;
    this.limit = timeLimitFor(cfg); this.expected = this.free ? 0 : cfg.meters / 6 + 15; this.tod = cfg.tod ?? 0.5; this.msgT = 0;
    const w = cfg.weather || data.settings.weather || 'auto';
    this.rainTarget = w === 'rain' ? 1 : w === 'clear' ? 0 : Math.random() < 0.28 ? 1 : 0; this.rainK = this.rainTarget; this.wxAuto = this.free && w === 'auto'; this.wxT = rand(50, 110); this.ltT = rand(6, 16);
    this.world.setTime(this.tod); this.world.setWeather(this.rainK); this.traffic.rain = this.rainK;
    this.traffic.prime(0); this.crowd.prime(0);
    this.world.addGantry(3, 'PICKUP', cfg.pickup ? cfg.pickup.name : 'Free Ride', '#1e7a3c', false);
    if (!this.free) this.world.addGantry(-this.L, 'DROP-OFF', cfg.dest.name, '#b3162a');
    for (let z = -110; z > -Math.min(this.L, 3600); z -= 150) this.world.addZebra(z);
    this.buildHud(); audio.engine(true); audio.ambience(true); audio.rain(this.rainK);
    this.camPos = new THREE.Vector3(-4.5, 4, 8); this.camYaw = 0; this.updateCamera(1, true);
  }
  buildHud() {
    const c = this.cfg, S = this.data.settings, wheel = S.ctl === 'wheel';
    this.hudEl.innerHTML = `
    <div class="hud-top">
      <div class="hud-chip speed"><b id="h-speed">0</b><small>km/h</small></div>
      <div class="hud-mid">${this.free ? `<div class="near" id="h-near">${t('freeHint')}</div>` : `<div class="route"><span>${esc(c.pickup.name)}</span><div class="bar"><i id="h-prog"></i></div><span>${esc(c.dest.name)}</span></div><div class="near" id="h-near"></div>`}</div>
      <button class="hud-btn" id="h-cam" aria-label="Camera">🎥</button><button class="hud-btn" id="h-pause" aria-label="Pause">⏸</button>
    </div>
    <div class="hud-stats">
      ${this.free ? '' : '<div class="chip" title="Battery">🔋 <b id="h-batt"></b></div><div class="chip" title="Satisfaction">😊 <b id="h-sat"></b></div><div class="chip" title="Fare">৳ <b id="h-fare"></b></div><div class="chip" title="Time">⏱ <b id="h-time"></b></div><div class="chip" title="Remaining">📍 <b id="h-rem"></b></div><div class="chip" title="Damage">🔧 <b id="h-dmg"></b></div>'}
      ${this.free ? '<div class="chip">📏 <b id="h-rem">0 m</b></div><div class="chip">🕒 <b id="h-time">0:00</b></div>' : ''}
      <div class="chip"><b id="h-wx"></b></div>
    </div>
    <div id="h-msg" class="hud-msg"></div>
    <div class="ctl-left">${wheel ? '<div class="wheel" id="h-wheel"><div class="wheel-in"><i></i></div></div>' : '<button class="ctl" data-ctl="left" aria-label="Left">◀</button><button class="ctl" data-ctl="right" aria-label="Right">▶</button>'}</div>
    <div class="ctl-right"><button class="ctl sm" data-ctl="horn" aria-label="Horn">📯</button><button class="ctl" data-ctl="rev">${t('rev')}</button><button class="ctl" data-ctl="brake">${t('brake')}</button><button class="ctl big" data-ctl="gas">${t('go')}</button></div>`;
    this.hudEl.classList.add('on'); this.hudEl.classList.toggle('lefty', !!S.lefty);
    this.$ = (id) => this.hudEl.querySelector('#' + id);
    bindTouch(this.hudEl); this.$('h-pause').onclick = () => this.cb.onPause(); this.$('h-cam').onclick = () => this.cycleCam();
    if (wheel) { // virtual handlebar: drag left/right, springs back to centre on release
      const w = this.$('h-wheel'), knob = w.firstChild;
      const set = (e) => { const r = w.getBoundingClientRect(), a = clamp(((r.left + r.width / 2) - e.clientX) / (r.width * 0.4), -1, 1); input.axis = a; input.axisOn = true; knob.style.transform = `rotate(${-a * 75}deg)`; };
      const rel = () => { input.axisOn = false; input.axis = 0; knob.style.transform = ''; };
      w.onpointerdown = (e) => { e.preventDefault(); try { w.setPointerCapture(e.pointerId); } catch (_) {} set(e); };
      w.onpointermove = (e) => { if (w.hasPointerCapture && w.hasPointerCapture(e.pointerId)) set(e); };
      w.onpointerup = w.onpointercancel = w.onlostpointercapture = rel;
    }
    this.refs = { speed: this.$('h-speed'), batt: this.$('h-batt'), sat: this.$('h-sat'), fare: this.$('h-fare'), time: this.$('h-time'), rem: this.$('h-rem'), prog: this.$('h-prog'), near: this.$('h-near'), msg: this.$('h-msg'), dmg: this.$('h-dmg'), wx: this.$('h-wx') };
  }
  cycleCam() { const st = this.data.settings; st.cam = CAMS[(CAMS.indexOf(st.cam) + 1) % CAMS.length]; this.updateCamera(1, true); this.msg(({ chase: 'Chase camera', far: 'Far camera', side: 'Side view', fp: 'Driver view' })[st.cam], 1200); }
  msg(txt, ms = 1800) { this.refs.msg.textContent = txt; this.refs.msg.classList.add('show'); this.msgT = ms / 1000; }
  setPaused(v) { this.paused = v; if (v) { releaseAll(); audio.engine(false); } else audio.engine(true); }
  dispose() { this.hudEl.classList.remove('on', 'lefty'); this.hudEl.innerHTML = ''; audio.engine(false); audio.ambience(false); audio.rain(0); releaseAll(); this.traffic.clear(); }
  fail(reason) { if (this.done) return; this.done = true; audio.engine(false); this.cb.onFail(reason, this.partial()); }
  partial() { return { title: this.cfg.title, elapsed: this.elapsed, collisions: this.collisions, sat: Math.round(this.sat), battUsed: this.battStart - this.battery, fines: this.fines, kind: this.cfg.kind, damage: this.damage }; }

  update(dt) {
    dt = Math.min(dt, 0.05);
    const p = this.p, st = this.stats, S = this.data.settings;
    if (!this.paused && !this.done) {
      this.elapsed += dt; this.msgT -= dt; if (this.msgT < 0) this.refs.msg.classList.remove('show');
      this.hitCd -= dt; this.potCd -= dt; this.pedCd -= dt;
      if (this.phase === 'boarding') { this.phaseT += dt; if (this.phaseT > 1.4) { this.phase = 'drive'; this.msg(t('goMsg')); } }
      const live = this.phase === 'drive', on = (k) => (live ? input[k] : 0);
      const battOk = this.free || this.battery > 0, grip = 1 - 0.3 * this.rainK, dmgK = 1 - 0.004 * this.damage;
      const accel = st.accel * (1 - 0.003 * this.damage), brake = st.brake * grip * (1 - 0.003 * this.damage), maxS = battOk ? st.maxSpeed * dmgK : 0;
      const steerIn = live ? (input.axisOn ? input.axis : on('left') - on('right')) : 0;
      this.steer += (steerIn - this.steer) * Math.min(1, 8 * dt);
      if (on('gas') && battOk && p.speed < maxS) p.speed += accel * (1 - Math.max(0, p.speed) / maxS * 0.7) * dt;
      if (on('brake')) p.speed = p.speed > 0 ? Math.max(0, p.speed - brake * dt) : Math.min(0, p.speed + brake * dt);
      if (on('rev') && !on('gas')) p.speed = p.speed > 0.3 ? Math.max(0, p.speed - brake * 0.8 * dt) : Math.max(-3.2, p.speed - accel * 0.6 * dt);
      if (!on('gas') && !on('brake') && !on('rev')) p.speed -= Math.sign(p.speed) * Math.min(Math.abs(p.speed), 1.1 * dt);
      if (p.speed > maxS) p.speed = Math.max(maxS, p.speed - 4 * dt);
      // steering: free rotation (needed to turn into side streets / goli); on the avenue the rickshaw self-centres
      const inAv = Math.abs(p.x) < ROAD_HALF - 0.8;
      let yr = this.steer * st.steer * (S.sens || 1) * (1 - 0.12 * this.rainK) * clamp(p.speed / 3, -1, 1) * (1 - (0.45 * Math.abs(p.speed)) / st.maxSpeed);
      if (inAv && Math.abs(p.yaw) > 0.7 && Math.abs(p.yaw) < 1.15 && yr * p.yaw > 0) yr = 0;
      p.yaw += yr * dt;
      if (inAv && Math.abs(this.steer) < 0.05 && Math.abs(p.yaw) < 2.0) p.yaw -= p.yaw * Math.min(1, 1.6 * dt);
      if (p.yaw > Math.PI) p.yaw -= 2 * Math.PI; else if (p.yaw < -Math.PI) p.yaw += 2 * Math.PI;
      p.x += -Math.sin(p.yaw) * p.speed * dt; p.z += -Math.cos(p.yaw) * p.speed * dt;
      const sgn = p.x < 0 ? -1 : 1;
      if (Math.abs(p.x) > ROAD_HALF + 0.4 && Math.abs(p.x) < WALK_EDGE + 0.2 && !this.world.junctionAt(p.z, sgn)) { p.speed *= 1 - Math.min(1, 1.3 * dt); this.shake = Math.max(this.shake, 0.12 * st.bump); }
      if (this.world.constrain(p)) { if (Math.abs(p.speed) > 1.5 && this.hitCd <= 0) this.hit(Math.abs(p.speed), 'barrier'); p.speed *= 0.6; }
      if (Math.abs(p.x) < 1.0 && Math.abs(p.yaw) < 1.6) { // median barrier (avenue only)
        const s = p.x < 0 ? -1 : 1; p.x = s * 1.0; if (Math.abs(p.speed) > 1 && this.hitCd <= 0) this.hit(Math.abs(p.speed), 'barrier'); p.speed *= 0.6;
      }
      this.traffic.update(dt, p);
      for (const h of this.traffic.collide(p)) this.hit(h.rel, h.kind);
      for (const h of this.world.collideProps(p)) this.hit(h.rel, 'crash');
      this.crowd.update(dt, p.z, this.rainK);
      if (Math.abs(p.speed) > 0.6) for (const q of this.crowd.collide(p.x, p.z)) this.hit(Math.abs(p.speed), 'ped');
      this.wrongSide = p.x > 0.5 && p.x < ROAD_HALF + 0.4 && live && !this.free;
      if (this.wrongSide) this.sat -= (this.cfg.trait === 'gentle' ? 2.5 : 1.4) * dt;
      if (!this.free && this.elapsed > this.expected) this.sat -= (this.cfg.trait === 'hurry' ? 0.3 : 0.12) * dt;
      this.sat = clamp(this.sat, 0, 100);
      if (!this.free && live) {
        const used = Math.abs(p.speed) * dt * 0.02 * st.energyFactor * (0.7 + (0.6 * Math.abs(p.speed)) / st.maxSpeed) * (1 + 0.1 * this.rainK);
        this.battery = Math.max(0, this.battery - used);
        if (this.battery <= 0 && Math.abs(p.speed) < 0.4) return this.fail('Battery depleted — the motor cut out.');
        if (this.battery < 12 && Math.floor(this.elapsed * 2) % 8 === 0 && this.msgT <= 0) this.msg('⚠ Battery low!');
      }
      if (!this.free && live) {
        const prog = -p.z, inZone = prog > this.L - 7 && prog < this.L + 7 && p.x < 0 && Math.abs(p.x) < ROAD_HALF + 0.5;
        if (inZone && Math.abs(p.speed) < 2.2) { this.stopT += dt; if (this.stopT > 0.9) return this.finish(); } else this.stopT = 0;
        if (prog > this.L + 9 && this.msgT <= 0) this.msg('Passed the drop-off — reverse back!', 2500);
        if (this.limit && this.elapsed > this.limit) return this.fail('Time is up!');
        if (this.sat <= 0) return this.fail('The passenger got out — satisfaction hit zero.');
      }
      // audio: soft motor, crowd murmur grows with people nearby, rain
      audio.setEngine(Math.abs(p.speed) / st.maxSpeed, on('gas'));
      this.audT -= dt; if (this.audT <= 0) { this.audT = 0.5; audio.setCrowd(clamp(this.crowd.near(p.x, p.z) / 9, 0.1, 1)); }
      if (input.horn && live && (this.hornT = (this.hornT || 0) - dt) <= 0) { audio.horn(); this.hornT = 0.4; }
      // weather & time
      if (this.free) this.tod = (this.tod + dt / 300) % 1;
      if (this.wxAuto && (this.wxT -= dt) <= 0) { this.rainTarget = 1 - this.rainTarget; this.wxT = rand(60, 120); this.msg(this.rainTarget ? '🌧 It starts to rain' : '☀ The rain stops', 2200); }
      const nk = this.rainK + clamp(this.rainTarget - this.rainK, -0.1 * dt, 0.1 * dt);
      if (nk !== this.rainK) { this.rainK = nk; this.world.setWeather(nk); this.traffic.rain = nk; audio.rain(nk); }
      if (this.rainK > 0.7 && (this.ltT -= dt) <= 0) { this.ltT = rand(10, 28); this.world.lightning(); setTimeout(() => audio.thunder(), 350 + Math.random() * 700); }
    }
    this.world.update(p.z, dt, this.camera.position); if (this.free && !this.paused) this.world.setTime(this.tod);
    const night = this.world.night > 0.45; if (night !== this.nightOn) { this.nightOn = night; this.model.setLights(night); }
    const g = this.model.group, bob = Math.sin(this.elapsed * 14) * 0.012 * Math.min(1, Math.abs(p.speed) / 5) * st.bump;
    g.position.set(p.x, bob, p.z); g.rotation.y = p.yaw; g.rotation.z = -this.steer * clamp(p.speed, 0, 12) * 0.006;
    const sp = p.speed * dt; this.model.wheels.front.rotation.x -= sp / 0.3; this.model.wheels.rl.rotation.x -= sp / 0.3; this.model.wheels.rr.rotation.x -= sp / 0.3;
    this.model.pivot.rotation.y = this.steer * 0.45; this.model.driver.visible = S.cam !== 'fp';
    this.updateCamera(dt);
    this.hudT += dt; if (this.hudT > 0.1) { this.hudT = 0; this.updateHud(); }
  }
  hit(rel, kind) {
    const st = this.stats, tm = this.cfg.trait === 'gentle' ? 1.6 : 1, add = (n) => { if (!this.free) this.damage = Math.min(100, this.damage + n); };
    if (kind === 'pothole') { if (this.potCd > 0) return; this.potCd = 0.6; this.p.speed *= 0.7; this.shake = 0.5 * st.bump; this.sat -= 3 * st.bump * tm; add(1); audio.tone(80, 0.15, 'sine', 0.25); this.msg('Pothole!'); return; }
    if (kind === 'ped') { if (this.pedCd > 0) return; this.pedCd = 0.6; this.collisions++; this.sat -= 25 * tm; this.fines += 60; this.p.speed *= 0.2; this.shake = 0.8; add(2); audio.crash(); this.cb.toast('Hit a pedestrian! −৳60', 'bad'); this.msg('🚶 Pedestrian hit!', 2200); return; }
    if (this.hitCd > 0 || rel < 1.2) return;
    this.hitCd = 1.0; this.collisions++; add(rel * 0.7);
    const fine = Math.round(8 + rel * 1.5); this.fines += fine; this.sat -= (5 + rel * 1.2) * tm * st.bump;
    this.p.speed *= 0.35; this.shake = Math.min(1, 0.3 + rel * 0.08) * st.bump; audio.crash();
    this.cb.toast(`${kind === 'barrier' ? 'Hit the wall' : 'Collision'}! −৳${fine}`, 'bad'); this.msg('💥 Collision!');
  }
  updateCamera(dt, snap) {
    const p = this.p, mode = this.data.settings.cam;
    if (mode === 'side') {
      const tgt = new THREE.Vector3(clamp(p.x + 9, -90, 90), 2.3, p.z - 1.2);
      if (Math.abs(p.x) > WALK_EDGE) tgt.set(p.x, 2.3, p.z + Math.sign(p.z - 0) * 0 + 9);
      this.camPos.lerp(tgt, snap ? 1 : Math.min(1, 8 * dt)); this.camera.position.copy(this.camPos);
      this.camera.lookAt(p.x, 1.1, p.z - (Math.abs(p.x) > WALK_EDGE ? 0 : 1.2)); const f = 52 + clamp(p.speed, 0, 16) * 0.3; if (Math.abs(this.camera.fov - f) > 0.05) { this.camera.fov = f; this.camera.updateProjectionMatrix(); } return;
    }
    if (mode === 'fp') { // driver's eye, just behind the handlebars
      const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw), bob = Math.sin(this.elapsed * 14) * 0.012 * Math.min(1, Math.abs(p.speed) / 5);
      this.camPos.set(p.x - 0.32 * sy, 1.5 + bob, p.z - 0.32 * cy); this.camera.position.copy(this.camPos);
      if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt * 2.5); this.camera.position.x += (Math.random() - 0.5) * this.shake * 0.4; this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.4; }
      this.camera.lookAt(this.camPos.x - sy * 8, 1.3 + bob, this.camPos.z - cy * 8); if (this.camera.fov !== 74) { this.camera.fov = 74; this.camera.updateProjectionMatrix(); } return;
    }
    const far = mode === 'far';
    this.camYaw += angDiff(p.yaw, this.camYaw) * Math.min(1, (snap ? 1 : 3) * dt);
    const back = far ? 10 : 7, h = far ? 5.2 : 3.5, tx = p.x + Math.sin(this.camYaw) * back, tz = p.z + Math.cos(this.camYaw) * back;
    this.camPos.lerp(new THREE.Vector3(tx, h, tz), snap ? 1 : Math.min(1, 6 * dt)); this.camera.position.copy(this.camPos);
    this.shake = Math.max(0, this.shake - dt * 2.5);
    if (this.shake > 0) this.camera.position.add(new THREE.Vector3((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake, 0));
    this.camera.lookAt(p.x - Math.sin(p.yaw) * 6, 1.1, p.z - Math.cos(p.yaw) * 6);
    const fov = 60 + clamp(p.speed, 0, 16) * 0.7; if (Math.abs(this.camera.fov - fov) > 0.05) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }
  updateHud() {
    const r = this.refs, p = this.p;
    r.speed.textContent = Math.round(Math.abs(p.speed) * 3.6); r.time.textContent = this.limit ? fmtTime(this.limit - this.elapsed) : fmtTime(this.elapsed);
    r.wx.textContent = this.rainK > 0.5 ? '🌧' : this.rainK > 0.1 ? '🌦' : this.world.night > 0.45 ? '🌙' : '☀';
    if (this.free) { r.rem.textContent = Math.round(-p.z) + ' m'; return; }
    r.batt.textContent = Math.round(this.battery) + '%'; r.sat.textContent = Math.round(this.sat) + '%'; r.fare.textContent = this.cfg.fare ?? this.cfg.reward ?? 0; r.dmg.textContent = Math.round(this.damage) + '%';
    const rem = Math.max(0, this.L + p.z); r.rem.textContent = Math.round(rem) + ' m';
    const prog = clamp(-p.z / this.L, 0, 1); r.prog.style.width = prog * 100 + '%';
    const pos = interpolate(this.cfg.pickup, this.cfg.dest, prog), near = nearestLocation(pos.lat, pos.lng);
    r.near.textContent = this.phase === 'boarding' ? 'Passenger boarding…' : (this.wrongSide ? '⚠ Oncoming lanes! Keep left' : `Route: near ${near.name}${rem < 80 ? ' — drop-off ahead, stop in the green zone' : ''}`);
    r.batt.parentElement.classList.toggle('warn', this.battery < 15); r.sat.parentElement.classList.toggle('warn', this.sat < 50); r.dmg.parentElement.classList.toggle('warn', this.damage > 60);
  }
  finish() {
    if (this.done) return; this.done = true; audio.engine(false);
    const used = this.battStart - this.battery, tr = { collisions: this.collisions, sat: Math.round(this.sat), elapsed: this.elapsed, battUsed: used, meters: this.L };
    const objectives = evaluateObjectives(this.cfg.obj || [], tr), allOk = objectives.every((o) => o.ok);
    const r = { kind: this.cfg.kind, title: this.cfg.title, pickup: this.cfg.pickup, dest: this.cfg.dest, id: this.cfg.id, elapsed: this.elapsed, sat: tr.sat, collisions: this.collisions, fines: this.fines, battUsed: used, battery: this.battery, damage: this.damage, meters: this.L, objectives, allOk, fare: 0, tip: 0, reward: 0, payout: 0 };
    if (this.cfg.kind === 'ride') { r.fare = this.cfg.fare; r.tip = tr.sat >= 90 ? Math.round(r.fare * 0.15) : tr.sat >= 75 ? Math.round(r.fare * 0.05) : 0; r.reward = allOk ? this.cfg.reward || 0 : 0; r.payout = Math.max(0, r.fare + r.tip - this.fines) + r.reward; }
    else { r.reward = allOk ? this.cfg.reward : 0; r.payout = r.reward; }
    r.perfect = this.collisions === 0 && tr.sat >= 90; this.cb.onFinish(r);
  }
}
