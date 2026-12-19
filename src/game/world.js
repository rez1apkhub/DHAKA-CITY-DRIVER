import {UrbanStreet46} from './street46.js';
import {poseWalk,sidewalkMotion,characterDetail} from './human45.js';
import {roadBump,curbTexture,avenueTree,narrowFrontage} from './visual44.js';
import {graphicsProfile} from '../core/driving44.js';
import {brickFootpathTexture,deodarTree} from './footpath43.js';
import { DROPOFF_ZONE } from '../core/journey.js';
import {ROUND_X,ROUND_R,ISLAND_R,roundZ} from '../core/roundabout.js';
import { junctionAt, branchOpen } from '../core/junctions.js';
import * as THREE from 'three';
import { roadTex, zebraTex, facadeTex, facadeLit, signTex, SIGN_COUNT, bannerTex } from './textures.js';
import { rand, randInt, clamp, lerp } from '../core/util.js';
import { safeFront } from '../core/roadSafety.js';
import { Shyamoli3D } from './shyamoli3d.js';
import { districtOccupies } from '../core/shyamoliDistrict.js';
import { makePerson } from './rickshawModel.js';

// ILLUSTRATIVE 3D scenery: a procedurally generated two-way Dhaka-style avenue (lanes, median, sidewalks,
// shops, trees, street lights). It is NOT built from OpenStreetMap geometry - see README.
export const ROAD_HALF = 9;      // road spans x in [-9, 9]; lanes 3 m wide
export const WALK_EDGE = 13;     // sidewalk outer edge
export const LANES_SAME = [-7.5, -4.5, -1.5];   // direction of travel: -Z
export const LANES_ONC = [1.5, 4.5, 7.5];       // oncoming: +Z

// Shared centerline: gentle bends and tighter S-curves in the main drivable road.
export { center as roadCenterX, yaw as roadYaw } from '../core/roadplay.js';
import { center as roadCenterX, yaw as roadYaw } from '../core/roadplay.js';

function curvedStrip(width, material, centerZ, span = 600, y = 0.018, gapSide = null) {
  const positions = [], uvs = [], indices = [];
  const steps = 300;
  const baseX = roadCenterX(centerZ);
  for (let i = 0; i <= steps; i++) {
    const localZ = -span / 2 + span * i / steps, globalZ = centerZ + localZ;
    const x = roadCenterX(globalZ) - baseX;
    const dx = roadCenterX(globalZ + 0.5) - roadCenterX(globalZ - 0.5);
    const nx = 1, nz = 0; // same lateral coordinate as vehicle AI
    positions.push(x + nx * width / 2, y, localZ + nz * width / 2, x - nx * width / 2, y, localZ - nz * width / 2);
    uvs.push(0, i / steps, 1, i / steps);
    if (i < steps && !(gapSide!==null && (gapSide===0 ? Math.abs(globalZ+1-junctionAt(globalZ+1).z)<7 : branchOpen(globalZ+1,gapSide,1)))) { const k = i * 2; indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(indices); geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function roadRibbon(points, width, material) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], 0.018, p[1])));
  const samples = curve.getPoints(28), verts = [], indices = [];
  for (let i = 0; i < samples.length; i++) {
    const a = samples[Math.max(0, i - 1)], b = samples[Math.min(samples.length - 1, i + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len, nz = dx / len;
    verts.push(samples[i].x + nx * width / 2, 0.018, samples[i].z + nz * width / 2, samples[i].x - nx * width / 2, 0.018, samples[i].z - nz * width / 2);
    if (i < samples.length - 1) { const k = i * 2; indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); g.setIndex(indices); g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}
const CHUNK = 60, NCHUNK = 8;

// Time-of-day keyframes (t: 0=midnight, .25=dawn, .5=noon, .75=dusk)
const KEYS = [
  { t: 0.0, top: 0x050a1c, bot: 0x16224a, sun: 0x6a7fc0, si: 0.15, hemi: 0.35 },
  { t: 0.25, top: 0x5d7fd0, bot: 0xffb27a, sun: 0xffc48a, si: 0.9, hemi: 0.7 },
  { t: 0.5, top: 0x2f78d8, bot: 0xbfe0ff, sun: 0xffffff, si: 1.6, hemi: 1.0 },
  { t: 0.75, top: 0x3b4f9a, bot: 0xff8a55, sun: 0xff9a60, si: 0.9, hemi: 0.65 },
  { t: 1.0, top: 0x050a1c, bot: 0x16224a, sun: 0x6a7fc0, si: 0.15, hemi: 0.35 },
];
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

function storefrontSign(label, color) {
  const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111923'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color; ctx.fillRect(8, 8, canvas.width - 16, canvas.height - 16);
  ctx.strokeStyle = '#f4e8c8'; ctx.lineWidth = 7; ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 66px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000000'; ctx.shadowBlur = 5; ctx.fillText(label, canvas.width / 2, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex;
}


function roadsideBoard(label, sub='') {
  const g=new THREE.Group(), poleMat=new THREE.MeshStandardMaterial({color:0x737b7c,metalness:.55,roughness:.45});
  for(const x of [-1.15,1.15]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,3.3,8),poleMat);pole.position.set(x,1.65,0);g.add(pole);}
  const board=new THREE.Mesh(new THREE.BoxGeometry(2.9,1.05,.13),new THREE.MeshStandardMaterial({color:0x075b37,roughness:.65}));board.position.set(0,2.95,0);g.add(board);
  const c=document.createElement('canvas');c.width=768;c.height=260;const ctx=c.getContext('2d');ctx.fillStyle='#075b37';ctx.fillRect(0,0,768,260);ctx.strokeStyle='#f5e9b8';ctx.lineWidth=12;ctx.strokeRect(9,9,750,242);
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 72px Arial';ctx.fillText(label.toUpperCase(),384,105);if(sub){ctx.font='bold 34px Arial';ctx.fillStyle='#ffe39a';ctx.fillText(sub,384,190);}
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const face=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.95),new THREE.MeshBasicMaterial({map:tex,side:THREE.FrontSide}));face.position.set(0,2.95,.075);g.add(face);const back=face.clone();back.position.z=-.075;back.rotation.y=Math.PI;g.add(back);return g;
}


export class World {
  constructor(scene, opts = {}) {
    this.scene = scene; this.quality=opts.quality; this.t = 0.5; this.night = 0;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x555566, 1); scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5); this.sun.position.set(30,60,20);scene.add(this.sun,this.sun.target);
    const profile=graphicsProfile(this.quality);this.sun.castShadow=!!profile.shadow;
    if(profile.shadow){this.sun.shadow.mapSize.set(profile.shadow,profile.shadow);Object.assign(this.sun.shadow.camera,{left:-27,right:27,top:32,bottom:-32,near:2,far:115});this.sun.shadow.normalBias=.025;this.sun.shadow.bias=-.0002;this.sun.shadow.camera.updateProjectionMatrix();}
    scene.fog = new THREE.Fog(0x9fc8ff, 60, 240);
    // sky dome with vertical gradient
    this.skyU = {top:{value:new THREE.Color()},bot:{value:new THREE.Color()},day:{value:1},cloud:{value:.35},sunDir:{value:new THREE.Vector3(.4,.7,.3).normalize()}};
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 16, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU,
      vertexShader: 'varying float h; varying vec3 vDir; void main(){vDir=normalize(position); h = vDir.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: `uniform vec3 top;uniform vec3 bot;uniform float day;uniform float cloud;uniform vec3 sunDir;varying float h;varying vec3 vDir;
      float hash44(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise44(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash44(i),hash44(i+vec2(1.,0.)),f.x),mix(hash44(i+vec2(0.,1.)),hash44(i+vec2(1.,1.)),f.x),f.y);}
      void main(){vec3 d=normalize(vDir);vec3 col=mix(bot,top,smoothstep(-.05,.65,d.y));
      vec2 uv=d.xz/(max(.18,d.y)+.2)*3.;float n=noise44(uv)*.55+noise44(uv*2.03)*.28+noise44(uv*4.11)*.17;
      float c=smoothstep(.64-cloud*.28,.79-cloud*.22,n)*smoothstep(.02,.36,d.y)*day;
      col=mix(col,mix(bot,vec3(.95,.96,.94),day*.66),c*.8);
      float sd=max(0.,dot(d,normalize(sunDir)));col+=vec3(1.,.74,.4)*(pow(sd,65.)*.13+smoothstep(.9983,.9992,sd)*.65)*day;
      gl_FragColor=vec4(col,1.);}`,

    }));
    this.sky.renderOrder = -1; scene.add(this.sky);

    const rt = roadTex(); rt.repeat.set(1, 600 / 24);
    const bump=roadBump();bump.repeat.set(8,600/2.5);
    this.roadMat = new THREE.MeshStandardMaterial({ map: rt,bumpMap:bump,bumpScale:.025,roughness:0.9,metalness:.02 });
    this.road = curvedStrip(18, this.roadMat, 0, 600, 0.018); scene.add(this.road);this.road.receiveShadow=true;
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 600), new THREE.MeshStandardMaterial({ color: 0x777773, roughness: 1 }));
    this.ground.rotation.x = -Math.PI / 2; this.ground.position.y = -0.02; scene.add(this.ground);
    const walkMat = new THREE.MeshStandardMaterial({ map:brickFootpathTexture(),color:0xffffff, roughness: 0.94 });
    this.walks = [-1, 1].map((s) => { const m = curvedStrip(WALK_EDGE - ROAD_HALF, walkMat, 0, 600, 0.11, s); m.userData.s = s; scene.add(m); return m; });
    const ct=curbTexture();ct.repeat.set(1,240);
    const cm=new THREE.MeshStandardMaterial({map:ct,roughness:.82});
    this.curbs=[-1,1].map(side=>{const m=curvedStrip(.23,cm,0,600,.145,side);m.userData.s=side;scene.add(m);m.receiveShadow=true;return m;});
    this.median = curvedStrip(0.7, new THREE.MeshStandardMaterial({ map:ct, roughness: 0.9 }), 0, 600, 0.22, 0); scene.add(this.median);
    this.bypass=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({color:0x45484b}));scene.add(this.bypass); this.zebras = []; this.junctionMeshes=[]; this.roundabouts=[];
    for(let i=0;i<5;i++){const g=new THREE.Group();const road=new THREE.Mesh(new THREE.CircleGeometry(ROUND_R,48),new THREE.MeshStandardMaterial({color:0x45484b,roughness:.95}));road.rotation.x=-Math.PI/2;road.position.y=.035;g.add(road);const island=new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R,ISLAND_R,.3,40),new THREE.MeshStandardMaterial({color:0x74856a}));island.position.y=.15;g.add(island);const curb=new THREE.Mesh(new THREE.RingGeometry(ISLAND_R-.25,ISLAND_R,48),new THREE.MeshBasicMaterial({color:0xf0d9a0,side:THREE.DoubleSide}));curb.rotation.x=-Math.PI/2;curb.position.y=.31;g.add(curb);scene.add(g);this.roundabouts.push(g);}
    for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,12),new THREE.MeshStandardMaterial({color:0x424448,roughness:.95}));m.rotation.x=-Math.PI/2;scene.add(m);this.junctionMeshes.push(m);}

    // shared chunk materials
    this.bmats = [0, 1, 2, 3, 4, 5,6,7,8,9].map((i) => new THREE.MeshStandardMaterial({ map: facadeTex(i), emissive: 0xffffff, emissiveMap: facadeLit(i), emissiveIntensity: 0, roughness: 0.9 }));
    this.smats = Array.from({ length: SIGN_COUNT }, (_, i) => new THREE.MeshBasicMaterial({ map: signTex(i), fog: true }));
    this.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffe08a, emissiveIntensity: 0 });
    this.bgeo = new THREE.BoxGeometry(1, 1, 1); this.roofMat=new THREE.MeshStandardMaterial({color:0x77766e,roughness:.88}); this.glassTrim=new THREE.MeshStandardMaterial({color:0x53666c,roughness:.32,metalness:.2}); this.sgeo = new THREE.PlaneGeometry(5, 1.25);
    this.poleMat = new THREE.MeshStandardMaterial({ color: 0x555a60 });
    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x5b3b22 }); this.leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 1 });
    this.chunks = [];
    this.weather = 'clear'; this.weatherClock = 0; this.rainClock = 0; this.stripSnap = null;
    const rainGeo = new THREE.BufferGeometry(); const rainPos = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) { rainPos[i*3] = (Math.random()-0.5)*34; rainPos[i*3+1] = Math.random()*22; rainPos[i*3+2] = -Math.random()*100; }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xb8d8ee, size: 0.075, transparent: true, opacity: 0.0, depthWrite: false })); scene.add(this.rain);
    for (let i = 0; i < NCHUNK; i++) { const c = this.makeChunk(); this.chunks.push(c); scene.add(c.group); }
    this.busStops=Array.from({length:10},()=>{const b=roadsideBoard("BUS STOP","বাস স্টপ");scene.add(b);return b;});
    this.shyamoli = new Shyamoli3D(scene,opts.quality);
    this.street46=new UrbanStreet46(scene,this.quality);this.reset(0);
    this.wires=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x343537,transparent:true,opacity:.8}));scene.add(this.wires);
    this.markers = [];
  }
  makeChunk() {
    const group = new THREE.Group(), blds = [], signs = [], pedestrians = [], waiters = [];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(this.bgeo, this.bmats[0]); group.add(b); const details=new THREE.Group();group.add(details);
      const roof=new THREE.Mesh(this.bgeo,this.roofMat);details.add(roof);
      const tank=new THREE.Mesh(this.bgeo,this.roofMat);details.add(tank);
      const balconies=[];for(let k=0;k<4;k++){const g=new THREE.Group();details.add(g);const slab=new THREE.Mesh(this.bgeo,this.roofMat);slab.scale.set(1.1,.16,3.4);g.add(slab);const rail=new THREE.Mesh(this.bgeo,this.glassTrim);rail.scale.set(.09,.65,3.4);rail.position.set(-s*.52,.39,0);g.add(rail);balconies.push(g);}
      const bands=[];for(let k=0;k<5;k++){const m=new THREE.Mesh(this.bgeo,this.glassTrim);details.add(m);bands.push(m);}
      blds.push({ m: b, s, i, details, roof, tank, bands, balconies });
      const sg = new THREE.Mesh(this.sgeo, this.smats[0]); group.add(sg); signs.push({ m: sg, s, i });
    }
    const props = [];
    // Extra compact left frontage fits between main avenue and bypass.
    for(let i=0;i<4;i++){const front=narrowFrontage(i,this.roofMat,this.bmats[(i+2)%6]);front.position.set(-18.7,0,-7.5-i*15);group.add(front);props.push(front);}
    // Cable bundles attached to poles, and storm-drain grate geometry on the sidewalk.
    for(const side of [-1,1])for(let i=0;i<2;i++){
      const util=new THREE.Group();util.name='utility44';util.userData.allowLeftFront=true;util.position.set(side*12.25,0,-10-i*30);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,7.7,9),this.poleMat);pole.position.y=3.85;util.add(pole);
      const cross=new THREE.Mesh(this.bgeo,this.poleMat);cross.scale.set(1.4,.13,.13);cross.position.y=7.35;util.add(cross);
      const grate=new THREE.Mesh(this.bgeo,this.glassTrim);grate.scale.set(.48,.035,.78);grate.position.set(-side*2.45,.13,1);util.add(grate);
      for(let k=0;k<5;k++){const m=new THREE.Mesh(this.bgeo,this.poleMat);m.scale.set(.51,.035,.035);m.position.set(-side*2.45,.154,.69+k*.15);util.add(m);}
      group.add(util);props.push(util);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 7, 6), this.poleMat); pole.position.y = 3.5; lamp.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), this.poleMat); arm.position.set(-s * 0.7, 7, 0); lamp.add(arm);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.3), this.lampMat); head.position.set(-s * 1.3, 6.9, 0); lamp.add(head);
      lamp.position.set(s * (ROAD_HALF + 0.8), 0, -10 - i * 30); group.add(lamp); props.push(lamp);
      const tree = new THREE.Group();
      if(i===0&&s<0){const tall=deodarTree(this.quality);tall.position.set(s*(ROAD_HALF+2.5),0,-25-i*30);group.add(tall);props.push(tall);continue;}
      if(i===1||s>0){const t=avenueTree(i===1?(s>0?'palm':'banyan'):'krishnachura',graphicsProfile(this.quality).detail);t.position.set(s*(ROAD_HALF+2.5),0,-25-i*30);group.add(t);props.push(t);continue;}
      const bark = new THREE.MeshStandardMaterial({ color: 0x59402e, roughness: 1 });
      const barkLight = new THREE.MeshStandardMaterial({ color: 0x79563a, roughness: 1 });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 4.1, 12), bark);
      trunk.position.y = 2.05; tree.add(trunk);
      // Exposed roots and branching limbs make the roadside trees less like lollipops.
      for (let r = 0; r < 4; r++) {
        const a = r * Math.PI / 2 + 0.35;
        const rootLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.12, 1.15, 7), barkLight);
        rootLimb.position.set(Math.cos(a) * 0.34, 0.22, Math.sin(a) * 0.34);
        rootLimb.rotation.z = Math.cos(a) * 0.85; rootLimb.rotation.x = Math.sin(a) * 0.85; tree.add(rootLimb);
      }
      const branchEnds = [];
      for (let b = 0; b < 7; b++) {
        const a = b * Math.PI * 2 / 7 + 0.25, height = 3.0 + (b % 3) * 0.38;
        const end = new THREE.Vector3(Math.cos(a) * (0.95 + (b % 2) * 0.25), height, Math.sin(a) * (0.75 + (b % 3) * 0.12));
        const base = new THREE.Vector3(0, 2.55 + (b % 2) * 0.25, 0);
        const dir = new THREE.Vector3().subVectors(end, base);
        const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.11, dir.length(), 8), barkLight);
        limb.position.copy(base.clone().add(end).multiplyScalar(0.5));
        limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); tree.add(limb);
        branchEnds.push(end);
      }
      const leafMats = [
        new THREE.MeshStandardMaterial({ color: 0x315b35, roughness: 1 }),
        new THREE.MeshStandardMaterial({ color: 0x426d3d, roughness: 1 }),
        new THREE.MeshStandardMaterial({ color: 0x527a45, roughness: 1 }),
        new THREE.MeshStandardMaterial({ color: 0x294d31, roughness: 1 }),
      ];
      // Two canopy profiles (broad rain-tree and taller leafy street tree).
      // Batch foliage into four instanced meshes to avoid dozens of draw calls per tree.
      const tall=(i+(s>0?1:0))%2===0, count=this.quality==='low'?20:36;
      const leafGeo=new THREE.IcosahedronGeometry(1,1), dummy=new THREE.Object3D();
      for(let j=0;j<4;j++){
        const n=Math.ceil((count-j)/4), batch=new THREE.InstancedMesh(leafGeo,leafMats[j],n);
        for(let k=j,idx=0;k<count;k+=4,idx++){
          const a=k*2.39996, ring=.35+(k%4)*.21, r=.54+(k%5)*.11;
          dummy.position.set(Math.cos(a)*ring*(tall?.85:1.55),3.85+Math.sin(k*1.71)*(tall?1.05:.62),Math.sin(a)*ring*(tall?.8:1.2));
          dummy.scale.set(r*(tall?.95:1.35),r*(tall?1.18:.8),r*(tall?.9:1.18));
          dummy.rotation.set(Math.sin(k*1.7)*.22,a,Math.cos(k*.9)*.18);dummy.updateMatrix();batch.setMatrixAt(idx,dummy.matrix);
        }
        batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();tree.add(batch);
      }
      tree.scale.set(rand(.9,1.35),rand(.85,1.55),rand(.9,1.35)); tree.position.set(s * (ROAD_HALF + 2.5), 0, -25 - i * 30); group.add(tree); props.push(tree);
    }
    // Roadside work and produce stalls, kept outside the driving corridor.
    const detailBox=(g,w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.9}));m.position.set(x,y,z);g.add(m);};
    const works=new THREE.Group(); works.position.set(12.5,0,-22); group.add(works); props.push(works);
    for(let i=0;i<4;i++){detailBox(works,.55,.65,.8,0,.33,i*1.1,0xe6a12c);detailBox(works,.58,.14,.82,0,.48,i*1.1,0x303030);}
    for(let i=0;i<5;i++)detailBox(works,.7,.18,.36,1,.1+i*.18,1,0xa34d35);
    const worker=makePerson(0xe5a42c);worker.position.set(1,0,3);works.add(worker);
    const stall=new THREE.Group();stall.position.set(-12.5,0,-48);group.add(stall);props.push(stall);
    detailBox(stall,1.1,.8,2.5,0,.4,0,0x775133);detailBox(stall,1.5,.12,2.8,0,2.15,0,0x36865b);
    for(const x of [-.6,.6])for(const z of [-1.2,1.2])detailBox(stall,.07,2.1,.07,x,1.05,z,0x554633);
    for(let i=0;i<12;i++){const fruit=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshStandardMaterial({color:[0xe76b24,0x7ca63b,0xd9b33d][i%3]}));fruit.position.set((i%3-1)*.28,.94,(Math.floor(i/3)-1.5)*.45);stall.add(fruit);}
    // No decorative branch roads: only the currently navigable corridor is shown.
    // Ground-floor Dhaka retail fronts: glass display, rolling shutter, sign fascia, awning and stock.
    const shopGlass = new THREE.MeshStandardMaterial({ color: 0x42616a, roughness: 0.22, metalness: 0.12, transparent: true, opacity: 0.78 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x788080, roughness: 0.82, metalness: 0.22 });
    const shopFrame = new THREE.MeshStandardMaterial({ color: 0x3d4545, roughness: 0.8 });
    const shopColors = [0x167c68, 0xb24c32, 0x245b91, 0xb18a2e, 0x6b477f, 0x8b4d2c];
    const storefrontTypes = [
      { name: 'PHARMACY', color: '#167c68' }, { name: 'BANK', color: '#174d82' },
      { name: 'SHOPPING MALL', color: '#8c315d' }, { name: 'DHAKA BAZAR', color: '#a35d20' },
      { name: 'TEA STALL', color: '#80532b' }, { name: 'BOOK MARKET', color: '#4b527e' }, { name: 'HOSPITAL', color: '#277c82' }, { name: 'CLOTHING', color: '#a34c72' }, { name: 'SUPERMARKET', color: '#38733f' }, { name: 'MOBILE & ELECTRONICS', color: '#315f9b' },
    ];
    for (const side of [-1, 1]) for (let si = 0; si < 2; si++) {
      const shop = new THREE.Group();
      const zc = -8 - si * 30;
      const color = shopColors[(si + (side > 0 ? 2 : 0) + Math.floor(Math.random() * 3)) % shopColors.length];
      const trim = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
      // Two shop bays: one glazed display, one ribbed rolling shutter.
      const glassBay = new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.65, 4.55), shopGlass);
      glassBay.position.set(0, 1.35, -2.45); shop.add(glassBay);
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.62, 4.45), shutterMat);
      shutter.position.set(0, 1.32, 2.45); shop.add(shutter);
      for (let yy = 0.58; yy < 2.1; yy += 0.16) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.025, 4.38), shopFrame);
        rib.position.set(0.052, yy, 2.45); shop.add(rib);
      }
      // Strong concrete columns and lintel frame each bay.
      for (const zz of [-4.9, 0, 4.9]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.35, 0.22), new THREE.MeshStandardMaterial({ color: 0xb4aa98, roughness: 0.95 }));
        col.position.set(0.04, 1.72, zz); shop.add(col);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 10.0), new THREE.MeshStandardMaterial({ color: 0xaaa08f, roughness: 0.95 }));
      lintel.position.set(0.03, 2.95, 0); shop.add(lintel);
      // Coloured fascia and projecting weather awning.
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 9.5), trim); fascia.position.set(0.08, 3.35, 0); shop.add(fascia);
      const storeType = storefrontTypes[(si + (side > 0 ? 2 : 0) + Math.floor(Math.random() * storefrontTypes.length)) % storefrontTypes.length];
      const signMat = new THREE.MeshBasicMaterial({ map: storefrontSign(storeType.name, storeType.color), side: THREE.DoubleSide });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.7, 0.52), signMat); sign.position.set(0.19, 3.36, 0); sign.rotation.y = Math.PI / 2; shop.add(sign);
      // Commercial frontage: mall/pharmacy/bank receive distinct glass and illuminated entry details.
      if (storeType.name === 'SHOPPING MALL') {
        const glassMat = new THREE.MeshStandardMaterial({ color: 0x9bcbd5, roughness: 0.12, metalness: 0.22, transparent: true, opacity: 0.42 });
        const mallGlass = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.9, 4.35), glassMat); mallGlass.position.set(-0.11, 1.48, -2.45); shop.add(mallGlass);
        for (const zz of [-3.8, -2.8, -1.8, -0.8]) { const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.9, 0.045), shopFrame); mullion.position.set(-0.07, 1.48, zz); shop.add(mullion); }
      }
      if (storeType.name === 'PHARMACY') { const cross = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.48), new THREE.MeshBasicMaterial({ color: 0xffffff })); cross.position.set(0.24, 2.52, -4.25); shop.add(cross); const v = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.58), new THREE.MeshBasicMaterial({ color: 0xe32636 })); v.position.set(0.25, 2.52, -4.25); shop.add(v); }
      if (storeType.name === 'BANK') { const atm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.48), new THREE.MeshStandardMaterial({ color: 0x25333b, metalness: 0.35, roughness: 0.45 })); atm.position.set(-0.15, 1.05, 4.1); shop.add(atm); }
      if (storeType.name === 'MALL' || /mall/i.test(storeType.name)) {
        for(let floor=0;floor<2;floor++)for(let bay=0;bay<5;bay++){
          const pane=new THREE.Mesh(new THREE.BoxGeometry(.12,1.25,1.55),shopGlass);pane.position.set(.12,4.25+floor*1.6,-3.7+bay*1.85);shop.add(pane);
        }
      }
      const awning = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.13, 9.7), trim); awning.position.set(0.55, 2.72, 0); shop.add(awning);
      for (const zz of [-4.55, 4.55]) {
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), shopFrame); brace.position.set(0.82, 2.55, zz); shop.add(brace);
      }
      // Display shelves and colourful packaged goods behind the glass.
      const shelfMat = new THREE.MeshStandardMaterial({ color: 0x6b5138, roughness: 0.9 });
      for (let shelf = 0; shelf < 2; shelf++) {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 3.7), shelfMat); board.position.set(-0.08, 0.95 + shelf * 0.48, -2.45); shop.add(board);
        for (let item = 0; item < 7; item++) {
          const pack = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.2 + (item % 2) * 0.06, 0.28), new THREE.MeshStandardMaterial({ color: [0xe2b33c, 0x2d8d68, 0xc94b3e, 0x4e75a8][(item + shelf) % 4], roughness: 0.8 }));
          pack.position.set(-0.12, 1.1 + shelf * 0.48, -4.0 + item * 0.52); shop.add(pack);
        }
      }
      // Hanging warm shop light under the canopy.
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffe5a3, emissive: 0xffc45c, emissiveIntensity: 0.45 }));
      bulb.position.set(0.32, 2.55, 0); shop.add(bulb);
      shop.position.set(side * (WALK_EDGE + 5), 0, zc);
      shop.rotation.y = side < 0 ? Math.PI : 0;
      group.add(shop); props.push(shop);
    }

    // Small roadside vendor kiosks and parked two-wheelers add Dhaka street-life detail.
    const kioskM = new THREE.MeshStandardMaterial({ color: 0x9b6b3d, roughness: 0.88 });
    const counterM = new THREE.MeshStandardMaterial({ color: 0x3d4648, roughness: 0.82 });
    const awnings = [0x1b8b68, 0xb83a32, 0xd4a62e, 0x315f9b];
    for (const side of [-1, 1]) {
      const stall = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.25, 1.55), kioskM); base.position.y = .64; stall.add(base);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(2.55, .12, 1.7), counterM); counter.position.set(0, .95, -.05); stall.add(counter);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(2.8, .12, 1.9), new THREE.MeshStandardMaterial({ color: awnings[Math.floor(Math.random()*awnings.length)], roughness: .8 })); awning.position.set(0, 1.55, -.05); stall.add(awning);
      // Fruit/vegetable hawker display: trays, produce and a small seller behind the counter.
      const produce = [0xd94332, 0xe6b72d, 0x4d9b48, 0xe88b27, 0x8f4d9d];
      for (let f = 0; f < 12; f++) { const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.105 + (f % 3) * 0.012, 10, 8), new THREE.MeshStandardMaterial({ color: produce[f % produce.length], roughness: 0.72 })); fruit.position.set(-0.82 + (f % 4) * 0.52, 1.12 + Math.floor(f / 4) * 0.10, -0.42 + Math.floor(f / 4) * 0.32); stall.add(fruit); }
      const vendor = makePerson([0x2f6d48, 0x9b3d35, 0x315f91][Math.floor(Math.random()*3)]); vendor.scale.setScalar(0.78); vendor.position.set(0, 0.02, 0.82); vendor.rotation.y = Math.PI; stall.add(vendor);
      for (let q=-1; q<=1; q++) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.65,6), this.poleMat); post.position.set(q*.95,1.25,-.78); stall.add(post);
      }
      for (let q=0;q<4;q++) {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(.28,.25,.28), new THREE.MeshStandardMaterial({ color: [0x9b4e2c,0x477a42,0xc29b35][q%3], roughness:.95 }));
        crate.position.set(-.8+(q%2)*.45,1.12,.35+Math.floor(q/2)*.35); stall.add(crate);
      }
      const scale = new THREE.Mesh(new THREE.BoxGeometry(.22,.12,.18), new THREE.MeshStandardMaterial({ color: 0x9aa5a8, metalness: .45, roughness: .35 })); scale.position.set(.88,1.12,.2); stall.add(scale);
      stall.position.set(side*(WALK_EDGE+2.0),0,-CHUNK/2+12); stall.rotation.y = side < 0 ? .06 : Math.PI-.06; group.add(stall);
      // parked bicycle / motorbike silhouette by the shop front
      const bike = new THREE.Group();
      const wheelMat = new THREE.MeshStandardMaterial({ color:0x17191b, roughness:.95 });
      for (const z of [-.48,.48]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.23,.045,7,14),wheelMat); wh.position.set(0,.25,z); bike.add(wh); }
      const frame = new THREE.Mesh(new THREE.BoxGeometry(.08,.48,.72),new THREE.MeshStandardMaterial({color:0x276b91,metalness:.35,roughness:.55})); frame.position.y=.48; bike.add(frame);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(.48,.045,.05),this.poleMat); handle.position.set(0,.78,-.42); bike.add(handle);
      bike.position.set(side*(WALK_EDGE+1.0),0,-CHUNK/2+17); group.add(bike);
    }

    // A clear local-market sign makes the vendor strip read as a roadside bazaar.
    const marketBoard = roadsideBoard('DHAKA BAZAAR', 'FRUIT • TEA • GROCERY');
    marketBoard.position.set(14.1, 0, -CHUNK / 2 + 11); marketBoard.scale.setScalar(.68); group.add(marketBoard); props.push(marketBoard);

    // Sidewalk pedestrians: two per chunk, walking parallel to traffic so the
    // sidewalks feel occupied without placing every pedestrian in the road.
    const pedestrianShirts = [0x2a6f4e, 0xb23a5a, 0x335c99, 0xd0a020, 0x6b4a8a, 0x8b5a35];
    for (const side of [-1, 1]) for(let i=0;i<({low:6,medium:10,high:14,ultra:16}[this.quality]||7);i++) {
      const person = makePerson(pedestrianShirts[randInt(0, pedestrianShirts.length - 1)],true,{seed:i+19*(side+1)+randInt(0,59)});
      person.scale.set(rand(1.07,1.30),rand(1.28,1.46),rand(1.05,1.25));
      person.position.set(side * rand(10.2, 11.9), 0.02, -(4+i*(52/({low:6,medium:10,high:14,ultra:16}[this.quality]||7))+rand(0,1.3)));
      person.rotation.y = side < 0 ? 0 : Math.PI;
      group.add(person);
      pedestrians.push({ mesh: person, phase: rand(0, Math.PI * 2), baseX: person.position.x, baseZ: person.position.z, side, pace: rand(0.7, 1.15) });
    }
    // Direction boards and regulatory signs: readable landmarks rather than racing gates.
    const signPole=new THREE.Group();const sp=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,2.5,8),this.poleMat);sp.position.y=1.25;signPole.add(sp);
    const face=new THREE.Mesh(new THREE.CircleGeometry(.48,24),new THREE.MeshStandardMaterial({color:0xffffff}));face.position.set(0,2.35,.02);face.rotation.y=Math.PI/2;signPole.add(face);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.43,.075,8,24),new THREE.MeshStandardMaterial({color:0xd51f2a}));ring.position.copy(face.position);ring.rotation.y=Math.PI/2;signPole.add(ring);
    const bar=new THREE.Mesh(new THREE.BoxGeometry(.06,.09,.72),new THREE.MeshBasicMaterial({color:0xd51f2a}));bar.position.set(0,2.35,.08);signPole.add(bar);signPole.position.set(10.8,0,-CHUNK/2-2);group.add(signPole);props.push(signPole);

    // Roadside traffic constable with reflective vest and stop gesture.
    const officer=makePerson(0x263e73,true,{style:"uniform"});officer.scale.setScalar(1.08);officer.position.set(12.0,.02,-CHUNK/2+2);officer.rotation.y=-Math.PI/2;
    const arms=officer.userData.walkParts?.arms||[];if(arms[0])arms[0].rotation.z=-1.0;if(arms[1])arms[1].rotation.z=1.15;
    const vest=new THREE.Mesh(new THREE.BoxGeometry(.34,.42,.22),new THREE.MeshStandardMaterial({color:0xe4c72d,roughness:.8}));vest.position.set(0,.76,-.015);officer.add(vest);group.add(officer);props.push(officer);
    const barrier=new THREE.Mesh(new THREE.BoxGeometry(2.4,.12,.16),new THREE.MeshStandardMaterial({color:0xf0e8d2}));barrier.position.set(13.1,.72,-CHUNK/2+5);group.add(barrier);props.push(barrier);
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.42,.13,.17),new THREE.MeshStandardMaterial({color:0xd32e28}));stripe.position.copy(barrier.position);stripe.rotation.z=.12;group.add(stripe);props.push(stripe);

    // A waiting passenger on the footpath. The raised right arm waves at passing rickshaws.
    const waiter = makePerson([0xd18a24,0x496a98,0x8a4167,0x387b58,0xe4e0ce][randInt(0,4)]); waiter.scale.setScalar(rand(1.22,1.42));
    const waiterSide = -1;
    waiter.position.set(waiterSide * 10.7, 0.02, -38);
    waiter.rotation.y = waiterSide < 0 ? -Math.PI / 2 : Math.PI / 2;
    if (waiter.userData.walkParts?.arms?.[1]) waiter.userData.walkParts.arms[1].rotation.z = -2.0;
    group.add(waiter); waiters.push({ mesh: waiter, used: false, phase: rand(0, 6.28), side: waiterSide });
    return { group, blds, signs, props, pedestrians, waiters, z: 0 };
  }
  fillChunk(c, z) {
    c.z = z; c.group.position.set(roadCenterX(z), 0, z);
    for (const child of c.group.children) { if (child.userData.baseX === undefined) child.userData.baseX = child.position.x; child.position.x = child.userData.baseX + roadCenterX(z + child.position.z) - roadCenterX(z); }
    for(const prop of c.group.children){if(c.blds.some(b=>b.m===prop||b.details===prop)||c.signs.some(b=>b.m===prop)||c.waiters.some(w=>w.mesh===prop))continue;prop.visible=((prop.userData.baseX??prop.position.x)>-12||prop.userData.allowLeftFront)&&!branchOpen(z+prop.position.z,Math.sign(prop.userData.baseX??prop.position.x),10);}
    for (const w of (c.waiters || [])) { w.used = false; w.lastCall=-Infinity; w.mesh.visible = !branchOpen(z-38,-1,2); w.mesh.position.z = -38; w.mesh.position.y = .16; w.mesh.position.x = -10.7 + roadCenterX(z+w.mesh.position.z)-roadCenterX(z); }
    for (const b of c.blds) {
      const w = rand(8, 14), d = rand(10, 18), h = rand(6, 48);
      b.m.material = this.bmats[randInt(0, 9)];
      b.m.scale.set(d, h, w);
      const bz = -b.i * 15 - 7.5;
      b.m.position.set(safeFront(z+bz,13,b.s,b.s<0?36:14)-roadCenterX(z)+b.s*d/2,h/2,bz);
      b.m.scale.set(d, h, 11.5+((b.i+Math.round(z/60)+10000)%3)*.65); b.m.visible=b.s<0||!branchOpen(z+bz,b.s,10);
      b.details.visible=b.m.visible;b.details.position.copy(b.m.position);
      b.roof.scale.set(d+.25,.32,13.2);b.roof.position.set(0,h/2+.16,0);
      b.tank.visible=b.i!==2;b.tank.scale.set(b.i===1?4.2:2.1,1.5,2.5);b.tank.position.set(b.s*d*.22,h/2+1,2);
      b.balconies.forEach((g,k)=>{g.visible=h>14&&b.i!==2&&k<Math.floor(h/5);g.position.set(-b.s*(d/2+.48),-h/2+4+k*3.2,(k%2?3:-3));});
      b.bands.forEach((m,k)=>{m.visible=h>12&&k<Math.floor(h/4);m.scale.set(.35,.22,11.7);m.position.set(-b.s*(d/2+.1),-h/2+(k+1)*h/6,0);});
    }
    for (const s of c.signs) {
      s.m.material = this.smats[randInt(0, SIGN_COUNT - 1)];
      const sz=-s.i*15-7.5;
      s.m.position.set(safeFront(z+sz,13,s.s,s.s<0?36:14)-roadCenterX(z)-s.s*.1,3+rand(0,1.5),sz);
      s.m.rotation.y = s.s < 0 ? Math.PI / 2 : -Math.PI / 2;
      s.m.visible=s.s<0||!branchOpen(z+sz,s.s,10);
    }
    this.applyDistrict(c);
  }
  setParliament(z){this.street46.setParliament(z);this.chunks.forEach(c=>this.applyDistrict(c));}
  setShyamoli(anchor,direction) {
    if(this.shyamoli.setAnchor(anchor,direction))this.chunks.forEach(c=>this.applyDistrict(c));
  }
  applyDistrict(c) {
    const layout=this.shyamoli.layout;
    for(const b of c.blds){
      const bz=c.z+b.m.position.z;
      // Far-left skyline remains beyond the bypass; replace conflicting near-right buildings.
      b.m.visible=(b.s<0||!branchOpen(bz,b.s,10)) && (b.s<0||!districtOccupies(layout,bz,b.s,8));
      if(b.s>0&&this.street46.parliamentZ!==null&&Math.abs(bz-this.street46.parliamentZ)<23)b.m.visible=false; b.details.visible=b.m.visible;
    }
    for(const s of c.signs){
      const z=c.z+s.m.position.z;
      s.m.visible=(s.s<0||!branchOpen(z,s.s,10))&&!districtOccupies(layout,z,s.s,4)&&!(s.s>0&&this.street46.parliamentZ!==null&&Math.abs(z-this.street46.parliamentZ)<23);
    }
    for(const prop of c.group.children){
      if(c.blds.some(b=>b.m===prop||b.details===prop)||c.signs.some(b=>b.m===prop)||c.waiters.some(w=>w.mesh===prop)||c.pedestrians.some(p=>p.mesh===prop))continue;
      const x=prop.userData.baseX??prop.position.x,z=c.z+prop.position.z,side=Math.sign(x);
      prop.visible=(x>-12||prop.userData.allowLeftFront)&&!branchOpen(z,side,10)&&!districtOccupies(layout,z,side,5);
    }
  }
  reset(pz) {
    this.chunks.forEach((c, i) => this.fillChunk(c, pz + CHUNK - i * CHUNK));
    this.follow(pz);
  }
  follow(pz) {
    const snap = Math.round(pz / 24) * 24;
    // Rebuild curved strips around the moving player so the road keeps its bend over long runs.
    if (this.stripSnap !== snap) {
      const rebuild = (mesh, width, y, side = 0) => { const old = mesh.geometry; mesh.geometry = curvedStrip(width, mesh.material, snap, 600, y, mesh===this.median?0:mesh.userData.s??null).geometry; old.dispose(); mesh.position.set(roadCenterX(snap) + side, 0, snap); };
      rebuild(this.road, 18, 0.018); rebuild(this.median, 0.7, 0.22);
      for (const w of this.walks) rebuild(w, WALK_EDGE - ROAD_HALF, 0.11, w.userData.s * (ROAD_HALF + (WALK_EDGE - ROAD_HALF) / 2));
      for(const c of this.curbs)rebuild(c,.23,.145,c.userData.s*9.02);
      this.stripSnap = snap;
      if(this.wires){const points=[];for(const side of [-1,1])for(let z=Math.floor((snap-240+10)/30)*30-10;z<snap+90;z+=30){for(let j=0;j<3;j++)for(let k=0;k<7;k++){const a=z+k*30/7,b=z+(k+1)*30/7;for(const [v,t] of [[a,k/7],[b,(k+1)/7]])points.push(roadCenterX(v)+side*12.25+(j-1)*.45,7.4-.5*Math.sin(t*Math.PI),v);}}const old=this.wires.geometry;this.wires.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3));old.dispose();}
      const stopBase=Math.round((snap+60)/180)*180-60;this.busStops.forEach((b,i)=>{const z=stopBase+(Math.floor(i/2)-2)*180,side=i%2?1:-1;b.position.set(roadCenterX(z)+side*11.2,0,z);b.rotation.y=roadYaw(z);});
      const oldBypass=this.bypass.geometry; this.bypass.geometry=curvedStrip(8,this.bypass.material,snap,600,.025).geometry;oldBypass.dispose();this.bypass.position.set(roadCenterX(snap)-29,0,snap); this.roundabouts.forEach((g,i)=>{const z=roundZ(snap)+(i-2)*180;g.position.set(roadCenterX(z)+ROUND_X,0,z);for(const m of g.children){if(!m.userData.original){m.geometry=m.geometry.clone();m.geometry.rotateX(m.rotation.x);m.rotation.x=0;m.userData.original=m.geometry.attributes.position.array.slice();}const a=m.geometry.attributes.position,orig=m.userData.original;for(let k=0;k<a.count;k++){const x=orig[k*3],y=orig[k*3+1],dz=orig[k*3+2];a.setXYZ(k,x+roadCenterX(z+dz)-roadCenterX(z),y,dz);}a.needsUpdate=true;m.geometry.computeBoundingSphere();}}); const j=junctionAt(snap); this.junctionMeshes.forEach((m,i)=>{const q=junctionAt(j.z+(i-2)*180);const lo=-33,hi=q.four?29:0;m.scale.x=hi-lo;m.position.set(roadCenterX(q.z)+(hi+lo)/2,.024,q.z);});
    }
    this.ground.position.set(roadCenterX(pz), -0.02, pz);
    this.sky.position.set(roadCenterX(pz), 0, pz);
  }
  update(pz, dt, weather) {
    this.follow(pz);
    this.shyamoli.update(pz);this.street46.update(pz,dt,this.shyamoli.layout);
    for(const b of this.busStops){const side=Math.sign(b.position.x-roadCenterX(b.position.z));b.visible=!districtOccupies(this.shyamoli.layout,b.position.z,side,3);}
    this.weatherClock += dt; this.rainClock += dt;
    if (this.weatherClock > 48) { this.weatherClock = 0; this.weather = this.weather === 'clear' ? 'rain' : 'clear'; }
    const raining = weather ? !!weather.rain : this.weather === 'rain';this.skyU.cloud.value=raining?.95:weather?.name==='Cloudy'?.7:.32; this.rain.material.opacity += ((raining ? 0.42 : 0) - this.rain.material.opacity) * Math.min(1, dt * 0.7);
    this.roadMat.roughness += ((raining ? 0.48 : 0.95) - this.roadMat.roughness) * Math.min(1, dt * 0.25);
    const a = this.rain.geometry.attributes.position;
    if (raining) { for (let i=0;i<a.count;i++) { a.array[i*3+1] -= 17*dt; a.array[i*3+2] += 2*dt; if (a.array[i*3+1] < 0) { a.array[i*3+1] = 16+Math.random()*6; a.array[i*3+2] = -Math.random()*90; } } a.needsUpdate = true; }
    this.rain.position.z = pz;
    // Subtle, continuous walking cycle and short sidewalk pacing loop.
    for (const chunk of this.chunks) for (const ped of chunk.pedestrians || []) {
      ped.phase += dt * 5.2 * ped.pace;
      const motion=sidewalkMotion(ped.phase);
      poseWalk(ped.mesh,ped.phase,motion.amount,Math.sin(ped.phase*.22));
      characterDetail(ped.mesh,Math.abs(chunk.z+ped.mesh.position.z-pz),this.quality);
      ped.mesh.position.z = ped.baseZ + motion.offset;
      ped.mesh.position.x = ped.baseX + roadCenterX(chunk.z+ped.mesh.position.z)-roadCenterX(chunk.z) + Math.sin(ped.phase * 0.11) * 0.18;
      ped.mesh.visible=!branchOpen(chunk.z+ped.mesh.position.z,ped.side,3);
      ped.mesh.position.y = .16 + motion.bob; ped.mesh.rotation.y = roadYaw(chunk.z+ped.mesh.position.z)+motion.heading;
    }
    for (const chunk of this.chunks) for (const w of (chunk.waiters || [])) {
      if (w.used) continue;
      w.phase += dt * 4.2;
      const arms = w.mesh.userData.walkParts?.arms;
      if (arms?.[1]) { arms[1].rotation.z = -2.0 + Math.sin(w.phase) * 0.18; arms[1].rotation.x = Math.sin(w.phase * 0.7) * 0.12; }
      w.mesh.position.y = .16 + Math.abs(Math.sin(w.phase)) * .009; characterDetail(w.mesh,Math.abs(chunk.z+w.mesh.position.z-pz),this.quality);
    }
    for (const c of this.chunks) if (c.z - pz > CHUNK * 1.6) this.fillChunk(c, Math.min(...this.chunks.map(v => v.z)) - CHUNK);
    for (const c of this.chunks) if (pz - c.z > CHUNK * 6.5) this.fillChunk(c, Math.max(...this.chunks.map(v => v.z)) + CHUNK);
  }
  /** t in [0,1): 0 midnight, 0.5 noon. */
  setTime(t) {
    this.t = t = ((t % 1) + 1) % 1;
    let a = KEYS[0], b = KEYS[1];
    for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i].t && t <= KEYS[i + 1].t) { a = KEYS[i]; b = KEYS[i + 1]; }
    const f = (t - a.t) / (b.t - a.t);
    this.skyU.top.value.copy(mix(a.top, b.top, f)); this.skyU.bot.value.copy(mix(a.bot, b.bot, f));
    this.scene.fog.color.copy(this.skyU.bot.value); this.scene.background = this.scene.fog.color;
    this.sun.color.copy(mix(a.sun, b.sun, f)); this.sun.intensity = lerp(a.si, b.si, f);
    this.hemi.intensity = lerp(a.hemi, b.hemi, f);
    this.night = clamp((0.3 - Math.min(t, 1 - t) < 0 ? 0 : 1) * (1 - Math.min(1, Math.min(t, 1 - t) / 0.24)), 0, 1);
    const nt = t > 0.5 ? clamp((t - 0.7) / 0.08, 0, 1) : clamp((0.3 - t) / 0.08, 0, 1);
    this.night = nt;this.skyU.day.value=1-nt;this.skyU.sunDir.value.set(.65,Math.max(.08,Math.sin((t-.23)*Math.PI*2)),.35).normalize();this.shyamoli?.setNight(nt);
    this.bmats.forEach((m) => (m.emissiveIntensity = nt * 0.9)); this.lampMat.emissiveIntensity = nt * 2;
    return nt;
  }
  /** Gantry across the left lanes with a banner, used for pickup and drop-off. */
  addGantry(z, title, sub, color, zoneOn = true) {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: 0xdddddd });
    for (const x of [-9.4, 0]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.5, 8), m); p.position.set(x, 3.25, 0); g.add(p); }
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: bannerTex(title, sub, color), side: THREE.DoubleSide }));
    banner.position.set(-4.7, 5.6, 0); g.add(banner);
    const zone = new THREE.Mesh(new THREE.PlaneGeometry(9, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.3, depthWrite: false }));
    zone.rotation.x = -Math.PI / 2; zone.position.set(-4.7, 0.05, 0); if (zoneOn) g.add(zone);
    g.position.set(roadCenterX(z), 0, z); g.rotation.y = roadYaw(z); this.scene.add(g); this.markers.push(g); return g;
  }
  addDestinationBeacon(z,name) {
    const g=new THREE.Group();
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(DROPOFF_ZONE.right-DROPOFF_ZONE.left,DROPOFF_ZONE.halfLength*2),new THREE.MeshBasicMaterial({color:0xff4040,transparent:true,opacity:.9,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set((DROPOFF_ZONE.left+DROPOFF_ZONE.right)/2,.08,0);g.add(ring);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,3.4,12),new THREE.MeshBasicMaterial({color:0xff4545,transparent:true,opacity:.8}));pole.position.set(-11,1.7,0);g.add(pole);
    const beacon=new THREE.Mesh(new THREE.OctahedronGeometry(.58,1),new THREE.MeshStandardMaterial({color:0xffcaca,emissive:0xff3030,emissiveIntensity:2.2,roughness:.2}));beacon.position.set(-11,3.8,0);g.add(beacon);
    const board=roadsideBoard('BRAKE • DROP OFF',name);board.scale.setScalar(.72);board.position.set(-12,0,0);g.add(board);
    g.position.set(roadCenterX(z),0,z);g.rotation.y=roadYaw(z);this.scene.add(g);this.markers.push(g);return g;
  }
  removeDestinationBeacon(g) {
    this.scene.remove(g);this.markers=this.markers.filter(m=>m!==g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const m of [].concat(o.material))m.dispose();}});
  }
  addZebra(z) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 4), new THREE.MeshStandardMaterial({ map: zebraTex(), alphaTest: .5, transparent: false, depthWrite: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }));
    m.rotation.x = -Math.PI / 2; m.position.set(roadCenterX(z), 0.035, z); this.scene.add(m); this.zebras.push(m);
  }
}
