import * as THREE from 'three';
import { World, ROAD_HALF, WALK_EDGE } from './world.js';
import { buildRickshaw } from './rickshawModel.js';
import { Traffic } from './traffic.js';
import { input, bindTouch, releaseAll } from '../core/controls.js';
import { audio } from '../core/audio.js';
import { vehicleStats } from '../data/vehicleData.js';
import { DIFFICULTIES } from '../data/missions.js';
import { interpolate, nearestLocation } from '../data/locations.js';
import { clamp, fmtTime, fmtMoney, esc } from '../core/util.js';

// Camera-mounted first-person cockpit: visible handlebars, instrument pod and dashboard.
// It is independent of the driver mesh so the driver's head can never block the view.
function buildDriverCockpit() {
  const g = new THREE.Group();
  const mat = (color, metalness = 0.15, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const dash = mat(0x101923, 0.35, 0.42), trim = mat(0x8b969c, 0.75, 0.28), rubber = mat(0x17191b, 0.05, 0.9);
  const screen = new THREE.MeshStandardMaterial({ color: 0x123b43, emissive: 0x087d78, emissiveIntensity: 0.45, roughness: 0.25 });
  const add = (mesh, x, y, z) => { mesh.position.set(x, y, z); g.add(mesh); return mesh; };
  // Dashboard top and instrument housing sit low in the frame, leaving the road unobstructed.
  add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 0.34), dash), 0, -0.69, -1.05);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.08), trim), 0, -0.57, -1.12);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.15, 0.025), screen), 0, -0.565, -1.17);
  // Two analogue dials with pale rims and warm indicator needles.
  for (const x of [-0.29, 0.29]) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.018, 24), mat(0x202b32, 0.55, 0.3));
    dial.rotation.x = Math.PI / 2; add(dial, x, -0.56, -1.185);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.055, 0.012), mat(0xffc34a, 0.35, 0.35));
    needle.position.set(x, -0.555, -1.205); needle.rotation.z = x < 0 ? -0.35 : 0.35; g.add(needle);
  }
  // Steering column and broad horizontal handlebar, like a Bangladeshi easy-bike cockpit.
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.48, 12), trim);
  column.position.set(0, -0.48, -0.82); column.rotation.x = -0.48; g.add(column);
  const bar = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 1.12, 12), trim); rod.rotation.z = Math.PI / 2; bar.add(rod);
  for (const x of [-0.48, 0.48]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 12), rubber); grip.rotation.z = Math.PI / 2; grip.position.set(x, 0, 0); bar.add(grip);
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 8), mat(0x24282b)); end.position.set(x + (x < 0 ? -0.11 : 0.11), 0, 0); bar.add(end);
  }
  bar.position.set(0, -0.43, -0.9); g.add(bar); g.userData.handlebar = bar;
  // Small brake levers
  for (const x of [-0.38, 0.38]) {
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 8), trim);
    lever.position.set(x, -0.36, -0.99); lever.rotation.z = x < 0 ? -0.5 : 0.5; g.add(lever);
  }
  return g;
}

/** Evaluate mission/challenge objectives against the finished trip. Every type is a real measured value. */
export function evaluateObjectives(objs, t) {
  return objs.map((o) => {
    if (o.type === 'noCollision') return { text: 'No collisions', ok: t.collisions === 0 };
    if (o.type === 'satisfaction') return { text: `Passenger satisfaction ≥ ${o.min}%`, ok: t.sat >= o.min };
    if (o.type === 'time') return { text: `Arrive within ${fmtTime(t.meters / o.avg + 12)}`, ok: t.elapsed <= t.meters / o.avg + 12 };
    if (o.type === 'battery') return { text: `Use under ${o.maxUse}% battery`, ok: t.battUsed <= o.maxUse };
    return { text: o.type, ok: false };
  });
}
export const timeLimitFor = (cfg) => { const o = (cfg.obj || []).find((x) => x.type === 'time'); return o && cfg.kind === 'challenge' ? cfg.meters / o.avg + 12 : null; };

export class DriveGame {
  /**
   * cfg: { kind:'ride'|'free'|'challenge', title, pickup, dest, meters, diff, tod, fare, trait, startSat, obj, reward, passenger }
   * cb:  { onFinish(result), onFail(reason, partial), onPause(), toast(msg, kind) }
   */
  constructor(data, cfg, cb, hudEl) {
    this.data = data; this.cfg = cfg; this.cb = cb; this.hudEl = hudEl;
    this.free = cfg.kind === 'free'; this.L = this.free ? 1e9 : cfg.meters;
    this.diff = DIFFICULTIES[cfg.diff || 0]; this.stats = vehicleStats(data.upgrades);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 500);
    this.cockpit = buildDriverCockpit(); this.cockpit.visible = false; this.camera.add(this.cockpit);
    this.world = new World(this.scene); this.nightOn = null;
    this.model = buildRickshaw(); this.model.apply(data); this.scene.add(this.model.group);
    this.model.passenger.visible = !this.free;
    this.traffic = new Traffic(this.scene, this.diff, data.settings.quality);
    this.p = { x: -4.5, z: 0, yaw: 0, speed: 0 }; this.steer = 0; this.battery = data.battery; this.battStart = data.battery;
    this.elapsed = 0; this.sat = cfg.startSat ?? 100; this.collisions = 0; this.fines = 0; this.hitCd = 0; this.potCd = 0; this.shake = 0;
    // Arcade layer: reward precise, risky overtakes without encouraging collisions.
    this.score = 0; this.combo = 0; this.comboTimer = 0; this.nearMisses = 0; this.bestCombo = 0; this.lastEvent = 'Stay alert — traffic is unpredictable';
    this.phase = this.free ? 'drive' : 'boarding'; this.phaseT = 0; this.stopT = 0; this.paused = false; this.done = false; this.hudT = 0; this.wrongSide = false;
    this.limit = timeLimitFor(cfg); this.expected = this.free ? 0 : cfg.meters / 6 + 15; this.tod = cfg.tod ?? 0.5; this.msgT = 0;
    this.world.setTime(this.tod); this.traffic.prime(0);
    // Real-time shadow receivers/casters: restrained to the user's High quality setting.
    if (data.settings.quality === 'high') this.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.world.addGantry(3, 'PICKUP', cfg.pickup ? cfg.pickup.name : 'Free Ride', '#1e7a3c', false);
    if (!this.free) this.world.addGantry(-this.L, 'DROP-OFF', cfg.dest.name, '#b3162a');
    for (let z = -110; z > -Math.min(this.L, 3600); z -= 150) this.world.addZebra(z);
    this.buildHud(); audio.engine(true); audio.ambience(true);
    this.camPos = new THREE.Vector3(-4.5, 4, 8); this.camYaw = 0; this.updateCamera(1, true);
  }
  buildHud() {
    const c = this.cfg;
    this.hudEl.innerHTML = `
    <div class="hud-top">
      <div class="hud-chip speed"><b id="h-speed">0</b><small>km/h</small></div>
      <div class="hud-mid">${this.free ? '<div class="near" id="h-near">Free ride — explore the avenue</div>' : `<div class="route"><span>${esc(c.pickup.name)}</span><div class="bar"><i id="h-prog"></i></div><span>${esc(c.dest.name)}</span></div><div class="near" id="h-near"></div>`}</div>
      <button class="hud-btn" id="h-cam" aria-label="Camera">🎥</button><button class="hud-btn" id="h-pause" aria-label="Pause">⏸</button>
    </div>
    <div class="hud-stats">
      ${this.free ? '' : '<div class="chip" title="Battery">🔋 <b id="h-batt"></b></div><div class="chip" title="Satisfaction">😊 <b id="h-sat"></b></div><div class="chip" title="Fare">৳ <b id="h-fare"></b></div><div class="chip" title="Time">⏱ <b id="h-time"></b></div><div class="chip" title="Remaining">📍 <b id="h-rem"></b></div>'}
      ${this.free ? '<div class="chip">📏 <b id="h-rem">0 m</b></div><div class="chip">🕒 <b id="h-time">0:00</b></div>' : ''}
    </div>
    <div class="arcade-strip"><span>⭐ SCORE <b id="h-score">0</b></span><span>⚡ COMBO <b id="h-combo">x0</b></span><span>🚦 <b id="h-event">READY</b></span></div><div id="h-msg" class="hud-msg"></div>
    <div class="ctl-left"><button class="ctl" data-ctl="left" aria-label="Left">◀</button><button class="ctl" data-ctl="right" aria-label="Right">▶</button></div>
    <div class="ctl-right"><button class="ctl sm" data-ctl="horn" aria-label="Horn">📯</button><button class="ctl" data-ctl="rev">REV</button><button class="ctl" data-ctl="brake">BRAKE</button><button class="ctl big" data-ctl="gas">GO</button></div>`;
    this.hudEl.classList.add('on');
    this.$ = (id) => this.hudEl.querySelector('#' + id);
    bindTouch(this.hudEl); this.$('h-pause').onclick = () => this.cb.onPause(); this.$('h-cam').onclick = () => this.cycleCam();
    this.refs = { speed: this.$('h-speed'), batt: this.$('h-batt'), sat: this.$('h-sat'), fare: this.$('h-fare'), time: this.$('h-time'), rem: this.$('h-rem'), prog: this.$('h-prog'), near: this.$('h-near'), msg: this.$('h-msg'), score: this.$('h-score'), combo: this.$('h-combo'), event: this.$('h-event') };
  }
  cycleCam() {
    const o = ['chase', 'far', 'side', 'driver'], st = this.data.settings;
    st.cam = o[(o.indexOf(st.cam) + 1) % o.length];
    this.updateCamera(1, true);
    this.msg('Camera: ' + { chase: 'Chase view', far: 'Far chase view', side: 'Side view', driver: 'Driver view' }[st.cam], 1400);
  }
  msg(t, ms = 1800) { this.refs.msg.textContent = t; this.refs.msg.classList.add('show'); this.msgT = ms / 1000; }
  setPaused(v) { this.paused = v; if (v) { releaseAll(); audio.engine(false); } else audio.engine(true); }
  dispose() {
    this.hudEl.classList.remove('on'); this.hudEl.innerHTML = ''; audio.engine(false); audio.ambience(false); releaseAll(); this.traffic.clear();
  }
  fail(reason) { if (this.done) return; this.done = true; audio.engine(false); this.cb.onFail(reason, this.partial()); }
  partial() { return { title: this.cfg.title, elapsed: this.elapsed, collisions: this.collisions, sat: Math.round(this.sat), battUsed: this.battStart - this.battery, fines: this.fines, kind: this.cfg.kind, score: this.score, nearMisses: this.nearMisses, bestCombo: this.bestCombo }; }

  update(dt) {
    dt = Math.min(dt, 0.05);
    const p = this.p, st = this.stats;
    if (!this.paused && !this.done) {
      this.elapsed += dt; this.msgT -= dt; if (this.msgT < 0) this.refs.msg.classList.remove('show');
      this.hitCd -= dt; this.potCd -= dt;
      this.comboTimer -= dt; if (this.comboTimer <= 0) this.combo = 0;
      if (this.phase === 'boarding') { this.phaseT += dt; if (this.phaseT > 1.4) { this.phase = 'drive'; this.msg('Go! Drive safely 🛺'); } }
      const live = this.phase === 'drive';
      const on = (k) => (live ? input[k] : 0);
      const battOk = this.free || this.battery > 0;
      this.steer += ((on('left') - on('right')) - this.steer) * Math.min(1, 8 * dt);
      const maxS = battOk ? st.maxSpeed : 0;
      if (on('gas') && battOk && p.speed < maxS) p.speed += st.accel * (1 - Math.max(0, p.speed) / maxS * 0.7) * dt;
      if (on('brake')) p.speed = p.speed > 0 ? Math.max(0, p.speed - st.brake * dt) : Math.min(0, p.speed + st.brake * dt);
      if (on('rev') && !on('gas')) p.speed = p.speed > 0.3 ? Math.max(0, p.speed - st.brake * 0.8 * dt) : Math.max(-3.2, p.speed - st.accel * 0.6 * dt);
      if (!on('gas') && !on('brake') && !on('rev')) p.speed -= Math.sign(p.speed) * Math.min(Math.abs(p.speed), 1.1 * dt);
      if (p.speed > maxS) p.speed = Math.max(maxS, p.speed - 4 * dt);
      const yr = this.steer * st.steer * clamp(p.speed / 3, -1, 1) * (1 - (0.45 * Math.abs(p.speed)) / st.maxSpeed);
      p.yaw += yr * dt; if (Math.abs(this.steer) < 0.05) p.yaw -= p.yaw * Math.min(1, 1.6 * dt); p.yaw = clamp(p.yaw, -0.7, 0.7);
      p.x += -Math.sin(p.yaw) * p.speed * dt; p.z += -Math.cos(p.yaw) * p.speed * dt;
      // sidewalk: slow + rattle; hard limit at the shop fronts
      if (Math.abs(p.x) > ROAD_HALF + 0.4) { p.speed *= 1 - Math.min(1, 1.3 * dt); this.shake = Math.max(this.shake, 0.12 * st.bump); }
      p.x = clamp(p.x, -(WALK_EDGE - 0.8), WALK_EDGE - 0.8);
      // median barrier
      if (Math.abs(p.x) < 1.0) {
        const s = p.x < 0 ? -1 : 1; p.x = s * 1.0;
        if (Math.abs(p.speed) > 1 && this.hitCd <= 0) this.hit(Math.abs(p.speed), 'barrier');
        p.speed *= 0.6;
      }
      // traffic + collisions
      this.traffic.update(dt, p);
      for (const h of this.traffic.collide(p)) this.hit(h.rel, h.kind);
      // Near-miss scoring: close, clean passes earn points and build a short combo chain.
      for (const e of this.traffic.list) {
        if (e.type !== 'veh' || e.nearScored || Math.abs(p.speed) < 3.2) continue;
        const longitudinal = Math.abs(e.z - p.z);
        const lateral = Math.abs(e.x - p.x);
        if (longitudinal < (e.l / 2 + 1.35) && lateral > 1.05 && lateral < 2.45) {
          e.nearScored = true; this.nearMisses++; this.combo = Math.min(8, this.combo + 1); this.bestCombo = Math.max(this.bestCombo, this.combo);
          this.comboTimer = 4.2; const award = 20 + this.combo * 8; this.score += award;
          this.lastEvent = `NEAR MISS +${award}`; this.msg(`⚡ NEAR MISS! +${award} · COMBO x${this.combo}`, 1250);
        }
      }
      // wrong side of the road (oncoming lanes)
      this.wrongSide = p.x > 0.5 && p.x < ROAD_HALF + 0.4 && live && !this.free;
      if (this.wrongSide) this.sat -= (this.cfg.trait === 'gentle' ? 2.5 : 1.4) * dt;
      if (!this.free && this.elapsed > this.expected) this.sat -= (this.cfg.trait === 'hurry' ? 0.3 : 0.12) * dt;
      this.sat = clamp(this.sat, 0, 100);
      // energy
      if (!this.free && live) {
        const used = Math.abs(p.speed) * dt * 0.02 * st.energyFactor * (0.7 + (0.6 * Math.abs(p.speed)) / st.maxSpeed);
        this.battery = Math.max(0, this.battery - used);
        if (this.battery <= 0 && Math.abs(p.speed) < 0.4) return this.fail('Battery depleted — the motor cut out.');
        if (this.battery < 12 && Math.floor(this.elapsed * 2) % 8 === 0 && this.msgT <= 0) this.msg('⚠ Battery low!');
      }
      // goals
      if (!this.free && live) {
        const prog = -p.z;
        const inZone = prog > this.L - 7 && prog < this.L + 7 && p.x < 0;
        if (inZone && Math.abs(p.speed) < 2.2) { this.stopT += dt; if (this.stopT > 0.9) return this.finish(); } else this.stopT = 0;
        if (prog > this.L + 9 && this.msgT <= 0) this.msg('Passed the drop-off — reverse back!', 2500);
        if (this.limit && this.elapsed > this.limit) return this.fail('Time is up!');
        if (this.sat <= 0) return this.fail('The passenger got out — satisfaction hit zero.');
      }
      audio.setEngine(Math.abs(p.speed) / st.maxSpeed, on('gas'));
      if (input.horn && live && (this.hornT = (this.hornT || 0) - dt) <= 0) { audio.horn(); this.hornT = 0.4; }
      if (this.free) this.tod = (this.tod + dt / 300) % 1;
    }
    // visuals
    this.world.update(p.z, dt); if (this.free && !this.paused) this.world.setTime(this.tod);
    const night = this.world.night > 0.45; if (night !== this.nightOn) { this.nightOn = night; this.model.setLights(night); }
    const g = this.model.group, bob = Math.sin(this.elapsed * 14) * 0.012 * Math.min(1, Math.abs(p.speed) / 5) * st.bump;
    g.position.set(p.x, bob, p.z); g.rotation.y = p.yaw; g.rotation.z = -this.steer * clamp(p.speed, 0, 12) * 0.006;
    const sp = p.speed * dt; this.model.wheels.front.rotation.x -= sp / 0.3; this.model.wheels.rl.rotation.x -= sp / 0.3; this.model.wheels.rr.rotation.x -= sp / 0.3;
    this.model.pivot.rotation.y = this.steer * 0.45;
    if (this.cockpit && this.cockpit.userData.handlebar) this.cockpit.userData.handlebar.rotation.z = -this.steer * 0.18;
    this.updateCamera(dt);
    this.hudT += dt; if (this.hudT > 0.1) { this.hudT = 0; this.updateHud(); }
  }
  hit(rel, kind) {
    const st = this.stats, tm = this.cfg.trait === 'gentle' ? 1.6 : 1;
    if (kind === 'pothole') {
      if (this.potCd > 0) return; this.potCd = 0.6; this.p.speed *= 0.7; this.shake = 0.5 * st.bump; this.sat -= 3 * st.bump * tm; audio.tone(80, 0.15, 'sine', 0.25); this.msg('Pothole!'); return;
    }
    if (kind === 'ped') { this.collisions++; this.sat -= 25 * tm; this.fines += 60; this.p.speed *= 0.2; this.shake = 0.8; audio.crash(); this.cb.toast('Hit a pedestrian! −৳60', 'bad'); this.msg('🚶 Pedestrian hit!', 2200); return; }
    if (this.hitCd > 0 || rel < 1.2) return;
    this.hitCd = 1.0; this.collisions++;
    const fine = Math.round(8 + rel * 1.5); this.fines += fine; this.sat -= (5 + rel * 1.2) * tm * st.bump;
    this.p.speed *= 0.35; this.shake = Math.min(1, 0.3 + rel * 0.08) * st.bump; audio.crash();
    this.cb.toast(`${kind === 'barrier' ? 'Hit the median' : 'Collision'}! −৳${fine}`, 'bad'); this.msg('💥 Collision!');
  }
  updateCamera(dt, snap) {
    const p = this.p, mode = this.data.settings.cam, far = mode === 'far';
    // First-person camera: place the eye point ahead of the driver's head, just
    // behind the windscreen. Hide the driver mesh in this mode so the head/body
    // can never intersect the camera or obscure the road on narrow mobile screens.
    this.cockpit.visible = mode === 'driver';
    if (mode === 'driver') {
      this.model.driver.visible = false;
      if (this.model.windshield) this.model.windshield.visible = false;
      const yaw = p.yaw;
      const forward = 0.48; // eye point behind the windscreen, ahead of the seat
      const eye = new THREE.Vector3(
        p.x - Math.sin(yaw) * forward,
        1.58,
        p.z - Math.cos(yaw) * forward
      );
      const target = new THREE.Vector3(
        eye.x - Math.sin(yaw) * 22,
        1.48,
        eye.z - Math.cos(yaw) * 22
      );
      this.camPos.lerp(eye, snap ? 1 : Math.min(1, 14 * dt));
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(target);
      this.camera.fov = 72 + clamp(p.speed, 0, 16) * 0.14;
      this.camera.updateProjectionMatrix();
      this.shake = Math.max(0, this.shake - dt * 3);
      if (this.shake > 0) this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.08;
      return;
    }
    this.model.driver.visible = true;
    if (this.model.windshield) this.model.windshield.visible = true;
    if (this.data.settings.cam === 'side') { // side-on trial view: camera beside the rickshaw, road runs left-to-right
      const tgt = new THREE.Vector3(Math.min(p.x + 9, 12.5), 2.3, p.z - 1.2);
      this.camPos.lerp(tgt, snap ? 1 : Math.min(1, 8 * dt)); this.camera.position.copy(this.camPos);
      this.shake = Math.max(0, this.shake - dt * 2.5);
      this.camera.lookAt(p.x, 1.1, p.z - 1.2);
      const f = 52 + clamp(p.speed, 0, 16) * 0.3; if (Math.abs(this.camera.fov - f) > 0.05) { this.camera.fov = f; this.camera.updateProjectionMatrix(); }
      return;
    }
    this.camYaw += (p.yaw - this.camYaw) * Math.min(1, (snap ? 1 : 3) * dt);
    const back = far ? 10 : 7, h = far ? 5.2 : 3.5;
    const tx = p.x + Math.sin(this.camYaw) * back, tz = p.z + Math.cos(this.camYaw) * back;
    this.camPos.lerp(new THREE.Vector3(tx, h, tz), snap ? 1 : Math.min(1, 6 * dt));
    this.camera.position.copy(this.camPos);
    this.shake = Math.max(0, this.shake - dt * 2.5);
    if (this.shake > 0) this.camera.position.add(new THREE.Vector3((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake, 0));
    this.camera.lookAt(p.x - Math.sin(p.yaw) * 6, 1.1, p.z - Math.cos(p.yaw) * 6);
    const fov = 60 + clamp(p.speed, 0, 16) * 0.7; if (Math.abs(this.camera.fov - fov) > 0.05) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }
  updateHud() {
    const r = this.refs, p = this.p;
    r.speed.textContent = Math.round(Math.abs(p.speed) * 3.6);
    if (r.score) r.score.textContent = String(this.score);
    if (r.combo) r.combo.textContent = 'x' + this.combo;
    if (r.event) r.event.textContent = this.lastEvent;
    r.time.textContent = this.limit ? fmtTime(this.limit - this.elapsed) : fmtTime(this.elapsed);
    if (this.free) { r.rem.textContent = Math.round(-p.z) + ' m'; return; }
    r.batt.textContent = Math.round(this.battery) + '%'; r.sat.textContent = Math.round(this.sat) + '%'; r.fare.textContent = this.cfg.fare ?? this.cfg.reward ?? 0;
    const rem = Math.max(0, this.L + p.z); r.rem.textContent = Math.round(rem) + ' m';
    const prog = clamp(-p.z / this.L, 0, 1); r.prog.style.width = prog * 100 + '%';
    const pos = interpolate(this.cfg.pickup, this.cfg.dest, prog), near = nearestLocation(pos.lat, pos.lng);
    r.near.textContent = this.phase === 'boarding' ? 'Passenger boarding…' : (this.wrongSide ? '⚠ Oncoming lanes! Keep left' : `Route: near ${near.name}${rem < 80 ? ' — drop-off ahead, stop in the green zone' : ''}`);
    r.batt.parentElement.classList.toggle('warn', this.battery < 15); r.sat.parentElement.classList.toggle('warn', this.sat < 50);
  }
  finish() {
    if (this.done) return; this.done = true; audio.engine(false);
    const used = this.battStart - this.battery;
    const t = { collisions: this.collisions, sat: Math.round(this.sat), elapsed: this.elapsed, battUsed: used, meters: this.L };
    const arcadeBonus = Math.floor(this.score * 0.35);
    const objectives = evaluateObjectives(this.cfg.obj || [], t), allOk = objectives.every((o) => o.ok);
    const r = { kind: this.cfg.kind, title: this.cfg.title, pickup: this.cfg.pickup, dest: this.cfg.dest, id: this.cfg.id, elapsed: this.elapsed, sat: t.sat, collisions: this.collisions, fines: this.fines, battUsed: used, battery: this.battery, meters: this.L, objectives, allOk, fare: 0, tip: 0, reward: 0, payout: 0 };
    if (this.cfg.kind === 'ride') {
      r.fare = this.cfg.fare; r.tip = t.sat >= 90 ? Math.round(r.fare * 0.15) : t.sat >= 75 ? Math.round(r.fare * 0.05) : 0;
      r.reward = allOk ? this.cfg.reward || 0 : 0; r.payout = Math.max(0, r.fare + r.tip - this.fines) + r.reward;
    } else { r.reward = allOk ? this.cfg.reward : 0; r.payout = r.reward; }
    r.arcadeScore = this.score; r.nearMisses = this.nearMisses; r.bestCombo = this.bestCombo;
    r.payout += arcadeBonus; r.perfect = this.collisions === 0 && t.sat >= 90;
    this.cb.onFinish(r);
  }
}
