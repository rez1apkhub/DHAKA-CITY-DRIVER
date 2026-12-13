import * as THREE from 'three';
import { rand, randInt, pick, clamp } from '../core/util.js';
import { LANES_SAME, LANES_ONC } from './constants.js';
import { makePerson } from './rickshawModel.js';
import { carpetTex } from './textures.js';
import { audio } from '../core/audio.js';

// Traffic vehicles, obstacles and pedestrians for the driving game. All sizes in metres, front of every model = -Z.
export const KINDS = {
  car: { w: 1.8, l: 4.2, v: [5, 9] },
  bus: { w: 2.5, l: 10, v: [4, 7] },
  truck: { w: 2.4, l: 7.5, v: [4, 6.5] },
  rickshaw: { w: 1.2, l: 2.6, v: [2.5, 4] },
  bike: { w: 0.8, l: 1.9, v: [6, 10] },
};
const geoC = {}, matC = {};
const bx = (w, h, d) => (geoC[`${w},${h},${d}`] ??= new THREE.BoxGeometry(w, h, d));
const cy = (r, h) => (geoC[`c${r},${h}`] ??= new THREE.CylinderGeometry(r, r, h, 10));
const mat = (c, o = {}) => (matC[c + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o }));
const CAR_COLS = [0xd8d8d8, 0x222831, 0x9b1c1c, 0x1c4e9b, 0xf0f0f0, 0x6b6b6b, 0xe0b020];
const BUS_COLS = [0xe8c020, 0xc83030, 0x2e8b57, 0x2f6fd0];
const dark = mat(0x151a22, { roughness: 0.2, metalness: 0.4 });
const tireM = mat(0x111111, { roughness: 0.95 });
const tailM = mat(0xff2020, { emissive: 0xff0000, emissiveIntensity: 0.5 });
const headM = mat(0xfff4c8, { emissive: 0xffe9a0, emissiveIntensity: 0.5 });

function wheel(g, x, y, z, r = 0.34, w = 0.22) { const t = new THREE.Mesh(cy(r, w), tireM); t.rotation.z = Math.PI / 2; t.position.set(x, y, z); g.add(t); }
function put(g, mesh, x, y, z) { mesh.position.set(x, y, z); g.add(mesh); return mesh; }

export function makeVehicle(kind) {
  const g = new THREE.Group(), K = KINDS[kind];
  if (kind === 'car') {
    const c = pick(CAR_COLS);
    put(g, new THREE.Mesh(bx(1.8, 0.7, 4.2), mat(c, { metalness: 0.4, roughness: 0.4 })), 0, 0.65, 0);
    put(g, new THREE.Mesh(bx(1.6, 0.6, 2.2), mat(c, { metalness: 0.4, roughness: 0.4 })), 0, 1.25, 0.2);
    put(g, new THREE.Mesh(bx(1.62, 0.4, 2.0), dark), 0, 1.27, 0.2);
    for (const s of [-1, 1]) { wheel(g, s * 0.9, 0.34, -1.3); wheel(g, s * 0.9, 0.34, 1.3); put(g, new THREE.Mesh(bx(0.3, 0.12, 0.05), headM), s * 0.6, 0.7, -2.1); put(g, new THREE.Mesh(bx(0.3, 0.12, 0.05), tailM), s * 0.6, 0.7, 2.1); }
  } else if (kind === 'bus') {
    const c = pick(BUS_COLS);
    put(g, new THREE.Mesh(bx(2.5, 2.6, 10), mat(c)), 0, 1.7, 0);
    put(g, new THREE.Mesh(bx(2.52, 0.9, 8.8), dark), 0, 2.1, 0.2);
    put(g, new THREE.Mesh(bx(2.3, 0.2, 9.8), mat(0xeeeeee)), 0, 3.05, 0);
    for (const s of [-1, 1]) for (const z of [-3.4, 3.2]) wheel(g, s * 1.2, 0.5, z, 0.5, 0.3);
    for (const s of [-1, 1]) { put(g, new THREE.Mesh(bx(0.4, 0.2, 0.05), headM), s * 0.9, 0.9, -5.02); put(g, new THREE.Mesh(bx(0.4, 0.2, 0.05), tailM), s * 0.9, 0.9, 5.02); }
  } else if (kind === 'truck') {
    put(g, new THREE.Mesh(bx(2.3, 1.8, 2), mat(pick([0x2d6a4f, 0xb5651d, 0x335c99]))), 0, 1.3, -2.7);
    put(g, new THREE.Mesh(bx(2.4, 2.4, 5.2), mat(pick([0xcdbf9a, 0x8a8f98, 0xb8504a]))), 0, 1.7, 1.2);
    for (const s of [-1, 1]) for (const z of [-2.7, 2.2, 3.4]) wheel(g, s * 1.1, 0.45, z, 0.45, 0.3);
    for (const s of [-1, 1]) { put(g, new THREE.Mesh(bx(0.3, 0.2, 0.05), headM), s * 0.8, 0.9, -3.72); put(g, new THREE.Mesh(bx(0.3, 0.2, 0.05), tailM), s * 0.8, 0.9, 3.82); }
  } else if (kind === 'rickshaw') { // traditional pedal rickshaw (traffic only)
    put(g, new THREE.Mesh(bx(0.9, 0.12, 1.5), mat(0x2b5aa8)), 0, 0.55, 0.3);
    const hood = put(g, new THREE.Mesh(bx(1.0, 0.9, 1.0), new THREE.MeshStandardMaterial({ map: carpetTex(), roughness: 0.8 })), 0, 1.15, 0.35); hood.rotation.x = -0.15;
    wheel(g, -0.5, 0.36, 0.7, 0.36, 0.08); wheel(g, 0.5, 0.36, 0.7, 0.36, 0.08); wheel(g, 0, 0.36, -0.95, 0.36, 0.08);
    const p = makePerson(pick([0x3a7d44, 0x9b3d3d, 0x335c99])); p.position.set(0, 0.55, -0.75); g.add(p);
  } else { // bike
    put(g, new THREE.Mesh(bx(0.35, 0.5, 1.2), mat(pick([0x222222, 0xaa2222, 0x2255aa]))), 0, 0.7, 0);
    wheel(g, 0, 0.32, -0.7, 0.32, 0.12); wheel(g, 0, 0.32, 0.7, 0.32, 0.12);
    const p = makePerson(pick([0x444466, 0x884444]), false); p.position.set(0, 0.65, 0.1); p.scale.setScalar(0.85); g.add(p);
  }
  g.userData = { w: K.w, l: K.l };
  return g;
}

export const OBS = {
  cone: { w: 0.6, l: 0.6, solid: true },
  cart: { w: 1.2, l: 2.0, solid: true },
  pothole: { w: 1.6, l: 1.6, solid: false },
  puddle: { w: 2.4, l: 2.4, solid: false },
};
function makeObstacle(kind) {
  const g = new THREE.Group();
  if (kind === 'cone') { put(g, new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 10), mat(0xff6a00)), 0, 0.35, 0); put(g, new THREE.Mesh(bx(0.5, 0.05, 0.5), mat(0x222222)), 0, 0.03, 0); }
  else if (kind === 'cart') { put(g, new THREE.Mesh(bx(1.1, 0.25, 1.9), mat(0x6b4a2b)), 0, 0.55, 0); put(g, new THREE.Mesh(bx(0.9, 0.7, 1.4), mat(pick([0xd9822b, 0x4fa36b, 0xcf4b4b]))), 0, 1.0, 0); wheel(g, -0.6, 0.3, 0.5, 0.3, 0.08); wheel(g, 0.6, 0.3, 0.5, 0.3, 0.08); }
  else if (kind === 'puddle') { const m = new THREE.Mesh(new THREE.CircleGeometry(1.2, 16), new THREE.MeshStandardMaterial({ color: 0x35536e, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.75 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.05; g.add(m); }
  else { const m = new THREE.Mesh(new THREE.CircleGeometry(0.8, 14), mat(0x15161a, { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; g.add(m); }
  return g;
}

export class Traffic {
  constructor(scene, diff, quality) {
    this.scene = scene; this.diff = diff;
    this.qm = { low: 0.6, medium: 0.85, high: 1 }[quality] ?? 0.85;
    this.list = []; this.pedTimer = 0; this.stats = { passedPeds: 0 }; this.rain = 0; this.honkCool = 0;
  }
  get target() { return Math.round(this.diff.vehicles * this.qm); }
  /** Fill the road with traffic ahead before the trip starts. */
  prime(pz) { for (let i = 0; i < this.target * 1.6; i++) if (this.list.length < this.target) this.spawnVehicle(pz, false, true); for (let i = 0; i < 5; i++) this.spawnObstacle(pz); }
  clear() { for (const e of this.list) this.scene.remove(e.mesh); this.list.length = 0; }
  lanePicked(dir, z, w, l) {
    const lanes = dir < 0 ? LANES_SAME : LANES_ONC;
    for (let t = 0; t < 6; t++) {
      const x = pick(lanes);
      if (!this.list.some((e) => Math.abs(e.x - x) < 2 && Math.abs(e.z - z) < (e.l + l) / 2 + 12)) return x;
    }
    return null;
  }
  spawnVehicle(pz, behind = false, near = false) {
    const kind = pick(['car', 'car', 'car', 'bus', 'truck', 'rickshaw', 'rickshaw', 'bike']);
    const K = KINDS[kind], onc = Math.random() < 0.38; const dir = onc ? 1 : -1;
    const z = pz + (behind ? rand(40, 70) : -(near ? rand(25, 200) : rand(150, 240)));
    const x = this.lanePicked(dir, z, K.w, K.l); if (x === null) return;
    const mesh = makeVehicle(kind); if (onc) mesh.rotation.y = Math.PI;
    mesh.position.set(x, 0, z); this.scene.add(mesh);
    const cruise = rand(K.v[0], K.v[1]) * this.diff.speedMul;
    this.list.push({ type: 'veh', kind, mesh, x, z, w: K.w, l: K.l, dir, cruise, speed: cruise });
  }
  spawnObstacle(pz) {
    const kind = pick(this.rain > 0.3 ? ['cone', 'cart', 'pothole', 'puddle', 'puddle', 'puddle'] : ['cone', 'cone', 'cart', 'pothole', 'pothole']); const O = OBS[kind];
    const z = pz - rand(120, 240); const x = pick([...LANES_SAME, ...LANES_SAME, ...LANES_ONC]) + rand(-0.8, 0.8);
    if (this.list.some((e) => Math.abs(e.x - x) < 2.5 && Math.abs(e.z - z) < 14)) return;
    const mesh = makeObstacle(kind); mesh.position.set(x, 0, z); this.scene.add(mesh);
    this.list.push({ type: 'obs', kind, mesh, x, z, w: O.w, l: O.l, solid: O.solid, speed: 0, dir: 0 });
  }
  spawnPed(pz) {
    const left = Math.random() < 0.5, z = pz - rand(60, 130);
    const mesh = makePerson(pick([0x2a6f4e, 0xb23a5a, 0x335c99, 0xd0a020, 0x6b4a8a])); mesh.scale.setScalar(1.15);
    const x0 = left ? -11.2 : 11.2; mesh.position.set(x0, 0.2, z); mesh.rotation.y = left ? -Math.PI / 2 : Math.PI / 2; this.scene.add(mesh);
    this.list.push({ type: 'ped', kind: 'ped', mesh, x: x0, z, w: 0.6, l: 0.6, vx: (left ? 1 : -1) * rand(1.1, 1.6), speed: 0, dir: 0, t: Math.random() * 6 });
  }
  /** Advance AI. player = {x,z,speed,yaw}. */
  update(dt, p) {
    this.honkCool -= dt; const n = this.list.filter((e) => e.type === 'veh').length, o = this.list.filter((e) => e.type === 'obs').length;
    if (n < this.target && Math.random() < 3 * dt) this.spawnVehicle(p.z);
    if (o < Math.round(this.diff.obstacles * this.qm) && Math.random() < 2 * dt) this.spawnObstacle(p.z);
    this.pedTimer += dt; if (this.pedTimer > 1 / Math.max(0.01, this.diff.ped * this.qm)) { this.pedTimer = 0; this.spawnPed(p.z); }
    const pvz = -p.speed * Math.cos(p.yaw);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i];
      if (e.type === 'veh') {
        let gap = 1e9, ls = e.cruise;
        for (const o2 of this.list) {
          if (o2 === e || (o2.type === 'obs' && !o2.solid) || Math.abs(o2.x - e.x) > (e.w + o2.w) / 2 + 0.3) continue;
          const d = (o2.z - e.z) * e.dir; if (d <= 0) continue;
          const g = d - (e.l + o2.l) / 2; if (g < gap) { gap = g; ls = Math.max(0, (o2.type === 'veh' ? o2.speed : 0)); }
        }
        if (Math.abs(p.x - e.x) < (e.w + 1.3) / 2 + 0.4) {
          const d = (p.z - e.z) * e.dir;
          if (d > 0) { const g = d - (e.l + 2.6) / 2; if (g < gap) { gap = g; ls = Math.max(0, pvz * e.dir); } }
        }
        e.lcCool = (e.lcCool || 0) - dt; if (e.targetX === undefined) e.targetX = e.x;
        if (Math.abs(e.targetX - e.x) < 0.05 && e.lcCool <= 0 && gap < 9 && e.cruise - ls > 1.5) this.tryLane(e, p);
        if (Math.abs(e.targetX - e.x) > 0.001) { const dx = clamp(e.targetX - e.x, -1.8 * dt, 1.8 * dt); e.x += dx; e.mesh.position.x = e.x; e.mesh.rotation.y = (e.dir > 0 ? Math.PI : 0) + e.dir * Math.sign(e.targetX - e.x) * 0.12; } else if (e.targetX !== undefined) e.mesh.rotation.y = e.dir > 0 ? Math.PI : 0;
        e.blockedT = gap < 3 && e.speed < 0.5 ? (e.blockedT || 0) + dt : Math.min(0, e.blockedT || 0);
        if (e.blockedT > 2.2 && this.honkCool <= 0) { audio.honkAt(Math.hypot(e.x - p.x, e.z - p.z), e.kind === 'bus' ? 'bus' : e.kind === 'bike' ? 'bike' : 'car'); e.blockedT = -Math.random() * 4; this.honkCool = 0.35; }
        let target = e.cruise;
        if (gap < 2.5 + e.speed * 1.2) target = gap < 2.2 ? 0 : clamp(ls + (gap - 2.5) * 0.8, 0, e.cruise);
        e.speed += clamp(target - e.speed, -9 * dt, 2.5 * dt);
        e.z += e.dir * e.speed * dt; e.mesh.position.z = e.z;
        if ((e.dir < 0 && e.z - p.z > 90) || (e.dir > 0 && e.z - p.z > 70)) this.remove(i);
      } else if (e.type === 'ped') {
        e.x += e.vx * dt; e.t += dt * 6; e.mesh.position.x = e.x; e.mesh.position.y = 0.2 + Math.abs(Math.sin(e.t)) * 0.05;
        if (Math.abs(e.x) > 11.6 && e.x * e.vx > 0 && Math.abs(e.x) > 11.3 && e.t > 8) this.remove(i);
        else if (e.z - p.z > 40) this.remove(i);
      } else if (e.z - p.z > 40) this.remove(i);
    }
  }
  /** try to move a slowed vehicle into a free adjacent lane */
  tryLane(e, p) {
    const lanes = e.dir < 0 ? LANES_SAME : LANES_ONC; let cur = lanes[0]; for (const l of lanes) if (Math.abs(l - e.x) < Math.abs(cur - e.x)) cur = l;
    const opts = lanes.filter((l) => Math.abs(Math.abs(l - cur) - 3) < 0.1); opts.sort(() => Math.random() - 0.5);
    for (const lane of opts) {
      const busy = this.list.some((o) => o !== e && !(o.type === 'obs' && !o.solid) && Math.abs(o.x - lane) < 2 && Math.abs(o.z - e.z) < (e.l + o.l) / 2 + 12) || (Math.abs(p.x - lane) < 2 && Math.abs(p.z - e.z) < e.l / 2 + 10);
      if (!busy) { e.targetX = lane; e.lcCool = 7; return; }
    }
    e.lcCool = 2;
  }
  remove(i) { const e = this.list[i]; this.scene.remove(e.mesh); this.list.splice(i, 1); }
  /** Collision against the player (3 circles along the heading). Returns list of hit events. */
  collide(p, cooldownOk) {
    const f = { x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) }, pts = [-1.1, 0, 1.1].map((k) => ({ x: p.x + f.x * k, z: p.z + f.z * k })), r = 0.62, hits = [];
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i]; if (Math.abs(e.z - p.z) > e.l / 2 + 4) continue;
      const hx = e.w / 2, hz = e.l / 2; let pushed = false;
      for (const c of pts) {
        const cx = clamp(c.x, e.x - hx, e.x + hx), cz = clamp(c.z, e.z - hz, e.z + hz);
        let dx = c.x - cx, dz = c.z - cz, d = Math.hypot(dx, dz);
        if (d >= r) continue;
        if (e.type === 'obs' && !e.solid) { hits.push({ e, kind: 'pothole', rel: p.speed }); this.remove(i); pushed = true; break; }
        if (d < 1e-4) { dx = c.x - e.x; dz = 0.0001; d = Math.hypot(dx, dz); }
        p.x += (dx / d) * (r - d); p.z += (dz / d) * (r - d);
        const evz = e.type === 'veh' ? e.dir * e.speed : 0, evx = e.type === 'ped' ? e.vx : 0;
        const rel = Math.hypot(-p.speed * Math.cos(p.yaw) * 1 - evz, p.speed * Math.sin(p.yaw) * -1 - evx);
        hits.push({ e, kind: e.type === 'ped' ? 'ped' : 'crash', rel });
        if (e.type === 'ped') { this.remove(i); } pushed = true; break;
      }
      if (pushed) continue;
    }
    return hits;
  }
}
