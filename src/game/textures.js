import * as THREE from 'three';
// Procedural canvas textures (cached) - keeps the project free of binary asset dependencies.
const cache = {};
export function canvasTex(key, w, h, draw, opts = {}) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  cache[key] = t; return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

/** Asphalt road, 18 m wide x 24 m long per tile. Lanes: 6 x 3 m, double yellow median line. */
export const roadTex = () => canvasTex('road', 512, 512, (g, w, h) => {
  g.fillStyle = '#3a3c40'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd(0, 255) > 128 ? 255 : 0},${rnd(0, 255) > 128 ? 255 : 0},0,0.03)`; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
  for (let i = 0; i < 2500; i++) { const v = rnd(40, 90) | 0; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
  const X = (m) => ((m + 9) / 18) * w;
  g.fillStyle = '#e8e8e8';
  g.fillRect(X(-8.9), 0, 6, h); g.fillRect(X(8.9) - 6, 0, 6, h);
  for (const m of [-6, -3, 3, 6]) for (let y = 0; y < h; y += 128) g.fillRect(X(m) - 2.5, y, 5, 64);
  g.fillStyle = '#f2c230'; g.fillRect(X(-0.18) - 2, 0, 4, h); g.fillRect(X(0.18) - 2, 0, 4, h);
}, { repeat: true });

export const zebraTex = () => canvasTex('zebra', 256, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(240,240,240,0.92)';
  for (let x = 6; x < w; x += 28) g.fillRect(x, 0, 14, h);
});

export const seatTex = () => canvasTex('seat', 128, 128, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3;
  for (let i = -h; i < w + h; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); }
});

export const fringeTex = () => canvasTex('fringe', 256, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, 10);
  for (let x = 2; x < w; x += 5) { g.fillRect(x, 8, 3, rnd(30, 56)); }
});

export const carpetTex = () => canvasTex('carpet', 128, 128, (g, w, h) => {
  g.fillStyle = '#e83a6b'; g.fillRect(0, 0, w, h);
  const cols = ['#ffd23f', '#2bb673', '#1b6fd1', '#ff7b2e', '#7a2ea8'];
  for (let i = 0; i < 40; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(6, 16), 0, 7); g.fill(); }
  g.strokeStyle = '#ffe9a8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
});

export const flagTex = () => canvasTex('flag', 128, 80, (g, w, h) => {
  g.fillStyle = '#006a4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f42a41'; g.beginPath(); g.arc(w * 0.45, h / 2, h * 0.3, 0, 7); g.fill();
});

/** Window facade, colour index decides the wall tint; the matching emissive map lights random windows at night. */
const WALLS = ['#c9b79c', '#b8c4cf', '#d8a47f', '#9fb59a', '#cfc8bd', '#b39ca0'];
export const facadeTex = (i) => canvasTex('fac' + i, 128, 256, (g, w, h) => {
  g.fillStyle = WALLS[i % WALLS.length]; g.fillRect(0, 0, w, h);
  for (let n = 0; n < 400; n++) { g.fillStyle = `rgba(0,0,0,${rnd(0.02, 0.07)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 8), rnd(2, 8)); }
  g.fillStyle = '#2d3a4a';
  for (let y = 12; y < h - 10; y += 28) for (let x = 10; x < w - 10; x += 30) { g.fillRect(x, y, 18, 16); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x, y, 18, 4); g.fillStyle = '#2d3a4a'; }
});
export const facadeLit = (i) => canvasTex('lit' + i, 128, 256, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let y = 12; y < h - 10; y += 28) for (let x = 10; x < w - 10; x += 30) if (Math.random() < 0.5) { g.fillStyle = Math.random() < 0.7 ? '#ffd88a' : '#bfe3ff'; g.fillRect(x, y, 18, 16); }
});

const SIGNS = [['HOTEL DHAKA', '#a3121f'], ['PHARMACY', '#0b7a3e'], ['MOBILE BAZAR', '#1b4fd1'], ['SWEETS & BAKERY', '#c26a00'], ['BOOK STORE', '#5a2a8c'], ['FAST FOOD', '#d4a017']];
export const signTex = (i) => canvasTex('sign' + i, 256, 64, (g, w, h) => {
  const [t, c] = SIGNS[i % SIGNS.length];
  g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#fff'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 2);
});
export const SIGN_COUNT = SIGNS.length;

/** Banner for pickup / drop-off gantries. */
export function bannerTex(title, sub, color) {
  return canvasTex('banner' + title + sub, 512, 128, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 30px sans-serif'; g.fillText(title, w / 2, 40); g.font = 'bold 44px sans-serif'; g.fillText(sub, w / 2, 88);
  });
}
