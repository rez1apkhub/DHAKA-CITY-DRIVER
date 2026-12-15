import * as THREE from 'three';
import { CUSTOMS } from '../data/vehicleData.js';
import { seatTex, fringeTex, carpetTex, flagTex } from './textures.js';

// Battery-powered Bangladeshi three-wheeler ("easy bike"), built from primitives and modelled on the
// supplied reference: blue frame, floral/fringed roof, orange quilted bench, windshield, headlight,
// yellow suspension springs, silver-wrapped bumper guards. Front of the vehicle points to -Z.
const geoCache = {};
const geo = (k, f) => (geoCache[k] ??= f());
const box = (w, h, d) => geo(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (r, h, s = 12) => geo(`c${r}_${h}_${s}`, () => new THREE.CylinderGeometry(r, r, h, s));
const sph = (r) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 12, 8));
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1, ...o });

export function makePerson(shirt = 0x2a6f4e, legs = true) {
  // Reusable low-poly human with more natural proportions, layered clothing and articulated limbs.
  const g = new THREE.Group();
  const skin = std(0xb97850, { roughness: 0.9 });
  const cloth = std(shirt, { roughness: 0.94 });
  const trouser = std(0x292d35, { roughness: 0.98 });
  const shoeMat = std(0x211d1a, { roughness: 0.95 });
  const hairMat = std(0x171311, { roughness: 1 });
  const add = (parent, mesh, x, y, z) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  // Torso and neck
  const torso = add(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.34, 5, 12), cloth), 0, 0.72, 0);
  torso.scale.set(1.0, 1.04, 0.78);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 10), skin), 0, 0.98, 0);
  // Collar and shirt hem provide a little garment structure.
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.055, 0.13), std(0xd9d1c2)), 0, 0.91, -0.02);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.035, 0.12), cloth), 0, 0.49, 0);
  // Head, ears, nose, eyes and hair. Face points toward -Z.
  const head = add(g, new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 14), skin), 0, 1.13, -0.015);
  head.scale.set(0.94, 1.12, 0.92);
  const hair = add(g, new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), hairMat), 0, 1.19, 0.015);
  hair.scale.set(1.02, 0.62, 1.0);
  add(g, new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), skin), -0.12, 1.12, 0);
  add(g, new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), skin), 0.12, 1.12, 0);
  add(g, new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), skin), 0, 1.115, -0.119);
  for (const x of [-0.045, 0.045]) add(g, new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), std(0x181513)), x, 1.145, -0.108);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(.055,.009,.012), std(0x784b3c)),0,1.075,-.123);
  for(const x of [-.045,.045]) add(g,new THREE.Mesh(new THREE.BoxGeometry(.035,.009,.012),hairMat),x,1.166,-.115);
  add(g,new THREE.Mesh(new THREE.BoxGeometry(.075,.09,.012),cloth),.09,.77,-.135);
  // Articulated arms with sleeves, forearms and hands.
  const arms = [], legsOut = [];
  for (const x of [-0.205, 0.205]) {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.86, 0); g.add(pivot);
    const upper = add(pivot, new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.2, 4, 8), cloth), 0, -0.14, 0);
    const fore = add(pivot, new THREE.Mesh(new THREE.CapsuleGeometry(0.043, 0.16, 4, 8), skin), 0, -0.34, -0.005);
    add(pivot, new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), skin), 0, -0.445, -0.015);
    arms.push(pivot);
  }
  if (legs) for (const x of [-0.078, 0.078]) {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.48, 0.015); g.add(pivot);
    add(pivot, new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.27, 4, 8), trouser), 0, -0.17, 0);
    add(pivot, new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.22), shoeMat), 0, -0.35, -0.045);
    legsOut.push(pivot);
  }
  g.userData.walkParts = { arms, legs: legsOut, torso };
  return g;
}

export function buildRickshaw() {
  const root = new THREE.Group();
  const m = {
    body: std(0x1236b8, { metalness: 0.35, roughness: 0.35 }),
    seat: std(0xe0701f, { map: seatTex(), roughness: 0.7 }),
    fringe: std(0x8cf03a, { map: fringeTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    roofTop: std(0x14215a, { roughness: 0.6 }),
    chrome: std(0xcfd6dc, { metalness: 0.7, roughness: 0.35 }),
    black: std(0x111111, { roughness: 0.9 }),
    glass: std(0xdff5ff, { transparent: true, opacity: 0.055, roughness: 0.015, metalness: 0, depthWrite: false, side: THREE.DoubleSide }),
    spring: std(0xf2c230, { metalness: 0.4 }),
    lamp: std(0xfff3c0, { emissive: 0xffe9a0, emissiveIntensity: 0.4 }),
  };
  const add = (parent, mesh, x = 0, y = 0, z = 0) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const part = (g, mat) => new THREE.Mesh(g, mat);

  // chassis + floor
  add(root, part(box(1.1, 0.1, 1.75), m.body), 0, 0.42, 0.35);
  add(root, part(box(0.7, 0.08, 0.7), m.body), 0, 0.38, -0.75);
  add(root, part(box(0.62, 0.5, 0.1), m.body), 0, 0.68, -1.05);
  add(root, part(cyl(0.05, 0.02, 12), std(0xe8c14a, { metalness: 0.8 })), 0, 0.72, -1.11).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    add(root, part(box(0.05, 0.05, 1.9), m.body), s * 0.55, 0.58, 0.3);
    add(root, part(box(0.05, 0.05, 2.0), m.body), s * 0.55, 1.45, 0.2);
    add(root, part(box(0.05, 1.3, 0.05), m.body), s * 0.55, 1.2, 1.1);
    add(root, part(box(0.05, 1.3, 0.05), m.body), s * 0.55, 1.2, 0.25);
    const ap = add(root, part(box(0.05, 1.35, 0.05), m.body), s * 0.5, 1.2, -0.8); ap.rotation.x = 0.25;
    add(root, part(box(0.04, 0.38, 0.9), m.chrome), s * 0.58, 0.64, 0.45);
  }
  // Traditional painted rear panel and ornamental floral medallions.
  const painted=add(root,part(box(1.04,.48,.045),std(0x167448)),0,.94,1.16);
  for(let i=0;i<7;i++){const x=-.42+i*.14;const flower=add(root,part(cyl(.055,.018,10),std(i%2?0xffd13c:0xf54c66)),x,.94,1.19);flower.rotation.x=Math.PI/2;}
  for(const y of [.73,1.15])add(root,part(box(1.04,.035,.05),std(0xe9bd35)),0,y,1.19);
  // rear wall rails
  add(root, part(box(1.1, 0.05, 0.05), m.body), 0, 1.0, 1.12); add(root, part(box(1.1, 0.05, 0.05), m.body), 0, 1.45, 1.12);
  // roof (layered) + fringe + flowers + carpet
  add(root, part(box(1.32, 0.05, 2.15), m.body), 0, 1.9, 0.12);
  add(root, part(box(1.2, 0.07, 2.0), m.roofTop), 0, 1.95, 0.12);
  // Keep the front roof edge clean: no green hanging fringe across the windscreen.
  for (const s of [-1, 1]) { const sf = add(root, part(new THREE.PlaneGeometry(2.1, 0.2), m.fringe), s * 0.67, 1.78, 0.12); sf.rotation.y = Math.PI / 2; }
  const flowerCols = [0xe8202a, 0xffd23a, 0xff5fa8, 0xe8202a, 0xffd23a, 0xff5fa8, 0xe8202a];
  flowerCols.forEach((c, i) => {
    const f = add(root, part(cyl(0.085, 0.03, 10), std(c)), -0.5 + i * 0.167, 2.0, -0.9 + (i % 2) * 0.1);
    add(f, part(cyl(0.035, 0.04, 8), std(i % 2 ? 0xe8202a : 0xffd23a)), 0, 0.02, 0);
  });
  const carpet = add(root, part(new THREE.PlaneGeometry(0.75, 1.1), std(0xffffff, { map: carpetTex(), side: THREE.DoubleSide })), -0.38, 2.0, 0.55);
  carpet.rotation.x = -Math.PI / 2; carpet.rotation.z = 0.2;
  const carpetSide = add(root, part(new THREE.PlaneGeometry(0.5, 0.9), std(0xffffff, { map: carpetTex(), side: THREE.DoubleSide })), -0.7, 1.62, 0.55);
  carpetSide.rotation.y = Math.PI / 2;
  // bench
  add(root, part(box(1.0, 0.14, 0.55), m.seat), 0, 0.64, 0.58);
  add(root, part(box(1.0, 0.55, 0.1), m.seat), 0, 0.98, 0.88);
  for (const s of [-1, 1]) add(root, part(box(0.04, 0.4, 0.5), m.body), s * 0.52, 0.85, 0.62);
  // front: windshield, grab rail, driver seat
  const ws = add(root, part(box(1.02, 0.78, 0.015), m.glass), 0, 1.38, -0.9); ws.rotation.x = 0.3; ws.renderOrder = 2;
  add(root, part(cyl(0.018, 1.4, 8), m.chrome), 0.05, 1.1, -0.1);
  add(root, part(box(0.46, 0.1, 0.36), m.black), 0, 0.6, -0.4);
  const driver = makePerson(0x3b4b6b, false); driver.position.set(0, 0.62, -0.38); driver.scale.setScalar(0.95); root.add(driver);
  const passenger = makePerson(0xb23a5a, false); passenger.position.set(0, 0.7, 0.55); passenger.scale.setScalar(0.95); passenger.visible = false; root.add(passenger);
  // side mirror, tail lights
  add(root, part(cyl(0.012, 0.3, 6), m.black), 0.55, 1.15, -0.85);
  add(root, part(box(0.14, 0.09, 0.02), m.chrome), 0.58, 1.3, -0.85);
  for (const s of [-1, 1]) add(root, part(box(0.1, 0.08, 0.03), std(0xff1a1a, { emissive: 0xff0000, emissiveIntensity: 0.8 })), s * 0.5, 0.58, 1.27);

  // steering assembly (rotates around Y at the front)
  const pivot = new THREE.Group(); pivot.position.set(0, 0, -1.1); root.add(pivot);
  const mkWheel = (r, w) => {
    const g = new THREE.Group();
    const tire = part(cyl(r, w, 18), std(0x121212, { roughness: 0.95 })); tire.rotation.z = Math.PI / 2; g.add(tire);
    const hub = part(cyl(r * 0.62, w + 0.01, 14), m.chrome); hub.rotation.z = Math.PI / 2; g.add(hub);
    const cap = part(cyl(r * 0.2, w + 0.04, 8), m.black); cap.rotation.z = Math.PI / 2; g.add(cap);
    for (let i = 0; i < 6; i++) { const sp = part(box(w + 0.015, r * 1.0, 0.02), m.chrome); sp.rotation.x = (i * Math.PI) / 6; g.add(sp); }
    return g;
  };
  const wf = mkWheel(0.3, 0.13); wf.position.set(0, 0.3, -0.05); pivot.add(wf);
  const caliper = add(wf, part(box(0.05, 0.14, 0.1), std(0xdd1111)), 0.08, 0.18, 0);
  const fender = new THREE.Mesh(geo('fender', () => new THREE.TorusGeometry(0.35, 0.025, 6, 18, Math.PI)), m.chrome); fender.rotation.y = Math.PI / 2; add(pivot, fender, 0, 0.3, -0.05);
  const springs = [];
  for (const s of [-1, 1]) {
    const sp = add(pivot, part(cyl(0.035, 0.45, 8), m.spring), s * 0.11, 0.55, -0.02); springs.push(sp);
    add(pivot, part(cyl(0.02, 0.5, 6), m.chrome), s * 0.11, 0.5, -0.02);
  }
  add(pivot, part(box(0.3, 0.05, 0.1), m.black), 0, 0.78, -0.02);
  const column = add(pivot, part(cyl(0.025, 0.55, 8), m.black), 0, 0.98, 0.14); column.rotation.x = 0.35;
  const hb = add(pivot, part(cyl(0.02, 0.78, 8), m.black), 0, 1.22, 0.28); hb.rotation.z = Math.PI / 2;
  const grips = [-1, 1].map((s) => add(pivot, part(cyl(0.028, 0.12, 8), std(0x111111)), s * 0.34, 1.22, 0.28));
  grips.forEach((g) => (g.rotation.z = Math.PI / 2));
  add(pivot, part(box(0.16, 0.1, 0.08), std(0x0a0a0a, { emissive: 0x22cc66, emissiveIntensity: 0.25 })), 0, 1.3, 0.22);
  const head = add(pivot, part(sph(0.11), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.6, roughness: 0.25, emissive: 0xffe9a0, emissiveIntensity: 0.3 })), 0, 0.95, -0.12);
  head.scale.set(1, 1, 0.8);
  // rear wheels
  const wl = mkWheel(0.3, 0.14); wl.position.set(-0.62, 0.3, 0.85); root.add(wl);
  const wr = mkWheel(0.3, 0.14); wr.position.set(0.62, 0.3, 0.85); root.add(wr);
  add(root, part(box(1.2, 0.05, 0.05), m.black), 0, 0.3, 0.85);
  // bumper guards (silver-wrapped)
  const bumper = new THREE.Group(); root.add(bumper);
  add(bumper, part(cyl(0.05, 1.0, 10), m.chrome), 0, 0.55, -1.22).rotation.z = Math.PI / 2;
  add(bumper, part(cyl(0.05, 1.0, 10), m.chrome), 0, 0.72, -1.2).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) add(bumper, part(cyl(0.05, 0.55, 10), m.chrome), s * 0.5, 0.6, -0.95).rotation.x = Math.PI / 2;
  // headlight beam
  const spot = new THREE.SpotLight(0xfff0c8, 0, 45, 0.55, 0.5, 1.4); spot.position.set(0, 0.95, -1.25);
  const tgt = new THREE.Object3D(); tgt.position.set(0, 0.2, -16); root.add(tgt); spot.target = tgt; root.add(spot);

  // --- optional parts (upgrades / accessories) ---
  const acc = {};
  acc.flowers = new THREE.Group();
  for (let i = 0; i < 9; i++) { const f = add(acc.flowers, part(cyl(0.07, 0.03, 8), std([0xe8202a, 0xffd23a, 0xff5fa8][i % 3])), -0.55 + i * 0.1375, 0.9 + (i % 2) * 0.06, -1.26); f.rotation.x = Math.PI / 2; }
  acc.flag = new THREE.Group();
  add(acc.flag, part(cyl(0.012, 0.8, 6), m.chrome), 0.5, 2.4, -0.85);
  add(acc.flag, part(new THREE.PlaneGeometry(0.42, 0.26), std(0xffffff, { map: flagTex(), side: THREE.DoubleSide })), 0.72, 2.66, -0.85);
  acc.tassels = new THREE.Group();
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) add(acc.tassels, part(box(0.03, 0.2, 0.03), std(0xff5fa8)), s * 0.68, 1.62, -0.85 + i * 0.17);
  acc.fairy = new THREE.Group();
  const fcols = [0xff4040, 0xffd23a, 0x40ff80, 0x40a0ff];
  for (let i = 0; i < 14; i++) add(acc.fairy, part(sph(0.025), std(0x000000, { emissive: fcols[i % 4], emissiveIntensity: 1.2 })), -0.62 + (i % 7) * 0.2, 1.7, i < 7 ? -0.98 : 1.18);
  for (const k of ['flowers', 'flag', 'tassels', 'fairy']) { acc[k].visible = false; root.add(acc[k]); }
  const sideLamps = new THREE.Group();
  for (const s of [-1, 1]) add(sideLamps, part(box(0.1, 0.08, 0.06), m.lamp), s * 0.52, 0.76, -1.24);
  sideLamps.visible = false; root.add(sideLamps);
  const stripes = new THREE.Group();
  for (const s of [-1, 1]) add(stripes, part(box(0.02, 0.04, 1.6), std(0x000000, { emissive: 0x22d3ee, emissiveIntensity: 1 })), s * 0.56, 0.5, 0.3);
  stripes.visible = false; root.add(stripes);
  const battLED = new THREE.Group();
  for (const s of [-1, 1]) add(battLED, part(box(0.03, 0.05, 0.5), std(0x000000, { emissive: 0x22ff66, emissiveIntensity: 1 })), s * 0.56, 0.34, 0.5);
  battLED.visible = false; root.add(battLED);

  const model = {
    group: root, pivot, wheels: { front: wf, rl: wl, rr: wr }, driver, passenger, windshield: ws, pivot, steeringGrips: grips, spot, headMat: head.material, mats: m, acc, sideLamps, stripes, battLED, caliper, springs, grips,
    /** Apply saved upgrades + customisation to the 3D model (visible effects). */
    apply(data) {
      const c = data.custom, u = data.upgrades;
      m.body.color.setHex(CUSTOMS.body.items.find((i) => i.id === c.body).color);
      m.seat.color.setHex(CUSTOMS.seat.items.find((i) => i.id === c.seat).color);
      m.fringe.color.setHex(CUSTOMS.roof.items.find((i) => i.id === c.roof).color);
      for (const k of ['flowers', 'flag', 'tassels', 'fairy']) acc[k].visible = c.acc.includes(k);
      const ch = c.acc.includes('chrome');
      m.chrome.color.setHex(ch ? 0xffffff : 0xcfd6dc); m.chrome.metalness = ch ? 1 : 0.7; m.chrome.roughness = ch ? 0.08 : 0.35;
      spot.intensity = 0; model.lightLevel = u.lighting;
      sideLamps.visible = u.lighting >= 3; stripes.visible = u.speed >= 3; battLED.visible = u.battery >= 3;
      caliper.visible = u.brake >= 2;
      grips.forEach((g) => g.material.color.setHex(u.steering >= 3 ? 0xc99a14 : 0x111111));
      springs.forEach((s) => { s.scale.set(1 + 0.18 * u.suspension, 1, 1 + 0.18 * u.suspension); s.material.color.setHex(u.suspension >= 3 ? 0xff4a2a : 0xf2c230); });
    },
    /** Headlight on/off. Brightness depends on the lighting upgrade. */
    setLights(night) { spot.intensity = night ? 2.5 + (model.lightLevel || 0) * 1.6 : 0; head.material.emissiveIntensity = night ? 1.2 + (model.lightLevel || 0) * 0.3 : 0.3; },
  };
  return model;
}
