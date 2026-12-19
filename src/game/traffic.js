import {emergencyPlan,emergencyYield,shortcutZ} from '../core/urban46.js';
import {bikeVariant46,policeDetails46} from './street46.js';
import {poseWalk,characterDetail} from './human45.js';
import {vehicleDetail45,roundedBody45,signalTraffic45,disposeVehicleDetail45} from './vehicle45.js';
import {collisionSamples} from '../core/driving44.js';
import {reflectiveGlass,contactShadow} from './visual44.js';
import {yieldLane} from '../core/emergency.js';
import {bypassLane,bypassNear} from '../core/roundabout.js';
import {nextBusStop,busStopTarget,crossingClear,turnBlocked} from '../core/cityTraffic.js';
import {chooseLane,laneClear,laneStep} from '../core/laneAI.js';
import {BUS_STYLES} from '../core/pickup.js';
import {coordinatedPhase,turnPlan,advanceTurn,nextJunction} from '../core/trafficNetwork.js';
import {signalPhase} from '../core/smartNav.js';
import {junctionAt} from '../core/junctions.js';
import { parkedAtCurb, trafficLane } from '../core/driveExperience.js';
import { lateBrake } from '../core/roadplay.js';
import * as THREE from 'three';
import { rand, randInt, pick, clamp } from '../core/util.js';
import { LANES_SAME, LANES_ONC, roadCenterX, roadYaw } from './world.js';
import { makePerson } from './rickshawModel.js';
import { carpetTex } from './textures.js';

// Traffic vehicles, obstacles and pedestrians for the driving game. All sizes in metres, front of every model = -Z.
export const KINDS = {
  ambulance: {w:1.9,l:4.8,v:[13,17]},
  police: {w:1.9,l:4.8,v:[6,9]},
  car: { w: 1.8, l: 4.2, v: [5, 9] },
  bus: { w: 2.5, l: 10, v: [4, 7] },
  truck: { w: 2.4, l: 7.5, v: [4, 6.5] },
  rickshaw: { w: 1.2, l: 2.6, v: [2.5, 4] },
  bike: { w: 0.8, l: 1.9, v: [6, 10] },
  bicycle: {w:.65,l:1.8,v:[2.5,4]},
  cng: { w: 1.35, l: 2.7, v: [3.5, 6] },
};
const geoC = {}, matC = {};
const bx = (w, h, d) => (geoC[`${w},${h},${d}`] ??= new THREE.BoxGeometry(w, h, d));
const cy = (r, h) => (geoC[`c${r},${h}`] ??= new THREE.CylinderGeometry(r, r, h, 10));
const mat = (c, o = {}) => (matC[c + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o }));
const CAR_COLS = [0xd8d8d8, 0x222831, 0x9b1c1c, 0x1c4e9b, 0xf0f0f0, 0x6b6b6b, 0xe0b020,0x316d54,0x71333f,0xc7b08c,0x9ba8b6];
const BUS_COLS = [0xe8c020, 0xc83030, 0x2e8b57, 0x2f6fd0];
const dark = mat(0x151a22, { roughness: 0.2, metalness: 0.4 });
const tireM = mat(0x111111, { roughness: 0.95 });
const tailM = mat(0xff2020, { emissive: 0xff0000, emissiveIntensity: 0.5 });
const headM = mat(0xfff4c8, { emissive: 0xffe9a0, emissiveIntensity: 0.5 });

function wheel(g,x,y,z,r=.34,w=.22) {
  const axle=new THREE.Group(); axle.position.set(x,y,z); g.add(axle);
  const t=new THREE.Mesh(cy(r,w),tireM); t.rotation.z=Math.PI/2; axle.add(t);
  for(const side of [-1,1]) {
    const rim=new THREE.Mesh(cy(r*.61,.025),mat(0x909ba4,{metalness:.65}));rim.rotation.z=Math.PI/2;rim.position.x=side*(w/2+.012);axle.add(rim);
    for(let k=0;k<2;k++){const spoke=new THREE.Mesh(bx(.018,r*.92,.035),mat(0x343b40));spoke.position.x=side*(w/2+.03);spoke.rotation.x=k*Math.PI/2;axle.add(spoke);}
  }
  (g.userData.wheels??=[]).push({axle,r});
}
function rollWheels(e,dt){for(const w of e.mesh.userData.wheels||[])w.axle.rotation.x-=e.speed*dt/w.r;}

function put(g, mesh, x, y, z) { mesh.position.set(x, y, z); g.add(mesh); return mesh; }

// Bevelled vehicle silhouette with curved bonnet, boot and sloped cabin.
function carShell(width,suv=false,cabin=false){
 const key='shell44-'+width+'-'+suv+'-'+cabin;if(geoC[key])return geoC[key];
 const p=new THREE.Shape();
 if(cabin){p.moveTo(-1.2,.83);p.lineTo(-.62,suv?1.72:1.48);p.quadraticCurveTo(-.45,suv?1.8:1.55,-.2,suv?1.8:1.55);p.lineTo(.82,suv?1.8:1.55);p.quadraticCurveTo(1.16,suv?1.75:1.44,1.54,.86);p.closePath();}
 else {p.moveTo(-2.04,.4);p.quadraticCurveTo(-2.13,.54,-2.08,.71);p.lineTo(-1.68,.93);p.lineTo(1.48,.96);p.quadraticCurveTo(2.05,.92,2.08,.67);p.lineTo(2.04,.42);p.closePath();}
 const g=new THREE.ExtrudeGeometry(p,{depth:width-.13,bevelEnabled:true,bevelSize:.065,bevelThickness:.065,bevelSegments:2,steps:1,curveSegments:6});g.translate(0,0,-(width-.13)/2);g.rotateY(-Math.PI/2);geoC[key]=g;return g;
}
export function makeVehicle(kind) {
  const g = new THREE.Group(), K = KINDS[kind];
  if(kind==='ambulance'||kind==='police'){
    put(g,new THREE.Mesh(bx(1.9,1.8,4.8),mat(0xf5f5ef)),0,1.2,0);put(g,new THREE.Mesh(bx(1.7,.65,.06),dark),0,1.65,-2.42);
    for(const side of [-1,1]){wheel(g,side*.95,.36,-1.5);wheel(g,side*.95,.36,1.5);put(g,new THREE.Mesh(bx(.04,.24,4.5),mat(kind==='police'?0x174579:0xc92432)),side*.96,1.05,0);if(kind==='ambulance')put(g,new THREE.Mesh(bx(.05,.65,.18),mat(0xc92432)),side*.98,1.65,.6);if(kind==='ambulance')put(g,new THREE.Mesh(bx(.05,.18,.65),mat(0xc92432)),side*.98,1.65,.6);}
    if(kind==='police')policeDetails46(g);
    g.userData.beacons=[-1,1].map(side=>put(g,new THREE.Mesh(bx(.55,.15,.35),new THREE.MeshBasicMaterial({color:0x182035})),side*.4,2.2,-1.25));
  } else if (kind === 'car') {
    const c = pick(CAR_COLS); const suv=Math.random()<.35;
    const paint=mat(c,{metalness:.35,roughness:.29});
    put(g,new THREE.Mesh(carShell(1.8,suv,false),paint),0,0,0);
    put(g,new THREE.Mesh(carShell(1.55,suv,true),reflectiveGlass()),0,0,0);
    const cap=put(g,new THREE.Mesh(bx(1.45,.075,1.05),paint),0,suv?1.77:1.52,.25);
    for(const side of [-1,1]){
      put(g,new THREE.Mesh(bx(.045,suv?.76:.53,.065),paint),side*.79,suv?1.35:1.24,.05);
      put(g,new THREE.Mesh(bx(.04,.055,3.35),mat(0x3a4044)),side*.9,.67,0);
      put(g,new THREE.Mesh(bx(.07,.035,.24),mat(0xc7cbcf)),side*.91,.89,.35);
      put(g,new THREE.Mesh(bx(.17,.12,.21),paint),side*.98,1.12,-.75);
    }
    for (const s of [-1, 1]) { wheel(g, s * 0.9, 0.34, -1.3); wheel(g, s * 0.9, 0.34, 1.3); put(g, new THREE.Mesh(bx(0.3, 0.12, 0.05), headM), s * 0.6, 0.7, -2.1); put(g, new THREE.Mesh(bx(0.3, 0.12, 0.05), tailM), s * 0.6, 0.7, 2.1); }
  } else if (kind === 'bus') {
    const style=pick(BUS_STYLES), c=style[1];g.userData.busStyle=style;
    put(g, new THREE.Mesh(roundedBody45(2.5,2.6,10,.17), mat(c)), 0, 1.7, 0);
    put(g, new THREE.Mesh(bx(2.52, 0.9, 8.8), dark), 0, 2.1, 0.2);
    put(g, new THREE.Mesh(bx(2.3, 0.2, 9.8), mat(0xeeeeee)), 0, 3.05, 0);
    for (const s of [-1, 1]) for (const z of [-3.4, 3.2]) wheel(g, s * 1.2, 0.5, z, 0.5, 0.3);
    for (const s of [-1, 1]) { put(g, new THREE.Mesh(bx(0.4, 0.2, 0.05), headM), s * 0.9, 0.9, -5.02); put(g, new THREE.Mesh(bx(0.4, 0.2, 0.05), tailM), s * 0.9, 0.9, 5.02); }
  } else if (kind === 'truck') {
    put(g, new THREE.Mesh(roundedBody45(2.3,1.8,2,.16), mat(pick([0x2d6a4f, 0xb5651d, 0x335c99]))), 0, 1.3, -2.7);
    put(g, new THREE.Mesh(bx(2.4, 2.4, 5.2), mat(pick([0xcdbf9a, 0x8a8f98, 0xb8504a]))), 0, 1.7, 1.2);
    for (const s of [-1, 1]) for (const z of [-2.7, 2.2, 3.4]) wheel(g, s * 1.1, 0.45, z, 0.45, 0.3);
    for (const s of [-1, 1]) { put(g, new THREE.Mesh(bx(0.3, 0.2, 0.05), headM), s * 0.8, 0.9, -3.72); put(g, new THREE.Mesh(bx(0.3, 0.2, 0.05), tailM), s * 0.8, 0.9, 3.82); }
  } else if (kind === 'rickshaw') { // traditional pedal rickshaw (traffic only)
    put(g, new THREE.Mesh(bx(0.9, 0.12, 1.5), mat(0x2b5aa8)), 0, 0.55, 0.3);
    const hood = put(g, new THREE.Mesh(bx(1.0, 0.9, 1.0), new THREE.MeshStandardMaterial({ map: carpetTex(), roughness: 0.8 })), 0, 1.15, 0.35); hood.rotation.x = -0.15;
    wheel(g, -0.5, 0.36, 0.7, 0.36, 0.08); wheel(g, 0.5, 0.36, 0.7, 0.36, 0.08); wheel(g, 0, 0.36, -0.95, 0.36, 0.08);
    const p = makePerson(pick([0x3a7d44, 0x9b3d3d, 0x335c99])); p.position.set(0, 0.55, -0.75); g.add(p);
  } else if (kind === 'cng') { // Bangladesh-style green auto-rickshaw
    const green = mat(0x159447, { roughness: 0.58, metalness: 0.16 });
    const deepGreen = mat(0x08723a, { roughness: 0.7 });
    const cabin = put(g, new THREE.Mesh(roundedBody45(1.28,1.15,1.72,.13), green), 0, 1.18, 0.05);
    put(g, new THREE.Mesh(bx(1.18, 0.08, 1.65), deepGreen), 0, 1.82, 0.05);
    put(g, new THREE.Mesh(bx(1.12, 0.72, 0.035), mat(0x9ac9d2, { transparent: true, opacity: 0.48, roughness: 0.12 })), 0, 1.25, -0.84);
    for (const side of [-1, 1]) {
      put(g, new THREE.Mesh(bx(0.035, 0.68, 1.15), mat(0x123d2a)), side * 0.66, 1.25, 0.05);
      put(g, new THREE.Mesh(bx(0.04, 0.58, 0.7), mat(0x8cc7ce, { transparent: true, opacity: 0.35 })), side * 0.685, 1.28, -0.12);
      
      wheel(g, side * 0.72, 0.34, 0.72, 0.31, 0.12);
    }
    wheel(g, 0, 0.34, -1.18, 0.29, 0.12);
    put(g, new THREE.Mesh(bx(1.1, 0.12, 0.12), mat(0xe9d9a8)), 0, 0.62, -0.98);
    for (const side of [-1, 1]) put(g, new THREE.Mesh(bx(0.16, 0.12, 0.06), headM), side * 0.42, 0.86, -0.88);
    const driver = makePerson(0x344b72, false); driver.position.set(0, 0.58, -0.38); driver.scale.setScalar(0.82); g.add(driver);
  } else if(kind==="bicycle"){
    wheel(g,0,.34,-.7,.34,.055);wheel(g,0,.34,.7,.34,.055);const frame=put(g,new THREE.Mesh(bx(.055,.055,1.25),mat(0x1986a3)),0,.55,0);frame.rotation.x=.2;put(g,new THREE.Mesh(bx(.08,.48,.08),mat(0x303030)),0,.58,.25);put(g,new THREE.Mesh(bx(.22,.06,.26),dark),0,.83,.25);put(g,new THREE.Mesh(bx(.48,.05,.08),dark),0,.94,-.53);const rider=makePerson(0x587b42);rider.position.set(0,.55,.1);rider.scale.setScalar(.82);g.add(rider);
  } else { // bike
    put(g, new THREE.Mesh(bx(0.35, 0.5, 1.2), mat(pick([0x222222, 0xaa2222, 0x2255aa]))), 0, 0.7, 0);
    wheel(g, 0, 0.32, -0.7, 0.32, 0.12); wheel(g, 0, 0.32, 0.7, 0.32, 0.12);
    const p = makePerson(pick([0x444466, 0x884444]), false); p.position.set(0, 0.65, 0.1); p.scale.setScalar(0.85); g.add(p);
  }
  if (kind === 'bus' || kind === 'truck' || kind === 'car') {
    const front = kind === 'bus' ? -5.04 : kind === 'truck' ? -3.74 : -2.12;
    const width = K.w;
    put(g,new THREE.Mesh(bx(width*.62,.19,.045),mat(0x22292d)),0,.63,front);
    put(g,new THREE.Mesh(bx(.42,.13,.055),mat(0xe4e8d9)),0,.48,front-.035);
    for(const side of [-1,1]) {
      put(g,new THREE.Mesh(bx(.12,.08,.3),mat(0x343c40)),side*(width/2+.08),kind==='bus'?2.2:1.3,front+.55);
      if(kind==='bus') for(let i=0;i<6;i++) put(g,new THREE.Mesh(bx(.035,.92,.075),mat(0xb4b9b6)),side*1.27,2.1,-3.8+i*1.45);
    }
    if(kind==='bus') {put(g,new THREE.Mesh(bx(1.9,.26,.05),mat(0x183d30,{emissive:0x135c32,emissiveIntensity:.6})),0,2.76,front);}
  }

  if(kind==='bus') {
    const label=document.createElement('canvas');label.width=512;label.height=96;const ctx=label.getContext('2d');ctx.fillStyle='#f5efd9';ctx.fillRect(0,0,512,96);ctx.fillStyle='#17252a';ctx.font='bold 52px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(g.userData.busStyle[0],256,48,495);const tex=new THREE.CanvasTexture(label);tex.colorSpace=THREE.SRGBColorSpace;const lm=new THREE.MeshBasicMaterial({map:tex});for(const side of [-1,1]){const sign=put(g,new THREE.Mesh(new THREE.PlaneGeometry(4.8,.65),lm),side*1.29,1.65,0);sign.rotation.y=side*Math.PI/2;}put(g,new THREE.Mesh(new THREE.PlaneGeometry(1.9,.35),lm),0,2.79,-5.11).rotation.y=Math.PI;
    for(const side of [-1,1]) {
      put(g,new THREE.Mesh(bx(.035,.22,9.5),mat(g.userData.busStyle[2])),side*1.27,1.36,0);
      put(g,new THREE.Mesh(bx(.04,.15,9.5),mat(0xf1f1e9)),side*1.28,1.08,0);
    }
    if(g.userData.busStyle[0]==='BRTC DOUBLE DECKER'){put(g,new THREE.Mesh(bx(2.46,1.35,9.8),mat(g.userData.busStyle[1])),0,3.73,0);put(g,new THREE.Mesh(bx(2.48,.75,8.8),dark),0,3.87,.1);for(const side of [-1,1])for(let k=0;k<6;k++)put(g,new THREE.Mesh(bx(.035,.8,.08),mat(0xc3c5c4)),side*1.25,3.87,-3.7+k*1.45);put(g,new THREE.Mesh(bx(2.15,.75,.06),dark),0,3.85,-4.93);}
    put(g,new THREE.Mesh(bx(2.12,.88,.06),reflectiveGlass()),0,2.12,-5.05);
    put(g,new THREE.Mesh(bx(2.12,.68,.06),reflectiveGlass()),0,2.12,5.06);
    for(const side of [-1,1]){put(g,new THREE.Mesh(bx(.045,.95,8.8),reflectiveGlass()),side*1.27,2.1,.2);put(g,new THREE.Mesh(bx(.06,1.62,.91),mat(0x41525a)),side*1.27,1.46,-3.4);for(let k=0;k<4;k++)put(g,new THREE.Mesh(bx(.05,.04,.72),mat(0x8d9696)),side*1.31,1.0+k*.15,-3.4);}
    put(g,new THREE.Mesh(bx(.06,.88,.07),mat(0xb5b9b6)),0,2.12,-5.09);
    put(g,new THREE.Mesh(bx(2.3,.2,.13),mat(0x343c40)),0,.52,-5.09);
  }
  if(kind==='car') {
    put(g,new THREE.Mesh(bx(1.65,.12,.12),mat(0x353b40)),0,.42,-2.08);
    put(g,new THREE.Mesh(bx(1.42,.11,.045),mat(0x30343a)),0,.64,2.09);
    put(g,new THREE.Mesh(bx(.40,.10,.03),mat(0xe8e8df)),0,.73,2.1);
  }
  if(kind==='cng') {
    put(g,new THREE.Mesh(bx(1.15,.16,1.7),mat(0x242a29)),0,1.88,.05);
    for(const side of [-1,1])for(let i=0;i<5;i++)put(g,new THREE.Mesh(bx(.025,.6,.025),mat(0x283d31)),side*.71,1.28,-.35+i*.19);
    put(g,new THREE.Mesh(bx(.38,.12,.04),mat(0xe9e9d9)),0,.7,.94);
  }
  vehicleDetail45(g,kind,K);if(kind==='bike')bikeVariant46(g,Math.floor(Math.random()*4));
  g.add(contactShadow(K.w,K.l));
  g.userData = { ...g.userData, w: K.w, l: K.l };
  return g;
}

export const OBS = {
  cone: { w: 0.6, l: 0.6, solid: true },
  cart: { w: 1.2, l: 2.0, solid: true },
  pothole: { w: 1.6, l: 1.6, solid: false },
};
function makeObstacle(kind) {
  const g = new THREE.Group();
  if (kind === 'cone') { put(g, new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 10), mat(0xff6a00)), 0, 0.35, 0); put(g, new THREE.Mesh(bx(0.5, 0.05, 0.5), mat(0x222222)), 0, 0.03, 0); }
  else if (kind === 'cart') { put(g, new THREE.Mesh(bx(1.1, 0.25, 1.9), mat(0x6b4a2b)), 0, 0.55, 0); put(g, new THREE.Mesh(bx(0.9, 0.7, 1.4), mat(pick([0xd9822b, 0x4fa36b, 0xcf4b4b]))), 0, 1.0, 0); wheel(g, -0.6, 0.3, 0.5, 0.3, 0.08); wheel(g, 0.6, 0.3, 0.5, 0.3, 0.08); }
  else { const m = new THREE.Mesh(new THREE.CircleGeometry(0.8, 14), mat(0x15161a, { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; g.add(m); }
  return g;
}

export class Traffic {
  constructor(scene, diff, quality) {
    this.scene = scene; this.diff = diff;this.quality=quality;
    this.qm = { low: 0.6, medium: 0.85, high: 1, ultra: 1 }[quality] ?? 0.85;
    this.list = []; this.pedTimer = 0; this.stats = { passedPeds: 0 };
  }
  get target() { return Math.round(this.diff.vehicles * this.qm * 1.65); }
  /** Fill the road with traffic ahead before the trip starts. */
  prime(pz) { for (let i = 0; i < this.target * 1.6; i++) if (this.list.length < this.target) this.spawnVehicle(pz, false, true); for (let i = 0; i < 4; i++) this.spawnObstacle(pz, -4.5); }
  clear() { for (const e of this.list) {disposeVehicleDetail45(e.mesh);this.scene.remove(e.mesh);} this.list.length = 0; }
  lanePicked(dir, z, w, l) {
    const lanes = dir < 0 ? LANES_SAME : LANES_ONC;
    for (let t = 0; t < 6; t++) {
      const x = trafficLane(pick(lanes));
      if (!this.list.some((e) => Math.abs(e.x - x) < 2 && Math.abs(e.z - z) < (e.l + l) / 2 + 12)) return x;
    }
    return null;
  }
  spawnVehicle(pz, behind = false, near = false, forcedKind=null) {
    const kind = forcedKind||( Math.random()<.055&&!this.list.some(e=>e.kind==='ambulance')?'ambulance':Math.random()<.09&&!this.list.some(e=>e.kind==='police')?'police':pick(['bike','bike','car', 'car', 'car', 'bus', 'bus', 'truck', 'rickshaw', 'bike', 'bicycle', 'bus', 'truck', 'cng', 'cng', 'cng']));
    const K = KINDS[kind], onc = !behind && Math.random() < 0.38; const dir = onc ? 1 : -1;
    const z = pz + (behind ? rand(40, 70) : -(near ? rand(25, 200) : rand(150, 240)));
    const x = kind!=='ambulance'&&kind!=='police'&&Math.random()<.32 ? (dir<0?-30.5:-27.5) : this.lanePicked(dir, z, K.w, K.l); if (x < -18 && bypassNear(z)) return; if (x === null || this.list.some(e=>Math.abs(e.x-x)<2.5&&Math.abs(e.z-z)<K.l+12)) return;
    const mesh = makeVehicle(kind); mesh.rotation.y = roadYaw(z) + (onc ? Math.PI : 0);
    mesh.position.set(roadCenterX(z) + x, 0, z); this.scene.add(mesh);
    const cruise = rand(K.v[0], K.v[1]) * this.diff.speedMul;
    this.list.push({ type: 'veh', kind, mesh, x, z, w: K.w, l: K.l, dir, cruise, speed: cruise, impatient: Math.random() < .35 });
  }
  spawnObstacle(pz, playerX = -4.5) {
    const kind = pick(['cone', 'cone', 'cart', 'pothole', 'pothole']); const O = OBS[kind];
    const z = pz - rand(120, 240);
    // Keep the driver's current lane clear; hazards remain visible in adjacent lanes.
    const safeLanes = [...LANES_SAME, ...LANES_ONC].filter(lane => Math.abs(lane - playerX) >= 2.35);
    const x = pick(safeLanes) + rand(-0.45, 0.45);
    if (this.list.some((e) => Math.abs(e.x - x) < 2.5 && Math.abs(e.z - z) < 14)) return;
    const mesh = makeObstacle(kind); mesh.position.set(roadCenterX(z) + x, 0, z); mesh.rotation.y = roadYaw(z); this.scene.add(mesh);
    this.list.push({ type: 'obs', kind, mesh, x, z, w: O.w, l: O.l, solid: O.solid, speed: 0, dir: 0 });
  }
  spawnPed(pz) {
    const left = Math.random() < 0.5, z = pz - rand(42, 118);
    const mesh = makePerson(pick([0x2a6f4e, 0xb23a5a, 0x335c99, 0xd0a020, 0x6b4a8a])); mesh.scale.setScalar(1.33);
    const x0 = left ? -11.2 : 11.2; mesh.position.set(roadCenterX(z) + x0, 0.2, z); mesh.rotation.y = left ? -Math.PI / 2 : Math.PI / 2; this.scene.add(mesh);
    this.list.push({ type: 'ped', kind: 'ped', mesh, x: x0, z, w: 0.6, l: 0.6, vx: (left ? 1 : -1) * rand(1.0, 1.75), speed: 0, dir: 0, t: Math.random() * 6 });
  }
  /** Advance AI. player = {x,z,speed,yaw}. */
  update(dt, p) {
    this.signalClock=(this.signalClock||0)+dt;
    this.serviceT=(this.serviceT||0)+dt;if(this.serviceT>20&&this.target>0){this.serviceT=0;for(const kind of ['ambulance','police'])if(!this.list.some(e=>e.kind===kind))this.spawnVehicle(p.z,false,true,kind);}
    const n = this.list.filter((e) => e.type === 'veh').length, o = this.list.filter((e) => e.type === 'obs').length;
    if (n < this.target && Math.random() < 3 * dt) this.spawnVehicle(p.z, Math.random() < .55);
    if (o < Math.round(this.diff.obstacles * this.qm) && Math.random() < 2 * dt) this.spawnObstacle(p.z, p.x);
    this.rearTimer = (this.rearTimer || 0) + dt;
    if (this.rearTimer > 7) { this.rearTimer = 0; if (this.list.length < this.target + 5) this.spawnVehicle(p.z, true); }
    this.pedTimer += dt; if (this.pedTimer > 1 / Math.max(0.01, this.diff.ped * this.qm * 3.0)) { this.pedTimer = 0; this.spawnPed(p.z); }
    const pvz = -p.speed * Math.cos(p.yaw);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i];
      if (e.type === 'veh') {
        if(e.kind==='ambulance')e.mesh.userData.beacons.forEach((b,i)=>b.material.color.setHex(Math.floor(this.signalClock*5)%2===i?(i?0x3388ff:0xff2222):0x182035));
        if(e.kind==='police')e.mesh.userData.beacons?.forEach((b,i)=>b.material.color.setHex(Math.floor(this.signalClock*3)%2===i?0x326cff:0x182035));
        if(e.kind==='ambulance'){
          const jd=Math.abs(e.z-junctionAt(e.z).z),plan=emergencyPlan(e,this.list,p,jd);
          if(e.emergencyLane==null||Math.abs(e.x-e.emergencyLane)<.08)e.emergencyLane=plan.x;
          const lateral=e.emergencyLane;const step=Math.min(Math.abs(lateral-e.x),dt*6.0);
          // Cross median only within a junction; no signal-related stopping.
          if(e.x*lateral>=0||jd<5||Math.abs(e.x)<1.6)e.x+=Math.sign(lateral-e.x)*step;
          e.speed+=clamp(plan.target-e.speed,-12*dt,5*dt);
          e.z+=e.speed*e.dir*dt;e.mesh.position.set(roadCenterX(e.z)+e.x,0,e.z);
          e.mesh.rotation.y=roadYaw(e.z)+(e.dir>0?Math.PI:0);rollWheels(e,dt);
          if(Math.abs(e.z-p.z)>300||e.z-p.z>100)this.remove(i);continue;
        }
        if(e.turn){
          const t=e.turn, blocked=turnBlocked(e,this.list,p);
          e.speed=blocked?0:Math.min(3,e.cruise);const q=advanceTurn(t,e.speed*dt);if(t.shortcut)q.z=t.z+(q.z-t.z)*.42;const dx=roadCenterX(q.z)+q.x-roadCenterX(e.z)-e.x,dz=q.z-e.z;e.x=q.x;e.z=q.z;e.mesh.position.set(roadCenterX(e.z)+e.x,0,e.z);if(Math.hypot(dx,dz)>.0001)e.mesh.rotation.y=Math.atan2(-dx,-dz);signalTraffic45(e.mesh,blocked,-Math.sign(t.to-t.from)*e.dir,this.signalClock);rollWheels(e,dt);if(q.done){e.turn=null;e.lastTurn=t.z;}continue;
        }
        let gap = 1e9, ls = e.cruise, playerAhead = false;
        for (const o2 of this.list) {
          if (o2 === e || (o2.type === 'obs' && !o2.solid) || Math.abs(o2.x - e.x) > (e.w + o2.w) / 2 + 0.3) continue;
          const d = (o2.z - e.z) * e.dir; if (d <= 0) continue;
          const g = d - (e.l + o2.l) / 2; if (g < gap) { gap = g; ls = Math.max(0, (o2.type === 'veh' ? o2.speed : 0)); }
        }
        if (!parkedAtCurb(p) && Math.abs(p.x - e.x) < (e.w + (p.width||1.3)) / 2 + 0.4) {
          const d = (p.z - e.z) * e.dir;
          if (d > 0) { const g = d - (e.l + 2.6) / 2; if (g < gap) { gap = g; ls = Math.max(0, pvz * e.dir); playerAhead = true; } }
        }
        const junctionDistance=Math.abs(nextJunction(e.z,e.dir)-e.z);
        e.laneCooldown=Math.max(0,(e.laneCooldown||0)-dt);
        if(e.laneTarget==null && !e.laneCooldown && !(e.kind==='bus' && e.x>-18 && (e.stopWait>0 || (e.lastStop!==nextBusStop(e.z,e.dir) && Math.abs(nextBusStop(e.z,e.dir)-e.z)<35)))){
          e.laneTarget=(emergencyYield(e,this.list)?yieldLane(e,x=>laneClear(e,x,this.list,p)):null)??chooseLane(e,this.list,p,junctionDistance,gap,ls);
          if(e.laneTarget!=null)e.laneOrigin=e.x;
        }
        if(e.laneTarget!=null){
          if(laneClear(e,e.laneTarget,this.list,p)){
            e.x=laneStep(e.x,e.laneTarget,dt);
            if(Math.abs(e.x-e.laneTarget)<.001){e.laneTarget=null;e.laneCooldown=5;}
          }else if(laneClear(e,e.laneOrigin,this.list,p)){e.laneTarget=e.laneOrigin;}
        }
        let target = Math.min(e.cruise,busStopTarget(e,dt)); if(e.x<-18&&bypassNear(e.z))target=Math.min(target,3.5);
        if (gap < 2.5 + e.speed * 1.2) target = Math.min(target,gap < 2.2 ? 0 : clamp(ls + (gap - 2.5) * 0.8, 0, e.cruise));
        if (playerAhead && (e.impatient || gap<5) && Math.abs(p.speed)<1) target = Math.min(target,lateBrake(gap,e.speed,e.cruise));
        const j={z:nextJunction(e.z,e.dir)}, stop=j.z-e.dir*9, dist=(stop-e.z)*e.dir;
        if(dist>=0&&dist<25&&coordinatedPhase(this.signalClock,j.z)!=='green') target=Math.min(target,Math.sqrt(2*5*Math.max(0,dist-.5)));
        if(e.laneTarget!=null&&!laneClear(e,e.laneTarget,this.list,p))target=0;
        if(emergencyYield(e,this.list)&&e.dir!==emergencyYield(e,this.list).dir)target=Math.min(target,1.0);
        e.speed += clamp(target - e.speed, -(playerAhead && e.impatient ? 2.4 : 9) * dt, 2.5 * dt);
        let nextZ=e.z+e.dir*e.speed*dt;const cross=nextJunction(e.z,e.dir);
        // Do not allow a normal vehicle to overshoot a red stop line during a single physics step.
        if(coordinatedPhase(this.signalClock,j.z)!=='green'&&dist>=0&&(nextZ-stop)*e.dir>=-.5){nextZ=stop-e.dir*.5;e.speed=0;}
        if(e.wantTurn===undefined)e.wantTurn=e.kind!=='ambulance'&&Math.random()<.35;
        const alley=shortcutZ(e.z);if(e.laneTarget==null&&e.dir<0&&e.kind!=='bus'&&e.kind!=='truck'&&e.wantTurn&&e.lastTurn!==alley&&(alley-e.z)*e.dir>=0&&(nextZ-alley)*e.dir>=0&&!this.list.some(o=>o!==e&&o.turn&&Math.abs(o.turn.z-alley)<5)){e.turn={...turnPlan(e,alley),shortcut:true};e.z=alley;e.wantTurn=undefined;continue;}
        if(e.laneTarget==null&&e.wantTurn&&e.lastTurn!==cross&&(nextZ-cross)*e.dir>=0&&coordinatedPhase(this.signalClock,cross)==='green'&&!this.list.some(o=>o!==e&&o.turn&&o.turn.z===cross)){e.turn=turnPlan(e,cross);e.z=cross;e.wantTurn=undefined;}else {const oldZ=e.z,oldX=e.x;e.z=nextZ;if(e.x<-18){e.x=bypassLane(e.z,e.dir);e.roundYaw=Math.atan2(-(roadCenterX(e.z)+e.x-roadCenterX(oldZ)-oldX),-(e.z-oldZ));}}
        signalTraffic45(e.mesh,target<e.speed-.25,e.laneTarget==null?0:-Math.sign(e.laneTarget-e.x)*e.dir,this.signalClock);
        rollWheels(e,dt);if(Math.abs(e.z-p.z)>300){this.remove(i);continue;} e.mesh.position.set(roadCenterX(e.z) + e.x, 0, e.z); e.mesh.rotation.y = e.x<-18&&bypassNear(e.z)&&Number.isFinite(e.roundYaw)?e.roundYaw:roadYaw(e.z) + (e.dir > 0 ? Math.PI : 0);
        if ((e.dir < 0 && e.z - p.z > 90) || (e.dir > 0 && e.z - p.z > 70)) this.remove(i);
      } else if (e.type === 'ped') {
        const walking=crossingClear(e,this.list,p); if(walking){e.x += e.vx * dt; e.t += dt * 6;} e.mesh.position.x = roadCenterX(e.z) + e.x; e.mesh.position.y = .055 + (walking?Math.abs(Math.sin(e.t))*.023:0);
        poseWalk(e.mesh,e.t,walking?1:0);
        characterDetail(e.mesh,Math.abs(e.z-p.z),this.quality);
        if (Math.abs(e.x) > 11.6 && e.x * e.vx > 0 && Math.abs(e.x) > 11.3 && e.t > 8) this.remove(i);
        else if (e.z - p.z > 40) this.remove(i);
      } else if (e.z - p.z > 40) this.remove(i);
    }
  }
  remove(i) { const e = this.list[i]; disposeVehicleDetail45(e.mesh);this.scene.remove(e.mesh); this.list.splice(i, 1); }
  /** Award once when a vehicle passes close enough to be tense but without contact. */
  nearMiss(p) {
    const events = [];
    for (const e of this.list) {
      if (e.type !== 'veh') continue;
      const longitudinal = Math.abs(e.z - p.z);
      const lateral = Math.abs(e.x - p.x) - (e.w / 2 + 0.72);
      const passed = (e.dir < 0 && e.z > p.z - 1.2) || (e.dir > 0 && e.z < p.z + 1.2);
      if (!e.nearMissAwarded && longitudinal < (e.l / 2 + 1.8) && lateral > 0.12 && lateral < 1.5 && passed) {
        e.nearMissAwarded = true; events.push({ gap: lateral, kind: e.kind });
      }
    }
    return events;
  }

  /** Collision against the player (3 circles along the heading). Returns list of hit events. */
  collide(p, previous=null) {
    const worldYaw = p.yaw + roadYaw(p.z);
    const f = { x: -Math.sin(worldYaw), z: -Math.cos(worldYaw) }, pts = collisionSamples(previous||p,p).flatMap(pos=>[-(p.length||2.6)*.4,0,(p.length||2.6)*.4].map(k=>({x:pos.x+f.x*k,z:pos.z+f.z*k}))), r = (p.width||1.3)*.46, hits = [];
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i]; if (parkedAtCurb(p) && e.type==='veh' && e.dir<0) continue; if (Math.abs(e.z - p.z) > e.l / 2 + 4 + (previous?Math.abs(previous.z-p.z):0)) continue;
      const hx = e.w / 2, hz = e.l / 2; let pushed = false;
      for (const c of pts) {
        const cx = clamp(c.x, e.x - hx, e.x + hx), cz = clamp(c.z, e.z - hz, e.z + hz);
        let dx = c.x - cx, dz = c.z - cz, d = Math.hypot(dx, dz);
        if (d >= r) continue;
        if (e.type === 'obs' && !e.solid) { hits.push({ e, kind: 'pothole', rel: p.speed }); this.remove(i); pushed = true; break; }
        if (d < 1e-4) { dx = 0; dz = c.z >= e.z ? 1 : -1; d = 1; }
        p.x += (dx / d) * (r - d); p.z += (dz / d) * (r - d);
        const evz = e.type === 'veh' ? e.dir * e.speed : 0, evx = e.type === 'ped' ? e.vx : 0;
        const rel = Math.hypot(-p.speed * Math.cos(p.yaw) * 1 - evz, p.speed * Math.sin(p.yaw) * -1 - evx);
        hits.push({ e, kind: e.type === 'ped' ? 'ped' : 'crash', rel });
        if (e.type === 'ped') { if(Math.abs(p.speed)<.5){hits.pop();} else this.remove(i); } pushed = true; break;
      }
      if (pushed) continue;
    }
    return hits;
  }
}
