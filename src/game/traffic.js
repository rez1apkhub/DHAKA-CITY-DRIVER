import {crossContext232} from '../core/crossFrontage232.js';
import {CNG_CONTACT_LENGTH223,CNG_CONTACT_WIDTH223} from '../core/steering223.js';
import {corridorQuota222,corridorSpawn222} from '../core/stability222.js';
import {compactCng217} from './compactCng217.js';
import {BYPASS_X} from '../core/roadDimensions161.js';
import {queuePace206,queueAdvance206,queueAcceleration206,corridorDistance206} from '../core/traffic206.js';
import {nearestRoad169} from '../core/streetLife169.js';
import {bindPersonalMaterials194} from './customVisual194.js';
import {newAIOverlap193} from '../core/stability193.js';
import {rhythmCap188,rhythmPace188} from '../core/cityRhythm188.js';
import {trafficCap167,vehiclePoolLimit167} from '../core/performance167.js';
import {BridgeFleet155,bridgeFeed155,bridgeExit155} from '../core/flyover155.js';
import {threeDesign154} from '../core/threeFleet154.js';
import {buildThree154} from './threeWheeler154.js';
import {busDesign153,routeBus153,routeTruck153,takeFleetMesh153} from '../core/fleet153.js';
import {applyBusPaint153} from './busLivery153.js';
import {preferredLane149,busTarget149} from '../core/traffic149.js';
import {portalStop141,exitClear141} from '../core/flyover141.js';
import {TrafficGrid137,trafficBudget137} from '../core/traffic137.js';
import {clearSegment136} from '../core/walk136.js';
import {groundLanes138,surfaceHeight130,flyoverCorridor130,nextFlyoverLayer130,flyoverLane130,flyoverHeight130,flyoverGrade130,flyoverPortal130,flyoverExit130,elevated130,FLYOVERS136,flyoverAt136,nextPortal136,flyoverApproach136,flyoverGroundBlocked136} from '../core/flyover130.js';
import {compactCrowd126} from '../core/performance126.js';
import {share125,disposeTrees125} from './optimization125.js';
import {trafficDraw96} from '../core/performance96.js';
import {drawTread94} from './visual94.js';
import {canvasTex} from './textures.js';
import {seatTrafficRider94} from './human45.js';
import {poseDue93,effectiveQuality93} from '../core/performance93.js';
import {ambulanceDelay92,ambulanceDue92,ambulanceNext92} from '../core/service92.js';
import {vehicleFinish51} from './vehicle51.js';
import {updateTrafficLOD50,registerVehicleLabel122} from './trafficLOD50.js';
import {onSidewalk76} from '../core/sidewalk76.js';
import {roadAllowed} from '../core/network.js';
import {batchStaticChildren} from './batching50.js';
import {worldPose,sweptImpact,relativeImpact,overlap,sweepZMayOverlap61} from '../core/physics50.js';
import {ambulance49,bike49,rickshaw49} from './vehicle49.js';
import {hornAhead,hornLane,pedestrianPath,spawnTraffic86,crossingEntry86,trafficCull86} from '../core/traffic49.js';
import {emergencyPlan,emergencyYield,shortcutZ} from '../core/urban46.js';
import {policeDetails46} from './street46.js';
import {poseWalk,characterDetail,crowdDetail61} from './human45.js';
import {vehicleDetail45,roundedBody45,signalTraffic45} from './vehicle45.js';
import {reflectiveGlass,contactShadow} from './visual44.js';
import {yieldLane} from '../core/emergency.js';
import {localX65,localJunction65} from '../core/roadplay.js';
import {bypassLane,bypassNear} from '../core/roundabout.js';
import {nextBusStop} from '../core/cityTraffic.js';
import {chooseLane,laneClear,laneStep} from '../core/laneAI.js';
import {BUS_STYLES} from '../core/pickup.js';
import {coordinatedPhase,nextJunction,makeTurn55,sampleTurn55,nextTurnDistance55,turnConflict55,turnEntry55,queueSpeed55,localTurn66} from '../core/trafficNetwork.js';
import {signalPhase} from '../core/smartNav.js';
import {junctionAt} from '../core/junctions.js';
import { parkedAtCurb, trafficLane } from '../core/driveExperience.js';
import * as THREE from 'three';
import { rand, randInt, pick, clamp } from '../core/util.js';
import { LANES_SAME, LANES_ONC, roadCenterX, roadYaw } from './world.js';
import { makePerson } from './rickshawModel.js';
import { carpetTex } from './textures.js';

// Traffic vehicles, obstacles and pedestrians for the driving game. All sizes in metres, front of every model = -Z.
export const KINDS = {
  ambulance: {w:1.9,l:4.8,v:[13,17]},
  police: {w:1.9,l:4.8,v:[6,9]},
  car: { w: 1.8, l: 4.2, v: [7.2, 11] },
  bus: { w: 2.5, l: 10, v: [5.5, 8.2] },
  truck: { w: 2.4, l: 7.5, v: [5, 7.8] },
  rickshaw: { w: 1.2, l: 2.6, v: [3.1, 4.5] },
  erickshaw: {w:1.3,l:2.8,v:[5.4,8.0]},
  bike: { w: 0.8, l: 1.9, v: [6, 10] },
  bicycle: {w:.65,l:1.8,v:[2.5,4]},
  cng: { w: CNG_CONTACT_WIDTH223, l: CNG_CONTACT_LENGTH223, v: [5.5, 8.7] },
};
const geoC = {}, matC = {};
const bx = (w, h, d) => (geoC[`${w},${h},${d}`] ??= share125(new THREE.BoxGeometry(w, h, d)));
const plane120=(w,h)=>(geoC['p'+w+','+h]??=share125(new THREE.PlaneGeometry(w,h)));
const cy = (r, h) => (geoC[`c${r},${h}`] ??= share125(new THREE.CylinderGeometry(r, r, h, 20)));
const mat = (c, o = {}) => (matC[c + JSON.stringify(o)] ??= share125(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })));
const CAR_COLS = [0xd8d8d8, 0x222831, 0x9b1c1c, 0x1c4e9b, 0xf0f0f0, 0x6b6b6b, 0xe0b020,0x316d54,0x71333f,0xc7b08c,0x9ba8b6];
const BUS_COLS = [0xe8c020, 0xc83030, 0x2e8b57, 0x2f6fd0];
const dark = mat(0x151a22, { roughness: 0.2, metalness: 0.4 });
let tireM;
const tireMaterial94=()=>tireM??=share125(new THREE.MeshStandardMaterial({map:canvasTex("tread94",256,128,drawTread94),roughness:.94}));
const tailM = mat(0xff2020, { emissive: 0xff0000, emissiveIntensity: 0.5 });
const headM = mat(0xfff4c8, { emissive: 0xffe9a0, emissiveIntensity: 0.5 });

const busLabels94=new WeakMap();
function busLabel94(tex){if(!busLabels94.has(tex))busLabels94.set(tex,share125(new THREE.MeshBasicMaterial({map:tex,toneMapped:false})));return busLabels94.get(tex);}
function wheel(g,x,y,z,r=.34,w=.22) {
  const axle=new THREE.Group(); axle.position.set(x,y,z); g.add(axle);
  const t=new THREE.Mesh(cy(r,w),tireMaterial94()); t.rotation.z=Math.PI/2; axle.add(t);
  for(const side of [-1,1]) {
    const rim=new THREE.Mesh(cy(r*.61,.025),mat(0x909ba4,{metalness:.65}));rim.rotation.z=Math.PI/2;rim.position.x=side*(w/2+.012);axle.add(rim);
    for(let k=0;k<3;k++){const spoke=new THREE.Mesh(bx(.018,r*.92,.035),mat(0x343b40));spoke.position.x=side*(w/2+.03);spoke.rotation.x=k*Math.PI/3;axle.add(spoke);}
  }
  // Batch each wheel locally; the axle still rotates as one independently animated part.
  batchStaticChildren(axle);
  (g.userData.wheels??=[]).push({axle,r});
}
function rollWheels(e,dt){if(e.mesh.userData.far50)return;for(const w of e.mesh.userData.wheels||[])w.axle.rotation.x-=e.speed*dt/w.r;}

function put(g, mesh, x, y, z) { mesh.position.set(x, y, z); g.add(mesh); return mesh; }

// Bevelled vehicle silhouette with curved bonnet, boot and sloped cabin.
function carShell(width,suv=false,cabin=false){
 const key='shell44-'+width+'-'+suv+'-'+cabin;if(geoC[key])return geoC[key];
 const p=new THREE.Shape();
 if(cabin){p.moveTo(-1.2,.83);p.lineTo(-.62,suv?1.72:1.48);p.quadraticCurveTo(-.45,suv?1.8:1.55,-.2,suv?1.8:1.55);p.lineTo(.82,suv?1.8:1.55);p.quadraticCurveTo(1.16,suv?1.75:1.44,1.54,.86);p.closePath();}
 else {p.moveTo(-2.04,.4);p.quadraticCurveTo(-2.13,.54,-2.08,.71);p.lineTo(-1.68,.93);p.lineTo(1.48,.96);p.quadraticCurveTo(2.05,.92,2.08,.67);p.lineTo(2.04,.42);p.closePath();}
 const g=new THREE.ExtrudeGeometry(p,{depth:width-.13,bevelEnabled:true,bevelSize:.065,bevelThickness:.065,bevelSegments:2,steps:1,curveSegments:6});g.translate(0,0,-(width-.13)/2);g.rotateY(-Math.PI/2);geoC[key]=share125(g);return g;
}
export function makeVehicle(kind,variant=null,personal=false) {
  const g = new THREE.Group(), K = KINDS[kind];
  if(kind==='ambulance'){ambulance49(g,wheel);
  } else if(kind==='police'){
    put(g,new THREE.Mesh(bx(1.9,1.8,4.8),mat(0xf5f5ef)),0,1.2,0);put(g,new THREE.Mesh(bx(1.7,.65,.06),dark),0,1.65,-2.42);
    for(const side of [-1,1]){wheel(g,side*.95,.36,-1.5);wheel(g,side*.95,.36,1.5);put(g,new THREE.Mesh(bx(.04,.24,4.5),mat(kind==='police'?0x174579:0xc92432)),side*.96,1.05,0);if(kind==='ambulance')put(g,new THREE.Mesh(bx(.05,.65,.18),mat(0xc92432)),side*.98,1.65,.6);if(kind==='ambulance')put(g,new THREE.Mesh(bx(.05,.18,.65),mat(0xc92432)),side*.98,1.65,.6);}
    if(kind==='police')policeDetails46(g);
    g.userData.beacons=[-1,1].map(side=>put(g,new THREE.Mesh(bx(.55,.15,.35),new THREE.MeshBasicMaterial({color:0x182035})),side*.4,2.2,-1.25));
  } else if (kind === 'car') {
    const owned=variant&&typeof variant==='object'&&Number.isInteger(variant.id)?variant:null;const c=owned?owned.paint:pick(CAR_COLS);g.userData.paint62=c;if(owned)g.userData.fleetCar160=owned.id; const suv=owned?owned.suv:Math.random()<.35;g.userData.suv62=suv;
    const paint=mat(c,{metalness:.35,roughness:.29});if(personal)g.personalSource194={body:paint};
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
    const style=variant?busDesign153(variant).style:pick(BUS_STYLES), c=style[1],design=busDesign153(style);g.userData.busStyle=style;g.userData.paint62=c;g.userData.fleetDesign153=true;
    put(g, new THREE.Mesh(roundedBody45(2.5,2.6,10,design.modern?.22:design.double?.10:.13), mat(c)), 0, 1.7, 0);
    put(g, new THREE.Mesh(bx(2.52, 0.9, 8.8), dark), 0, 2.1, 0.2);
    put(g, new THREE.Mesh(bx(2.3, 0.2, 9.8), mat(design.roof)), 0, 3.05, 0);
    if(design.modern)put(g,new THREE.Mesh(roundedBody45(1.65,.19,2.3,.07),mat(design.roof)),0,3.22,.5);
    for (const s of [-1, 1]) for (const z of [-3.4, 3.2]) wheel(g, s * 1.2, 0.5, z, 0.5, 0.3);
    for (const s of [-1, 1]) { put(g, new THREE.Mesh(bx(0.4, 0.2, 0.05), headM), s * 0.9, 0.9, -5.02); put(g, new THREE.Mesh(bx(0.4, 0.2, 0.05), tailM), s * 0.9, 0.9, 5.02); }
  } else if (kind === 'truck') {
    const truckStyle=variant??routeTruck153(null),vaccine=truckStyle==='vaccine',medicine=truckStyle!=='cargo';
    g.userData.truckStyle153=truckStyle;g.userData.paint62=medicine?0xf5f5ef:pick([0x2d6a4f, 0xb5651d, 0x335c99]);
    const cargoColor=vaccine?0x173c83:medicine?0xf5f5ef:pick([0xcdbf9a, 0x8a8f98, 0xb8504a]);g.userData.cargoPaint153=cargoColor;
    put(g, new THREE.Mesh(roundedBody45(2.3,1.8,2,.16), mat(g.userData.paint62)), 0, 1.3, -2.7);
    put(g, new THREE.Mesh(bx(2.4, 2.4, 5.2), mat(cargoColor)), 0, 1.7, 1.2);
    if(vaccine){
      const cooling=put(g,new THREE.Mesh(roundedBody45(1.76,.53,.42,.10),mat(0xf3f4ef)),0,2.82,-1.62);cooling.name='vaccine refrigeration unit153';
      for(let i=0;i<4;i++)put(g,new THREE.Mesh(bx(1.31,.055,.035),dark),0,2.66+i*.075,-1.85);
      put(g,new THREE.Mesh(bx(2.38,.11,5.18),mat(0xe8eee9)),0,2.94,1.2);
    }
    if(medicine){const tex=canvasTex(vaccine?'vaccine153':'medicine117',1024,256,(c,w,h)=>{
      c.fillStyle=vaccine?'#173c83':'#f5f5ef';c.fillRect(0,0,w,h);c.fillStyle=vaccine?'#55a6c8':'#176849';c.fillRect(0,h-20,w,20);
      c.textAlign='center';c.fillStyle=vaccine?'#fff7cf':'#174b78';c.font='bold 76px sans-serif';c.fillText('INCEPTA',w/2,105);
      c.font='bold 45px sans-serif';c.fillText(vaccine?'VACCINE LTD.':'PHARMACEUTICALS',w/2,172);
      if(vaccine){c.fillStyle='#dfefff';c.font='bold 22px sans-serif';c.fillText('VACCINE COLD CHAIN',w/2,216);}
    });const m=busLabel94(tex);registerVehicleLabel122(g,m);for(const side of [-1,1])put(g,new THREE.Mesh(plane120(4.6,1.15),m),side*1.225,1.85,1.2).rotation.y=side*Math.PI/2;put(g,new THREE.Mesh(plane120(2.1,.65),m),0,1.85,3.83);g.userData.medicine117=true;}
    for (const s of [-1, 1]) for (const z of [-2.7, 2.2, 3.4]) wheel(g, s * 1.1, 0.45, z, 0.45, 0.3);
    for (const s of [-1, 1]) { put(g, new THREE.Mesh(bx(0.3, 0.2, 0.05), headM), s * 0.8, 0.9, -3.72); put(g, new THREE.Mesh(bx(0.3, 0.2, 0.05), tailM), s * 0.8, 0.9, 3.82); }
  } else if (kind === 'rickshaw') {rickshaw49(g,wheel,makePerson,false);
  } else if (kind === 'cng'||kind==='erickshaw') {
    buildThree154(g,wheel,makePerson,threeDesign154(kind,variant),personal);
  } else if(kind==="bicycle"){
    g.userData.paint62=0x1986a3;wheel(g,0,.34,-.7,.34,.055);wheel(g,0,.34,.7,.34,.055);const frame=put(g,new THREE.Mesh(bx(.055,.055,1.25),mat(0x1986a3)),0,.55,0);frame.rotation.x=.2;put(g,new THREE.Mesh(bx(.08,.48,.08),mat(0x303030)),0,.58,.25);put(g,new THREE.Mesh(bx(.22,.06,.26),dark),0,.83,.25);put(g,new THREE.Mesh(bx(.48,.05,.08),dark),0,.94,-.53);const rider=seatTrafficRider94(makePerson(0x587b42,false,{driver72:true}),.14);rider.position.set(0,.52,.1);rider.scale.setScalar(.82);g.add(rider);
  } else { // original four motorcycle silhouettes
    bike49(g,wheel,makePerson,Math.floor(Math.random()*4));
  }
  if (kind === 'bus' || kind === 'truck' || kind === 'car') {
    const front = kind === 'bus' ? -5.04 : kind === 'truck' ? -3.74 : -2.12;
    const width = K.w;
    put(g,new THREE.Mesh(bx(width*.62,.19,.045),mat(0x22292d)),0,.63,front);
    put(g,new THREE.Mesh(bx(.42,.13,.055),mat(0xe4e8d9)),0,.48,front-.035);
    for(const side of [-1,1]) {
      put(g,new THREE.Mesh(bx(.12,.08,.3),mat(0x343c40)),side*(width/2+.08),kind==='bus'?2.2:1.3,front+.55);
      if(kind==='bus') for(let i=0;i<6;i++) put(g,new THREE.Mesh(bx(.035,.92,.075),mat(0xb4b9b6)),side*1.30,2.1,-3.8+i*1.45);
    }
    if(kind==='bus') {put(g,new THREE.Mesh(bx(1.9,.26,.05),mat(0x183d30,{emissive:0x135c32,emissiveIntensity:.6})),0,2.76,front);}
  }

  if(kind==='bus') {
    const design=busDesign153(g.userData.busStyle),labelName=design.style[0],labelColor=design.style[2];
    const tex=canvasTex('bus153-label-'+labelName,1024,192,(ctx,w,h)=>{
      ctx.fillStyle=design.pattern==='savar'?'#a92532':design.pattern==='dip'?'#263e78':'#173035';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#'+labelColor.toString(16).padStart(6,'0');ctx.fillRect(0,0,w,9);ctx.fillRect(0,h-9,w,9);
      ctx.fillStyle='#fff8e6';ctx.font='bold 112px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(design.label,w/2,h*.42,w-32);
      ctx.font='bold 37px sans-serif';ctx.fillText(design.board,w/2,h*.80,w-36);
    });
    const lm=busLabel94(tex);registerVehicleLabel122(g,lm);for(const side of [-1,1]){const sign=put(g,new THREE.Mesh(plane120(4.8,.49),lm),side*1.31,1.38,.12);sign.rotation.y=side*Math.PI/2;}put(g,new THREE.Mesh(plane120(1.9,.35),lm),0,2.79,-5.16).rotation.y=Math.PI;put(g,new THREE.Mesh(plane120(1.9,.35),lm),0,2.79,5.16);
    applyBusPaint153(g,design.style);
    if(g.userData.busStyle[0]==='BRTC DOUBLE DECKER'){put(g,new THREE.Mesh(bx(2.46,1.35,9.8),mat(g.userData.busStyle[1])),0,3.73,0);put(g,new THREE.Mesh(bx(2.48,.75,8.8),dark),0,3.87,.1);for(const side of [-1,1])for(let k=0;k<6;k++)put(g,new THREE.Mesh(bx(.035,.8,.08),mat(0xc3c5c4)),side*1.25,3.87,-3.7+k*1.45);put(g,new THREE.Mesh(bx(2.15,.75,.06),dark),0,3.85,-4.93);}
    put(g,new THREE.Mesh(bx(2.12,.88,.06),reflectiveGlass()),0,2.12,-5.05);
    put(g,new THREE.Mesh(bx(2.12,.68,.06),reflectiveGlass()),0,2.12,5.06);
    for(const side of [-1,1]){put(g,new THREE.Mesh(bx(.045,.95,8.8),reflectiveGlass()),side*1.27,2.1,.2);put(g,new THREE.Mesh(bx(.06,1.62,.91),mat(0x41525a)),side*1.30,1.46,-3.4);for(let k=0;k<4;k++)put(g,new THREE.Mesh(bx(.05,.04,.72),mat(0x8d9696)),side*1.34,1.0+k*.15,-3.4);}
    put(g,new THREE.Mesh(bx(.06,.88,.07),mat(0xb5b9b6)),0,2.12,-5.09);
    put(g,new THREE.Mesh(bx(2.3,.2,.13),mat(0x343c40)),0,.52,-5.09);
  }
  if(kind==='car') {
    if(g.userData.fleetCar160){const plate=put(g,new THREE.Mesh(bx(.46,.15,.045),mat(0x14a66e)),0,.58,2.16);plate.name='owner fleet green plate160';}
    put(g,new THREE.Mesh(bx(1.65,.12,.12),mat(0x353b40)),0,.42,-2.08);
    put(g,new THREE.Mesh(bx(1.42,.11,.045),mat(0x30343a)),0,.64,2.09);
    put(g,new THREE.Mesh(bx(.40,.10,.03),mat(0xe8e8df)),0,.73,2.1);
  }
  if(!['bike','rickshaw','erickshaw'].includes(kind))vehicleDetail45(g,kind,K);
  vehicleFinish51(g,kind);
  if(['bus','truck','ambulance','police'].includes(kind)){
    const my=kind==='bus'?2.35:1.68,mz=-K.l/2+.48;
    for(const side of [-1,1]){
      put(g,new THREE.Mesh(bx(.23,.045,.075),mat(0x24282c)),side*(K.w/2+.08),my,mz);
      put(g,new THREE.Mesh(bx(.12,.28,.18),mat(kind==='bus'&&busDesign153(g.userData.busStyle).modern?g.userData.paint62:0x263138)),side*(K.w/2+.19),my,mz);
      put(g,new THREE.Mesh(bx(.09,.22,.025),reflectiveGlass()),side*(K.w/2+.19),my,mz+.10);
    }
  }
  if(personal&&g.personalSource194){
    const sources=g.personalSource194;
    sources.wheels=mat(0x909ba4,{metalness:.65});
    if(kind==='car')sources.trim=g.children.filter(o=>o.name?.includes('door handle')).map(o=>o.material);
    bindPersonalMaterials194(g,sources);delete g.personalSource194;
  }
  g.userData.components51=[];g.traverse(o=>{if(o!==g&&o.name)g.userData.components51.push(o.name);});
  g.add(contactShadow(K.w,kind==="cng"?2.7:K.l));
  g.userData = { ...g.userData, w: K.w, l: K.l };
  const lights=g.userData.trafficLights;batchStaticChildren(g,new Set([...(g.userData.beacons||[]),...(g.userData.headlamps210||[]),...(lights?.tail||[]),...(lights?.amber||[]).map(a=>a.m),...g.children.filter(o=>o.name?.endsWith('mudguard210'))]));
  if(kind==='cng')compactCng217(g,g.getObjectByName('seated traffic rider'),g.userData.wheels.map(w=>w.axle));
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
  else { const m = new THREE.Mesh((geoC.pothole120??=share125(new THREE.CircleGeometry(0.8, 14))), mat(0x15161a, { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; g.add(m); }
  return g;
}

export class Traffic {
  constructor(scene, diff, quality) {
    this.scene = scene; this.diff = diff;this.quality=quality;
    this.qm = { low: 0.6, medium: 0.85, high: 1, ultra: 1 }[quality] ?? 0.85;
    this.grid137=new TrafficGrid137();this.ambulanceNext92=ambulanceDelay92(); this.list = []; this.pool50=new Map();this.bridgeFleet155=new BridgeFleet155(); this.pedTimer = 0; this.stats = { passedPeds: 0 };
  }
  get target() { return rhythmCap188(Math.min(trafficBudget137(this.diff.vehicles*Math.max(.85,this.qm)*1.18,this.mobile96,this.renderScale93??1),trafficCap167(this.mobile96,this.renderScale93??1)),this.rhythm188); }
  /** Fill the road with traffic ahead before the trip starts. */
  prime(pz) {
    if(this.flyoverEnabled130){
     for(const f of FLYOVERS136)for(const [z,dir] of [[f.hi-38,-1],[f.lo+42,1]]){
      if(Math.abs(z-pz)>285||this.list.length>=this.target)continue;
      this.spawnBridge141(f,dir,z);

     }
    }
    const initial=this.mobile96?Math.min(this.target,(this.renderScale93??1)<.60?9:15):Math.min(this.target,(this.renderScale93??1)<.60?20:Infinity);for (let i = 0; i < initial * 4; i++) if (this.list.length < initial) this.spawnVehicle(pz, i%5===4, true); for (let i = 0; i < 2; i++) this.spawnObstacle(pz, -4.5); }
  spawnBridge141(f,dir,z,kind=this.bridgeFleet155.next()){
    const K=KINDS[kind],x=flyoverLane130(dir,f);
    if(this.list.some(e=>e.type==='veh'&&e.flyover130&&Math.abs(e.z-z)<12&&Math.abs(e.x-x)<2))return false;
    const mesh=this.bridgeMesh155(kind);mesh.visible=true;
    mesh.userData.kind61=kind;mesh.position.set(roadCenterX(z)+x,flyoverHeight130(z),z);mesh.rotation.set(Math.atan(flyoverGrade130(z)*dir),roadYaw(z)+(dir>0?Math.PI:0),0);
    updateTrafficLOD50(mesh,kind,Math.abs(z-(this.playerZ141??0)),this.quality,this.mobile96&&this.quality!=='ultra',this.renderScale93??1);this.scene.add(mesh);
    const cruise=Math.min(7,rand(K.v[0],K.v[1])*this.diff.speedMul);
    this.list.push({type:'veh',kind,mesh,x,z,w:K.w,l:K.l,dir,cruise,speed:Math.min(4,cruise),flyover130:true,flyoverEnabled130:true,bridgeLast155:f.id});
    return true;
  }
  bridgeMesh155(kind){
    const bucket=this.pool50.get(kind),design=threeDesign154(kind,null);
    if(design){const i=bucket?.findIndex(m=>m.userData.three154===design.id)??-1;return i>=0?bucket.splice(i,1)[0]:makeVehicle(kind,design.id);}
    if(kind==='car'){const i=bucket?.findIndex(m=>!m.userData.fleetCar160)??-1;return i>=0?bucket.splice(i,1)[0]:makeVehicle(kind);}
    return bucket?.pop()||makeVehicle(kind);
  }
  spawnBridgeFeed155(q){
    const kind=this.bridgeFleet155.next(),K=KINDS[kind],mesh=this.bridgeMesh155(kind);
    mesh.userData.kind61=kind;mesh.visible=true;mesh.position.set(roadCenterX(q.z)+q.x,0,q.z);mesh.rotation.set(0,roadYaw(q.z)+(q.dir>0?Math.PI:0),0);
    updateTrafficLOD50(mesh,kind,q.distance,this.quality,this.mobile96&&this.quality!=='ultra',this.renderScale93??1);this.scene.add(mesh);
    const cruise=rand(K.v[0],K.v[1])*this.diff.speedMul;
    this.list.push({type:'veh',kind,mesh,x:q.x,z:q.z,w:K.w,l:K.l,dir:q.dir,cruise,speed:Math.min(4,cruise),flyover130:false,flyoverEnabled130:true,bridgeIntent155:q.f.id,wantTurn:true});return true;
  }
  releaseMesh50(mesh){disposeTrees125([mesh]);}
  clear() { for (const e of this.list) {this.worldWalk136?.crowd125?.release(e);this.releaseMesh50(e.mesh);this.scene.remove(e.mesh);} this.list.length = 0; for(const bucket of this.pool50.values())for(const m of bucket)this.releaseMesh50(m);this.pool50.clear();this.grid137.rebuild([]); }
  lanePicked(dir, z, w, l) {
    const lanes = this.flyoverEnabled130?groundLanes138(dir):dir < 0 ? LANES_SAME : LANES_ONC;
    for (let t = 0; t < 6; t++) {
      const x = this.flyoverEnabled130?pick(lanes):trafficLane(pick(lanes));
      if (!this.list.some((e) => Math.abs(e.x - x) < 2 && Math.abs(e.z - z) < (e.l + l) / 2 + 12)) return x;
    }
    return null;
  }
  spawnVehicle(pz, behind = false, near = false, forcedKind=null,heading=this.playerHeading86??0,priority222=false) {
    const kind = forcedKind||( Math.random()<.09&&!this.list.some(e=>e.kind==='police')?'police':pick(['bike','bike','car', 'car', 'car', 'bus', 'bus', 'truck', 'rickshaw','rickshaw','erickshaw','erickshaw','bike','bicycle','bus','truck','cng','cng','cng','cng']));
    const K = KINDS[kind],spawn=spawnTraffic86(pz,heading,behind,near),dir=spawn.dir,onc=dir>0;
    let z=spawn.z;
    const road203=nearestRoad169(pz,this.playerX203??-6.15),nearRoad203=!forcedKind&&(priority222||Math.random()<.78);
    if(nearRoad203){const forward=Math.cos(heading)>=0?-1:1;z=pz+forward*(behind?-1:1)*(priority222?corridorSpawn222({mobile:this.mobile96,scale:this.renderScale93??1,roll:Math.random()}):corridorDistance206({near,behind,mobile:this.mobile96,scale:this.renderScale93??1,rhythm:this.rhythm188,roll:Math.random()}));}
    let x,turn=null;
    if(!nearRoad203&&!behind&&['bike','bicycle','rickshaw','erickshaw','cng','car'].includes(kind)&&Math.random()<.13){
      let j=junctionAt(z);if(!j.four)j=junctionAt(j.z-180);
      if(Math.abs(j.z-pz)>45&&Math.abs(j.z-pz)<255&&!this.list.some(e=>e.turn&&e.turn.z===j.z)){
       turn=makeTurn55({x:this.flyoverEnabled130?groundLanes138(dir)[0]:dir<0?-4.5:4.5,dir,flyoverEnabled130:!!this.flyoverEnabled130},j.z,'spur');
       const sample=turn.points.find(q=>q.x>=17);if(sample){turn.distance=sample.s;({x,z}=sample);}else turn=null;
      }
    }
    if(!turn)x=kind!=='ambulance'&&kind!=='police'&&Math.random()<.32 ? (dir<0?BYPASS_X-1.5:BYPASS_X+1.5) : this.lanePicked(dir,z,K.w,K.l);
    const local65=!turn&&!forcedKind&&['bike','bicycle','rickshaw','erickshaw','cng','car'].includes(kind)&&(nearRoad203?road203==='local':Math.random()<.13);if(local65)x=localX65(z)+dir*1.7;else if(!turn&&nearRoad203)x=road203==='parallel'?(dir<0?BYPASS_X-1.5:BYPASS_X+1.5):this.lanePicked(dir,z,K.w,K.l);
    if (!turn&&x!=null&&(!roadAllowed(z,x)||flyoverGroundBlocked136(z,x,K.w*.5+.20)))return; if (!local65 && x < -18 && bypassNear(z)) return; if (x === null || this.list.some(e=>Math.abs(e.x-x)<2.5&&Math.abs(e.z-z)<K.l+12)) return;
    const bucket=this.pool50.get(kind);let owned=null;
    if(kind==='car'&&this.fleetCars160&&!this.list.some(e=>e.mesh.userData.fleetCar160)){
      const available=this.fleetCars160();if(available.length&&Math.random()<.42){owned=available[(this.fleetCursor160??0)%available.length];this.fleetCursor160=(this.fleetCursor160??0)+1;}
    }
    const variant=owned??(kind==='bus'?routeBus153(this.routeArea153,Math.random,bucket):kind==='truck'?routeTruck153(this.routeArea153):null);
    const idx=kind==='car'?(bucket?.findIndex(m=>owned?m.userData.fleetCar160===owned.id:!m.userData.fleetCar160)??-1):-1;
    const mesh=(kind==='car'?(idx>=0?bucket.splice(idx,1)[0]:null):takeFleetMesh153(bucket,kind,variant))||makeVehicle(kind,variant);mesh.userData.kind61=kind;mesh.visible=true;updateTrafficLOD50(mesh,kind,Math.abs(z-pz),this.quality,this.mobile96&&this.quality!=='ultra',this.renderScale93??1);mesh.rotation.set(0,0,0);mesh.rotation.y = roadYaw(z) + (onc ? Math.PI : 0);
    if(turn){const n=sampleTurn55(turn,turn.distance+.25);mesh.rotation.y=Math.atan2(-(roadCenterX(n.z)+n.x-roadCenterX(z)-x),-(n.z-z));}
    mesh.position.set(roadCenterX(z) + x, 0, z); this.scene.add(mesh);
    const cruise = rand(K.v[0], K.v[1]) * this.diff.speedMul;
    this.list.push({ type: 'veh', kind, mesh, x, z, w: K.w, l: K.l, dir, cruise, speed: turn?Math.min(cruise,3):local65?Math.min(cruise,5):cruise, turn,local65,flyoverEnabled130:!!this.flyoverEnabled130, impatient: Math.random() < .35 });
    return true;
  }
  spawnObstacle(pz, playerX = -4.5) {
    const kind = 'pothole', O = OBS[kind];
    const z=pz+(Math.cos(this.playerHeading86??0)>=0?-1:1)*rand(120,240);
    if(Math.abs(z-junctionAt(z).z)<18||Math.abs(z-shortcutZ(z))<12)return;
    const x=localX65(z)+pick([-1.55,1.55]);
    if(!roadAllowed(z,x))return;
    if (this.list.some((e) => Math.abs(e.x - x) < 2.5 && Math.abs(e.z - z) < 14)) return;
    const mesh = makeObstacle(kind); mesh.position.set(roadCenterX(z) + x, 0, z); mesh.rotation.y = roadYaw(z); this.scene.add(mesh);
    this.list.push({ type: 'obs', kind, mesh, x, z, w: O.w, l: O.l, solid: O.solid, speed: 0, dir: 0 });
  }
  spawnPed(pz,heading=0) {
    const left = Math.random() < 0.5,dir=Math.cos(heading)>=0?-1:1,j=nextJunction(pz+dir*25,dir),z=j-dir*6.7;
    if(this.flyoverEnabled130&&flyoverApproach136(z,2))return;
    if(this.list.some(e=>e.type==='ped'&&!e.crossed86&&Math.abs(e.z-z)<1&&Math.sign(e.x)===(left?-1:1)))return;
    const mesh = makePerson(pick([0x2a6f4e, 0xb23a5a, 0x335c99, 0xd0a020, 0x6b4a8a])); mesh.scale.setScalar(1.33);
    const x0 = left ? -12.2 : 12.2;if(!clearSegment136(this.worldWalk136?.walkStatic136,z,x0,z,x0)||this.worldWalk136?.crowd125&&!this.worldWalk136.crowd125.clear(null,roadCenterX(z)+x0,z)){this.releaseMesh50(mesh);return;} mesh.position.set(roadCenterX(z) + x0, 0.2, z); mesh.rotation.y = left ? -Math.PI / 2 : Math.PI / 2; this.scene.add(mesh);
    this.list.push({ type: 'ped', kind: 'ped', mesh, x: x0, z, w: 0.6, l: 0.6, vx: (left ? 1 : -1) * rand(1.0, 1.75), speed: 0, dir: 0, t: Math.random() * 6 });
  }
  /** Advance AI. player = {x,z,speed,yaw}. */
  update(dt, p, horn=false) {
    this.hornResponse=0;this.hornPulse236=horn?.65:Math.max(0,(this.hornPulse236||0)-dt);horn=this.hornPulse236>0;this.playerHeading86=p.yaw??0;this.playerZ141=p.z;this.playerX203=p.x;const cross232=crossContext232(p.z,p.x);
    this.signalClock=(this.signalClock||0)+dt;
    this.serviceT=(this.serviceT||0)+dt;
    if(this.serviceT>20&&this.target>0){this.serviceT=0;if(!this.list.some(e=>e.kind==='police'))this.spawnVehicle(p.z,false,true,'police');}
    if(ambulanceDue92(this.signalClock,this.ambulanceNext92,this.list.some(e=>e.kind==='ambulance'),this.target>0)){
      const spawned=this.spawnVehicle(p.z,false,true,'ambulance')===true;
      this.ambulanceNext92=ambulanceNext92(this.signalClock,spawned);
    }
    let n=0,o=0,ped=0,crossing=0;for(const e of this.list){if(e.type==='veh')n++;else if(e.type==='obs')o++;else if(e.type==='ped'){ped++;if(!e.crossed86)crossing++;}}
    this.bridgeClock141=(this.bridgeClock141??0)+dt;
    if(this.flyoverEnabled130&&this.bridgeClock141>=11&&this.target>0&&n<this.target){this.bridgeClock141=0;const q=bridgeFeed155(FLYOVERS136,this.list,p);if(q&&this.spawnBridgeFeed155(q))n++;}
    if((this.rebalance203=(this.rebalance203??0)+dt)>1.4){
      this.rebalance203=0;const road=nearestRoad169(p.z,p.x),forward=Math.cos(p.yaw??0)>=0?-1:1;
      const range=this.mobile96&&(this.renderScale93??1)<.40?105:145;
      const local=this.list.filter(e=>e.type==='veh'&&!e.flyover130&&nearestRoad169(e.z,e.x)===road&&(e.z-p.z)*forward>=-15&&(e.z-p.z)*forward<range).length;
      this.priority222=local<corridorQuota222(this.target);
      if((n>this.target||this.priority222&&n>=this.target)&&this.target>0){
        const i=this.list.findIndex(e=>e.type==='veh'&&!e.flyover130&&e.kind!=='ambulance'&&e.kind!=='police'&&Math.abs(e.z-p.z)>190&&((e.z-p.z)*forward<0||Math.abs(e.z-p.z)>265));
        if(i>=0){this.remove(i);n--;}
      }
    }
    this.spawnCooldown146=Math.max(0,(this.spawnCooldown146??0)-dt);
    if(n<this.target&&this.spawnCooldown146===0&&Math.random()<5.5*dt){
      if(this.spawnVehicle(p.z,this.priority222?false:Math.random()<.55,false,null,p.yaw??0,!!this.priority222))n++;
      this.spawnCooldown146=this.mobile96?.28:.12;
    }
    if (o < Math.min(2,Math.round(this.diff.obstacles * this.qm)) && Math.random() < .30 * dt) this.spawnObstacle(p.z, p.x);
    this.rearTimer = (this.rearTimer || 0) + dt;
    if (this.rearTimer > 7) { this.rearTimer = 0; if (this.target>0&&n<this.target) this.spawnVehicle(p.z, true); }
    this.pedTimer += dt; if (this.pedTimer > 1 / Math.max(0.01, this.diff.ped * this.qm * 3.0)) { this.pedTimer = 0; if(crossing<Math.round(5+4*this.qm)&&ped<Math.round(10+8*this.qm))this.spawnPed(p.z,p.yaw); }
    for(const e of this.list){e.flyoverEnabled130=!!this.flyoverEnabled130;e.previous50=worldPose(e,true,e.previous50??{},e.mesh.rotation.y);
      if(e.type==='veh'&&Math.abs(e.z-p.z)<58){const s=e.safe193??={};Object.assign(s,{x:e.x,z:e.z,flyover130:e.flyover130,turn:e.turn,turnDistance:e.turn?.distance,local65:e.local65,lastTurn:e.lastTurn,bridgeIntent155:e.bridgeIntent155,bridgeLast155:e.bridgeLast155,bridgeWait155:e.bridgeWait155,wantTurn:e.wantTurn,roundYaw:e.roundYaw,exitPlans155:e.exitPlans155,exitPlanKey155:e.exitPlanKey155,rx:e.mesh.rotation.x,ry:e.mesh.rotation.y});}else e.safe193=null;
    }
    // Bounded intermittent slow/stalled car ahead. Existing actor joins normal
    // AI gap checks, brakes gradually, and resumes after a short obstruction.
    this.incidentClock202=(this.incidentClock202??0)+dt;
    if(this.target>0&&this.incidentClock202>42){this.incidentClock202=0;
      if(!this.list.some(e=>e.incident202>0)&&Math.random()<.45){
        const dir=Math.cos(p.yaw)>=0?-1:1;
        const car=this.list.find(e=>e.kind==='car'&&!e.turn&&!e.flyover130&&!e.bridgeIntent155&&!e.local65&&e.x*dir>6&&e.dir===dir&&(e.z-p.z)*dir>48&&(e.z-p.z)*dir<116&&Math.abs(e.z-junctionAt(e.z).z)>26);
        if(car)car.incident202=7+Math.random()*7;
      }
    }
    this.grid137.rebuild(this.list);
    const pvz = -p.speed * Math.cos(p.yaw);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i],near=this.grid137.near(e.z,100);
      if (e.type === 'veh') {
        e.mesh.visible=trafficDraw96(Math.abs(e.z-p.z),this.mobile96,this.renderScale93);
        // Hidden mobile actors keep all physical state but leave the rendering
        // tree; Three otherwise traverses their detailed children every frame.
        if(e.mesh.visible){if(e.mesh.parent!==this.scene)this.scene.add(e.mesh);}
        else if(e.mesh.parent===this.scene)this.scene.remove(e.mesh);
        if(e.mesh.visible&&(e.lodT57=(e.lodT57??(i%9)*.026)+dt)>.24){e.lodT57=0;updateTrafficLOD50(e.mesh,e.kind,Math.abs(e.z-p.z),effectiveQuality93(this.quality,this.renderScale93??1),this.mobile96&&this.quality!=='ultra',this.renderScale93??1);}
        if(e.mesh.visible&&e.kind==='ambulance')e.mesh.userData.beacons.forEach((b,i)=>b.material.color.setHex(Math.floor(this.signalClock*5)%2===i?(i?0x3388ff:0xff2222):0x182035));
        if(e.mesh.visible&&e.kind==='police')e.mesh.userData.beacons?.forEach((b,i)=>b.material.color.setHex(Math.floor(this.signalClock*3)%2===i?0x326cff:0x182035));
        if(e.flyover130&&!e.turn){
          const bridge=flyoverAt136(e.z);if(!bridge){e.flyover130=false;continue;}const leave=flyoverExit130(e.dir,bridge),entry=leave-e.dir*5.7;
          let gap=1e5,lead=6;
          for(let k=0;k<=near.length;k++){const o=k===near.length?p:near[k];if(o===e||(!o.flyover130&&elevated130(e))||Math.abs(o.x-e.x)>1.9)continue;const d=(o.z-e.z)*e.dir;if(d>0&&d-(e.l+(o.l||o.length||2.6))/2<gap){gap=d-(e.l+(o.l||o.length||2.6))/2;lead=o.dir===e.dir?o.speed:o===p?Math.max(0,pvz*e.dir):0;}}
          const dist=Math.max(0,(entry-e.z)*e.dir),ready=dist<=Math.max(.35,e.speed*dt+.1);
          const t=ready?bridgeExit155(e,bridge,near,p,this.signalClock):null;
          const desired=Math.min(queueSpeed55(gap,lead,Math.min(6,e.cruise),e.speed),t?6:Math.sqrt(2*4*dist));
          e.speed+=clamp(desired-e.speed,-10*dt,3*dt);
          e.z+=e.dir*Math.min(dist,e.speed*dt);
          if(dist<=Math.max(.001,e.speed*dt)){e.z=entry;if(t){e.flyover130=false;e.turn=t;e.exitPlans155=null;e.exitPlanKey155=null;e.bridgeLast155=bridge.id;e.bridgeIntent155=null;e.speed=Math.min(Math.max(e.speed,.6),2.5);e.mesh.rotation.x=0;}else e.speed=0;}
          e.x=flyoverLane130(e.dir,bridge);e.mesh.position.set(roadCenterX(e.z)+e.x,surfaceHeight130(e),e.z);e.mesh.rotation.y=roadYaw(e.z)+(e.dir>0?Math.PI:0);e.mesh.rotation.x=e.flyover130?Math.atan(flyoverGrade130(e.z)*e.dir):0;
          if(e.mesh.visible)signalTraffic45(e.mesh,desired<e.speed+.1,0,this.signalClock);if(e.mesh.visible&&Math.abs(e.z-p.z)<145)rollWheels(e,dt);if(Math.abs(e.z-p.z)>300)this.remove(i);continue;
        }
        if(e.kind==='ambulance'){
          const jd=Math.abs(e.z-junctionAt(e.z).z),plan=emergencyPlan(e,near,p,jd);
          if(e.emergencyLane==null||Math.abs(e.x-e.emergencyLane)<.08)e.emergencyLane=plan.x;
          const lateral=e.emergencyLane;const step=Math.min(Math.abs(lateral-e.x),dt*6.0);
          // Cross median only within a junction; no signal-related stopping.
          if(e.x*lateral>=0||jd<5||Math.abs(e.x)<1.6)e.x+=Math.sign(lateral-e.x)*step;
          e.speed+=clamp(plan.target-e.speed,-12*dt,5*dt);
          e.z+=e.speed*e.dir*dt;e.mesh.position.set(roadCenterX(e.z)+e.x,0,e.z);
          e.mesh.rotation.y=roadYaw(e.z)+(e.dir>0?Math.PI:0);if(e.mesh.visible)rollWheels(e,dt);
          if(trafficCull86(e,p))this.remove(i);continue;
        }
        if(e.local65&&!e.turn){
          let gap=1e5,lead=e.cruise;
          for(let k=0;k<=near.length;k++){const o=k===near.length?p:near[k];if(o===e||Math.abs(o.x-e.x)>2.2)continue;const d=(o.z-e.z)*e.dir;if(d>0&&d-(e.l+(o.l||o.length||2.6))/2<gap){gap=d-(e.l+(o.l||o.length||2.6))/2;lead=o.dir===e.dir?o.speed:0;}}
          const desired=queuePace206(gap,lead,Math.min(e.cruise,7),e.speed);e.speed+=clamp(desired-e.speed,-10*dt,queueAcceleration206(e.kind,gap,e.speed)*dt);
          const oldZ=e.z,oldX=e.x,advance206=queueAdvance206(gap,e.speed,dt);let nextZ=e.z+e.dir*advance206;if(advance206+1e-7<e.speed*dt)e.speed=0;
          const alley=shortcutZ(e.z),alleyEntry=alley-e.dir*2.4,viaAlley=(alleyEntry-e.z)*e.dir>=0&&(nextZ-alleyEntry)*e.dir>=0;const j=viaAlley?alley:nextJunction(e.z,e.dir),entry=j-e.dir*(viaAlley?2.4:5.7);
          if(e.wantTurn===undefined||(e.turnChoice232!==undefined&&e.turnChoice232!==j)){e.wantTurn=Math.random()<(cross232?.j===j ? .78 : .55);e.turnChoice232=j;}
          if(e.wantTurn&&(localJunction65(j)||viaAlley)&&e.lastTurn!==j&&(entry-e.z)*e.dir>=0&&(nextZ-entry)*e.dir>=0){
            const t=localTurn66(e,j);
            if(turnEntry55(e,t,near,p)){e.turn=t;e.z=entry;e.x=t.from;e.mesh.position.set(roadCenterX(entry)+e.x,0,entry);e.speed=Math.min(e.speed,3.5);e.wantTurn=undefined;continue;}
            e.lastTurn=j;e.wantTurn=undefined;
          }
          e.z=nextZ;e.x=localX65(e.z)+e.dir*1.7;
          const dx=roadCenterX(e.z)+e.x-roadCenterX(oldZ)-oldX,dz=e.z-oldZ;
          e.mesh.position.set(roadCenterX(e.z)+e.x,0,e.z);if(Math.hypot(dx,dz)>.0001)e.mesh.rotation.y=Math.atan2(-dx,-dz);
          if(Math.abs(e.z-p.z)>300){this.remove(i);continue;}if(e.mesh.visible&&Math.abs(e.z-p.z)<145)rollWheels(e,dt);continue;
        }
        if(e.turn){
          const t=e.turn,limit=t.mode==='alley'?2.5:4.2;
          const desired=nextTurnDistance55(t,Math.min(limit,e.cruise)*dt,this.signalClock);
          const probe=sampleTurn55(t,Math.min(t.length,desired+1.1)),now=sampleTurn55(t);
          const heading=Math.atan2(-(roadCenterX(probe.z)+probe.x-roadCenterX(now.z)-now.x),-(probe.z-now.z));
          const future=worldPose({...e,x:probe.x,z:probe.z,heading},true),step=sampleTurn55(t,desired),stepPose=worldPose({...e,x:step.x,z:step.z,heading},true);
          const obstacles=[...near,p].filter(o=>o!==e&&!(o.type==='obs'&&!o.solid)&&Math.abs(o.z-probe.z)<12&&Math.abs(o.x-probe.x)<12);
          const poseOf=o=>o===p?worldPose(p):worldPose(o,true,{},o.mesh.rotation.y);
          const blocked=obstacles.some(o=>overlap(stepPose,poseOf(o)));
          const caution=obstacles.some(o=>overlap({...future,w:e.w+.35,l:e.l+.7},poseOf(o)));
          const target=blocked||desired<=t.distance?0:Math.min(limit,e.cruise,caution?1.0:Infinity);
          e.speed+=clamp(target-e.speed,-10*dt,3*dt);
          if(!blocked)t.distance=nextTurnDistance55(t,e.speed*dt,this.signalClock);
          const q=sampleTurn55(t),dx=roadCenterX(q.z)+q.x-roadCenterX(e.z)-e.x,dz=q.z-e.z;
          e.x=q.x;e.z=q.z;e.mesh.position.set(roadCenterX(e.z)+e.x,0,e.z);
          if(Math.hypot(dx,dz)>.0001)e.mesh.rotation.y=Math.atan2(-dx,-dz);
          if(e.mesh.visible)signalTraffic45(e.mesh,target===0,t.mode==='spur'?e.dir:-Math.sign(t.to-t.from)*e.dir,this.signalClock);if(e.mesh.visible)rollWheels(e,dt);
          if(q.done){if(t.mode==='flyover-entry'){e.flyover130=true;e.bridgeLast155=flyoverAt136(e.z)?.id??e.bridgeIntent155;e.bridgeIntent155=null;}if(t.mode==='local66')e.local65=t.localExit;e.turn=null;e.lastTurn=t.z;e.laneCooldown=3;}
          if(Math.abs(e.z-p.z)>300)this.remove(i);continue;
        }
        let gap = 1e9, ls = e.cruise, playerAhead = false;
        for (const o2 of near) {
          if (o2 === e || elevated130(o2) || (o2.type === 'obs' && !o2.solid) || Math.abs(o2.x - e.x) > (e.w + o2.w) / 2 + 0.3) continue;
          const d = (o2.z - e.z) * e.dir; if (d <= 0) continue;
          const g = d - (e.l + o2.l) / 2; if (g < gap) { gap = g; ls = Math.max(0, (o2.type === 'veh'&&o2.dir===e.dir ? o2.speed : 0)); }
        }
        if (!elevated130(p)&&Math.abs(p.x - e.x) < (e.w + (p.width||1.3)) / 2 + 0.4) {
          const d = (p.z - e.z) * e.dir;
          if (d > 0) { const g = d - (e.l + (p.length||2.6)) / 2; if (g < gap) { gap = g; ls = Math.max(0, pvz * e.dir); playerAhead = true; } }
        }
        const junctionDistance=Math.abs(nextJunction(e.z,e.dir)-e.z);
        e.laneCooldown=Math.max(0,(e.laneCooldown||0)-dt);
        if((horn||(!p.parked243&&Math.abs(p.speed)>e.speed+1.8&&Math.abs(p.x-e.x)<1.2&&Math.abs(p.z-e.z)<24))&&e.laneTarget==null&&!e.hornCooldown&&!e.bridgeIntent155){const lane=hornLane(e,near,p,junctionDistance);if(lane!==null){e.laneOrigin=e.x;e.laneTarget=lane;e.hornYield=true;e.hornCooldown=5;if(horn)this.hornResponse++;}}
        e.hornCooldown=Math.max(0,(e.hornCooldown||0)-dt);
        if(e.laneTarget==null && !e.laneCooldown && !e.bridgeIntent155 && !(e.kind==='bus' && e.x>-18 && e.stopWait>0)){
          e.laneTarget=(emergencyYield(e,near)?yieldLane(e,x=>laneClear(e,x,near,p)):null)??preferredLane149(e,near,p,junctionDistance,gap)??((e.kind==='bus'&&e.lastStop!==nextBusStop(e.z,e.dir)&&Math.abs(nextBusStop(e.z,e.dir)-e.z)<35)?null:chooseLane(e,near,p,junctionDistance,gap,ls));
          if(e.laneTarget!=null)e.laneOrigin=e.x;
        }
        if(e.laneTarget!=null){
          if(laneClear(e,e.laneTarget,near,p)){
            e.x=laneStep(e.x,e.laneTarget,dt*(e.hornYield?2.0:1));
            if(Math.abs(e.x-e.laneTarget)<.001){e.laneTarget=null;e.laneCooldown=e.hornYield?8:5;e.hornYield=false;}
          }else if(Number.isFinite(e.laneOrigin)&&Math.abs(e.x-e.laneOrigin)>.05&&laneClear(e,e.laneOrigin,near,p)){e.laneTarget=e.laneOrigin;}else{e.laneTarget=null;e.laneCooldown=2.5;e.hornYield=false;}
        }
        let target = Math.min(e.cruise*rhythmPace188(this.rhythm188,e.kind),busTarget149(e,dt));if(e.incident202>0){e.incident202=Math.max(0,e.incident202-dt);target=Math.min(target,.45);} if(e.x<-18&&bypassNear(e.z))target=Math.min(target,3.5);
        if (gap < 5 + e.speed * 2.6) target=Math.min(target,queuePace206(gap,ls,e.cruise,e.speed,e.kind==='bus'||e.kind==='truck'));
        if(playerAhead&&Math.abs(p.speed)<1)target=Math.min(target,queueSpeed55(gap-.65,ls,e.cruise,e.speed));
        const j={z:nextJunction(e.z,e.dir)}, stop=j.z-e.dir*(this.flyoverEnabled130?portalStop141(j.z):9), dist=(stop-e.z)*e.dir;
        const mustStop=coordinatedPhase(this.signalClock,j.z)!=='green'||turnConflict55(e,near,j.z);
        if(dist>=0&&dist<25&&mustStop) target=Math.min(target,Math.sqrt(2*5*Math.max(0,dist-.5)));
        // Denied lateral manoeuvres are cancelled above. Forward gap, signal,
        // and final swept collision checks still decide whether to move.
        const emergency=emergencyYield(e,near);if(emergency&&e.dir!==emergency.dir)target=Math.min(target,1.0);
        e.speed += clamp(target - e.speed, -9 * dt, queueAcceleration206(e.kind,gap,e.speed)*dt);
        const advance206=queueAdvance206(gap,e.speed,dt);let nextZ=e.z+e.dir*advance206;if(advance206+1e-7<e.speed*dt)e.speed=0;const cross=nextJunction(e.z,e.dir);
        // Do not allow a normal vehicle to overshoot a red stop line during a single physics step.
        if(mustStop&&dist>=0&&(nextZ-stop)*e.dir>=-.5){nextZ=stop-e.dir*.5;e.speed=0;}
        if(e.bridgeIntent155){e.wantTurn=true;if(e.bridgeWait155>0)e.bridgeWait155+=dt;}
        if(e.wantTurn===undefined||(e.turnChoice232!==undefined&&e.turnChoice232!==cross&&!e.bridgeIntent155)){e.wantTurn=e.kind!=='bus'&&e.kind!=='truck'&&Math.random()<(cross232?.j===cross ? .76 : .42);e.turnChoice232=cross;}
        const alley=shortcutZ(e.z),four=junctionAt(cross).four;
        const useAlley=!e.bridgeIntent155&&e.x<8&&e.dir<0&&!['bus','truck','ambulance','police'].includes(e.kind)&&Math.random()<.65&&e.lastTurn!==alley&&(alley-e.dir*2.4-e.z)*e.dir>=0&&(nextZ-(alley-e.dir*2.4))*e.dir>=0;
        const candidate=nextPortal136(e.z,e.dir);const pilotEntry=this.flyoverEnabled130&&!useAlley&&candidate&&Math.abs(e.x)<=9.1&&cross===flyoverPortal130(e.dir,candidate)&&['car','cng','rickshaw','erickshaw','bike','bicycle'].includes(e.kind);
        if(e.bridgeIntent155&&(!candidate||candidate.id!==e.bridgeIntent155))e.bridgeIntent155=null;
        const mode=pilotEntry?'flyover-entry':useAlley?(e.x<-18&&Math.random()<.55?'local66':'alley'):e.x<-18&&localJunction65(cross)&&!['bus','truck','ambulance','police'].includes(e.kind)&&Math.random()<.55?'local66':four&&Math.abs(e.x)<8&&Math.random()<.45?'spur':'connector';
        const turnZ=useAlley?alley:cross,entry=turnZ-e.dir*(useAlley?2.4:5.7);
        const mayStart=(!e.bridgeIntent155||pilotEntry)&&e.laneTarget==null&&e.wantTurn&&e.lastTurn!==turnZ&&(entry-e.z)*e.dir>=0&&(nextZ-entry)*e.dir>=0&&(useAlley||!mustStop);
        if(mayStart){
          const t=mode==='local66'?localTurn66(e,turnZ):makeTurn55(e,turnZ,mode,pilotEntry?flyoverLane130(e.dir,candidate):null);
          if((pilotEntry?exitClear141(e,t,near,p):turnEntry55(e,t,near,p))){e.turn=t;e.z=entry;e.x=t.from;e.mesh.position.set(roadCenterX(entry)+e.x,0,entry);e.speed=Math.min(e.speed,3.5);e.wantTurn=undefined;continue;}
          // A designated feeder may wait before the entrance, but not hold the
          // main traffic lane forever if the ramp is genuinely occupied.
          if(pilotEntry&&e.bridgeIntent155){e.bridgeWait155=(e.bridgeWait155??0)+dt;if(e.bridgeWait155<9){e.z=entry-e.dir*.12;e.speed=0;e.mesh.position.set(roadCenterX(e.z)+e.x,0,e.z);continue;}e.bridgeIntent155=null;}
          e.lastTurn=turnZ;e.wantTurn=undefined;
        }
        {const oldZ=e.z,oldX=e.x;e.z=nextZ;if(e.x<-18){e.x=bypassLane(e.z,e.dir);e.roundYaw=Math.atan2(-(roadCenterX(e.z)+e.x-roadCenterX(oldZ)-oldX),-(e.z-oldZ));}}
        if(e.mesh.visible)signalTraffic45(e.mesh,target<e.speed-.25||e.incident202>0,e.laneTarget==null?0:-Math.sign(e.laneTarget-e.x)*e.dir,this.signalClock);
        if(e.mesh.visible&&Math.abs(e.z-p.z)<145)rollWheels(e,dt);if(Math.abs(e.z-p.z)>300){this.remove(i);continue;} e.mesh.position.set(roadCenterX(e.z) + e.x, 0, e.z); const heading=e.x<-18&&bypassNear(e.z)&&Number.isFinite(e.roundYaw)?e.roundYaw:roadYaw(e.z)+(e.dir>0?Math.PI:0)+(e.laneTarget==null?0:Math.sign(e.laneTarget-e.x)*e.dir*.16);const delta=Math.atan2(Math.sin(heading-e.mesh.rotation.y),Math.cos(heading-e.mesh.rotation.y)); e.mesh.rotation.y+=delta*Math.min(1,dt*7);
        if (trafficCull86(e,p)) this.remove(i);
      } else if (e.type === 'ped') {
        if(e.crossed86){
          const dz=e.walkDir86*dt*1.2;
          if((e.pause236??0)>0){e.pause236=Math.max(0,e.pause236-dt);poseWalk(e.mesh,e.t,0);continue;}
          if(onSidewalk76(e.z+dz,e.x,.32)&&this.pedClear136(e,e.z+dz,e.x)){e.block236=0;e.z+=dz;e.t+=dt*5;e.mesh.rotation.y=roadYaw(e.z)+(e.walkDir86>0?Math.PI:0);e.mesh.position.set(roadCenterX(e.z)+e.x,.08,e.z);if(Math.abs(e.z-p.z)<50)poseWalk(e.mesh,e.t,.8);}
          else {poseWalk(e.mesh,e.t,0);e.block236=(e.block236??0)+dt;if(e.block236>2.4){e.walkDir86*=-1;e.block236=0;e.pause236=2.0;}}
          if(Math.abs(e.z-p.z)>105)this.remove(i);
          continue;
        }
        const heard=horn&&hornAhead(p,e);const waiting=Math.abs(e.x)>=9.3&&e.x*e.vx<0&&!e.entered86&&!crossingEntry86(this.signalClock,junctionAt(e.z).z,e.vx);let v=waiting?0:pedestrianPath(e,near,p,dt,heard);if(v&&!this.pedClear136(e,e.z,e.x+v*dt))v=0;const walking=Math.abs(v)>0; if(walking){if(heard&&Math.abs(e.x)<9.3&&!e.heard){this.hornResponse++;e.heard=true;} e.x+=v*dt;if(Math.abs(e.x)<9.3)e.entered86=true; e.t+=dt*6*(heard?1.5:1);e.mesh.rotation.y=v>0?-Math.PI/2:Math.PI/2;e.vx=Math.sign(v)*(Math.abs(e.vx)||1.1);e.wait=0;}else if(!heard)e.heard=false; e.mesh.position.x = roadCenterX(e.z) + e.x; e.mesh.position.y = .055 + (walking?Math.abs(Math.sin(e.t))*.023:0);
        const pd=Math.abs(e.z-p.z);
        if(poseDue93(e,dt,pd,this.renderScale93)){crowdDetail61(e.mesh,pd,effectiveQuality93(this.quality,this.renderScale93??1),compactCrowd126(this.mobile96,this.quality,this.renderScale93));poseWalk(e.mesh,e.t,walking?1:0);}
        if(Math.abs(e.x)>11.6&&e.x*e.vx>0){e.x=Math.sign(e.x)*11.6;e.crossed86=true;e.walkDir86=Math.sign(e.z-junctionAt(e.z).z)||1;e.vx=0;}
        else if(Math.abs(e.z-p.z)>185)this.remove(i);
      } else if (e.z - p.z > 40 || p.z-e.z>300) this.remove(i);
    }
    // Final local safety check covers corners, lane changes and bridge merge
    // branches, without an all-city all-pairs pass.
    const playerPose193=worldPose(p);
    for(const e of this.list){
      const saved=e.safe193;if(e.type!=='veh'||!saved)continue;
      const after=worldPose(e,true,{},e.mesh.rotation.y),before=e.previous50;
      const moved=Math.abs(after.x-before.x)+Math.abs(after.z-before.z)+Math.abs(after.y-before.y)>.0001;if(!moved)continue;
      let blocked=newAIOverlap193(before,after,playerPose193,playerPose193);
      if(!blocked)for(const o of this.grid137.near(e.z,14)){
        if(o===e||o.type!=='veh'||Math.abs(o.z-e.z)>(e.l+o.l)*.5+2||Math.abs(o.x-e.x)>12)continue;
        const pose=worldPose(o,true,{},o.mesh.rotation.y);
        if(newAIOverlap193(before,after,o.previous50??pose,pose)){blocked=true;break;}
      }
      if(blocked){e.x=saved.x;e.z=saved.z;e.flyover130=saved.flyover130;e.local65=saved.local65;e.lastTurn=saved.lastTurn;e.turn=saved.turn;e.bridgeIntent155=saved.bridgeIntent155;e.bridgeLast155=saved.bridgeLast155;e.bridgeWait155=saved.bridgeWait155;e.wantTurn=saved.wantTurn;e.roundYaw=saved.roundYaw;e.exitPlans155=saved.exitPlans155;e.exitPlanKey155=saved.exitPlanKey155;
       if(e.turn)e.turn.distance=saved.turnDistance;e.speed=0;e.mesh.position.set(roadCenterX(e.z)+e.x,surfaceHeight130(e),e.z);e.mesh.rotation.x=saved.rx;e.mesh.rotation.y=saved.ry;}
    }
  }
  pedClear136(e,z,x){
    const world=this.worldWalk136,wx=roadCenterX(z)+x;
    if(!clearSegment136(world?.walkStatic136,e.z,e.x,z,x))return false;
    if(this.list.some(o=>o!==e&&o.type==='ped'&&Math.hypot(roadCenterX(o.z)+o.x-wx,o.z-z)<.75))return false;
    return !world?.crowd125||world.crowd125.move(e,wx,z);
  }
  trimPool167(){
    const limit=vehiclePoolLimit167(this.mobile96,this.renderScale93??1);
    let count=0;for(const b of this.pool50.values())count+=b.length;
    if(count<=limit)return;
    for(const b of this.pool50.values())while(count>limit&&b.length){this.releaseMesh50(b.pop());count--;}
  }
  remove(i) { const e = this.list[i];this.grid137?.remove(e);this.worldWalk136?.crowd125?.release(e);this.scene.remove(e.mesh);this.list.splice(i,1);
    if(e.type==='veh'){if(!this.pool50.has(e.kind))this.pool50.set(e.kind,[]);const bucket=this.pool50.get(e.kind);const pooled=[...this.pool50.values()].reduce((n,b)=>n+b.length,0);if(bucket.length<2&&pooled<vehiclePoolLimit167(this.mobile96,this.renderScale93??1)){bucket.push(e.mesh);return;}}
    this.releaseMesh50(e.mesh);
  }
  /** Award once when a vehicle passes close enough to be tense but without contact. */
  nearMiss(p) {
    const events = [];
    for (const e of this.list) {
      if (e.type !== 'veh'||Math.abs(surfaceHeight130(p)-surfaceHeight130(e))>2.6) continue;
      const longitudinal = Math.abs(e.z - p.z);
      const lateral = Math.abs(e.x - p.x) - (e.w / 2 + 0.72);
      const passed = (e.dir < 0 && e.z > p.z - 1.2) || (e.dir > 0 && e.z < p.z + 1.2);
      if (!e.nearMissAwarded && longitudinal < (e.l / 2 + 1.8) && lateral > 0.12 && lateral < 1.5 && passed) {
        e.nearMissAwarded = true; events.push({ gap: lateral, kind: e.kind });
      }
    }
    return events;
  }

  /** Continuous oriented contact. Never skip a real contact merely because player is parked. */
  collide(p, previous=null) {
    const from=previous||p, a0=worldPose(from),a1=worldPose(p), hits=[];
    let first=null;
    for(let i=this.list.length-1;i>=0;i--){
      const e=this.list[i];
      if(!sweepZMayOverlap61(a0,a1,e.previous50?.z??e.z,e.z,e.w,e.l)){if(e.type==='ped')e.contact97=false;continue;}
      const b1=worldPose(e,true,{},e.mesh.rotation.y),b0=e.previous50||b1;
      const h=sweptImpact(a0,a1,b0,b1);if(!h){if(e.type==='ped'&&Math.hypot(a1.x-b1.x,a1.z-b1.z)>3)e.contact97=false;continue;}
      if(e.type==='ped'&&h.initial&&Math.hypot(a1.x-b1.x,a1.z-b1.z)>Math.hypot(a0.x-b0.x,a0.z-b0.z)+.00001)continue;
      if(e.type==='obs'&&!e.solid){hits.push({e,kind:'pothole',rel:Math.abs(p.speed)});this.remove(i);continue;}
      if(!first||h.t<first.h.t)first={e,h,b1};
    }
    if(first){
      const {e,h,b1}=first;const rel=relativeImpact(p,{...e,heading:e.mesh.rotation.y}),ped=e.type==='ped';
      const moved=Math.hypot(a0.x-a1.x,a0.z-a1.z);
      if(!h.initial){if(moved>0.001){const z=from.z+(p.z-from.z)*h.safe;const x=a0.x+(a1.x-a0.x)*h.safe-roadCenterX(z);const layer=h.safe<.5?!!from.flyover130:!!p.flyover130;if(roadAllowed(z,x,layer)&&(!p.flyoverEnabled130||layer||!flyoverGroundBlocked136(z,x,(p.width||1.3)/2+.1))){p.x=x;p.z=z;if(p.flyoverEnabled130)p.flyover130=layer;}}
        p.yaw=(from.yaw||0)+Math.atan2(Math.sin(p.yaw-(from.yaw||0)),Math.cos(p.yaw-(from.yaw||0)))*h.safe;
      }
      // For a stopped vehicle touched by moving AI, resolve the overlap without teleporting.
      if(overlap(worldPose(p),b1)){
        const c=worldPose(p),dx=c.x-b1.x,dz=c.z-b1.z;
        const sign=Math.abs(dx)>.2?Math.sign(dx):0,zz=Math.sign(dz)||1;
        for(let k=0;k<8&&overlap(worldPose(p),b1);k++){const x=p.x+(sign&&Math.abs(dx)>Math.abs(dz)?sign*.15:0),z=p.z+(sign&&Math.abs(dx)>Math.abs(dz)?0:zz*.15);const layer=nextFlyoverLayer130(p,z,x,!!p.flyoverEnabled130);if(layer===null||!roadAllowed(z,x,layer)||(p.flyoverEnabled130&&!layer&&flyoverGroundBlocked136(z,x,(p.width||1.3)/2+.1)))break;p.x=x;p.z=z;if(p.flyoverEnabled130)p.flyover130=layer;}
      }
      if(ped){const moving=Math.abs(p.speed)>=.5;p.speed=0;if(moving&&!e.contact97){hits.push({e,kind:'ped',rel});if(rel>=1.2)e.contact97=true;}return hits;}
      if(!h.initial||moved>.06||this.contact193!==e)hits.push({e,kind:'crash',rel});this.contact193=e;
      if(rel<2.5||parkedAtCurb(p))p.speed=0;
    }else this.contact193=null;
    return hits;
  }
}
