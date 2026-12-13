import * as THREE from 'three';
import { roadTex, zebraTex, facadeTex, facadeLit, signTex, SIGN_COUNT, bannerTex } from './textures.js';
import { treeKit } from './trees.js';
import { makeVehicle } from './traffic.js';
import { ROAD_HALF, WALK_EDGE, LANES_SAME, LANES_ONC, SIDE_LEN, JUNCTION_GAP, JUNCTION_START, HW, junctionZ, junctionSides } from './constants.js';
import { rand, randInt, clamp, lerp } from '../core/util.js';

export { ROAD_HALF, WALK_EDGE, LANES_SAME, LANES_ONC };
// ILLUSTRATIVE 3D scenery: a procedurally generated two-way Dhaka-style avenue with side streets and narrow
// goli lanes, shops, trees, street lights and a crowd. It is NOT built from OpenStreetMap geometry - see README.
const CHUNK = 60, NCHUNK = 8;
const KEYS = [
  { t: 0.0, top: 0x050a1c, bot: 0x16224a, sun: 0x6a7fc0, si: 0.15, hemi: 0.35 },
  { t: 0.25, top: 0x5d7fd0, bot: 0xffb27a, sun: 0xffc48a, si: 0.9, hemi: 0.7 },
  { t: 0.5, top: 0x2f78d8, bot: 0xbfe0ff, sun: 0xffffff, si: 1.6, hemi: 1.0 },
  { t: 0.75, top: 0x3b4f9a, bot: 0xff8a55, sun: 0xff9a60, si: 0.9, hemi: 0.65 },
  { t: 1.0, top: 0x050a1c, bot: 0x16224a, sun: 0x6a7fc0, si: 0.15, hemi: 0.35 },
];
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const GREY = new THREE.Color(0x59616c);

export class World {
  constructor(scene, opts = {}) {
    this.scene = scene; this.t = 0.5; this.night = 0; this.crowd = opts.crowd || null; this.rainK = 0; this.flashT = 0; this.baseHemi = 1;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x555566, 1); scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5); this.sun.position.set(30, 60, 20); scene.add(this.sun);
    scene.fog = new THREE.Fog(0x9fc8ff, 60, 240);
    this.skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 16, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU,
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(-0.05, 0.6, h)), 1.0);}',
    }));
    this.sky.renderOrder = -1; scene.add(this.sky);
    const rt = roadTex(); rt.repeat.set(1, 600 / 24);
    this.road = new THREE.Mesh(new THREE.PlaneGeometry(18, 600), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.95 }));
    this.road.rotation.x = -Math.PI / 2; scene.add(this.road);
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 600), new THREE.MeshStandardMaterial({ color: 0x4d5a45, roughness: 1 }));
    this.ground.rotation.x = -Math.PI / 2; this.ground.position.y = -0.02; scene.add(this.ground);
    const walkMat = new THREE.MeshStandardMaterial({ color: 0xa8a49c, roughness: 0.9 });
    this.walks = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(WALK_EDGE - ROAD_HALF, 0.22, 600), walkMat); m.userData.s = s; scene.add(m); return m; });
    this.median = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 600), new THREE.MeshStandardMaterial({ color: 0x8d8d88, roughness: 0.9 })); scene.add(this.median);
    this.zebras = []; this.markers = [];
    this.kit = treeKit();
    this.bmats = [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshStandardMaterial({ map: facadeTex(i), emissive: 0xffffff, emissiveMap: facadeLit(i), emissiveIntensity: 0, roughness: 0.9 }));
    this.smats = Array.from({ length: SIGN_COUNT }, (_, i) => new THREE.MeshBasicMaterial({ map: signTex(i) }));
    this.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffe08a, emissiveIntensity: 0 });
    this.bgeo = new THREE.BoxGeometry(1, 1, 1); this.sgeo = new THREE.PlaneGeometry(5, 1.25);
    this.poleMat = new THREE.MeshStandardMaterial({ color: 0x555a60 });
    this.sideMat = { street: new THREE.MeshStandardMaterial({ color: 0x45474c, roughness: 0.95 }), goli: new THREE.MeshStandardMaterial({ color: 0x7b7870, roughness: 1 }) };
    this.junctions = new Map(); this.colliders = [];
    this.chunks = []; for (let i = 0; i < NCHUNK; i++) { const c = this.makeChunk(); this.chunks.push(c); scene.add(c.group); }
    this.buildRain(); this.updateJunctions(0); this.reset(0);
  }
  /* ---------- junction bookkeeping ---------- */
  junctionIndexNear(z) { return Math.round((-z - JUNCTION_START) / JUNCTION_GAP); }
  /** side street / goli mouth covering z on side s (-1 left, +1 right), or null */
  junctionAt(z, s, margin = 0) {
    const k0 = this.junctionIndexNear(z);
    for (let k = k0 - 1; k <= k0 + 1; k++) { if (k < 0) continue; const type = junctionSides(k)[s < 0 ? 0 : 1]; if (!type) continue; const jz = junctionZ(k); if (Math.abs(z - jz) < HW[type] + margin) return { k, z: jz, hw: HW[type], type }; }
    return null;
  }
  blockedRange(s, zHi, zLo) { // does a side street cut through [zLo, zHi] on side s?
    const k0 = this.junctionIndexNear((zHi + zLo) / 2);
    for (let k = k0 - 1; k <= k0 + 1; k++) { if (k < 0) continue; const type = junctionSides(k)[s < 0 ? 0 : 1]; if (!type) continue; const jz = junctionZ(k), h = HW[type] + 1.2; if (jz + h > zLo && jz - h < zHi) return true; }
    return false;
  }
  updateJunctions(pz) {
    const kLo = Math.max(0, this.junctionIndexNear(pz + 150)), kHi = this.junctionIndexNear(pz - 330);
    for (let k = kLo; k <= kHi; k++) if (!this.junctions.has(k)) this.buildJunction(k);
    for (const [k, j] of this.junctions) if (k < kLo - 1 || k > kHi + 1) { this.scene.remove(j.group); this.junctions.delete(k); this.colliders = this.colliders.filter((c) => c.k !== k); if (this.crowd) this.crowd.removeJunction(k); }
  }
  buildJunction(k) {
    const sides = junctionSides(k), zj = junctionZ(k), group = new THREE.Group(); group.position.z = zj;
    const info = { k, z: zj, group, sides: { '-1': null, '1': null } };
    const addB = (x, z, w, h, d, i = randInt(0, 5)) => { const b = new THREE.Mesh(this.bgeo, this.bmats[i]); b.scale.set(w, h, d); b.position.set(x, h / 2, z); group.add(b); return b; };
    [-1, 1].forEach((s, si) => {
      const type = sides[si]; if (!type) return; const hw = HW[type], len = WALK_EDGE - ROAD_HALF + SIDE_LEN;
      info.sides[s] = { type, hw };
      const road = new THREE.Mesh(new THREE.PlaneGeometry(len, hw * 2), this.sideMat[type]); road.rotation.x = -Math.PI / 2; road.position.set(s * (ROAD_HALF + len / 2), 0.24, 0); group.add(road);
      if (type === 'street') { for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(SIDE_LEN, 0.22, 1.2), this.walks[0].material); w.position.set(s * (WALK_EDGE + SIDE_LEN / 2), 0.11, sz * (hw + 0.6)); group.add(w); }
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(SIDE_LEN, 0.15), new THREE.MeshBasicMaterial({ color: 0xe8e8e8 })); dash.rotation.x = -Math.PI / 2; dash.position.set(s * (WALK_EDGE + SIDE_LEN / 2), 0.25, 0); group.add(dash); }
      for (const sz of [-1, 1]) for (let i = 0; i < 5; i++) { const w = 12.5, d = rand(8, 14), h = type === 'goli' ? rand(14, 30) : rand(8, 22); addB(s * (WALK_EDGE + 7 + i * 14), sz * (hw + (type === 'street' ? 1.2 : 0.4) + d / 2), w, h, d); }
      addB(s * (WALK_EDGE + SIDE_LEN + 7), 0, 14, 20, hw * 2 + 14);
      // goli: laundry lines across the lane; street: tea stall, dustbins
      if (type === 'goli') for (let i = 0; i < 3; i++) { const x = s * (WALK_EDGE + 12 + i * 18); for (const y of [5.5, 8.2]) { const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, hw * 2 + 0.6, 4), this.poleMat); ln.rotation.x = Math.PI / 2; ln.position.set(x, y, 0); group.add(ln);
        for (let c = 0; c < 4; c++) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.8), new THREE.MeshBasicMaterial({ color: [0xe8c030, 0xd8403a, 0x3a8ad8, 0xf0f0f0, 0x4aa86a][randInt(0, 4)], side: THREE.DoubleSide })); cl.position.set(x, y - 0.45, -hw + 0.6 + c * ((hw * 2 - 1) / 3)); group.add(cl); } } }
      const prop = (x, z, w, l, mesh) => { mesh.position.set(x, 0, z); group.add(mesh); this.colliders.push({ x: s * 0 + x, z: zj + z, w, l, k }); };
      if (type === 'street') {
        const stall = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x6b4a2b })); body.position.y = 1.1; stall.add(body);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.15, 2.2), new THREE.MeshStandardMaterial({ color: 0x2a6fb0 })); roof.position.y = 2.3; stall.add(roof);
        const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), new THREE.MeshBasicMaterial({ map: bannerTex('TEA', 'চা', '#a3121f') })); sg.position.set(0, 1.7, -0.81); sg.rotation.y = Math.PI; stall.add(sg); if (hw > 0) prop(s * (WALK_EDGE + 12), hw - 1.4, 3.0, 2.2, stall);
      }
      for (let i = 0; i < 2; i++) { const r = makeVehicle('rickshaw'); r.rotation.y = Math.PI / 2 * s; prop(s * (WALK_EDGE + 22 + i * 24), (i % 2 ? -1 : 1) * (hw - 1.0), 2.8, 1.4, r); }
      for (let i = 0; i < 3; i++) { const bin = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.95, 0.8), new THREE.MeshStandardMaterial({ color: 0x2e6b3a })); bin.position.y = 0.47; const g = new THREE.Group(); g.add(bin); prop(s * (WALK_EDGE + 6 + i * 20), (i % 2 ? 1 : -1) * (hw - 0.6), 0.9, 0.9, g); }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 6), this.poleMat); pole.position.set(s * (ROAD_HALF + 1.3), 1.7, -(hw + 1.0)); group.add(pole);
      const sn = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.45), new THREE.MeshBasicMaterial({ map: bannerTex(type === 'goli' ? 'GOLI' : 'SIDE ROAD', (type === 'goli' ? 'Lane ' : 'Road ') + (k + 3), type === 'goli' ? '#7a3b00' : '#0b5a8a') })); sn.position.set(s * (ROAD_HALF + 1.3), 3.3, -(hw + 0.95)); group.add(sn);
    });
    this.scene.add(group); this.junctions.set(k, info); if (this.crowd) this.crowd.populateJunction(info);
  }
  /* ---------- chunks (avenue frontage) ---------- */
  makeChunk() {
    const group = new THREE.Group(), blds = [], signs = [], lamps = [], trees = [];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(this.bgeo, this.bmats[0]); group.add(b); blds.push({ m: b, s, i }); const sg = new THREE.Mesh(this.sgeo, this.smats[0]); group.add(sg); signs.push({ m: sg, s, i }); }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 7, 6), this.poleMat); pole.position.y = 3.5; lamp.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), this.poleMat); arm.position.set(-s * 0.7, 7, 0); lamp.add(arm);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.3), this.lampMat); head.position.set(-s * 1.3, 6.9, 0); lamp.add(head);
      group.add(lamp); lamps.push({ g: lamp, s, i });
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(this.kit.species[0], this.kit.mat); group.add(t); trees.push({ m: t, s, i }); }
    const bush = new THREE.Mesh(this.kit.bush, this.kit.mat); bush.position.set(0, 0.4, -30); group.add(bush);
    return { group, blds, signs, lamps, trees, bush, z: 0 };
  }
  fillChunk(c, z) {
    c.z = z; c.group.position.z = z;
    for (const b of c.blds) {
      const zc = z - b.i * 15 - 7.5, hide = this.blockedRange(b.s, zc + 7.5, zc - 7.5); b.m.visible = !hide; if (hide) continue;
      const d = rand(10, 18), h = rand(10, 38), w = 13;
      b.m.material = this.bmats[randInt(0, 5)]; b.m.scale.set(d, h, w); b.m.position.set(b.s * (WALK_EDGE + 1 + d / 2), h / 2, -b.i * 15 - 7.5);
    }
    for (const s of c.signs) {
      const zc = z - s.i * 15 - 7.5, hide = this.blockedRange(s.s, zc + 7.5, zc - 7.5); s.m.visible = !hide; if (hide) continue;
      s.m.material = this.smats[randInt(0, SIGN_COUNT - 1)]; s.m.position.set(s.s * (WALK_EDGE + 0.1), 3 + rand(0, 1.5), -s.i * 15 - 7.5); s.m.rotation.y = s.s < 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    for (const l of c.lamps) { const lz = -10 - l.i * 30; l.g.visible = !this.blockedRange(l.s, z + lz + 1, z + lz - 1); l.g.position.set(l.s * (ROAD_HALF + 0.8), 0, lz); }
    for (const t of c.trees) {
      const lz = -8 - t.i * 19 - rand(0, 6); t.m.visible = !this.blockedRange(t.s, z + lz + 2, z + lz - 2); if (!t.m.visible) continue;
      t.m.geometry = this.kit.species[randInt(0, this.kit.species.length - 1)]; const sc = rand(0.85, 1.25); t.m.scale.setScalar(sc); t.m.rotation.y = rand(0, 6.28); t.m.position.set(t.s * (ROAD_HALF + rand(2.0, 3.4)), 0.15, lz);
    }
  }
  reset(pz) { this.chunks.forEach((c, i) => this.fillChunk(c, pz + CHUNK - i * CHUNK)); this.follow(pz); }
  follow(pz) {
    const snap = Math.round(pz / 24) * 24;
    this.road.position.z = snap; this.ground.position.z = pz; this.median.position.set(0, 0.22, snap);
    for (const w of this.walks) w.position.set(w.userData.s * (ROAD_HALF + (WALK_EDGE - ROAD_HALF) / 2), 0.11, snap);
    this.sky.position.set(0, 0, pz);
  }
  update(pz, dt, camPos) {
    this.follow(pz); this.updateJunctions(pz);
    const minZ = Math.min(...this.chunks.map((c) => c.z));
    for (const c of this.chunks) if (c.z - pz > CHUNK * 1.6) this.fillChunk(c, minZ - CHUNK);
    this.updateRain(dt, camPos); if (this.flashT > 0) { this.flashT -= dt; this.hemi.intensity = this.baseHemi + Math.max(0, this.flashT) * 5; }
  }
  /* ---------- driving constraints & solid props ---------- */
  /** keep the player inside the drivable area (avenue + side streets). Returns true if a wall was hit. */
  constrain(p) {
    const s = p.x < 0 ? -1 : 1, inner = WALK_EDGE - 0.8; let hit = false;
    if (Math.abs(p.x) > inner) {
      const j = this.junctionAt(p.z, s);
      if (j) { const lo = j.z - j.hw + 0.8, hi = j.z + j.hw - 0.8, xm = WALK_EDGE + SIDE_LEN - 1.2;
        if (Math.abs(p.x) > WALK_EDGE - 1.2) { if (p.z < lo) { p.z = lo; hit = true; } if (p.z > hi) { p.z = hi; hit = true; } }
        if (Math.abs(p.x) > xm) { p.x = s * xm; hit = true; } }
      else { p.x = s * inner; hit = true; }
    }
    return hit;
  }
  collideProps(p) {
    const f = { x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) }, pts = [-1.1, 0, 1.1].map((k) => ({ x: p.x + f.x * k, z: p.z + f.z * k })), r = 0.62, hits = [];
    for (const c of this.colliders) {
      if (Math.abs(c.z - p.z) > 8 || Math.abs(c.x - p.x) > 8) continue;
      for (const q of pts) { const cx = clamp(q.x, c.x - c.w / 2, c.x + c.w / 2), cz = clamp(q.z, c.z - c.l / 2, c.z + c.l / 2); let dx = q.x - cx, dz = q.z - cz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d < 1e-4) { dx = q.x - c.x; dz = 0.001; d = Math.hypot(dx, dz); } p.x += (dx / d) * (r - d); p.z += (dz / d) * (r - d); hits.push({ rel: Math.abs(p.speed) }); break; }
    }
    return hits;
  }
  /* ---------- weather ---------- */
  buildRain() {
    this.rainN = 450; const pos = new Float32Array(this.rainN * 6); this.rainBase = []; for (let i = 0; i < this.rainN; i++) this.rainBase.push([rand(-16, 16), rand(0, 16), rand(-22, 8)]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rainMesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xbcd0ea, transparent: true, opacity: 0, fog: false })); this.rainMesh.frustumCulled = false; this.rainMesh.visible = false; this.scene.add(this.rainMesh);
  }
  updateRain(dt, cam) {
    const k = this.rainK; this.rainMesh.visible = k > 0.03; if (!this.rainMesh.visible || !cam) return;
    this.rainMesh.material.opacity = 0.55 * k; const a = this.rainMesh.geometry.attributes.position.array;
    for (let i = 0; i < this.rainN; i++) { const b = this.rainBase[i]; b[1] -= 24 * dt; if (b[1] < 0) b[1] += 16; a.set([b[0], b[1], b[2], b[0] + 0.06, b[1] - 0.55, b[2]], i * 6); }
    this.rainMesh.geometry.attributes.position.needsUpdate = true; this.rainMesh.position.copy(cam);
  }
  setWeather(k) {
    if (Math.abs(k - this.rainK) < 0.005) return; this.rainK = k;
    this.scene.fog.near = lerp(60, 22, k); this.scene.fog.far = lerp(240, 105, k);
    this.road.material.roughness = 0.95 - 0.6 * k; this.road.material.color.setScalar(1 - 0.38 * k); this.setTime(this.t);
  }
  lightning() { this.flashT = 0.35; }
  /** t in [0,1): 0 midnight, 0.5 noon. */
  setTime(t) {
    this.t = t = ((t % 1) + 1) % 1; let a = KEYS[0], b = KEYS[1];
    for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i].t && t <= KEYS[i + 1].t) { a = KEYS[i]; b = KEYS[i + 1]; }
    const f = (t - a.t) / (b.t - a.t), k = this.rainK;
    this.skyU.top.value.copy(mix(a.top, b.top, f)).lerp(GREY, k * 0.65); this.skyU.bot.value.copy(mix(a.bot, b.bot, f)).lerp(GREY, k * 0.7);
    this.scene.fog.color.copy(this.skyU.bot.value); this.scene.background = this.scene.fog.color;
    this.sun.color.copy(mix(a.sun, b.sun, f)); this.sun.intensity = lerp(a.si, b.si, f) * (1 - 0.55 * k);
    this.baseHemi = lerp(a.hemi, b.hemi, f) * (1 - 0.2 * k); this.hemi.intensity = this.baseHemi;
    const nt = t > 0.5 ? clamp((t - 0.7) / 0.08, 0, 1) : clamp((0.3 - t) / 0.08, 0, 1); this.night = Math.max(nt, k * 0.35 * (t > 0.2 && t < 0.8 ? 1 : 0));
    this.bmats.forEach((m) => (m.emissiveIntensity = nt * 0.9)); this.lampMat.emissiveIntensity = Math.max(nt, k * 0.4) * 2; return nt;
  }
  addGantry(z, title, sub, color, zoneOn = true) {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xdddddd });
    for (const x of [-9.4, 0]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.5, 8), m); p.position.set(x, 3.25, 0); g.add(p); }
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: bannerTex(title, sub, color), side: THREE.DoubleSide })); banner.position.set(-4.7, 5.6, 0); g.add(banner);
    const zone = new THREE.Mesh(new THREE.PlaneGeometry(9, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.3, depthWrite: false })); zone.rotation.x = -Math.PI / 2; zone.position.set(-4.7, 0.05, 0); if (zoneOn) g.add(zone);
    g.position.z = z; this.scene.add(g); this.markers.push(g); return g;
  }
  addZebra(z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 4), new THREE.MeshBasicMaterial({ map: zebraTex(), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 2; m.position.set(0, 0.03, z); this.scene.add(m); this.zebras.push(m); }
}
