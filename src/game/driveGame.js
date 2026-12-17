import {roundZ} from '../core/roundabout.js';
import {emergencyNearby} from '../core/emergency.js';
import {signalViolation} from '../core/safetyCareer.js';
import {callProfile,callProfiles} from '../core/driveAudio.js';
import {dropoffReady,exitProgress,journeyNotice} from '../core/journey.js';
import {PICKUP_X,pickupReady,faceToward} from '../core/pickup.js';
import {rideLoad,energyUsed,turnGrip,atDropoff} from '../core/ridePhysics.js';
import { drivingReaction, impactReaction, reactionEvent } from '../core/passengerReaction.js';
import { calls, canCall, cashLabel } from '../core/streetLife.js';
import {coordinatedPhase,trafficCost} from '../core/trafficNetwork.js';
import {trafficColor,turnGuidance} from '../core/trafficNetwork.js';
import {networkRoute,routeWorld} from '../core/network.js';
import { navigationFrame, signalPhase } from '../core/smartNav.js';
import { junctionAt, branchOpen, accelerate, destinationPin } from '../core/junctions.js';
import { parkedAtCurb, dialogueLine } from '../core/driveExperience.js';
import { banglaName, bargain, routeLandmarks } from '../core/livingCity.js';
import { advanceRoad, roadPreview } from '../core/roadSafety.js';
import { urgency } from '../core/roadplay.js';
import { City3D } from './city3d.js';
import { weatherAt, wear, conditionFactor } from '../core/advanced.js';
import * as THREE from 'three';
import { World, ROAD_HALF, WALK_EDGE, roadCenterX, roadYaw } from './world.js';
import { buildRickshaw } from './rickshawModel.js';
import { Traffic } from './traffic.js';
import { input, bindTouch, releaseAll } from '../core/controls.js';
import { audio } from '../core/audio.js';
import { vehicleStats } from '../data/vehicleData.js';
import { DIFFICULTIES } from '../data/missions.js';
import { interpolate, nearestLocation, LOCATIONS, roadKm, gameMeters } from '../data/locations.js';
import { createPassenger, counterOffer, fairFare } from './negotiate.js';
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
  // Forearms and hands visibly hold both steering grips in driver view.
  const sleeve=mat(0x3d4f70,.05,.88), skin=mat(0xb97850,.02,.9);
  for(const side of [-1,1]){
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.075,.095,.62,10),sleeve);arm.position.set(side*.38,-.66,-.56);arm.rotation.z=side*.48;arm.rotation.x=-.52;g.add(arm);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),skin);hand.scale.set(1.1,.78,1.25);hand.position.set(side*.49,-.44,-.88);g.add(hand);
    const thumb=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),skin);thumb.position.set(side*.43,-.48,-.80);g.add(thumb);
  }
  // Small brake levers
  for (const x of [-0.38, 0.38]) {
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 8), trim);
    lever.position.set(x, -0.36, -0.99); lever.rotation.z = x < 0 ? -0.5 : 0.5; g.add(lever);
  }
  const speedCanvas=document.createElement('canvas');speedCanvas.width=256;speedCanvas.height=80;
  const speedTexture=new THREE.CanvasTexture(speedCanvas);
  const speedDisplay=new THREE.Mesh(new THREE.PlaneGeometry(.46,.135),new THREE.MeshBasicMaterial({map:speedTexture,depthTest:false,depthWrite:false}));
  speedDisplay.position.set(0,-.565,-1.15);g.add(speedDisplay);g.userData.speedDisplay={canvas:speedCanvas,texture:speedTexture,last:-1};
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
    this.origin = cfg.pickup || LOCATIONS[0]; this.free = cfg.kind === 'free'; this.L = this.free ? 1e9 : cfg.meters;
    this.diff = DIFFICULTIES[cfg.diff || 0]; this.stats = vehicleStats(data.upgrades);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 500);
    this.cockpit = buildDriverCockpit(); this.cockpit.visible = false; this.camera.add(this.cockpit); this.scene.add(this.camera); this.cockpit.position.set(0,.13,0); this.cockpit.traverse(o=>{if(o.isMesh){o.material.depthTest=false;o.material.depthWrite=false;o.renderOrder=999;}});
    this.world = new World(this.scene); this.city3d = new City3D(this.scene, roadCenterX, data.settings.quality); this.city3d.update(0,0,false); this.nightOn = null;
    this.model = buildRickshaw(); this.model.apply(data); this.scene.add(this.model.group);
    this.model.passenger.visible = !this.free;
    this.manualLights = null;
    this.headBeam = new THREE.SpotLight(0xffedc4, 65, 34, .48, .65, 1.5);
    this.headBeam.position.set(0,.85,-1.1); this.headBeam.target.position.set(0,.05,-15);
    this.model.group.add(this.headBeam, this.headBeam.target); this.headBeam.visible = false;
    this.traffic = new Traffic(this.scene, this.diff, data.settings.quality);
    this.p = { x: -4.5, z: 0, yaw: 0, speed: 0 }; this.steer = 0; this.battery = data.battery; this.battStart = data.battery;
    this.condition = data.condition ?? 100; this.weatherOffset = Math.floor(Math.random()*4); this.weather = weatherAt(0,this.weatherOffset); this.elapsed = 0; this.score = 0; this.nearMisses = 0; this.sat = cfg.startSat ?? 100; this.collisions = 0; this.fines = 0; this.hitCd = 0; this.potCd = 0; this.shake = 0;
    this.phase = this.free ? 'drive' : 'boarding'; this.phaseT = 0; this.stopT = 0;
    this.waiter = null; this.waiterScan = 0; this.passengerRoute = null; this.dialog = null; this.dialogOpen = false; this.freeTrips = 0; this.paused = false; this.done = false; this.hudT = 0; this.wrongSide = false;
    this.limit = timeLimitFor(cfg); this.expected = this.free ? 0 : cfg.meters / 6 + 15; this.tod = cfg.tod ?? 0.5; this.msgT = 0;
    this.world.setTime(this.tod); this.traffic.prime(0); this.traffic.spawnVehicle(0,true);
    this.world.addGantry(3, 'PICKUP', cfg.pickup ? cfg.pickup.name : 'Free Ride', '#1e7a3c', false);
    if (!this.free) { this.world.addDestinationBeacon(-this.L, cfg.dest.name); this.addRouteSigns(cfg.pickup,cfg.dest,0,this.L); }
    for (let z = -110; z > -Math.min(this.L, 3600); z -= 150) this.world.addZebra(z);
    this.buildHud(); audio.engine(true); audio.ambience(true); audio.music(true);
    this.camPos = new THREE.Vector3(-4.5, 4, 8); this.camYaw = 0; this.updateCamera(1, true);
  }
  buildHud() {
    const c = this.cfg;
    this.hudEl.innerHTML = `
    <div class="hud-top">
      <div class="hud-chip speed"><b id="h-speed">0</b><small>km/h</small></div>
      <div class="hud-mid"><div id="h-reaction" class="passenger-reaction" hidden></div><div class="cash-live"><small>AVAILABLE CASH · REP <span id="h-rep">${this.data.stats.reputation??75}</span></small><b id="h-cash">${cashLabel(this.data.wallet)}</b></div>${this.free ? '<div class="near" id="h-near">Explore Dhaka • Find passengers on the roadside</div>' : `<div class="route"><span>${esc(c.pickup.name)}</span><div class="bar"><i id="h-prog"></i></div><span>${esc(c.dest.name)}</span></div><div class="near" id="h-near"></div>`}</div>
      <button class="hud-btn" id="h-light" aria-label="Toggle headlights">LIGHT</button><button class="hud-btn" id="h-cam" aria-label="Camera">🎥</button><button class="hud-btn" id="h-pause" aria-label="Pause">⏸</button>
    </div>
    <div class="hud-stats">
      <div class="chip score-chip" title="Driving score">⭐ <b id="h-score">0</b> pts</div>
      ${this.free ? '<div class="chip" title="Battery">🔋 <b id="h-batt"></b></div><div class="chip">🧍 <b id="h-passengers">0</b> rides</div><div class="chip">৳ <b id="h-earned">0</b></div>' : '<div class="chip" title="Battery">🔋 <b id="h-batt"></b></div><div class="chip" title="Satisfaction">😊 <b id="h-sat"></b></div><div class="chip" title="Fare">৳ <b id="h-fare"></b></div><div class="chip" title="Time">⏱ <b id="h-time"></b></div><div class="chip" title="Remaining">📍 <b id="h-rem"></b></div>'}
      ${this.free ? '<div class="chip">📏 <b id="h-rem">0 m</b></div><div class="chip">🕒 <b id="h-time">0:00</b></div>' : ''}
    </div>
    <canvas id="h-nav" class="road-nav" width="150" height="150" aria-label="Live road preview"></canvas><div class="advanced-status" id="h-advanced"></div><div class="rain-overlay" id="h-rain"></div><div id="h-msg" class="hud-msg"></div>
    <div class="ctl-left"><button class="ctl sm" data-ctl="horn" aria-label="Horn" title="Hold to sound horn">HORN</button><div class="indicator-row"><button id="h-ind-left" aria-label="Left indicator">◀</button><button id="h-ind-right" aria-label="Right indicator">▶</button><button id="h-ind-hazard" aria-label="Hazard lights">△</button></div><button class="ctl" data-ctl="left" aria-label="Left">◀</button><button class="ctl" data-ctl="right" aria-label="Right">▶</button></div>
    <div class="ctl-right"><button class="ctl" data-ctl="rev">REV</button><button class="ctl" data-ctl="brake">BRAKE</button><button class="ctl big" data-ctl="gas" aria-label="Hold accelerator">ACCEL</button></div>`;
    this.hudEl.classList.add('on');
    this.$ = (id) => this.hudEl.querySelector('#' + id);
    this.signal=0; this.signalLamps=[];
    for(const side of [-1,1]) for(const z of [-1.1,1.1]){const m=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:0xffa000}));m.position.set(side*.64,.65,z);m.visible=false;this.model.group.add(m);this.signalLamps.push({m,side});}
    ['left','right','hazard'].forEach((name,i)=>{this.$('h-ind-'+name).onclick=()=>{this.signal=this.signal===i+1?0:i+1;['left','right','hazard'].forEach((n,j)=>this.$('h-ind-'+n).classList.toggle('active',this.signal===j+1));};});
    bindTouch(this.hudEl); this.$('h-pause').onclick = () => this.cb.onPause(); this.$('h-cam').onclick = () => this.cycleCam(); this.$('h-light').onclick = () => { this.manualLights = !(this.manualLights ?? (this.world.night > .45)); this.msg(this.manualLights ? 'Headlights ON' : 'Headlights OFF'); };
    this.refs = { score: this.$('h-score'), speed: this.$('h-speed'), passengers: this.$('h-passengers'), earned: this.$('h-earned'), batt: this.$('h-batt'), sat: this.$('h-sat'), fare: this.$('h-fare'), time: this.$('h-time'), rem: this.$('h-rem'), prog: this.$('h-prog'), near: this.$('h-near'), msg: this.$('h-msg') };
  }
  cycleCam() {
    const o = ['chase', 'far', 'side', 'driver'], st = this.data.settings;
    st.cam = o[(o.indexOf(st.cam) + 1) % o.length];
    this.updateCamera(1, true);
    this.msg('Camera: ' + { chase: 'Chase view', far: 'Far chase view', side: 'Side view', driver: 'Driver view' }[st.cam], 1400);
  }
  msg(t, ms = 1800) { this.refs.msg.textContent = t; this.refs.msg.classList.add('show'); this.msgT = ms / 1000; }
  setPaused(v) { if(v) { audio.setHorn(false); audio.stopCall(); audio.ambience(false); audio.music(false); } else {audio.ambience(true);audio.music(true);} this.paused = v; if (v) { releaseAll(); audio.engine(false); } else audio.engine(true); }
  dispose() {
    audio.stopCall(); audio.setHorn(false); this.hudEl.classList.remove('on'); this.hudEl.innerHTML = ''; audio.engine(false); audio.ambience(false); audio.music(false); releaseAll(); this.traffic.clear(); this.city3d.dispose();
  }
  fail(reason) { if (this.done) return; this.done = true; audio.setHorn(false); audio.engine(false); audio.music(false); audio.stopCall(); this.cb.onFail(reason, this.partial()); }
  partial() { return { title: this.cfg.title, elapsed: this.elapsed, score: this.score, nearMisses: this.nearMisses, collisions: this.collisions, sat: Math.round(this.sat), battUsed: this.battStart - this.battery, paidFines:this.paidFines??0, fines: this.fines, kind: this.cfg.kind }; }

  update(dt) {
    dt = Math.min(dt, 0.05);
    const p = this.p, st = this.stats;
    if (!this.paused && !this.done) {
      this.elapsed += dt; this.weather = weatherAt(this.elapsed,this.weatherOffset); this.scene.fog.far = this.weather.visibility; this.scene.fog.near = Math.min(60,this.weather.visibility*0.35); this.msgT -= dt; if (this.msgT < 0) this.refs.msg.classList.remove('show');
      this.hitCd -= dt; this.potCd -= dt;
      if (this.phase === 'boarding') { this.phaseT += dt; if (this.boarder) { const t=Math.min(1,this.phaseT/1.4); const w=this.boarder; w.mesh.position.x=THREE.MathUtils.lerp(w.startX,roadCenterX(p.z)+p.x-w.chunk.group.position.x,t); w.mesh.position.z=THREE.MathUtils.lerp(w.startZ,p.z-w.chunk.group.position.z+.55,t); w.mesh.position.y=.02+Math.sin(t*Math.PI)*.3; } if (this.phaseT > 1.4) { if(this.boarder){this.boarder.mesh.visible=false;this.boarder=null;this.model.passenger.visible=true;} this.phase = 'drive'; this.msg('Go! Drive safely 🛺'); } }
      if(this.dialogOpen || this.phase!=='drive') p.speed=0;
      const live = this.phase === 'drive';
      const on = (k) => (live && !this.dialogOpen ? input[k] : 0);
      const battOk = this.battery > 0;
      this.steer += ((on('left') - on('right')) - this.steer) * Math.min(1, 8 * dt);
      const previousSpeed=p.speed; const load=rideLoad(this.model.passenger.visible,this.passengerRoute?.trait??this.cfg.trait);
      const maxS = battOk ? st.maxSpeed * conditionFactor(this.condition) : 0;
      if (on('gas') && battOk && p.speed < maxS) p.speed = accelerate(p.speed,maxS,st.accel * conditionFactor(this.condition) * load.accel,dt);
      if (on('brake')) p.speed = p.speed > 0 ? Math.max(0, p.speed - st.brake * this.weather.grip * load.brake * dt) : Math.min(0, p.speed + st.brake * this.weather.grip * load.brake * dt);
      if (on('rev') && !on('gas') && battOk) p.speed = p.speed > 0.3 ? Math.max(0, p.speed - st.brake * 0.8 * dt) : Math.max(-3.2, p.speed - st.accel * 0.6 * dt);
      if (!on('gas') && !on('brake') && !on('rev')) p.speed -= Math.sign(p.speed) * Math.min(Math.abs(p.speed), 1.1 * dt);
      if (p.speed > maxS) p.speed = Math.max(maxS, p.speed - 4 * dt);
      const yr = this.steer * st.steer * clamp(p.speed / 3, -1, 1) * (1 - (0.45 * Math.abs(p.speed)) / st.maxSpeed);
      p.yaw += yr * dt * turnGrip(p.speed,this.steer,this.weather.grip); if (Math.abs(this.steer) < 0.05) p.yaw -= p.yaw * Math.min(1, 1.6 * dt); const turnLimit=Math.abs(p.z-junctionAt(p.z).z)<8 || Math.abs(p.x)>8.05 ? 1.65 : .7; p.yaw = clamp(p.yaw, -turnLimit, turnLimit);
      const before={...p}; const next = advanceRoad(p,dt); p.x=next.x; p.z=next.z;
      if(next.hit){if(Math.abs(p.speed)>2 && this.hitCd<=0) this.hit(Math.abs(p.speed),'barrier'); p.speed*=.55; if(Math.abs(p.x)<=8.05)p.yaw=0; this.msg('Road edge — steer back',900);}
      const violation=signalViolation(before,p,this.traffic.signalClock||0);
      if(violation!==null && (this.lastRedJ!==violation || this.elapsed-(this.lastRedT||0)>25)) {this.lastRedJ=violation;this.lastRedT=this.elapsed;this.violations=(this.violations||0)+1;const paid=this.cb.onRedLight?.()??0;this.cb.toast(`Red light violation • ৳150 fine (paid ৳${paid})`,'bad');this.msg('RED LIGHT VIOLATION • ৳150',3500);}
      // sidewalk: slow + rattle; hard limit at the shop fronts
      if (Math.abs(p.x) > ROAD_HALF + 0.4 && p.x>-12 && !branchOpen(p.z,Math.sign(p.x))) { p.speed *= 1 - Math.min(1, (Math.abs(p.x) > 18 ? 2.6 : 1.3) * dt); this.shake = Math.max(this.shake, 0.12 * st.bump); }
      
      // median barrier
      const zInChunk = ((p.z % 60) + 60) % 60;
      const atJunction = Math.abs(p.z-junctionAt(p.z).z)<7;
      if (Math.abs(p.x) < 1.0 && !atJunction) {
        const s = p.x < 0 ? -1 : 1; p.x = s * 1.0;
        if (Math.abs(p.speed) > 1 && this.hitCd <= 0) this.hit(Math.abs(p.speed), 'barrier');
        p.speed *= 0.6;
      }
      // traffic + collisions
      this.traffic.update(dt, p);
      const ambulance=emergencyNearby(p,this.traffic.list);if(ambulance&&(this.emergencyNotice||0)<this.elapsed){this.emergencyNotice=this.elapsed+6;this.msg('অ্যাম্বুলেন্স আসছে — নিরাপদে পথ দিন',3000);audio.horn(.35,.45);}
      if(live && !this.dialogOpen) this.reactPassenger(drivingReaction({speed:Math.abs(previousSpeed),steer:this.steer,braking:!!on('brake'),deceleration:(Math.abs(previousSpeed)-Math.abs(p.speed))/Math.max(dt,.001)}));
      if ((this.trafficHornT = (this.trafficHornT || 0)-dt) <= 0 && Math.abs(p.speed)<1 && p.x > -6.5 && this.traffic.list.some(e=>e.type==='veh' && e.dir<0 && e.z>p.z && e.z-p.z<14 && Math.abs(e.x-p.x)<1.8)) { audio.horn(.5); this.trafficHornT=2; this.msg('পেছনে গাড়ি! রাস্তা ছাড়ুন',1500); }
      for (const h of this.traffic.collide(p)) this.hit(h.rel, h.kind);
      for (const n of this.traffic.nearMiss(p)) { const pts = n.gap < 0.55 ? 40 : 25; this.score += pts; this.nearMisses++; if(n.gap<1.0) this.reactPassenger(drivingReaction({speed:Math.abs(p.speed),nearPass:true})); this.msg(`নিকট দিয়ে নিরাপদে পার! +${pts} পয়েন্ট`, 1200); if (this.refs.score) this.refs.score.textContent = this.score; }
      if (this.free && !this.passengerRoute && !this.dialogOpen && this.phase==='drive') this.scanPassengers(dt); else if(this.pickupGlow) this.pickupGlow.visible=false;
      if (this.passengerRoute) this.updatePassengerTrip(dt);
      // wrong side of the road (oncoming lanes)
      this.wrongSide = p.x > 0.5 && p.x < ROAD_HALF + 0.4 && live && !this.free;
      if (this.wrongSide) this.sat -= (this.cfg.trait === 'gentle' ? 2.5 : 1.4) * dt;
      if (!this.free && this.elapsed > this.expected) this.sat -= (this.cfg.trait === 'hurry' ? 0.3 : 0.12) * dt;
      this.sat = clamp(this.sat, 0, 100);
      // energy
      if (live) {
        const used = energyUsed(p.speed,dt,st.energyFactor,st.maxSpeed,load,!!on('gas'));
        this.battery = Math.max(0, this.battery - used);
        if ((this.energySaveT=(this.energySaveT??0)+dt)>=5) {this.energySaveT=0;this.cb.onEnergy?.(this.battery);}
        if (this.battery <= 0 && Math.abs(p.speed) < 0.4) return this.fail('Battery depleted — the motor cut out.');
        if (this.battery < 12 && Math.floor(this.elapsed * 2) % 8 === 0 && this.msgT <= 0) this.msg('⚠ Battery low!');
      }
      // goals
      if (!this.free && live) {
        const prog = -p.z;
        const inZone = this.cfg.kind==='ride'?dropoffReady(p,-this.L):atDropoff(p.x,p.z,-this.L);
        if (inZone && Math.abs(p.speed) < 2.2) { this.stopT += dt; if (this.stopT > 0.9) return this.finish(); } else this.stopT = 0;
        if (prog > this.L + 9 && this.msgT <= 0) this.msg('Passed the drop-off — reverse back!', 2500);
        if (this.limit && this.elapsed > this.limit) return this.fail('Time is up!');
        if (this.sat <= 0) return this.fail('The passenger got out — satisfaction hit zero.');
      }
      if ((this.streetHornT=(this.streetHornT??0)-dt)<=0 && !this.dialogOpen) {
        this.streetHornT=2+Math.random()*4;
        const nearby=this.traffic.list.filter(e=>e.type==='veh'&&Math.hypot(e.x-p.x,e.z-p.z)<30);
        if(nearby.length){const e=nearby[Math.floor(Math.random()*nearby.length)];audio.vehicleHorn(e.kind,Math.hypot(e.x-p.x,e.z-p.z),Math.max(-1,Math.min(1,(e.x-p.x)/12)));}
      }
      audio.setEngine(Math.abs(p.speed) / st.maxSpeed, on('gas'));
      audio.setHorn(!!input.horn && live && !this.dialogOpen);
      if (this.free) this.tod = (this.tod + dt / 300) % 1;
    }
    // visuals
    if(!this.junctionSignal){const group=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3.4,8),new THREE.MeshStandardMaterial({color:0x555555}));pole.position.y=1.7;group.add(pole);const housing=new THREE.Mesh(new THREE.BoxGeometry(.38,.95,.3),new THREE.MeshStandardMaterial({color:0x151515}));housing.position.y=3.4;group.add(housing);const lamps={};['red','amber','green'].forEach((k,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshBasicMaterial({color:0x333333}));m.position.set(0,3.72-i*.32,.17);group.add(m);lamps[k]=m;});this.scene.add(group);this.junctionSignal={group,lamps};}
    const sj={z:Math.floor((p.z-9+120)/180)*180-120},phase=coordinatedPhase(this.traffic.signalClock||0,sj.z);this.junctionSignal.group.position.set(roadCenterX(sj.z+9)-7.5,0,sj.z+9);this.junctionSignal.group.rotation.y=roadYaw(sj.z);for(const [k,m] of Object.entries(this.junctionSignal.lamps))m.material.color.setHex(k===phase?({red:0xff2222,amber:0xffb000,green:0x22ff66}[k]):0x333333);
    this.world.update(p.z, this.paused ? 0 : dt, this.weather); this.city3d.update(p.z, this.paused ? 0 : dt, this.weather.rain); if (this.free && !this.paused) this.world.setTime(this.tod);
    const night = this.manualLights ?? (this.world.night > 0.45); this.headBeam.visible = night; if (night !== this.nightOn) { this.nightOn = night; this.model.setLights(night); }
    for(const {m,side} of this.signalLamps) m.visible=(this.signal===3 || this.signal===(side<0?1:2)) && Math.floor(this.elapsed*3)%2===0;
    const g = this.model.group, bob = Math.sin(this.elapsed * 14) * 0.012 * Math.min(1, Math.abs(p.speed) / 5) * st.bump;
    g.position.set(roadCenterX(p.z) + p.x, bob, p.z); g.rotation.y = p.yaw + roadYaw(p.z); g.rotation.z = -this.steer * clamp(p.speed, 0, 12) * 0.006;
    const sp = p.speed * dt; this.model.wheels.front.rotation.x -= sp / 0.3; this.model.wheels.rl.rotation.x -= sp / 0.3; this.model.wheels.rr.rotation.x -= sp / 0.3;
    const passenger=this.model.passenger;
    const exit=this.phase==='dropoff'?exitProgress(this.phaseT):0;
    passenger.position.set(-1.4*exit,.7*(1-exit)+.05*exit,.55); 
    const remaining=Math.max(0,(this.reactionUntil??0)-this.elapsed);
    const strength=this.reactionPose?remaining/this.reactionPose.duration:0;
    passenger.rotation.x=passenger.visible?strength*(this.reactionPose?.kind==='accident'?.75:.25):0;
    passenger.rotation.z=passenger.visible?(-this.steer*Math.min(Math.abs(p.speed)/10,1)*.15+strength*.16):0;
    this.model.pivot.rotation.y = this.steer * 0.45;
    if (this.cockpit && this.cockpit.userData.handlebar) this.cockpit.userData.handlebar.rotation.z = -this.steer * 0.18;
    this.updateCamera(dt);
    this.hudT += dt; if (this.hudT > 0.1) { this.hudT = 0; this.updateHud(); }
  }
  scanPassengers(dt) {
    this.waiterScan -= dt; if (this.waiterScan > 0) return;
    this.waiterScan = 0.18;
    let nearest = null, best = 18.0;
    const playerX = roadCenterX(this.p.z) + this.p.x;
    for (const chunk of this.world.chunks) for (const w of (chunk.waiters || [])) {
      if (w.used || !w.mesh.visible) continue;
      const wx = chunk.group.position.x + w.mesh.position.x, wz = chunk.group.position.z + w.mesh.position.z;
      const d = Math.hypot(playerX - wx, this.p.z - wz);
      if (d < best) { best = d; nearest = { ref: w, chunk, worldZ: wz, distance: d }; }
    }
    if (!nearest) {if(this.pickupGlow)this.pickupGlow.visible=false;return;}
    const wz=nearest.worldZ, wx=roadCenterX(wz)+PICKUP_X;
    nearest.ref.mesh.rotation.y=faceToward(nearest.chunk.group.position.x+nearest.ref.mesh.position.x,wz,playerX,this.p.z);
    if(!this.pickupGlow){const g=new THREE.Group();for(const [w,l,o] of [[2.0,5.8,.12],[1.65,5,.24],[1.35,4.6,.35]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({color:0x39ff79,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.rotation.x=-Math.PI/2;g.add(m);}this.scene.add(g);this.pickupGlow=g;}
    this.pickupGlow.visible=true;this.pickupGlow.position.set(wx,.065,wz);this.pickupGlow.rotation.y=roadYaw(wz);this.pickupGlow.children[0].material.opacity=.12+.07*Math.sin(this.elapsed*5);
    if (canCall({distance:nearest.distance,occupied:this.model.passenger.visible,visible:nearest.ref.mesh.visible,used:nearest.ref.used,last:nearest.ref.lastCall??-Infinity,now:this.elapsed}) && this.elapsed-(this.lastStreetCall??-Infinity)>5) {
      nearest.ref.lastCall=this.elapsed; this.lastStreetCall=this.elapsed;
      const profile=callProfile(Math.floor(Math.random()*callProfiles.length),nearest.distance); this.msg(profile.line,1800); audio.passengerCall(profile,nearest.distance);
    }
    if (nearest.distance < 14 && this.msgT <= 0) this.msg('সবুজ চিহ্নে রিকশা থামান',1800);
    // A slow approach is enough: the rickshaw gently stops beside the waiting passenger.
    if (pickupReady(this.p,wz)) {this.pickupGlow.visible=false;this.openRoadsidePassenger(nearest);}
  }
  addRouteSigns(a,b,z,meters) {
    for(const g of this.routeSigns||[]) { g.removeFromParent(); } this.routeSigns=[];
    for(const v of routeLandmarks(a,b,meters)) this.routeSigns.push(this.world.addGantry(z-v.t*meters,'NEAR',v.l.name,'#176347',false));
  }
  openRoadsidePassenger(waiter) {
    this.p.speed=0; this.waiter=waiter; this.dialogOpen=true;
    const choices=LOCATIONS.filter(x=>x.id!==this.origin.id).sort((a,b)=>roadKm(this.origin,a)-roadKm(this.origin,b)).slice(0,9);
    const destination=choices[Math.floor(Math.random()*choices.length)],km=roadKm(this.origin,destination),fair=fairFare(km),passenger=createPassenger(km);
    audio.stopCall(); const variant=Math.floor(Math.random()*12); const line=dialogueLine("ask",banglaName(destination),variant);
    this.dialog={destination,km,fair,passenger,counter:Math.max(20,Math.round(fair*1.2/5)*5),round:0,line,offer:null,variant,driverLine:""};
    this.renderPassengerDialog();
  }
  renderPassengerDialog() {
    const d=this.dialog;if(!d)return;
    let panel=this.hudEl.querySelector('#roadside-ride-dialog');
    if(!panel){panel=document.createElement('div');panel.id='roadside-ride-dialog';panel.className='ride-dialog';this.hudEl.appendChild(panel);}
    panel.innerHTML=`<div class="ride-dialog-card"><div class="ride-dialog-title">যাত্রী · ${esc(d.passenger.traitLabel)}</div><div class="ride-dialog-line">${d.driverLine?`<p>চালক: ${esc(d.driverLine)}</p>`:""}<p>যাত্রী: ${esc(d.line)}</p></div><div class="ride-dialog-fare">${esc(banglaName(d.destination))} · ${d.km.toFixed(1)} km</div><div class="ride-dialog-counter"><button id="ride-minus" class="ride-dialog-btn secondary">−৳৫</button><b>আপনার ভাড়া ৳<span id="ride-counter-value">${d.counter}</span></b><button id="ride-plus" class="ride-dialog-btn secondary">+৳৫</button></div><div class="ride-dialog-actions"><button id="ride-cancel" class="ride-dialog-btn secondary">যাব না</button><button id="ride-negotiate" class="ride-dialog-btn primary">${d.round?'আরেকটু বাড়ান':'ভাড়া বলুন'}</button>${d.offer!==null?`<button id="ride-accept" class="ride-dialog-btn primary">৳${d.offer} — উঠেন</button>`:''}</div></div>`;
    const val=panel.querySelector('#ride-counter-value');panel.querySelector('#ride-minus').onclick=()=>{d.counter=Math.max(20,d.counter-5);val.textContent=d.counter;};panel.querySelector('#ride-plus').onclick=()=>{d.counter+=5;val.textContent=d.counter;};
    panel.querySelector('#ride-cancel').onclick=()=>{audio.stopCall();this.closePassengerDialog(true);};
    const accept=fare=>{this.confirmPassengerRide(fare);this.msg(dialogueLine('board',fare,d.variant),1800);};
    if(d.offer!==null)panel.querySelector('#ride-accept').onclick=()=>accept(d.offer);
    panel.querySelector('#ride-negotiate').onclick=()=>{
      d.driverLine=dialogueLine(d.round?'raise':'quote',d.counter,d.variant+d.round);
      const res=bargain(d.passenger,d.counter,d.round++);d.line=res.kind==='leave'?res.line:dialogueLine(res.kind,res.fare,d.variant+d.round);
      if(res.kind==='leave'){this.closePassengerDialog(true);this.msg(res.line);}
      else if(res.kind==='accept'){d.offer=res.fare;this.renderPassengerDialog();}
      else{d.offer=res.fare;d.passenger.offer=res.fare;this.renderPassengerDialog();}
    };
  }
  closePassengerDialog(markUsed = false) {
    const panel = this.hudEl.querySelector('#roadside-ride-dialog'); if (panel) panel.remove();
    if (markUsed && this.waiter?.ref) { this.waiter.ref.used = true; this.waiter.ref.mesh.visible = false; }
    this.dialogOpen = false; this.dialog = null; this.waiter = null;
  }
  confirmPassengerRide(fare) {
    const d = this.dialog; if (!d) return;
    if (this.waiter?.ref) { const w=this.waiter.ref; w.used=true; this.boarder={mesh:w.mesh,chunk:this.waiter.chunk,startX:w.mesh.position.x,startZ:w.mesh.position.z}; }
    const panel = this.hudEl.querySelector('#roadside-ride-dialog'); if (panel) panel.remove();
    this.dialogOpen = false; this.dialog = null; this.phase = 'boarding'; this.phaseT = 0; this.model.passenger.visible = !this.boarder;
    const km = d.km || 1.5, meters = gameMeters(km);
    this.lastReaction=-Infinity; this.reactionCaptionUntil=0; this.passengerRoute = { destination: d.destination, fare, meters, startZ: this.p.z, elapsed: 0, expected: meters / 5.5 + 20, sat: 100, startCollisions: this.collisions, startViolations:this.violations||0, startFines: this.fines, name: d.passenger.name, trait:d.passenger.trait };
    this.passengerMarker = this.world.addDestinationBeacon(this.p.z - meters, d.destination.name);
    this.addRouteSigns(this.origin,d.destination,this.p.z,meters); this.L = meters; this.stopT = 0; this.refs.near.textContent = `যাত্রী উঠেছে • গন্তব্য ${d.destination.name}`;
    this.msg(`ভাড়া ঠিক ৳${fare} • ${d.destination.name} চলুন!`, 2400);
  }
  updatePassengerTrip(dt) {
    const r = this.passengerRoute; if (!r) return;
    if(this.phase==='boarding') return;
    if(this.phase==='dropoff'){this.phaseT+=dt;} else {
    r.elapsed += dt;
    const notice=journeyNotice(this.p.z,r.startZ-r.meters,r.notices??={});
    if(notice){this.msg('Destination zone: stop at the red marker',2500);}
    if(this.p.x>0.5&&this.p.x<ROAD_HALF+.4)r.sat=Math.max(0,r.sat-dt*1.4);
    r.sat = Math.min(r.sat, Math.max(0, 100 - (this.collisions-r.startCollisions) * (r.trait==='gentle'?20:12) - (this.fines-r.startFines) * 0.08));
    if (dropoffReady(this.p,r.startZ-r.meters)) this.stopT += dt; else this.stopT = 0;
    if(this.stopT>1){this.phase='dropoff';this.phaseT=0;this.p.speed=0;this.msg('যাত্রী নামছেন…',1800);return;}
    }
    if(this.phase==='dropoff' && exitProgress(this.phaseT)<1)return;
    if (this.phase==='dropoff') {
      const bonus = r.sat >= 90 && r.elapsed <= r.expected ? Math.round(r.fare * 0.12) : 0;
      const payout = Math.max(0, r.fare + bonus);
      if (this.cb.onFarePaid) this.cb.onFarePaid(payout, r.destination.name,r.sat,this.collisions-r.startCollisions,(this.violations||0)-r.startViolations,r.destination.id,roadKm(this.origin,r.destination));
      this.phase='drive'; this.origin = r.destination; this.model.passenger.visible = false; this.passengerRoute = null; this.L = 1e9; this.stopT = 0;
      if (this.passengerMarker) { this.world.removeDestinationBeacon(this.passengerMarker); this.passengerMarker = null; }
      this.freeTrips++; this.refs.passengers.textContent = this.freeTrips; this.refs.earned.textContent = (Number(this.refs.earned.textContent) || 0) + payout;
      this.refs.near.textContent = `যাত্রী পৌঁছে গেছে • ৳${payout} আয়`; this.msg(`গন্তব্যে পৌঁছেছেন! ভাড়া ৳${payout} পেয়েছেন 🎉`, 3200); return;
    }
    if (r.elapsed > r.expected * (r.trait==='hurry'?1.35:1.8)) r.sat = Math.max(0, r.sat - dt * 2); if (r.sat <= 0 && Math.abs(this.p.speed)<.35) { if (r.sat <= 0) { this.model.passenger.visible = false; this.passengerRoute = null; this.L = 1e9; this.stopT=0; this.cb.onUnsafeDriving?.(); if (this.passengerMarker) { this.world.removeDestinationBeacon(this.passengerMarker); this.passengerMarker = null; } this.msg('যাত্রী বিরক্ত হয়ে নেমে গেছেন!'); } }
  }
  reactPassenger(kind) {
    const e=reactionEvent(kind,this.elapsed,(kind==='accident' && this.reactionPose?.kind!=='accident')?-Infinity:(this.lastReaction??-Infinity),this.model.passenger.visible && this.phase==='drive' && !this.dialogOpen);
    if(!e)return;
    this.lastReaction=this.elapsed; this.reactionPose=e; this.reactionUntil=this.elapsed+e.duration;
    if(this.passengerRoute)this.passengerRoute.sat=Math.max(0,this.passengerRoute.sat-e.penalty);
    else this.sat=Math.max(0,this.sat-e.penalty);
    this.reactionCaptionUntil=0;
  }
  hit(rel, kind) {
    const st = this.stats, tm = this.cfg.trait === 'gentle' ? 1.6 : 1;
    if (kind === 'pothole') {
      if (this.potCd > 0) return; this.potCd = 0.6; this.condition = wear(this.condition, 0.6 * st.bump); this.cb.onDamage?.(this.condition); this.p.speed *= 0.7; this.shake = 0.5 * st.bump; this.sat -= 3 * st.bump * tm; audio.tone(80, 0.15, 'sine', 0.25); this.msg('Pothole!'); return;
    }
    if (kind === 'ped') { if(this.hitCd>0)return; this.hitCd = 1; this.reactPassenger(impactReaction(rel,kind)); this.condition = wear(this.condition, 3); this.cb.onDamage?.(this.condition); this.collisions++; this.sat -= 25 * tm; const a=this.cb.onPedestrianHit(rel); this.p.speed = 0; this.shake = 0.8; audio.crash(); this.cb.toast(`${a.name} accident! Medical −৳${a.paid} · Debt ৳${a.debt}`, 'bad'); this.msg(`Pedestrian accident • compensation ৳${a.fine}`, 4500); return; }
    if (this.hitCd > 0 || rel < 1.2) return;
    this.hitCd = 1.0; this.reactPassenger(impactReaction(rel,kind)); this.collisions++; this.cb.onUnsafeDriving?.(); this.condition = wear(this.condition, rel * 0.7); this.cb.onDamage?.(this.condition);
    const fine = Math.round(8 + rel * 1.5); this.fines += fine; this.paidFines=(this.paidFines??0)+(this.cb.onCollisionFine?.(fine)??0); this.sat -= (5 + rel * 1.2) * tm * st.bump;
    this.p.speed *= 0.35; this.shake = Math.min(1, 0.3 + rel * 0.08) * st.bump; audio.crash();
    this.cb.toast(`${kind === 'barrier' ? 'Hit the median' : 'Collision'}! −৳${fine}`, 'bad'); this.msg('💥 Collision!');
  }
  updateCamera(dt, snap) {
    const p = this.p, mode = this.data.settings.cam, far = mode === 'far';
    // First-person camera: place the eye point ahead of the driver's head, just
    // behind the windscreen. Hide the driver mesh in this mode so the head/body
    // can never intersect the camera or obscure the road on narrow mobile screens.
    this.cockpit.visible = mode === 'driver';
    this.refs.speed.parentElement.hidden = mode === 'driver';
    if (mode === 'driver') {
      this.model.group.visible = false; this.model.driver.visible = false;
      // The rickshaw's front wheel/steering assembly sat directly in the camera's sightline.
      // The camera-mounted cockpit already supplies the handlebar, so hide that duplicate assembly.
      if (this.model.pivot) this.model.pivot.visible = false;
      if (this.model.windshield) this.model.windshield.visible = false;
      const yaw = p.yaw;
      const forward = 0.08; // pulled back toward the driver's seat so both hands and handlebar are in frame
      const eye = new THREE.Vector3(
        roadCenterX(p.z) + p.x - Math.sin(yaw + roadYaw(p.z)) * forward,
        1.48,
        p.z - Math.cos(yaw + roadYaw(p.z)) * forward
      );
      const target = new THREE.Vector3(
        eye.x - Math.sin(yaw + roadYaw(p.z)) * 22,
        1.42,
        eye.z - Math.cos(yaw + roadYaw(p.z)) * 22
      );
      this.camPos.copy(eye);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(target);
      this.camera.fov = 72 + clamp(p.speed, 0, 16) * 0.14;
      this.camera.updateProjectionMatrix();
      this.shake = Math.max(0, this.shake - dt * 3);
      if (this.shake > 0) this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.08;
      return;
    }
    this.model.group.visible = true; this.model.driver.visible = true;
    if (this.model.pivot) this.model.pivot.visible = true;
    if (this.model.windshield) this.model.windshield.visible = true;
    if (this.data.settings.cam === 'side') { // side-on trial view: camera beside the rickshaw, road runs left-to-right
      const worldX = roadCenterX(p.z) + p.x; const tgt = new THREE.Vector3(worldX + 9, 2.3, p.z - 1.2);
      this.camPos.lerp(tgt, snap ? 1 : Math.min(1, 8 * dt)); this.camera.position.copy(this.camPos);
      this.shake = Math.max(0, this.shake - dt * 2.5);
      this.camera.lookAt(worldX, 1.1, p.z - 1.2);
      const f = 52 + clamp(p.speed, 0, 16) * 0.3; if (Math.abs(this.camera.fov - f) > 0.05) { this.camera.fov = f; this.camera.updateProjectionMatrix(); }
      return;
    }
    this.camYaw += (p.yaw - this.camYaw) * Math.min(1, (snap ? 1 : 3) * dt);
    const parked=parkedAtCurb(p); const back = parked?5:far ? 14 : 9.5, h = parked?6.8:far ? 6.2 : 4.4;
    const worldX = roadCenterX(p.z) + p.x; const tx = worldX + Math.sin(this.camYaw + roadYaw(p.z)) * back, tz = p.z + Math.cos(this.camYaw + roadYaw(p.z)) * back;
    this.camPos.lerp(new THREE.Vector3(tx, h, tz), snap ? 1 : Math.min(1, 6 * dt));
    this.camera.position.copy(this.camPos);
    this.shake = Math.max(0, this.shake - dt * 2.5);
    if (this.shake > 0) this.camera.position.add(new THREE.Vector3((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake, 0));
    this.camera.lookAt(worldX - Math.sin(p.yaw + roadYaw(p.z)) * (parked?1:7.5), 1.25, p.z - Math.cos(p.yaw + roadYaw(p.z)) * (parked?1:7.5));
    const fov = 60 + clamp(p.speed, 0, 16) * 0.7; if (Math.abs(this.camera.fov - fov) > 0.05) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }
  updateHud() {
    const r = this.refs, p = this.p;
    const canvas=this.$('h-nav'), g=canvas.getContext('2d');
    g.clearRect(0,0,150,150); g.fillStyle='rgba(16,30,44,.55)';g.fillRect(0,0,150,150);
    const target=this.passengerRoute?this.passengerRoute.startZ-this.passengerRoute.meters:(!this.free?-this.L:null);
    const frame=navigationFrame(p,target), project=frame.project;
    const span=80/frame.scale, step=Math.max(2,span/100);
    const trace=(offset=0)=>{g.beginPath();for(let z=p.z-span;z<=p.z+span;z+=step){const q=project(roadCenterX(z)+offset,z);if(z===p.z-span)g.moveTo(q.x,q.y);else g.lineTo(q.x,q.y);}};
    trace();g.strokeStyle='#a7b5bc';g.lineWidth=Math.max(2,18*frame.scale);g.stroke();trace(-29);g.strokeStyle='#929da3';g.lineWidth=Math.max(1,8*frame.scale);g.stroke();trace();g.strokeStyle='#454e57';g.lineWidth=Math.max(1,15*frame.scale);g.stroke();
    for(let z=junctionAt(p.z-span).z;z<p.z+span;z+=180){const j=junctionAt(z),a=project(roadCenterX(z)-29,z),b=project(roadCenterX(z)+(j.four?29:0),z);g.strokeStyle='#929da3';g.lineWidth=Math.max(1,10*frame.scale);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();}
    for(let z=roundZ(p.z-span);z<p.z+span;z+=180){const q=project(roadCenterX(z)-29,z);g.beginPath();g.arc(q.x,q.y,Math.max(2,8*frame.scale),0,Math.PI*2);g.strokeStyle='#a7b5bc';g.lineWidth=Math.max(1,4*frame.scale);g.stroke();g.fillStyle='#647b58';g.beginPath();g.arc(q.x,q.y,Math.max(1,3.2*frame.scale),0,Math.PI*2);g.fill();}
    for(const offset of [-6.5,-29]){for(let z=Math.floor((p.z-span)/30)*30;z<p.z+span;z+=30){const count=this.traffic.list.filter(e=>e.type==='veh'&&Math.abs(e.x-offset)<8&&e.z>=z&&e.z<z+30&&e.speed<2).length;const a=project(roadCenterX(z)+offset,z),b=project(roadCenterX(z+30)+offset,z+30);g.strokeStyle=trafficColor(count);g.lineWidth=1.5;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();}}
    if(target!==null){const route=networkRoute(p,target,(a,b)=>trafficCost(this.traffic.list,a,b));g.beginPath();g.moveTo(75,75);for(const v of routeWorld(route.path)){const q=project(v.x,v.z);g.lineTo(q.x,q.y);}const q=project(roadCenterX(target)-6.5,target);g.lineTo(q.x,q.y);g.strokeStyle='#529dff';g.lineWidth=2.5;g.stroke();g.fillStyle='#ed343b';g.beginPath();g.arc(q.x,q.y-4,5,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(q.x-4,q.y-2);g.lineTo(q.x,q.y+5);g.lineTo(q.x+4,q.y-2);g.fill();g.fillStyle='#fff';g.font='10px sans-serif';const guide=turnGuidance(route.path);if(guide){g.fillStyle='#fff';g.fillText(guide.side+' in '+Math.round(guide.distance)+'m',5,25);}g.fillText(Math.round(route.distance)+'m · '+Math.max(1,Math.ceil(route.cost/6/60))+' min',5,144);}
    for(const e of this.traffic.list){if(e.type!=='veh')continue;const q=project(roadCenterX(e.z)+e.x,e.z);g.fillStyle=e.kind==='ambulance'?'#ff3e55':'#ffb64d';g.fillRect(q.x-1,q.y-2,3,4);}
    g.save();g.translate(75,75);g.rotate(-(p.yaw+roadYaw(p.z)));g.fillStyle='#5cf5d2';g.beginPath();g.moveTo(0,-7);g.lineTo(-5,5);g.lineTo(5,5);g.closePath();g.fill();g.restore();g.fillStyle='#fff';g.font='10px sans-serif';g.fillText('N ↑',5,12);
    const d=this.cockpit.userData.speedDisplay, speed=Math.round(Math.abs(p.speed)*3.6);if(d.last!==speed){d.last=speed;const c=d.canvas.getContext('2d');c.fillStyle='#09272d';c.fillRect(0,0,256,80);c.fillStyle='#a5ffe1';c.font='bold 48px monospace';c.textAlign='center';c.fillText(String(speed),95,56);c.font='20px sans-serif';c.fillText('km/h',202,53);d.texture.needsUpdate=true;}
    this.$("h-advanced").textContent = `${this.weather.name} · Condition ${Math.round(this.condition)}%${this.traffic.list.some(e=>e.type==='veh' && e.dir<0 && e.z>p.z && e.z-p.z<12 && Math.abs(e.x-p.x)<1.5) ? ' · ⚠ REAR TRAFFIC' : ''}`; this.$("h-rain").classList.toggle("active", !!this.weather.rain);
    this.$("h-cash").textContent=cashLabel(this.data.wallet);
    const rep=this.$('h-rep'); if(rep)rep.textContent=this.data.stats.reputation??75;
    r.speed.textContent = Math.round(Math.abs(p.speed) * 3.6); if (r.score) r.score.textContent = this.score;
    const reactionEl=this.$('h-reaction');
    if(reactionEl){reactionEl.textContent=this.model.passenger.visible && this.elapsed<(this.reactionCaptionUntil??0)?this.reactionCaption:'';reactionEl.hidden=!reactionEl.textContent;}
    r.time.textContent = this.limit ? fmtTime(this.limit - this.elapsed) : fmtTime(this.elapsed);
    if (this.free) { r.batt.textContent=Math.round(this.battery)+"%";r.batt.parentElement.classList.toggle("warn",this.battery<15); if (this.passengerRoute) { const left = Math.max(0, this.passengerRoute.meters - (this.passengerRoute.startZ - p.z)); r.rem.textContent = Math.round(left) + ' m'; r.near.textContent = `গন্তব্য: ${this.passengerRoute.destination.name} • ${Math.round(left)}m • ${urgency(this.passengerRoute.elapsed,this.passengerRoute.expected)}s bonus`; } else { r.rem.textContent = Math.round(-p.z) + ' m'; if (this.msgT <= 0) r.near.textContent = `${this.origin.name} • বাম পাশে যাত্রী খুঁজুন`; } return; }
    r.batt.textContent = Math.round(this.battery) + '%'; r.sat.textContent = Math.round(this.sat) + '%'; r.fare.textContent = this.cfg.fare ?? this.cfg.reward ?? 0;
    const rem = Math.max(0, this.L + p.z); r.rem.textContent = Math.round(rem) + ' m';
    const prog = clamp(-p.z / this.L, 0, 1); r.prog.style.width = prog * 100 + '%';
    const pos = interpolate(this.cfg.pickup, this.cfg.dest, prog), near = nearestLocation(pos.lat, pos.lng);
    r.near.textContent = this.phase === 'boarding' ? 'Passenger boarding…' : (this.wrongSide ? '⚠ Oncoming lanes! Keep left' : `Route: near ${near.name}${rem < 80 ? ' — drop-off ahead, stop in the red zone' : ''}`);
    r.batt.parentElement.classList.toggle('warn', this.battery < 15); r.sat.parentElement.classList.toggle('warn', this.sat < 50);
  }
  finish() {
    if (this.done) return; this.done = true; audio.setHorn(false); audio.engine(false); audio.music(false); audio.stopCall();
    const used = this.battStart - this.battery;
    const t = { score: this.score, nearMisses: this.nearMisses, collisions: this.collisions, sat: Math.round(this.sat), elapsed: this.elapsed, battUsed: used, meters: this.L };
    const objectives = evaluateObjectives(this.cfg.obj || [], t), allOk = objectives.every((o) => o.ok);
    const r = { violations:this.violations||0, kind: this.cfg.kind, score: this.score, nearMisses: this.nearMisses, title: this.cfg.title, pickup: this.cfg.pickup, dest: this.cfg.dest, id: this.cfg.id, elapsed: this.elapsed, sat: t.sat, collisions: this.collisions, fines: this.fines, battUsed: used, battery: this.battery, meters: this.L, objectives, allOk, fare: 0, tip: 0, reward: 0, payout: 0 };
    if (this.cfg.kind === 'ride') {
      r.fare = this.cfg.fare; r.tip = t.sat >= 90 ? Math.round(r.fare * 0.15) : t.sat >= 75 ? Math.round(r.fare * 0.05) : 0;
      r.reward = allOk ? this.cfg.reward || 0 : 0; r.payout = Math.max(0, r.fare + r.tip) + r.reward;
    } else { r.reward = allOk ? this.cfg.reward : 0; r.payout = r.reward; }
    r.perfect = this.collisions === 0 && !this.violations && t.sat >= 90;
    this.cb.onFinish(r);
  }
}
