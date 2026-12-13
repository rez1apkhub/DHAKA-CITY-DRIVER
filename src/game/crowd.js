import * as THREE from 'three';
import { WALK_EDGE, ROAD_HALF } from './constants.js';

// A busy street crowd drawn with GPU instancing (3 draw calls for ~150 people): walkers on both
// sidewalks, small chatting groups outside shops, and people in side streets / goli.
const PALETTE = [0x2a6f4e, 0xb23a5a, 0x335c99, 0xd0a020, 0x6b4a8a, 0xe8e8e8, 0x8a3b2a, 0x1f1f2b, 0x4aa3a3, 0xc96a2a];
const rnd = (a, b) => a + Math.random() * (b - a);

export class Crowd {
  constructor(scene, quality) {
    this.cap = { low: 70, medium: 130, high: 190 }[quality] || 130; this.baseN = Math.round(this.cap * 0.62);
    this.people = []; this.rain = 0; this.d = new THREE.Object3D(); this.col = new THREE.Color();
    const bodyG = new THREE.CapsuleGeometry(0.21, 0.95, 3, 8); bodyG.translate(0, 0.95, 0);
    const headG = new THREE.SphereGeometry(0.13, 8, 6), umbG = new THREE.ConeGeometry(0.62, 0.3, 10);
    const mk = (g, rough) => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: rough }), this.cap + 40); m.count = 0; m.frustumCulled = false; scene.add(m); return m; };
    this.body = mk(bodyG, 0.9); this.head = mk(headG, 0.8); this.umb = mk(umbG, 0.7);
    this.skin = [0xc68b5f, 0xa8714a, 0x8d5a3b, 0xd9a577];
  }
  make(o) { // o: {axis:'z'|'x', u, v, dir, speed, lo?, hi?, jid?}
    const p = { axis: 'z', dir: Math.random() < 0.5 ? 1 : -1, speed: rnd(0.8, 1.5), phase: Math.random() * 6, scale: rnd(0.92, 1.1), color: PALETTE[Math.floor(Math.random() * PALETTE.length)], skin: this.skin[Math.floor(Math.random() * 4)], alive: true, ...o };
    this.people.push(p); return p;
  }
  /** Spawn a person on a sidewalk around z. */
  spawnWalk(z) {
    const side = Math.random() < 0.5 ? -1 : 1, v = side * rnd(ROAD_HALF + 1.0, WALK_EDGE - 0.6), stand = Math.random() < 0.3;
    const p = this.make({ axis: 'z', u: z, v, speed: stand ? 0 : rnd(0.8, 1.5) });
    if (stand && Math.random() < 0.7) { for (let i = 0; i < 2; i++) this.make({ axis: 'z', u: z + rnd(-0.7, 0.7), v: v + rnd(-0.6, 0.6), speed: 0, dir: -p.dir }); } // chatting group
    return p;
  }
  /** people inside a side street (junction j: {k, z, sides:{-1:{type,hw},1:{...}}}) */
  populateJunction(j) {
    for (const s of [-1, 1]) { const side = j.sides[s]; if (!side) continue;
      const n = side.type === 'goli' ? 6 : 8;
      for (let i = 0; i < n; i++) { const edge = (Math.random() < 0.5 ? -1 : 1) * (side.hw - rnd(0.5, 1.2)), stand = Math.random() < 0.35;
        this.make({ axis: 'x', u: s * rnd(WALK_EDGE + 2, WALK_EDGE + 60), v: j.z + edge, speed: stand ? 0 : rnd(0.6, 1.3), lo: WALK_EDGE + 1.5, hi: WALK_EDGE + 66, sgn: s, jid: j.k, stand }); }
    }
  }
  removeJunction(k) { this.people = this.people.filter((p) => p.jid !== k); }
  prime(pz) { for (let i = 0; i < this.baseN; i++) this.spawnWalk(pz + rnd(-60, 160) * (Math.random() < 0.3 ? 1 : -1)); }
  pos(p) { return p.axis === 'z' ? [p.v, p.u] : [p.u, p.v]; }
  update(dt, pz, raining) {
    this.rain = raining;
    // recycle avenue walkers that fell behind / too far; keep population topped up
    let avenue = 0;
    for (let i = this.people.length - 1; i >= 0; i--) {
      const p = this.people[i];
      if (!p.alive) { this.people.splice(i, 1); continue; }
      if (p.jid === undefined) { avenue++; if (p.u - pz > 70 || pz - p.u > 230) { this.people.splice(i, 1); continue; } }
      if (p.speed > 0) { p.phase += dt * p.speed * 5; if (p.axis === 'z') p.u += p.dir * p.speed * dt; else { p.u += p.dir * p.speed * dt * p.sgn; const a = Math.abs(p.u); if (a < p.lo) { p.dir *= -1; p.u = p.sgn * p.lo; } else if (a > p.hi) { p.dir *= -1; p.u = p.sgn * p.hi; } } }
    }
    const want = this.baseN; for (let n = avenue; n < want; n++) this.spawnWalk(pz - rnd(40, 200));
    if (this.people.length > this.cap + 40) this.people.length = this.cap + 40;
    const d = this.d, n = this.people.length; this.body.count = this.head.count = n; let u = 0;
    for (let i = 0; i < n; i++) {
      const p = this.people[i], [x, z] = this.pos(p), moving = p.speed > 0, bob = moving ? Math.abs(Math.sin(p.phase)) * 0.05 : 0;
      const yaw = p.axis === 'z' ? (p.dir > 0 ? Math.PI : 0) : (p.dir * p.sgn > 0 ? -Math.PI / 2 : Math.PI / 2);
      d.position.set(x, 0.22 + bob, z); d.rotation.set(0, yaw, moving ? Math.sin(p.phase) * 0.05 : 0); d.scale.setScalar(p.scale); d.updateMatrix();
      this.body.setMatrixAt(i, d.matrix); this.col.setHex(p.color); this.body.setColorAt(i, this.col);
      d.position.y = 0.22 + bob + 1.77 * p.scale; d.rotation.z = 0; d.scale.setScalar(p.scale); d.updateMatrix(); this.head.setMatrixAt(i, d.matrix); this.col.setHex(p.skin); this.head.setColorAt(i, this.col);
      if (raining > 0.2 && i % 2 === 0) { d.position.y = 0.22 + bob + 2.15 * p.scale; d.updateMatrix(); this.umb.setMatrixAt(u, d.matrix); this.col.setHex(PALETTE[(i * 3) % PALETTE.length]); this.umb.setColorAt(u, this.col); u++; }
    }
    this.umb.count = u; for (const m of [this.body, this.head, this.umb]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  /** how many people are within r metres (for crowd noise level) */
  near(px, pz, r = 18) { let c = 0; for (const p of this.people) { const [x, z] = this.pos(p); if (Math.abs(x - px) < r && Math.abs(z - pz) < r) c++; } return c; }
  /** player runs into someone? returns hits and removes them (they "jump away"). */
  collide(px, pz, r = 0.85) {
    const hits = [];
    for (const p of this.people) { const [x, z] = this.pos(p); if (Math.abs(x - px) < r && Math.abs(z - pz) < r && Math.hypot(x - px, z - pz) < r) { p.alive = false; hits.push(p); } }
    return hits;
  }
}
