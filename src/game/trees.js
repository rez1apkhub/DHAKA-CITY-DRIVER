import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Realistic-looking (stylised, low-poly) Bangladeshi roadside trees. Every species is ONE merged,
// vertex-coloured mesh so a whole tree costs a single draw call.
const hash = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };

function paint(geo, hex, jitter = 0.08, topLight = 0.07) {
  if (geo.index) geo = geo.toNonIndexed(); // mergeGeometries needs all-indexed or all-non-indexed
  const base = new THREE.Color(hex), n = geo.attributes.position.count, arr = new Float32Array(n * 3);
  geo.computeBoundingBox(); const y0 = geo.boundingBox.min.y, h = Math.max(0.001, geo.boundingBox.max.y - y0), c = new THREE.Color();
  const pos = geo.attributes.position;
  for (let i = 0; i < n; i++) {
    const v = hash(pos.getX(i) * 3, pos.getY(i) * 3, pos.getZ(i) * 3), t = (pos.getY(i) - y0) / h;
    c.copy(base).offsetHSL((v - 0.5) * 0.03, 0, (v - 0.5) * jitter + (t - 0.5) * topLight); arr.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3)); return geo;
}
/** Organic foliage clump: icosahedron with position-hashed (crack-free) displacement. */
function blob(r, x, y, z, hex, sy = 0.75, detail = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + (hash(p.getX(i), p.getY(i), p.getZ(i)) - 0.5) * 0.38; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * sy, p.getZ(i) * k); }
  g.computeVertexNormals(); g.translate(x, y, z); return paint(g, hex, 0.16, 0.12);
}
function limb(x0, y0, z0, x1, y1, z1, r0, r1, hex = 0x5a4130) {
  const dir = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), len = dir.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, 6, 1); g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())); g.translate(x0, y0, z0);
  return paint(g, hex, 0.25, 0.05);
}
const GREENS = [0x2e6a2c, 0x3b7a33, 0x4f8d34, 0x2a5e2f, 0x5f9a3a];
const R = (a, b) => a + Math.random() * (b - a);

function rainTree() { // wide spreading canopy (rain tree / mahogany)
  const parts = [limb(0, 0, 0, 0.08, 3.6, 0, 0.26, 0.17), limb(0.05, 3.2, 0, 1.4, 4.9, 0.4, 0.13, 0.07), limb(0.05, 3.4, 0, -1.3, 5.0, -0.5, 0.13, 0.07), limb(0.05, 3.5, 0, 0.2, 5.3, 1.3, 0.11, 0.06)];
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + R(-0.3, 0.3), d = i < 3 ? R(0, 0.8) : R(1.3, 2.7); parts.push(blob(R(1.0, 1.7), Math.cos(a) * d, 5.0 + R(-0.2, 1.4), Math.sin(a) * d, GREENS[i % 5])); }
  return mergeGeometries(parts);
}
function flameTree() { // krishnachura: flat canopy with red-orange blossoms
  const parts = [limb(0, 0, 0, 0, 3.0, 0, 0.22, 0.15), limb(0, 2.6, 0, 1.6, 3.9, 0, 0.11, 0.06), limb(0, 2.7, 0, -1.5, 3.8, 0.7, 0.11, 0.06)];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = R(0.8, 2.8), flower = i % 3 === 0; parts.push(blob(R(0.9, 1.4), Math.cos(a) * d, 4.0 + R(-0.2, 0.7), Math.sin(a) * d, flower ? 0xd8402a : GREENS[i % 5], 0.55)); }
  parts.push(blob(1.3, 0, 4.4, 0, 0x3b7a33, 0.6)); return mergeGeometries(parts);
}
function palmTree() { // coconut / betel palm: slim curved trunk and drooping fronds
  const parts = []; let px = 0, py = 0;
  for (let i = 0; i < 6; i++) { const nx = (i + 1) * 0.13, ny = (i + 1) * 1.25; parts.push(limb(px, py, 0, nx, ny, 0, 0.17 - i * 0.012, 0.16 - i * 0.012, i % 2 ? 0x7a6a50 : 0x8a7a5c)); px = nx; py = ny; }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, g = new THREE.ConeGeometry(0.22, 3.3, 4, 1); g.scale(1, 1, 0.18); g.translate(0, 1.65, 0);
    g.rotateZ(-1.15 - R(0, 0.35)); g.rotateY(a); g.translate(px, py, 0); parts.push(paint(g, i % 2 ? 0x3f8a3a : 0x2f7432, 0.12, 0.1));
  }
  parts.push(blob(0.28, px, py - 0.2, 0, 0x6d5a2e, 1, 0)); return mergeGeometries(parts);
}
function mangoTree() { // dense round crown
  const parts = [limb(0, 0, 0, 0, 2.2, 0, 0.25, 0.18)];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i === 0 ? 0 : R(0.9, 1.7); parts.push(blob(R(1.0, 1.5), Math.cos(a) * d, 3.2 + R(-0.5, 1.3), Math.sin(a) * d, [0x2a5a2a, 0x336b30, 0x3f7a35][i % 3], 0.9)); }
  return mergeGeometries(parts);
}
function bushStrip() { // median planter: a row of shrubs (merged), 60 m long centred on z=0
  const parts = []; for (let z = -28; z <= 28; z += 4.5) { parts.push(blob(R(0.5, 0.75), R(-0.08, 0.08), 0.55, z + R(-0.6, 0.6), GREENS[Math.floor(R(0, 5))], 0.85, 1)); if (Math.random() < 0.4) parts.push(blob(0.3, 0.1, 0.7, z + 1.5, 0xc2386b, 0.8, 0)); }
  return mergeGeometries(parts);
}
let cache = null;
export function treeKit() {
  if (cache) return cache;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: false });
  cache = { mat, species: [rainTree(), rainTree(), flameTree(), palmTree(), mangoTree(), mangoTree()], bush: bushStrip() };
  return cache;
}
