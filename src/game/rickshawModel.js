import {contactShadow} from './visual44.js';
import * as THREE from 'three';
import { CUSTOMS } from '../data/vehicleData.js';
import { seatTex, fringeTex, carpetTex, flagTex, canvasTex } from './textures.js';

// Battery-powered Bangladeshi three-wheeler ("easy bike"), built from primitives and modelled on the
// supplied reference: blue frame, floral/fringed roof, orange quilted bench, windshield, headlight,
// yellow suspension springs, silver-wrapped bumper guards. Front of the vehicle points to -Z.
const geoCache = {};
const geo = (k, f) => (geoCache[k] ??= f());
const box = (w, h, d) => geo(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (r, h, s = 12) => geo(`c${r}_${h}_${s}`, () => new THREE.CylinderGeometry(r, r, h, s));
const sph = (r) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 12, 8));
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1, ...o });

// Shared low-cost anatomical pieces; individual figures retain independent limb pivots.
const personMats=new Map();
const personMat=color=>{if(!personMats.has(color))personMats.set(color,new THREE.MeshStandardMaterial({color,roughness:.88}));return personMats.get(color);};
export function makePerson(shirt=0x2a6f4e,legs=true){
 const g=new THREE.Group(),skin=personMat([0xb87953,0x9a6342,0xc38e68,0xa56f4a][Math.abs(shirt)%4]),cloth=personMat(shirt),trouser=personMat([0x292e37,0x43505b,0x504339][shirt%3]),hair=personMat(0x211a17),shoe=personMat(0x25211d);
 const mesh=(parent,geometry,material,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;};
 const oval=(parent,material,x,y,z,sx,sy,sz)=>mesh(parent,sph(1),material,x,y,z,sx,sy,sz);
 const tapered=(parent,material,x,y,z,top,bottom,len)=>mesh(parent,geo('human-taper-'+top+'-'+bottom+'-'+len,()=>new THREE.CylinderGeometry(top,bottom,len,9)),material,x,y,z);
 const legsOut=[],arms=[],knees=[],elbows=[];
 const torso=oval(g,cloth,0,.73,0,.172,.232,.102);torso.name='anatomical torso';
 oval(g,cloth,0,.85,.005,.208,.095,.107);
 oval(g,trouser,0,.49,.019,.145,.08,.102);
 tapered(g,skin,0,.966,0,.051,.061,.10);
 // Face silhouette, jaw, ears, nose and eye details.
 oval(g,skin,0,1.092,-.009,.098,.136,.094);
 oval(g,skin,0,1.035,-.021,.082,.071,.074);
 oval(g,hair,0,1.172,.009,.104,.065,.099);
 const longer=shirt%5===0;if(longer)oval(g,hair,0,1.075,.058,.104,.135,.061);
 for(const side of [-1,1]){
  oval(g,skin,side*.099,1.09,0,.018,.032,.019);
  oval(g,personMat(0xe2d7cc),side*.038,1.113,-.092,.019,.009,.009);
  oval(g,hair,side*.038,1.113,-.100,.008,.009,.006);
  const brow=oval(g,hair,side*.038,1.132,-.089,.022,.005,.005);brow.rotation.z=side*.10;
 }
 oval(g,skin,0,1.087,-.103,.016,.024,.025);
 oval(g,personMat(0x815044),0,1.052,-.090,.025,.004,.010);
 if(shirt%4===1)oval(g,hair,0,1.061,-.091,.031,.008,.009);
 mesh(g,box(.034,.32,.008),personMat(0xddd4be),0,.73,-.105);
 for(let j=0;j<3;j++)oval(g,personMat(0x6c6760),0,.83-j*.092,-.113,.009,.009,.005);
 if(shirt%3===0)mesh(g,box(.065,.065,.008),cloth,.085,.78,-.100);
 for(const side of [-1,1]){
  const upper=new THREE.Group();upper.position.set(side*.198,.855,0);g.add(upper);arms.push(upper);upper.rotation.z=side*.07;
  oval(upper,cloth,0,-.052,0,.068,.10,.065);
  tapered(upper,cloth,0,-.13,0,.060,.048,.15);
  const elbow=new THREE.Group();elbow.position.set(0,-.205,0);upper.add(elbow);elbows.push(elbow);elbow.rotation.x=-.16;
  oval(elbow,skin,0,-.073,0,.043,.10,.044);
  oval(elbow,skin,0,-.176,-.006,.035,.055,.025);
  oval(elbow,skin,-side*.031,-.16,-.012,.013,.028,.014);
  if(legs){
   const hip=new THREE.Group();hip.position.set(side*.081,.49,.015);g.add(hip);legsOut.push(hip);
   tapered(hip,trouser,0,-.112,0,.076,.055,.23);
   const knee=new THREE.Group();knee.position.set(0,-.225,0);hip.add(knee);knees.push(knee);
   tapered(knee,trouser,0,-.095,0,.055,.041,.19);
   oval(knee,shoe,0,-.222,-.043,.059,.038,.095);
  }else{
   // Seated legs are bent rather than missing beneath the seat.
   const thigh=oval(g,trouser,side*.08,.47,-.11,.074,.065,.155);
   oval(g,trouser,side*.08,.33,-.23,.048,.16,.051);
  }
 }
 g.userData.walkParts={arms,legs:legsOut,torso,knees,elbows};return g;
}

export function buildRickshaw() {
  const root = new THREE.Group();root.add(contactShadow(1.4,2.6));
  const m = {
    body: std(0x1236b8, { metalness: 0.35, roughness: 0.35 }),
    seat: std(0xe0701f, { map: seatTex(), roughness: 0.7 }),
    fringe: std(0x8cf03a, { map: fringeTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    roofTop: std(0x75c932, { roughness: 0.6 }),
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
    add(root,part(box(.065,.44,1.22),std(0xf1f3ef,{metalness:.3})),s*.57,.53,.4);
    add(root,part(box(.045,.095,1.24),m.body),s*.62,.77,.4);
    for(const z of [.05,.7]){const strap=add(root,new THREE.Mesh(new THREE.TorusGeometry(.068,.014,8,16),m.spring),s*.41,1.7,z);strap.rotation.y=Math.PI/2;}
  }
  // Traditional painted rear panel and ornamental floral medallions.
  const art=canvasTex('rickshaw-art44',512,256,(c,w,h)=>{
   c.fillStyle='#146b55';c.fillRect(0,0,w,h);c.strokeStyle='#eec655';c.lineWidth=8;c.strokeRect(12,12,w-24,h-24);
   for(let i=0;i<5;i++){const x=64+i*96;for(let k=0;k<8;k++){const a=k*Math.PI/4;c.fillStyle=k%2?'#ec923f':'#e84a66';c.beginPath();c.ellipse(x+Math.cos(a)*23,128+Math.sin(a)*23,22,10,a,0,Math.PI*2);c.fill();}c.fillStyle='#ffdc65';c.beginPath();c.arc(x,128,12,0,Math.PI*2);c.fill();}
   c.fillStyle='#ffdf77';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText('ঢাকা • সিটি রাইড',w/2,225);
  });
  const painted=add(root,part(box(1.04,.48,.045),std(0xffffff,{map:art,roughness:.57})),0,.94,1.16);
  
  for(const y of [.73,1.15])add(root,part(box(1.04,.035,.05),std(0xe9bd35)),0,y,1.19);
  // rear wall rails
  add(root, part(box(1.1, 0.05, 0.05), m.body), 0, 1.0, 1.12); add(root, part(box(1.1, 0.05, 0.05), m.body), 0, 1.45, 1.12);
  // roof (layered) + fringe + flowers + carpet
  add(root, part(box(1.32, 0.05, 2.15), m.body), 0, 1.9, 0.12);
  add(root, part(box(1.2, 0.07, 2.0), m.roofTop), 0, 1.95, 0.12);
  const canopy=add(root,part(box(1.18,.025,1.96),std(0xffffff,{map:carpetTex(),roughness:.8})),0,2.0,.12);
  for(const side of [-1,1]){const f=add(root,new THREE.Mesh(new THREE.PlaneGeometry(2.0,.16),m.fringe),side*.65,1.85,.12);f.rotation.y=Math.PI/2;}
  const rearFringe=add(root,new THREE.Mesh(new THREE.PlaneGeometry(1.27,.16),m.fringe),0,1.85,1.19);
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
      sideLamps.visible = u.lighting >= 3; stripes.visible = u.speed >= 3 || data.career?.active==="premium"; battLED.visible = u.battery >= 3 || data.career?.active==="premium";
      caliper.visible = u.brake >= 2;
      grips.forEach((g) => g.material.color.setHex(u.steering >= 3 ? 0xc99a14 : 0x111111));
      springs.forEach((s) => { s.scale.set(1 + 0.18 * u.suspension, 1, 1 + 0.18 * u.suspension); s.material.color.setHex(u.suspension >= 3 ? 0xff4a2a : 0xf2c230); });
    },
    /** Headlight on/off. Brightness depends on the lighting upgrade. */
    setLights(night) { spot.intensity = night ? 2.5 + (model.lightLevel || 0) * 1.6 : 0; head.material.emissiveIntensity = night ? 1.2 + (model.lightLevel || 0) * 0.3 : 0.3; },
  };
  return model;
}
