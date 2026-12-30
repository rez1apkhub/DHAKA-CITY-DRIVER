import {equippedCustom194,chosenColor194} from '../core/customization194.js';
import {applyDecor194,applyFinish194} from './customVisual194.js';
import {share125} from './optimization125.js';
import {roundedBody45} from './vehicle45.js';
import {drawTread94} from './visual94.js';
import {buildPerson45} from './human45.js';
import {contactShadow} from './visual44.js';
import * as THREE from 'three';
import { seatTex, fringeTex, carpetTex, flagTex, canvasTex } from './textures.js';

// Battery-powered Bangladeshi three-wheeler ("easy bike"), built from primitives and modelled on the
// supplied reference: blue frame, floral/fringed roof, orange quilted bench, windshield, headlight,
// yellow suspension springs, silver-wrapped bumper guards. Front of the vehicle points to -Z.
const geoCache = {};
const geo = (k, f) => (geoCache[k] ??= share125(f()));
const box = (w, h, d) => geo(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (r, h, s = 12) => geo(`c${r}_${h}_${s}`, () => new THREE.CylinderGeometry(r, r, h, s));
const sph = (r) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 12, 8));
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1, ...o });

// Shared articulated characters; standing and seated retain identical identity.
export function makePerson(shirt=0x2a6f4e,legs=true,options={}){
 return buildPerson45(shirt,legs,options);
}

export function buildRickshaw() {
  const root = new THREE.Group();root.add(contactShadow(1.4,2.6));
  const m = {
    body: std(0x1236b8, { metalness: 0.35, roughness: 0.35 }),
    seat: std(0xe0701f, { map: seatTex(), roughness: 0.7 }),
    fringe: std(0x8cf03a, { map: fringeTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    roofTop: std(0x75c932, { roughness: 0.6 }),
    chrome: std(0xcfd6dc, { metalness: 0.7, roughness: 0.35 }),
    rim: std(0xcfd6dc,{metalness:.7,roughness:.35}),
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
  add(root, part(roundedBody45(.62,.50,.10,.04), m.body), 0, 0.68, -1.05);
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
  add(root, part(roundedBody45(1.32,.05,2.15,.023), m.body), 0, 1.9, 0.12);
  add(root, part(roundedBody45(1.2,.07,2,.034), m.roofTop), 0, 1.95, 0.12);
  const canopy=add(root,part(roundedBody45(1.18,.025,1.96,.012),std(0xffffff,{map:carpetTex(),roughness:.8})),0,2.0,.12);canopy.name="rounded embroidered canopy";
  for(const side of [-1,1]){const f=add(root,new THREE.Mesh(new THREE.PlaneGeometry(2.0,.16),m.fringe),side*.65,1.85,.12);f.rotation.y=Math.PI/2;}
  const rearFringe=add(root,new THREE.Mesh(new THREE.PlaneGeometry(1.27,.16),m.fringe),0,1.85,1.19);
  // bench
  add(root, part(roundedBody45(1,.14,.55,.065), m.seat), 0, 0.64, 0.58);
  add(root, part(roundedBody45(1,.55,.1,.046), m.seat), 0, 0.98, 0.88);
  for (const s of [-1, 1]) add(root, part(box(0.04, 0.4, 0.5), m.body), s * 0.52, 0.85, 0.62);
  // front: windshield, grab rail, driver seat
  const ws = add(root, part(box(1.02, 0.78, 0.015), m.glass), 0, 1.38, -0.9); ws.rotation.x = 0.3; ws.renderOrder = 2;
  add(root, part(cyl(0.018, 1.4, 8), m.chrome), 0.05, 1.1, -0.1);
  const driverSeat=add(root,part(roundedBody45(.48,.12,.42,.055),m.black),0,.56,-.38);driverSeat.name='driver seat cushion';
  add(root,part(box(.24,.13,.24),m.body),0,.475,-.38).name='driver seat pedestal';
  add(root,part(roundedBody45(.46,.29,.09,.042),m.black),0,.73,-.13).name='driver seat back';
  const driver = makePerson(0x3b4b6b, false,{style:"shirt",driver72:true}); driver.position.set(0, 0.26, -0.36); driver.scale.setScalar(0.95); driver.name="seated driver"; root.add(driver);
  const passenger = makePerson(0xb23a5a, false); passenger.position.set(0, 0.35, 0.55); passenger.scale.setScalar(0.95); passenger.visible = false; root.add(passenger);
  // side mirror, tail lights
  add(root, part(cyl(0.012, 0.3, 6), m.black), 0.55, 1.15, -0.85);
  add(root, part(box(0.14, 0.09, 0.02), m.chrome), 0.58, 1.3, -0.85);
  const tailMat147=std(0xc61f26,{emissive:0xff1c14,emissiveIntensity:.28,roughness:.22});
  for(const s of [-1,1]){
    add(root,part(box(.16,.11,.045),m.black),s*.48,.58,1.245);
    add(root,part(roundedBody45(.132,.082,.033,.012),tailMat147),s*.48,.58,1.28).name='brake lens147';
    add(root,part(box(.08,.045,.035),m.lamp),s*.34,.58,1.28);
  }
  // A pair of seat seams and rear bumper reflectors, no new dynamic light.
  for(const s of [-1,1]){
    add(root,part(box(.025,.025,.52),m.chrome),s*.485,.713,.58);
    add(root,part(box(.10,.045,.025),std(0xd7ba54)),s*.45,.40,1.23);
  }

  // steering assembly (rotates around Y at the front)
  const pivot = new THREE.Group(); pivot.position.set(0, 0, -1.1); root.add(pivot);
  const tread=std(0xffffff,{map:canvasTex("tread94",256,128,drawTread94),roughness:.94});
  const mkWheel = (r, w) => {
    const g = new THREE.Group();
    const tire = part(cyl(r, w, 18), tread); tire.name="treaded rubber tire";tire.rotation.z = Math.PI / 2; g.add(tire);
    const hub = part(cyl(r * 0.62, w + 0.01, 14), m.rim); hub.rotation.z = Math.PI / 2; g.add(hub);
    const cap = part(cyl(r * 0.2, w + 0.04, 8), m.black); cap.rotation.z = Math.PI / 2; g.add(cap);
    for (let i = 0; i < 6; i++) { const sp = part(box(w + 0.015, r * 1.0, 0.02), m.rim); sp.rotation.x = (i * Math.PI) / 6; g.add(sp); }
    return g;
  };
  const wf = mkWheel(0.3, 0.13); wf.position.set(0, 0.3, -0.05); pivot.add(wf);
  const caliper = add(pivot, part(box(0.05, 0.14, 0.1), std(0xdd1111)), .08,.48,-.05);
  const fender = new THREE.Mesh(geo('fender', () => new THREE.TorusGeometry(0.35, 0.025, 6, 18, Math.PI)), m.chrome); fender.rotation.y = Math.PI / 2; add(pivot, fender, 0, 0.3, -0.05);
  const springs = [];
  for (const s of [-1, 1]) {
    const sp = add(pivot, part(cyl(0.035, 0.45, 8), m.spring), s * 0.11, 0.55, -0.02); springs.push(sp);
    add(pivot, part(cyl(0.02, 0.5, 6), m.chrome), s * 0.11, 0.5, -0.02);
  }
  add(pivot, part(box(0.3, 0.05, 0.1), m.black), 0, 0.78, -0.02);
  // The earlier bar sat too far forward and above the driver’s reach.
  // Align the column to the new, reachable bar and instrument position.
  const columnStart=new THREE.Vector3(0,.78,-1.12),columnEnd=new THREE.Vector3(0,1.13,-.615);
  const axis=columnEnd.clone().sub(columnStart);
  const column=add(root,part(cyl(.025,axis.length(),8),m.black),...columnStart.clone().lerp(columnEnd,.5).toArray());
  column.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
  const handle72=new THREE.Group();handle72.position.copy(columnEnd);root.add(handle72);
  const hb=add(handle72,part(cyl(.02,.78,8),m.black),0,0,0); hb.rotation.z=Math.PI/2;
  const grips=[-1,1].map(s=>add(handle72,part(cyl(.028,.12,8),std(0x111111)),s*.34,0,0));
  grips.forEach(g=>g.rotation.z=Math.PI/2);
  add(handle72,part(box(.16,.1,.08),std(0x0a0a0a,{emissive:0x22cc66,emissiveIntensity:.25})),0,.08,-.06);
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
  acc.piping147=new THREE.Group();acc.badges147=new THREE.Group();
  const pipingMat=std(0xe9c75c,{metalness:.5,roughness:.38}),badgeMat=std(0xdce4e2,{metalness:.4,roughness:.38});
  for(const s of [-1,1]){
    add(acc.piping147,part(box(.027,.027,1.95),pipingMat),s*.61,1.925,.12);
    add(acc.piping147,part(box(.035,.031,1.1),pipingMat),s*.57,.79,.5);
    add(acc.badges147,part(box(.027,.16,.36),badgeMat),s*.61,.64,.41);
    add(acc.badges147,part(box(.03,.07,.27),m.body),s*.626,.64,.41);
  }
  for (const k of ['flowers', 'flag', 'tassels', 'fairy','piping147','badges147']) { acc[k].visible = false; root.add(acc[k]); }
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
    group: root, pivot, handle72, wheels: { front: wf, rl: wl, rr: wr }, driver, passenger, windshield: ws, pivot, steeringGrips: grips, spot, headMat: head.material, mats: m, acc, sideLamps, stripes, battLED, caliper, springs, grips, tailMat147,
    /** Apply saved upgrades + customisation to the 3D model (visible effects). */
    apply(data) {
      const c=equippedCustom194(data,'rickshaw'),u=data.upgrades;
      m.body.color.setHex(chosenColor194('body',c.body,0x69b82e));
      m.seat.color.setHex(chosenColor194('seat',c.seat,0x272a29));
      m.fringe.color.setHex(chosenColor194('roof',c.roof,0x8cf03a));
      m.roofTop.color.setHex(chosenColor194('roof',c.roof,0x75c932));
      m.rim.color.setHex(chosenColor194('wheels',c.wheels,0xcfd6dc));
      applyFinish194(m.body,c.finish);
      applyDecor194(root,'rickshaw',c,true);
      for (const k of ['flowers', 'flag', 'tassels', 'fairy','piping147','badges147']) acc[k].visible = c.acc.includes(k);
      const ch = c.acc.includes('chrome');
      m.chrome.color.setHex(chosenColor194("trim",c.trim,ch?0xffffff:0xcfd6dc)); m.chrome.metalness = ch ? 1 : 0.7; m.chrome.roughness = ch ? 0.08 : 0.35;
      spot.intensity = 0; model.lightLevel = u.lighting;
      sideLamps.visible = u.lighting >= 3; stripes.visible = u.speed >= 3 || data.career?.active==="premium"; battLED.visible = u.battery >= 3 || data.career?.active==="premium";
      caliper.visible = u.brake >= 2;
      grips.forEach((g) => g.material.color.setHex(u.steering >= 3 ? 0xc99a14 : 0x111111));
      springs.forEach((s) => { s.scale.set(1 + 0.18 * u.suspension, 1, 1 + 0.18 * u.suspension); s.material.color.setHex(u.suspension >= 3 ? 0xff4a2a : 0xf2c230); });
    },
    /** Headlight on/off. Brightness depends on the lighting upgrade. */
    setLights(night) { spot.intensity = night ? 2.5 + (model.lightLevel || 0) * 1.6 : 0; head.material.emissiveIntensity = night ? 1.2 + (model.lightLevel || 0) * 0.3 : 0.3; },
  };
  poseDriver72(model);
  return model;
}


// Two-bone inverse kinematics in DRIVER LOCAL coordinates. The root/turntable
// may rotate in any direction without changing grip contact. Only recompute
// when steering changes, so this adds no recurring cost while driving straight.
export function poseDriver72(model){
 const p=model.driver?.userData.walkParts;
 if(!p?.hands72?.length||!model.steeringGrips)return;
 const angle=model.pivot.rotation.y;
 if(model.poseAngle72===angle)return;
 model.poseAngle72=angle;
 model.handle72.rotation.y=angle;
 const down=new THREE.Vector3(0,-1,0),armLength=.245,foreLength=.235;
 for(let i=0;i<2;i++){
  const arm=p.arms[i],elbow=p.elbows[i],hand=p.hands72[i],grip=model.steeringGrips[i];
  const target=model.driver.worldToLocal(grip.getWorldPosition(new THREE.Vector3()));
  const delta=target.clone().sub(arm.position),actual=delta.length();
  const d=THREE.MathUtils.clamp(actual,Math.abs(armLength-foreLength)+.001,armLength+foreLength-.00001);
  const direction=delta.normalize();
  // Elbow bends down and slightly outward, away from the torso.
  const pole=new THREE.Vector3(i===0?-.55:.55,-1,.15);
  pole.addScaledVector(direction,-pole.dot(direction)).normalize();
  const along=(armLength*armLength-foreLength*foreLength+d*d)/(2*d);
  const elbowOffset=direction.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,armLength*armLength-along*along)));
  arm.quaternion.setFromUnitVectors(down,elbowOffset.clone().normalize());
  const fore=direction.clone().multiplyScalar(d).sub(elbowOffset).normalize().applyQuaternion(arm.quaternion.clone().invert());
  elbow.quaternion.setFromUnitVectors(down,fore);
  // Wrist stays aligned with the horizontal steering bar, independently of arm bend.
  const gripWorldQ=model.handle72.getWorldQuaternion(new THREE.Quaternion());
  const parentWorldQ=elbow.getWorldQuaternion(new THREE.Quaternion());
  hand.quaternion.copy(parentWorldQ.invert().multiply(gripWorldQ));
 }
}
