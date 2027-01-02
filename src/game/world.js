import {ServiceSites246,inBay246,edge246,depth246,BAY_REACH246} from '../core/serviceBay246.js';
import {BayRender246} from './serviceBay246.js';
import {stationAt,STATION_SPACING} from '../core/charging41.js';
import {onSidewalk76} from '../core/sidewalk76.js';
import {lifeKey232} from '../core/crossFrontage232.js';
import {ROAD_SPAN222} from '../core/stability222.js';
import {facadeEmission220,cityFill220} from '../core/lighting220.js';
import {WEST_FRONTAGE} from '../core/roadDimensions161.js';
import {BYPASS_X} from '../core/roadDimensions161.js';
import {waiterSite199} from '../core/spawn199.js';
import {UrbanBackdrop196} from './urbanBackdrop196.js';
import {riverReserved196} from '../core/urban196.js';
import {stripSnap176,adoptGeometry176,StaticBounds176} from './streaming176.js';
import {roadLightFloor193,withCameraOcclusion193} from '../core/stability193.js';
import {LiteMaterials175} from './liteMaterials175.js';
import {Skyline174} from './skyline174.js';
import {legacyPeople175} from '../core/performance173.js';
import {cloudTexture170,skyFragment170,cinematicTime170,architecture170} from './cinematic170.js';
import {StreetLife169} from './streetLife169.js';
import {nearestRoad169,lifeBudget169} from '../core/streetLife169.js';
import {decorRange167} from '../core/performance167.js';
import {skylineHeight163} from '../core/district163.js';
import {MAIN_HALF,BYPASS_HALF} from '../core/roadDimensions161.js';
import {stableSlots155,slots155,worldTop155} from '../core/stream155.js';
import {WalkOverlay140} from '../core/performance140.js';
import {addObstacle136,walkerMotion136} from '../core/walk136.js';
import {worldPose} from '../core/physics50.js';
import {Flyovers136} from './flyover130.js';
import {ActorCull129} from './optimization129.js';
import {mergePropMeshes126,batchColored126} from './optimization126.js';
import {compactCrowd126,streamPositions126,walkStep126} from '../core/performance126.js';
import {installSceneMatrices125,freezeBranch125,PropCache125,disposeTrees125,normalizePropBoxes125} from './optimization125.js';
import {batchStaticChildren} from './batching50.js';
import {CrowdFlow124,crowdWalk124} from '../core/crowd124.js';
import {skylineGeometry102,detailBatch102,syncDetail102,skylineDetailVisible102,roundNeedsUpdate102} from './optimization102.js';
import {WalkCache99} from '../core/walk99.js';
import {makeFountain96,updateFountain96} from './fountain96.js';
import {crowdRange96} from '../core/performance96.js';
import {asphaltUV94} from './visual94.js';
import {poseDue93,effectiveQuality93} from '../core/performance93.js';
import {diagonalGeometry79} from './road50.js';
import {shortcutZ} from '../core/urban46.js';
import {flyoverMedianOpen136,flyoverApproach136,flyoverRange130} from '../core/flyover130.js';
import {medianOpen77} from '../core/corners77.js';
import {Sidewalk76} from './sidewalk76.js';
import {SideLights76} from './sideLights76.js';
import {streetLightLevel76} from '../core/lighting76.js';
import {pickupBay67,waiterOffset67} from '../core/pickup.js';
import {Paving52} from './paving52.js';
import {Streetscape52} from './city52.js';
import {Atmosphere52,sunVector52} from './weather52.js';
import {RoadDetail50,junctionSurface55} from './road50.js';
import {UrbanStreet46} from './street46.js';
import {poseWalk,sidewalkMotion,characterDetail,crowdDetail61} from './human45.js';
import {roadBump,curbTexture,avenueTree,narrowFrontage} from './visual44.js';
import {graphicsProfile} from '../core/driving44.js';
import {deodarTree} from './footpath43.js';
import { DROPOFF_ZONE } from '../core/journey.js';
import {ROUND_X,ROUND_R,ISLAND_R,roundZ} from '../core/roundabout.js';
import { junctionAt, branchOpen } from '../core/junctions.js';
import * as THREE from 'three';
import { roadTex, facadeTex, facadeLit, bannerTex } from './textures.js';
import { rand, randInt, clamp, lerp } from '../core/util.js';
import { safeFront } from '../core/roadSafety.js';
import { Shyamoli3D } from './shyamoli3d.js';
import { districtOccupies } from '../core/shyamoliDistrict.js';
import { makePerson } from './rickshawModel.js';

// ILLUSTRATIVE 3D scenery: a procedurally generated two-way Dhaka-style avenue (lanes, median, sidewalks,
// shops, trees, street lights). It is NOT built from OpenStreetMap geometry - see README.
export const ROAD_HALF = MAIN_HALF;      // road spans x in [-10, 10]; lanes 3 m wide
export const WALK_EDGE = MAIN_HALF+3;     // sidewalk outer edge
export const LANES_SAME = [-7.5, -4.5, -1.5];   // direction of travel: -Z
export const LANES_ONC = [1.5, 4.5, 7.5];       // oncoming: +Z

// Shared centerline: gentle bends and tighter S-curves in the main drivable road.
export { center as roadCenterX, yaw as roadYaw } from '../core/roadplay.js';
import { center as roadCenterX, yaw as roadYaw, localX65, localHalf65 } from '../core/roadplay.js';

function curvedStrip(width, material, centerZ, span = ROAD_SPAN222, y = 0.018, gapSide = null, offsetFn = null,flyover=false) {
  const positions = [], uvs = [], indices = [];
  const steps = Math.ceil(span/2);
  const baseX = roadCenterX(centerZ);
  for (let i = 0; i <= steps; i++) {
    const localZ = -span / 2 + span * i / steps, globalZ = centerZ + localZ;
    const x = roadCenterX(globalZ) - baseX + (offsetFn?offsetFn(globalZ):0);
    const nx = 1, nz = 0; // same lateral coordinate as vehicle AI
    positions.push(x + nx * width / 2, y, localZ + nz * width / 2, x - nx * width / 2, y, localZ - nz * width / 2);
    uvs.push(0, i / steps, 1, i / steps);
    if (i < steps && !(gapSide!==null && (gapSide===0 ? (medianOpen77(globalZ)||medianOpen77(globalZ+1)||medianOpen77(globalZ+2)||(flyover&&[-0,1,2].some(d=>flyoverMedianOpen136(globalZ+d)))) : branchOpen(globalZ+1,gapSide,1)))) { const k = i * 2; indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(indices); geo.computeVertexNormals();
  if(material.userData.asphalt94)asphaltUV94(geo,baseX,centerZ);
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
  { t: 0.0, top: 0x08152d, bot: 0x223653, sun: 0x6a7fc0, si: 0.15, hemi: 0.65 },
  { t: 0.25, top: 0x6386b8, bot: 0xf2c6a1, sun: 0xffd3a6, si: 1.12, hemi: 1.02 },
  { t: 0.5, top: 0x5c9ed7, bot: 0xdbe9ed, sun: 0xfff4df, si: 2.2, hemi: 1.16 },
  { t: 0.75, top: 0x556f9f, bot: 0xe8ae93, sun: 0xffc195, si: 1.05, hemi: 1.12 },
  { t: 1.0, top: 0x08152d, bot: 0x223653, sun: 0x6a7fc0, si: 0.15, hemi: 0.65 },
];
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

function storefrontSign(label, color) {
  const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 160;
  const ctx = canvas.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle = '#111923'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color; ctx.fillRect(8, 8, canvas.width - 16, canvas.height - 16);
  ctx.strokeStyle = '#f4e8c8'; ctx.lineWidth = 7; ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 66px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000000'; ctx.shadowBlur = 5; ctx.fillText(label, canvas.width / 2, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex;
}


function roadsideBoard(label, sub='', textureCache=null) {
  const g=new THREE.Group(), poleMat=new THREE.MeshStandardMaterial({color:0x737b7c,metalness:.55,roughness:.45});
  for(const x of [-1.15,1.15]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,3.3,8),poleMat);pole.position.set(x,1.65,0);g.add(pole);}
  const board=new THREE.Mesh(new THREE.BoxGeometry(2.9,1.05,.13),new THREE.MeshStandardMaterial({color:0x075b37,roughness:.65}));board.position.set(0,2.95,0);g.add(board);
  const key=label+'\u0000'+sub;let tex=textureCache?.get(key);if(!tex){
  const c=document.createElement('canvas');c.width=768;c.height=260;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#075b37';ctx.fillRect(0,0,768,260);ctx.strokeStyle='#f5e9b8';ctx.lineWidth=12;ctx.strokeRect(9,9,750,242);
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 72px Arial';ctx.fillText(label.toUpperCase(),384,sub?105:130,710);if(sub){ctx.font='bold 34px Arial';ctx.fillStyle='#ffe39a';ctx.fillText(sub,384,190,710);}
  tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;if(textureCache)textureCache.set(key,tex);else tex.userData.ownedMarker120=true;}const face=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.95),new THREE.MeshBasicMaterial({map:tex,side:THREE.FrontSide}));face.position.set(0,2.95,.075);g.add(face);const back=face.clone();back.position.z=-.075;back.rotation.y=Math.PI;g.add(back);return g;
}


export class World {
  constructor(scene, opts = {}) {
    this.scene = scene; this.sessionSeed199=opts.sessionSeed199??0; this.flyoverEnabled130=!!opts.flyover130;this.quality=opts.quality;this.renderScale81=opts.scale167??1;this.mobile96=!!opts.mobile;this.performance173=opts.performance173??0; this.t = 0.5; this.night = 0;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x718095, 1); scene.add(this.hemi);this.cityFill220=new THREE.AmbientLight(0xe4e9f0,.22);scene.add(this.cityFill220);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5); this.sun.position.set(30,60,20);scene.add(this.sun,this.sun.target);
    const profile=graphicsProfile(this.quality);this.sun.castShadow=!!profile.shadow;
    if(profile.shadow){this.sun.shadow.mapSize.set(profile.shadow,profile.shadow);Object.assign(this.sun.shadow.camera,{left:-27,right:27,top:32,bottom:-32,near:2,far:115});this.sun.shadow.normalBias=.075;this.sun.shadow.bias=-.00035;this.sun.shadow.camera.updateProjectionMatrix();}
    scene.fog = new THREE.Fog(0x9fc8ff, 60, 240);
    // sky dome with vertical gradient
    this.cloudMap170=cloudTexture170();
    this.skyU = {cloudMap170:{value:this.cloudMap170},twilight170:{value:0},visualSun170:{value:new THREE.Vector3(.4,.7,.3).normalize()},top:{value:new THREE.Color()},bot:{value:new THREE.Color()},day:{value:1},cloud:{value:.35},economy:{value:0},clock:{value:0},sunDir:{value:new THREE.Vector3(.4,.7,.3).normalize()}};
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 16, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU,
      vertexShader: 'varying float h; varying vec3 vDir; void main(){vDir=normalize(position); h = vDir.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: skyFragment170,

    }));
    // Render after opaque scenery so depth testing skips covered sky fragments.
    this.sky.renderOrder = 100; scene.add(this.sky);
    // Restrained night sky: one sparse points draw and one moon, no extra
    // light or post-processing pass. Both follow the existing sky sphere.
    const starPos=[];
    for(let i=0;i<135;i++){const a=i*2.39996323,y=.18+((i*73)%137)/137*.80,r=350*Math.sqrt(1-y*y);starPos.push(Math.cos(a)*r,y*350,Math.sin(a)*r);}
    const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
    this.stars145=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xd8e8ff,size:1.22,transparent:true,opacity:0,depthWrite:false,fog:false}));this.stars145.visible=false;this.sky.add(this.stars145);
    this.moon145=new THREE.Mesh(new THREE.SphereGeometry(4.6,12,8),new THREE.MeshBasicMaterial({color:0xe8eddd,fog:false,toneMapped:false}));this.moon145.position.set(-175,205,-175);this.moon145.visible=false;this.moon145.renderOrder=101;this.sky.add(this.moon145);

    const rt = roadTex(false); rt.repeat.set(1,1);
    // Baked fine aggregate already supplies road detail on mobile. Avoid
    // derivative-based bump shading on mobile drivers and save one texture sample.
    const bump=this.mobile96?null:roadBump();bump?.repeat.set(4,4);
    this.roadMat = new THREE.MeshStandardMaterial({ map: rt,bumpMap:bump,bumpScale:.018,roughness:0.9,metalness:.02,emissive:0x5e6669,emissiveIntensity:.19 });this.roadMat.userData.asphalt94=true;
    this.road = curvedStrip(MAIN_HALF*2, this.roadMat, 0, ROAD_SPAN222, 0.018); scene.add(this.road);this.road.receiveShadow=true;
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(760, 900), new THREE.MeshStandardMaterial({ color: 0x777773, roughness: 1 }));
    this.ground.rotation.x = -Math.PI / 2; this.ground.position.y = -0.02; scene.add(this.ground);
    this.serviceRegistry246=new ServiceSites246();this.bayRender246=new BayRender246(scene);this.sidewalk76=new Sidewalk76(scene,this.mobile96&&this.quality!=='ultra');
    this.diagonal79=new THREE.Mesh(new THREE.BufferGeometry(),this.roadMat);this.diagonal79.receiveShadow=true;scene.add(this.diagonal79);
    const ct=curbTexture();ct.repeat.set(1,240);
    this.median = curvedStrip(0.7, new THREE.MeshStandardMaterial({ map:ct, roughness: 0.9 }), 0, ROAD_SPAN222, 0.22, 0,null,this.flyoverEnabled130); scene.add(this.median);
    this.bypass=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:rt,color:0xa0a4a5,bumpMap:bump,bumpScale:.024,roughness:.95,emissive:0x5e6669,emissiveIntensity:.19}));this.bypass.material.userData.asphalt94=true;this.bypass.receiveShadow=true;scene.add(this.bypass); this.localRoad65=curvedStrip(localHalf65*2,this.bypass.material,0,ROAD_SPAN222,.027,null,localX65);this.localRoad65.receiveShadow=true;scene.add(this.localRoad65); this.zebras = []; this.junctionMeshes=[]; this.roundabouts=[];
    for(let i=0;i<5;i++){const g=new THREE.Group();const road=new THREE.Mesh(new THREE.CircleGeometry(ROUND_R,48),this.roadMat);road.rotation.x=-Math.PI/2;road.position.y=.035;road.name="roundabout-asphalt94";g.add(road);const island=new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R,ISLAND_R,.3,40),new THREE.MeshStandardMaterial({color:0x74856a}));island.position.y=.15;g.add(island);const curb=new THREE.Mesh(new THREE.RingGeometry(ISLAND_R-.25,ISLAND_R,48),new THREE.MeshBasicMaterial({color:0xf0d9a0,side:THREE.DoubleSide}));curb.rotation.x=-Math.PI/2;curb.position.y=.31;g.add(curb);const fountain=makeFountain96(i);g.add(fountain);g.userData.fountain96=fountain;scene.add(g);this.roundabouts.push(g);}
    for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,12),this.roadMat);m.receiveShadow=true;scene.add(m);this.junctionMeshes.push(m);}

    // shared chunk materials
    this.bmats = [0, 1, 2, 3, 4, 5,6,7,8,9].map((i) => new THREE.MeshStandardMaterial({ map: facadeTex(i), emissive: 0xffffff, emissiveMap: facadeLit(i), emissiveIntensity: facadeEmission220(0), roughness: 0.9 }));this.bmats.forEach(m=>{m.userData.facade220=true;});
    this.sideLights76=new SideLights76(scene,this.flyoverEnabled130);this.streetLight76=0;
    this.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffe08a, emissiveIntensity: 0 });
    this.bgeo = new THREE.BoxGeometry(1, 1, 1); this.roofMat=new THREE.MeshStandardMaterial({color:0x77766e,roughness:.88});this.skylineGeo102=skylineGeometry102();this.wallFaces58=this.bmats.map(m=>[m,this.roofMat]); this.glassTrim=new THREE.MeshStandardMaterial({color:0x53666c,roughness:.32,metalness:.2});
    this.poleMat = new THREE.MeshStandardMaterial({ color: 0x555a60 });
    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x5b3b22 }); this.leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 1 });
    this.chunks = [];this.boardTextures179=new Map();this.propCache125=new PropCache125();this.colorBatches126=new Map();
    this.stripSnap = null;
    this.atmosphere52=new Atmosphere52(scene,this.quality);this.rain=this.atmosphere52.rain;this.baseSun52=1.6;this.baseHemi52=1;
    this.streetscape52=new Streetscape52(scene,this.quality,this.mobile96,this.flyoverEnabled130);this.streetscape52.mobile96=this.mobile96;this.streetscape52.renderScale96=this.renderScale81;this.paving52=new Paving52(scene);
    if(opts.defer197)return;
    for(let i=0;i<NCHUNK;i++)this.addInitialChunk197();
    this.finishInit197(opts);
  }
  addInitialChunk197(){const c=this.makeChunk();this.chunks.push(c);this.scene.add(c.group);}
  static async create197(scene,opts,progress,paint){
    const w=new World(scene,{...opts,defer197:true});progress(24,'Building roadside scene');await paint();
    for(let i=0;i<NCHUNK;i++){w.addInitialChunk197();progress(24+Math.round(38*(i+1)/NCHUNK),'Preparing city blocks '+(i+1)+'/'+NCHUNK);await paint();}
    w.finishInit197(opts);progress(76,'Connecting roads and flyovers');await paint();return w;
  }
  finishInit197(opts){
    const scene=this.scene;
    this.crowd83=new THREE.Group(); scene.add(this.crowd83);
    for(const c of this.chunks)for(const ped of c.pedestrians)this.crowd83.add(ped.mesh);
    this.busStops=Array.from({length:10},()=>{const b=roadsideBoard("BUS STOP","বাস স্টপ",this.boardTextures179);scene.add(b);return b;});
    this.shyamoli = new Shyamoli3D(scene,opts.quality);this.shyamoli.mobile96=this.mobile96;this.shyamoli.flyover130=this.flyoverEnabled130;
    this.street46=new UrbanStreet46(scene,this.quality,this.flyoverEnabled130,this.mobile96&&this.quality!=='ultra');this.street46.renderScale93=this.renderScale81;this.street46.mobile96=this.mobile96;this.roadDetail50=new RoadDetail50(scene,this.flyoverEnabled130);
    this.wires=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x343537,transparent:true,opacity:.8}));scene.add(this.wires);
    this.markers = [];if(this.flyoverEnabled130)this.flyover130=new Flyovers136(scene);this.streetLife169=new StreetLife169(scene,this.mobile96);this.urbanBackdrop196=new UrbanBackdrop196(scene,this);this.reset(opts.startZ??0);if(this.mobile96)this.skyline174=new Skyline174(scene,this);installSceneMatrices125(scene);
  }
  makeChunk() {
    const group = new THREE.Group(), blds = [], pedestrians = [], waiters = [];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(this.skylineGeo102, this.wallFaces58[0]);b.castShadow=true;b.receiveShadow=false;group.add(b);
      const batch=detailBatch102(this.bgeo,this.roofMat,this.glassTrim);group.add(batch.root);
      for(const g of batch.balconies){const [slab,rail]=g.children;slab.scale.set(1.1,.16,3.4);rail.scale.set(.09,.65,3.4);rail.position.set(-s*.52,.39,0);}
      blds.push({m:b,s,i,details:batch.root,...batch});
    }
    const props = [],staticPeople126=[],smallDecor126=[];
    // Cable bundles attached to poles, and storm-drain grate geometry on the sidewalk.
    for(const side of [-1,1])for(let i=0;i<2;i++){
      const util=new THREE.Group();util.name='utility44';util.userData.approachPole136=true;util.userData.allowLeftFront=true;util.position.set(side*13.25,0,-10-i*30);
      const pole=new THREE.Mesh(this.propCache125.cylinder(.07,.1,7.7,9),this.poleMat);pole.position.y=3.85;util.add(pole);
      const cross=new THREE.Mesh(this.bgeo,this.poleMat);cross.scale.set(1.4,.13,.13);cross.position.y=7.35;util.add(cross);
      const grate=new THREE.Mesh(this.bgeo,this.glassTrim);grate.scale.set(.48,.035,.78);grate.position.set(-side*2.45,.13,1);util.add(grate);
      for(let k=0;k<5;k++){const m=new THREE.Mesh(this.bgeo,this.poleMat);m.scale.set(.51,.035,.035);m.position.set(-side*2.45,.154,.69+k*.15);util.add(m);}
      group.add(util);props.push(util);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(this.propCache125.cylinder(0.07, 0.09, 7, 6), this.poleMat); pole.position.y = 3.5; lamp.add(pole);
      const arm = new THREE.Mesh(this.propCache125.box(1.4, 0.1, 0.1), this.poleMat); arm.position.set(-s * 0.7, 7, 0); lamp.add(arm);
      const head = new THREE.Mesh(this.propCache125.box(0.5, 0.15, 0.3), this.lampMat); head.position.set(-s * 1.3, 6.9, 0); lamp.add(head);
      lamp.userData.approachPole136=true;lamp.position.set(s * (ROAD_HALF + 0.8), 0, -10 - i * 30); group.add(lamp); props.push(lamp);
      const tree = new THREE.Group();
      if(i===0&&s<0){const tall=deodarTree(this.quality);tall.position.set(s*(ROAD_HALF+2.5),0,-25-i*30);group.add(tall);props.push(tall);continue;}
      if(i===1||s>0){const t=avenueTree(i===1?(s>0?'palm':'banyan'):'krishnachura',graphicsProfile(this.quality).detail);t.position.set(s*(ROAD_HALF+2.5),0,-25-i*30);group.add(t);props.push(t);continue;}
      const bark = this.propCache125.standard({ color: 0x59402e, roughness: 1 });
      const barkLight = this.propCache125.standard({ color: 0x79563a, roughness: 1 });
      const trunk = new THREE.Mesh(this.propCache125.cylinder(0.2, 0.34, 4.1, 12), bark);
      trunk.position.y = 2.05; tree.add(trunk);
      // Exposed roots and branching limbs make the roadside trees less like lollipops.
      for (let r = 0; r < 4; r++) {
        const a = r * Math.PI / 2 + 0.35;
        const rootLimb = new THREE.Mesh(this.propCache125.cylinder(0.035, 0.12, 1.15, 7), barkLight);
        rootLimb.position.set(Math.cos(a) * 0.34, 0.22, Math.sin(a) * 0.34);
        rootLimb.rotation.z = Math.cos(a) * 0.85; rootLimb.rotation.x = Math.sin(a) * 0.85; tree.add(rootLimb);
      }
      const branchEnds = [];
      for (let b = 0; b < 7; b++) {
        const a = b * Math.PI * 2 / 7 + 0.25, height = 3.0 + (b % 3) * 0.38;
        const end = new THREE.Vector3(Math.cos(a) * (0.95 + (b % 2) * 0.25), height, Math.sin(a) * (0.75 + (b % 3) * 0.12));
        const base = new THREE.Vector3(0, 2.55 + (b % 2) * 0.25, 0);
        const dir = new THREE.Vector3().subVectors(end, base);
        const limb = new THREE.Mesh(this.propCache125.cylinder(0.045, 0.11, dir.length(), 8), barkLight);
        limb.position.copy(base.clone().add(end).multiplyScalar(0.5));
        limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); tree.add(limb);
        branchEnds.push(end);
      }
      const leafMats = [
        this.propCache125.standard({ color: 0x315b35, roughness: 1 }),
        this.propCache125.standard({ color: 0x426d3d, roughness: 1 }),
        this.propCache125.standard({ color: 0x527a45, roughness: 1 }),
        this.propCache125.standard({ color: 0x294d31, roughness: 1 }),
      ];
      // Two canopy profiles (broad rain-tree and taller leafy street tree).
      // Batch foliage into four instanced meshes to avoid dozens of draw calls per tree.
      const tall=(i+(s>0?1:0))%2===0, count=this.quality==='low'?20:36;
      const leafGeo=this.propCache125.ico(1,1), dummy=new THREE.Object3D();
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
    const detailBox=(g,w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(this.propCache125.box(w,h,d),this.propCache125.standard({color:c,roughness:.9}));m.position.set(x,y,z);g.add(m);};
    const works=new THREE.Group(); works.position.set(13.5,0,-22); group.add(works); props.push(works);smallDecor126.push(works);
    for(let i=0;i<4;i++){detailBox(works,.55,.65,.8,0,.33,i*1.1,0xe6a12c);detailBox(works,.58,.14,.82,0,.48,i*1.1,0x303030);}
    for(let i=0;i<5;i++)detailBox(works,.7,.18,.36,1,.1+i*.18,1,0xa34d35);
    const worker=makePerson(0xe5a42c);worker.position.set(1,0,3);works.add(worker);
    const stall=new THREE.Group();stall.position.set(-13.5,0,-48);group.add(stall);props.push(stall);smallDecor126.push(stall);
    detailBox(stall,1.1,.8,2.5,0,.4,0,0x775133);detailBox(stall,1.5,.12,2.8,0,2.15,0,0x36865b);
    for(const x of [-.6,.6])for(const z of [-1.2,1.2])detailBox(stall,.07,2.1,.07,x,1.05,z,0x554633);
    for(let i=0;i<12;i++){const fruit=new THREE.Mesh(this.propCache125.sphere(.12,8,6),this.propCache125.standard({color:[0xe76b24,0x7ca63b,0xd9b33d][i%3]}));fruit.position.set((i%3-1)*.28,.94,(Math.floor(i/3)-1.5)*.45);stall.add(fruit);}
    // No decorative branch roads: only the currently navigable corridor is shown.
    // Small roadside vendor kiosks and parked two-wheelers add Dhaka street-life detail.
    const kioskM = this.propCache125.standard({ color: 0x9b6b3d, roughness: 0.88 });
    const counterM = this.propCache125.standard({ color: 0x3d4648, roughness: 0.82 });
    const awnings = [0x1b8b68, 0xb83a32, 0xd4a62e, 0x315f9b];
    for (const side of [-1, 1]) {
      const stall = new THREE.Group();
      const base = new THREE.Mesh(this.propCache125.box(2.4, 1.25, 1.55), kioskM); base.position.y = .64; stall.add(base);
      const counter = new THREE.Mesh(this.propCache125.box(2.55, .12, 1.7), counterM); counter.position.set(0, .95, -.05); stall.add(counter);
      const awning = new THREE.Mesh(this.propCache125.box(2.8, .12, 1.9), this.propCache125.standard({ color: awnings[Math.floor(Math.random()*awnings.length)], roughness: .8 })); awning.position.set(0, 1.55, -.05); stall.add(awning);
      // Fruit/vegetable hawker display: trays, produce and a small seller behind the counter.
      const produce = [0xd94332, 0xe6b72d, 0x4d9b48, 0xe88b27, 0x8f4d9d];
      for (let f = 0; f < 12; f++) { const fruit = new THREE.Mesh(this.propCache125.sphere(0.105 + (f % 3) * 0.012, 10, 8), this.propCache125.standard({ color: produce[f % produce.length], roughness: 0.72 })); fruit.position.set(-0.82 + (f % 4) * 0.52, 1.12 + Math.floor(f / 4) * 0.10, -0.42 + Math.floor(f / 4) * 0.32); stall.add(fruit); }
      const vendor = makePerson([0x2f6d48, 0x9b3d35, 0x315f91][Math.floor(Math.random()*3)]); vendor.scale.setScalar(0.78); vendor.position.set(0, 0.02, 0.82); vendor.rotation.y = Math.PI; stall.add(vendor);staticPeople126.push({actor:vendor,root:stall});
      for (let q=-1; q<=1; q++) {
        const post = new THREE.Mesh(this.propCache125.cylinder(.035,.045,.65,6), this.poleMat); post.position.set(q*.95,1.25,-.78); stall.add(post);
      }
      for (let q=0;q<4;q++) {
        const crate = new THREE.Mesh(this.propCache125.box(.28,.25,.28), this.propCache125.standard({ color: [0x9b4e2c,0x477a42,0xc29b35][q%3], roughness:.95 }));
        crate.position.set(-.8+(q%2)*.45,1.12,.35+Math.floor(q/2)*.35); stall.add(crate);
      }
      const scale = new THREE.Mesh(this.propCache125.box(.22,.12,.18), this.propCache125.standard({ color: 0x9aa5a8, metalness: .45, roughness: .35 })); scale.position.set(.88,1.12,.2); stall.add(scale);
      stall.position.set(side*(WALK_EDGE+2.0),0,-CHUNK/2+12); stall.rotation.y = side < 0 ? .06 : Math.PI-.06; group.add(stall);stall.userData.stall98=true; props.push(stall);smallDecor126.push(stall);
      // Removed the non-collidable parked-bicycle placeholder. Real AI bikes remain.

    }

    // A clear local-market sign makes the vendor strip read as a roadside bazaar.
    const marketBoard = roadsideBoard('DHAKA BAZAAR', 'FRUIT • TEA • GROCERY',this.boardTextures179);
    marketBoard.position.set(15.1, 0, -CHUNK / 2 + 11); marketBoard.scale.setScalar(.68); group.add(marketBoard); props.push(marketBoard);

    // Sidewalk pedestrians: two per chunk, walking parallel to traffic so the
    // sidewalks feel occupied without placing every pedestrian in the road.
    const pedestrianShirts = [0x2a6f4e, 0xb23a5a, 0x335c99, 0xd0a020, 0x6b4a8a, 0x8b5a35];
    const people175=legacyPeople175(this.mobile96,this.quality,this.renderScale81);
    for (const side of [-1, 1]) for(let i=0;i<people175;i++) {
      const person = makePerson(pedestrianShirts[randInt(0, pedestrianShirts.length - 1)],true,{seed:i+19*(side+1)+randInt(0,59)});
      person.scale.set(rand(1.07,1.30),rand(1.28,1.46),rand(1.05,1.25));
      person.position.set(side * rand(11.7, 12.9), 0.02, -(4+i*(52/people175)+rand(0,1.3)));
      person.rotation.y = side < 0 ? 0 : Math.PI;
      group.add(person);
      pedestrians.push({ mesh: person, phase: rand(0, Math.PI * 2), baseX: person.position.x, baseZ: person.position.z, side, pace: rand(0.7, 1.15) });
    }
    // Direction boards and regulatory signs: readable landmarks rather than racing gates.
    const signPole=new THREE.Group();const sp=new THREE.Mesh(this.propCache125.cylinder(.045,.055,2.5,8),this.poleMat);sp.position.y=1.25;signPole.add(sp);
    const face=new THREE.Mesh(new THREE.CircleGeometry(.48,24),this.propCache125.standard({color:0xffffff}));face.position.set(0,2.35,.02);face.rotation.y=Math.PI/2;signPole.add(face);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.43,.075,8,24),this.propCache125.standard({color:0xd51f2a}));ring.position.copy(face.position);ring.rotation.y=Math.PI/2;signPole.add(ring);
    const bar=new THREE.Mesh(this.propCache125.box(.06,.09,.72),this.propCache125.basic({color:0xd51f2a}));bar.position.set(0,2.35,.08);signPole.add(bar);signPole.position.set(11.8,0,-CHUNK/2-2);group.add(signPole);props.push(signPole);

    // Roadside traffic constable with reflective vest and stop gesture.
    const officer=makePerson(0x263e73,true,{style:"uniform"});officer.scale.setScalar(1.08);officer.position.set(13.0,.02,-CHUNK/2+2);officer.rotation.y=-Math.PI/2;
    const arms=officer.userData.walkParts?.arms||[];if(arms[0])arms[0].rotation.z=-1.0;if(arms[1])arms[1].rotation.z=1.15;
    const vest=new THREE.Mesh(this.propCache125.box(.34,.42,.22),this.propCache125.standard({color:0xe4c72d,roughness:.8}));vest.position.set(0,.76,-.015);officer.add(vest);group.add(officer);props.push(officer);smallDecor126.push(officer);staticPeople126.push({actor:officer,root:officer});
    const barrier=new THREE.Mesh(this.propCache125.box(2.4,.12,.16),this.propCache125.standard({color:0xf0e8d2}));barrier.position.set(14.1,.72,-CHUNK/2+5);group.add(barrier);props.push(barrier);
    const stripe=new THREE.Mesh(this.propCache125.box(2.42,.13,.17),this.propCache125.standard({color:0xd32e28}));stripe.position.copy(barrier.position);stripe.rotation.z=.12;group.add(stripe);props.push(stripe);

    // A waiting passenger on the footpath. The raised right arm waves at passing rickshaws.
    const waiter = makePerson([0xd18a24,0x496a98,0x8a4167,0x387b58,0xe4e0ce][randInt(0,4)]); waiter.scale.setScalar(rand(1.22,1.42));
    const waiterSide = -1;
    waiter.position.set(waiterSide * 10.7, 0.02, -38);
    waiter.rotation.y = waiterSide < 0 ? -Math.PI / 2 : Math.PI / 2;
    if (waiter.userData.walkParts?.arms?.[1]) waiter.userData.walkParts.arms[1].rotation.z = .10;
    group.add(waiter); waiters.push({ mesh: waiter, used: false, phase: rand(0, 6.28), side: waiterSide });
    // One additional passenger per streamed chunk; alternate right-side and local-road stops.
    const other=makePerson([0xd18a24,0x496a98,0x8a4167,0x387b58,0xe4e0ce][randInt(0,4)]);other.scale.setScalar(1.31);other.position.set(10.7,.16,-18);group.add(other);waiters.push({mesh:other,used:false,phase:rand(0,6.28),side:1,extra67:true});
    const parallel=makePerson(0xb97d46,true,{seed:randInt(0,500)});parallel.scale.setScalar(1.29);parallel.position.set(BYPASS_X-6.1,.16,-25);group.add(parallel);waiters.push({mesh:parallel,used:false,phase:rand(0,6.28),side:-1,parallel203:true});

    for(const prop of props){if(!prop.userData.walkParts){normalizePropBoxes125(prop,this.propCache125);if(this.mobile96)batchColored126(prop,new Set(this.propCache125.mats.values()),this.colorBatches126);batchStaticChildren(prop);mergePropMeshes126(prop);}freezeBranch125(prop);}
    for(const b of blds){freezeBranch125(b.m);freezeBranch125(b.details);}
    group.updateMatrix();group.matrixAutoUpdate=false;
    return { group, blds, props, pedestrians, waiters, staticPeople126,smallDecor126, z: 0 };
  }
  fillChunk(c, z) {
    c.z = z; c.group.position.set(roadCenterX(z), 0, z);c.group.updateMatrix();
    for (const child of c.group.children) { if (child.userData.baseX === undefined) child.userData.baseX = child.position.x; child.position.x = child.userData.baseX + roadCenterX(z + child.position.z) - roadCenterX(z); }
    for(const prop of c.group.children){if(c.blds.some(b=>b.m===prop||b.details===prop)||c.waiters.some(w=>w.mesh===prop))continue;prop.visible=((prop.userData.baseX??prop.position.x)>-13||prop.userData.allowLeftFront)&&!branchOpen(z+prop.position.z,Math.sign(prop.userData.baseX??prop.position.x),10);}
    for (const w of (c.waiters || [])) {
      w.used=false;w.lastCall=-Infinity;w.callVoice69=undefined;w.wave70=0;
      const n=Math.round(z/CHUNK),local=w.parallel203?"parallel":!!w.extra67;w.local67=local;w.side=local?(Math.abs(n+this.sessionSeed199)%2===1?-1:1):((Math.abs(n+this.sessionSeed199+(w.extra67?1:0))%2)?1:-1);
      const varied=waiterSite199(z,w.parallel203?2:w.extra67?1:0,this.sessionSeed199,w.side,local);const zz=varied??z+(w.extra67?-18:-38);w.pickupZ243=zz;const shiftedZ=zz-w.side*3.8,waitZ=onSidewalk76(shiftedZ,waiterOffset67(shiftedZ,w.side,local),.1)?shiftedZ:zz;w.mesh.position.z=waitZ-z;w.mesh.position.y=.16;
      w.bay67=pickupBay67(zz,w.side,local);w.mesh.position.x=waiterOffset67(waitZ,w.side,local)+roadCenterX(waitZ)-roadCenterX(z);
      w.mesh.visible=varied!==null;
      w.mesh.rotation.y=w.side<0?-Math.PI/2:Math.PI/2;
    }
    for (const b of c.blds) {
      const n=Math.round(z/CHUNK)*8+b.i*2+(b.s>0?1:0),v=((n*17)%29+29)%29;
      const design=architecture170(z-b.i*15-7.5,n,skylineHeight163(z,10.5+(v%7)*2.8,n));
      const w=design.width,d=design.depth,h=design.height;
      b.m.material=this.wallFaces58[design.facade];
      b.m.scale.set(d, h, w);
      const bz = -b.i * 15 - 7.5;
      b.m.position.set(safeFront(z+bz,13,b.s,b.s<0?WEST_FRONTAGE:27)-roadCenterX(z)+b.s*d/2,h/2,bz);
      b.m.scale.set(d, h, w); b.m.visible=b.s<0||!branchOpen(z+bz,b.s,10);
      b.details.visible=b.m.visible;b.details.position.copy(b.m.position);
      // V62 silhouette variants reuse existing geometry (no extra per-building draw calls).
      const roofHeight=design.roof==='crown'?.82:design.roof==='flat'?.18:.36,overhang=design.roof==='flat'?.10:.42;
      b.roof.scale.set(d+overhang,roofHeight,b.m.scale.z+overhang);b.roof.position.set(0,h/2+roofHeight/2,0);
      const serviceHeight=design.roof==='crown'?2.6:design.roof==='terrace'?1.6:1.2;
      b.tank.visible=design.roof!=='flat'||v%4===0;b.tank.scale.set(design.roof==='crown'?d*.64:2.1,serviceHeight,design.roof==='crown'?w*.50:2.5);
      b.tank.position.set(b.s*d*.15,h/2+roofHeight+serviceHeight/2,v%4===0?0:2);
      b.balconies.forEach((g,k)=>{g.visible=design.balcony&&h>10&&b.i!==2&&k<Math.floor(h/4);g.position.set(-b.s*(d/2+.48),-h/2+4+k*3.2,(k%2?3:-3));});
      b.bands.forEach((m,k)=>{m.visible=h>12&&k<Math.floor(h/4);m.scale.set(.35,.22,w+.2);m.position.set(-b.s*(d/2+.1),-h/2+(k+1)*h/6,0);});
      syncDetail102(b);
    }
    for(const prop of c.props)prop.updateMatrix();for(const b of c.blds){b.m.updateMatrix();b.details.updateMatrix();}
    this.applyDistrict(c);
  }
  setParliament(z){this.street46.setParliament(z);this.chunks.forEach(c=>this.applyDistrict(c));this.streetscape52.update(this.lastPz52??0,this.shyamoli.layout,z);}
  setShyamoli(anchor,direction) {
    if(this.shyamoli.setAnchor(anchor,direction)){this.chunks.forEach(c=>this.applyDistrict(c));this.streetscape52.update(this.lastPz52??anchor,this.shyamoli.layout,this.street46.parliamentZ);}
  }
  setDistricts54(layout){
    if(this.shyamoli.setLayout(layout)){this.chunks.forEach(c=>this.applyDistrict(c));this.streetscape52.update(this.lastPz52??0,this.shyamoli.layout,this.street46.parliamentZ);}
  }
  applyDistrict(c) {
    if(this.skyline174)this.skyline174.dirty=true;
    const layout=this.shyamoli.layout;
    for(const b of c.blds){
      const bz=c.z+b.m.position.z;
      // Far-left skyline remains beyond the bypass; replace conflicting near-right buildings.
      b.m.visible=(b.s<0||!branchOpen(bz,b.s,10)) && (b.s<0||!districtOccupies(layout,bz,b.s,8));
      if(b.s>0&&riverReserved196(bz, b.m.position.x+c.group.position.x-roadCenterX(bz),b.m.scale.x/2,b.m.scale.z/2))b.m.visible=false;
      if(b.s>0&&this.street46.parliamentZ!==null&&Math.abs(bz-this.street46.parliamentZ)<23)b.m.visible=false; b.details.visible=skylineDetailVisible102(b.m.visible,Math.abs(bz-(this.lastPz52??bz)),this.mobile96,this.renderScale81??1,b.details.visible);
    }
    for(const prop of c.group.children){
      if(c.blds.some(b=>b.m===prop||b.details===prop)||c.waiters.some(w=>w.mesh===prop)||c.pedestrians.some(p=>p.mesh===prop))continue;
      const x=prop.userData.baseX??prop.position.x,z=c.z+prop.position.z,side=Math.sign(x);
      prop.visible=!(this.flyoverEnabled130&&prop.userData.approachPole136&&flyoverApproach136(z,3))&&(x>-13||prop.userData.allowLeftFront)&&!branchOpen(z,side,10)&&!districtOccupies(layout,z,side,5);
    }
  }
  reset(pz) {
    this.walkKey125=null;this.walkStatic136=null;
    this.chunkTop155=worldTop155(pz);this.chunks.forEach((c, i) => this.fillChunk(c, this.chunkTop155 - i * CHUNK));
    for(const c of this.chunks)for(const ped of c.pedestrians){ped.walkZ=c.z+ped.baseZ;ped.dir=ped.side<0?-1:1;ped.dir99=ped.dir;ped.x99=null;ped.wait99=0;ped.walkAccum126=0;ped.walkDelay126=null;ped.mesh.position.set(roadCenterX(ped.walkZ)+ped.baseX,.16,ped.walkZ);}
    this.follow(pz);
  }
  follow(pz) {
    const stream126=streamPositions126(pz,this.mobile96&&this.quality!=='ultra');this.paving52?.update(stream126.paving,this.shyamoli?.layout);this.lastPz52=pz;this.streetscape52?.update(pz,this.shyamoli?.layout,this.street46?.parliamentZ);
    const snap = stripSnap176(pz,this.mobile96,this.quality);this.roadDetail50?.update(stream126.roadDetail);this.sidewalk76.update(stream126.sidewalk);
    // Rebuild curved strips around the moving player so the road keeps its bend over long runs.
    if (this.stripSnap !== snap) {
      const rebuild = (mesh, width, y, side = 0) => { adoptGeometry176(mesh,curvedStrip(width, mesh.material, snap, ROAD_SPAN222, y, mesh===this.median?0:mesh.userData.s??null,null,this.flyoverEnabled130).geometry); mesh.position.set(roadCenterX(snap) + side, 0, snap); };
      rebuild(this.road, MAIN_HALF*2, 0.018); rebuild(this.median, 0.7, 0.22);
      adoptGeometry176(this.diagonal79,asphaltUV94(diagonalGeometry79(snap),roadCenterX(snap),snap));this.diagonal79.position.set(roadCenterX(snap),0,snap);
      this.stripSnap = snap;
      if(this.wires){const points=[];for(const side of [-1,1])for(let z=Math.floor((snap-330+10)/30)*30-10;z<snap+330;z+=30){for(let j=0;j<3;j++)for(let k=0;k<7;k++){const a=z+k*30/7,b=z+(k+1)*30/7;if(this.flyoverEnabled130&&(flyoverApproach136(a,3)||flyoverApproach136(b,3)))continue;for(const [v,t] of [[a,k/7],[b,(k+1)/7]])points.push(roadCenterX(v)+side*13.25+(j-1)*.45,7.4-.5*Math.sin(t*Math.PI),v);}}adoptGeometry176(this.wires,new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3)));}
      const stopBase=Math.round((snap+60)/180)*180-60;this.busStops.forEach((b,i)=>{const z=stopBase+(Math.floor(i/2)-2)*180,side=i%2?1:-1;b.position.set(roadCenterX(z)+side*12.2,0,z);b.rotation.y=roadYaw(z);});
      for(const m of [this.localRoad65]){adoptGeometry176(m,curvedStrip(m===this.localRoad65?localHalf65*2:2,m.material,snap,ROAD_SPAN222,m===this.localRoad65?.027:.11,m.userData.gap65??null,m===this.localRoad65?localX65:m.userData.offset65).geometry);m.position.set(roadCenterX(snap),0,snap);} adoptGeometry176(this.bypass,asphaltUV94(curvedStrip(BYPASS_HALF*2,this.bypass.material,snap,ROAD_SPAN222,.025).geometry,roadCenterX(snap)+BYPASS_X,snap));this.bypass.position.set(roadCenterX(snap)+BYPASS_X,0,snap); this.roundabouts.forEach((g,i)=>{const z=roundZ(snap)+(i-2)*180;if(!roundNeedsUpdate102(g,z))return;g.position.set(roadCenterX(z)+ROUND_X,0,z);for(const m of g.children){if(!m.isMesh)continue;if(!m.userData.original){m.geometry.rotateX(m.rotation.x);m.rotation.x=0;m.userData.original=m.geometry.attributes.position.array.slice();}const a=m.geometry.attributes.position,orig=m.userData.original;for(let k=0;k<a.count;k++){const x=orig[k*3],y=orig[k*3+1],dz=orig[k*3+2];a.setXYZ(k,x+roadCenterX(z+dz)-roadCenterX(z),y,dz);}a.needsUpdate=true;if(m.name==="roundabout-asphalt94")asphaltUV94(m.geometry,g.position.x,z);m.geometry.computeBoundingSphere();}}); const j=junctionAt(snap); this.junctionMeshes.forEach((m,i)=>{const q=junctionAt(j.z+(i-2)*180);if(m.userData.junctionZ!==q.z){adoptGeometry176(m,asphaltUV94(junctionSurface55(q.z,q.four),roadCenterX(q.z),q.z));m.userData.junctionZ=q.z;}m.position.set(roadCenterX(q.z),.026,q.z);});
    }
    this.urbanBackdrop196?.update(pz);
    this.ground.position.set(roadCenterX(pz), -0.02, pz);
    this.sky.position.set(roadCenterX(pz), 0, pz);
  }
  syncChunks155(pz){
    const top=worldTop155(pz);if(top===this.chunkTop155)return;
    this.chunkTop155=top;
    for(const [c,z] of stableSlots155(this.chunks,slots155(top,this.chunks.length,CHUNK),c=>c.z))if(c.z!==z)this.fillChunk(c,z);
    this.walkKey125=null;
  }
  update(pz, dt, weather, playerX=0,player=null,traffic=[]) {
    this.syncChunks155(pz);
    this.streetscape52.renderScale96=this.renderScale81??1;
    this.skyU.economy.value=this.mobile96&&(this.quality==='low'||(this.renderScale81??1)<.88)?1:0;
    this.follow(pz);this.flyover130?.update(pz);
    for(const g of this.roundabouts)updateFountain96(g.userData.fountain96,dt,Math.abs(g.position.z-pz),this.night??0,this.mobile96);
    this.shyamoli.update(pz);this.street46.renderScale93=this.renderScale81??1;this.street46.mobile96=this.mobile96;this.streetscape52.renderScale96=this.renderScale81??1;this.street46.prepare155(pz,this.shyamoli.layout);this.walkCache99??=new WalkCache99();
    const compact126=compactCrowd126(this.mobile96,this.quality,this.renderScale81),crowd124=this.crowd125??=new CrowdFlow124(.78),range124=crowdRange96(this.mobile96,this.renderScale81);crowd124.reset();
    const budget169=lifeBudget169(this.mobile96,this.renderScale81??1),detailedRange169=Math.min(range124,budget169.detail);this.street46.detailedRange169=detailedRange169;
    this.streetLife169.mobile=this.mobile96;
    const seed124=(actor,mesh,x,z)=>{if(mesh.visible&&Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(z-pz)<range124+8&&(this.serviceRegistry246.active.some(s=>inBay246(s.bay246,x-roadCenterX(z),z,-.08))||!crowd124.reserve(actor,x,z))){mesh.visible=false;if('x99' in actor)actor.x99=null;}};
    // Real stationary passengers and road-crossing actors share reservations.
    for(const e of traffic)if(e.type==='ped'&&e.mesh.visible)crowd124.reserve(e,e.mesh.position.x,e.mesh.position.z);
    for(const c of this.chunks)for(const w of c.waiters)if(!w.used&&w.mesh.visible)seed124(w,w.mesh,c.group.position.x+w.mesh.position.x,c.z+w.mesh.position.z);
    for(const o of this.streetscape52.actors98.pool)if(o.a.visible)seed124(o,o.a,o.a.position.x,o.a.position.z);
    for(const c of this.chunks)for(const o of c.pedestrians)if(Number.isFinite(o.x99))seed124(o,o.mesh,o.mesh.position.x,o.mesh.position.z);
    for(const c of this.street46.chunks)for(const o of c.people)if(Number.isFinite(o.x99))seed124(o,o.a,o.a.position.x,o.a.position.z);
    for(const b of this.street46.branchWalks55)if(b.g.visible)for(const o of b.people)if(Number.isFinite(o.junction100))seed124(o,o.a,b.g.position.x+o.a.position.x,b.g.position.z+o.a.position.z);
    this.streetLife169.reserve(pz,playerX,this.renderScale81??1,crowd124);
    if(this.busSnap57!==this.stripSnap||this.busLayout57!==this.shyamoli.layout){this.busSnap57=this.stripSnap;this.busLayout57=this.shyamoli.layout;for(const b of this.busStops){const side=Math.sign(b.position.x-roadCenterX(b.position.z));b.visible=!districtOccupies(this.shyamoli.layout,b.position.z,side,3);}}
    // No implicit rain cycle even when a scene caller omits weather.
    this.atmosphere52.update(this,pz,dt,weather||{name:'Clear',rain:0,visibility:240});
    this.sideLights76.update(pz,playerX,this.streetLight76);
    const walkKey125=[this.urbanBackdrop196?.key,this.stripSnap,this.sideLights76.snap,this.street46.parliamentZ,this.streetscape52.snap,range124,nearestRoad169(pz,playerX),lifeKey232(pz,playerX),budget169.shops,...this.chunks.map(c=>c.z),...this.street46.chunks.map(c=>c.z),...this.street46.bridges.map(b=>b.visible?b.position.z:'hidden')].join('|');
    if(!this.walkStatic136||this.walkKey125!==walkKey125||this.walkLayout125!==this.shyamoli.layout){this.walkKey125=walkKey125;this.walkLayout125=this.shyamoli.layout;const grid=new Map(),add=(wx,z,hx,hz,top,bottom=0,root=null)=>{const o=addObstacle136(grid,wx,z,hx,hz);if(o&&Number.isFinite(top)){o.cameraTop193=top;o.cameraBottom193=bottom;o.cameraRoot218=root;}};const overhead=this.cameraOverhead218??=[];overhead.length=0;
      const cache=this.staticBounds176??=new StaticBounds176(),box=new THREE.Box3(),bounds=(root,immutable=false)=>{if(!root?.visible)return;if(!immutable)root.updateWorldMatrix(true,true);const result=immutable?cache.get(root):box.setFromObject(root);if(result.isEmpty())return;
       const a=result.min,b=result.max;if(b.y<.18)return;
       if(a.y>2.1){overhead.push({wx:(a.x+b.x)/2,z:(a.z+b.z)/2,hx:(b.x-a.x)/2,hz:(b.z-a.z)/2,cameraTop193:b.y,cameraBottom193:a.y,cameraRoot218:root});return;}
       add((a.x+b.x)/2,(a.z+b.z)/2,(b.x-a.x)/2,(b.z-a.z)/2,b.y,a.y,root);};
      // Actual streamed object dimensions, including barrels, stands, kiosks,
      // bus-stop shelters and stair geometry. Do not scan meshes each frame.
      for(const c of this.chunks){const animated=c.cullAnimated134??=new Set((c.staticPeople126??[]).map(v=>v.root));for(const prop of c.props)bounds(prop,!animated.has(prop)&&!prop.userData.walkParts);}
      for(const c of this.street46.chunks)for(const item of c.items)bounds(item.a,true);
      for(const b of this.busStops)bounds(b,true);
      for(const b of this.street46.bridges)if(b.visible)overhead.push({wx:b.position.x,z:b.position.z,hx:14.5,hz:1.25,cameraBottom193:5.35,cameraTop193:8.02,cameraRoot218:b});
      for(const l of this.streetscape52.lots)if(l.slot.visible&&Math.abs(l.slot.position.z-pz)<range124+48)add(l.slot.position.x,l.slot.position.z,2.45,4.25,18);
      if(this.flyoverEnabled130)for(let z=Math.floor((pz-range124-24)/12)*12;z<pz+range124+24;z+=12)if(flyoverRange130(z,2)&&!flyoverApproach136(z,4))for(const side of [-1,1])add(roadCenterX(z)+side*13.1,z,.38,.55);
      for(const l of this.sideLights76.sites)add(l.wx,l.z,.25,.25,8);
      for(const p of this.shyamoli.layout?.places??[])if(p.side)add(p.x,p.z,p.depth/2+.15,p.length/2+.15,12);
      for(const b of this.street46.bridges)if(b.visible)for(const side of [-1,1])for(let j=0;j<19;j++){const z=b.position.z+1.2+j*.46;add(roadCenterX(z)+side*13,z,1,.35);}
      for(const t of this.urbanBackdrop196?.trees212??[])if(Math.abs(t.z-pz)<range124+55)add(t.x,t.z,.20,.20,t.h*.60);
      for(const b of this.urbanBackdrop196?.parcels212??[])if(b.height>0&&Math.abs(b.z-pz)<range124+55)add(b.x,b.z,b.depth/2,b.width/2,b.height);
      this.streetLife169.planShops(pz,playerX,this.renderScale81??1,grid);
      this.walkStatic136=grid;
    }
    // Fixed station identities, resolved before pedestrians choose their paths.
    this.syncServiceBays246(pz,player);
    // Copy only occupied dynamic buckets; no pairwise world scan.
    this.walkGrid98??=new WalkOverlay140();this.walkGrid98.reset(this.walkStatic136);
    for(const e of traffic)if(e.type==='veh'&&Math.abs(e.z-pz)<range124+12&&(!e.flyover130||worldPose(e,true).y<2.2)){
      const q=worldPose(e,true,{},e.mesh?.rotation.y),c=Math.abs(Math.cos(q.yaw)),s=Math.abs(Math.sin(q.yaw)),hx=c*q.w/2+s*q.l/2,hz=s*q.w/2+c*q.l/2;
      this.walkGrid98.add({wx:q.x,z:q.z,hx,hz});
    }
    // Bay reservations are static to pedestrian routing, not traffic or camera collision.
    for(const {z,samples} of this.bayWalk249??[]){if(Math.abs(z-pz)>range124+12)continue;for(const sample of samples)this.walkGrid98.add(sample);}
    if(player?.parked243){const angle=(player.yaw||0)+roadYaw(player.z),c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle)),w=player.width||1.35,l=player.length||2.6;this.walkGrid98.add({wx:roadCenterX(player.z)+player.x,z:player.z,hx:c*w/2+s*l/2,hz:s*w/2+c*l/2});}
    this.street46.update(pz,dt,this.shyamoli.layout,this.walkGrid98,this.walkCache99,player,crowd124);
    this.streetscape52.tickActors98(pz,dt,crowd124,this.walkGrid98);
    // Independent absolute world paths: chunk recycling never moves a nearby walker.
    for (const chunk of this.chunks) for (const ped of chunk.pedestrians || []) {
      if(Math.abs(ped.walkZ-pz)>detailedRange169+8){ped.walkAccum126=0;ped.walkDelay126=null;ped.walkZ+=ped.dir*dt*ped.pace;const d=ped.walkZ-pz;if(d>260)ped.walkZ-=520*Math.ceil((d-260)/520);if(d<-260)ped.walkZ+=520*Math.ceil((-260-d)/520);ped.mesh.visible=false;continue;}
      ped.dir99??=ped.dir;
      const walkDt126=walkStep126(ped,dt,Math.abs(ped.walkZ-pz),compact126);
      if(walkDt126<=0&&ped.mesh.visible&&crowd124.get(ped))continue;
      const before=ped.walkZ,beforeX=ped.x99,valid=crowdWalk124(ped,walkDt126,ped.pace,()=>ped.baseX,this.walkGrid98,this.walkCache99,player,crowd124);ped.dir=ped.dir99;
      const here=valid?ped.x99:null;
      const delta=ped.walkZ-pz;
      if(delta>260)ped.walkZ-=520*Math.ceil((delta-260)/520);
      if(delta< -260)ped.walkZ+=520*Math.ceil((-260-delta)/520);
      const d=Math.abs(ped.walkZ-pz),moving=valid&&(Math.abs(ped.walkZ-before)>1e-5||Math.abs(ped.x99-beforeX)>1e-5);if(moving)ped.phase+=walkDt126*5.2*ped.pace;
      ped.mesh.visible=here!==null&&d<detailedRange169;
      if(!ped.mesh.visible)continue;
      const wx=roadCenterX(ped.walkZ)+here,dx=Number.isFinite(beforeX)?wx-roadCenterX(before)-beforeX:0;
      const gait=walkerMotion136(ped,walkDt126,dx,Number.isFinite(beforeX)?ped.walkZ-before:0);
      ped.mesh.position.set(wx,.13+gait.bob,ped.walkZ);
      ped.mesh.rotation.y=gait.heading??roadYaw(ped.walkZ)+(ped.dir<0?0:Math.PI);
      if(poseDue93(ped,walkDt126,d,this.renderScale81)){crowdDetail61(ped.mesh,d,effectiveQuality93(this.quality,this.renderScale81??1),compact126);poseWalk(ped.mesh,gait.phase,gait.gait,0);}
    }
    this.streetLife169.update(pz,playerX,dt,this.walkGrid98,this.walkCache99,player,crowd124);
    // Stationary vendors/officers and waiting passengers previously kept full
    // articulated meshes even hundreds of metres away. Change only their visual LOD.
    for(const chunk of this.chunks)for(const {actor,root} of chunk.staticPeople126){
      if(!root.visible)continue;
      const d=Math.abs(chunk.z+root.position.z+(actor===root?0:actor.position.z)-pz);
      const detail=actor.userData.walkParts?.details,before=detail?.visible;
      if(crowdDetail61(actor,compact126?d:0,effectiveQuality93(this.quality,this.renderScale81??1),compact126))freezeBranch125(root);
      else if(before!==detail?.visible&&!actor.userData.crowd61?.far)root.updateMatrix();
    }
    for (const chunk of this.chunks) for (const w of (chunk.waiters || [])) {
      if (w.used) continue;
      w.phase += dt * 4.2;
      const distance126=Math.abs(chunk.z+w.mesh.position.z-pz);
      crowdDetail61(w.mesh,compact126&&distance126>22?distance126:0,effectiveQuality93(this.quality,this.renderScale81??1),compact126);
      if(distance126>90||w.mesh.userData.crowd61?.far)continue;
      const arms = w.mesh.userData.walkParts?.arms;
      w.wave70=Math.max(0,(w.wave70||0)-dt);
      if(arms?.[1]){
        const active=w.wave70>0,blend=1-Math.exp(-dt*9);
        const z=active?1.8+Math.sin(w.phase*1.8)*.22:.10;
        arms[1].rotation.z+=(z-arms[1].rotation.z)*blend;
        arms[1].rotation.x+=((active?-.45+Math.sin(w.phase)*.18:0)-arms[1].rotation.x)*blend;
        const elbow=w.mesh.userData.walkParts.elbows?.[1];
        if(elbow)elbow.rotation.x+=((active?-.65:-.12)-elbow.rotation.x)*blend;
      }
      w.mesh.position.y = .16 + Math.abs(Math.sin(w.phase)) * .009; characterDetail(w.mesh,Math.abs(chunk.z+w.mesh.position.z-pz),this.quality);
    }
    const lodKey=[Math.floor(pz/8),this.renderScale81??1,!!this.mobile96].join(':');
    if(this.skyLod102!==lodKey){if(this.skyline174)this.skyline174.dirty=true;this.skyLod102=lodKey;for(const c of this.chunks)for(const b of c.blds)b.details.visible=skylineDetailVisible102(b.m.visible,Math.abs(c.z+b.m.position.z-pz),this.mobile96,this.renderScale81??1,b.details.visible);}

  }
  withMobileRender126(z,render){
    if(!compactCrowd126(this.mobile96,this.quality,this.renderScale81))return render();
    const hidden=this.renderHidden126??(this.renderHidden126=[]);hidden.length=0;
    const range=decorRange167(this.renderScale81??1);
    const hide=(o,d)=>{if(o.visible&&d>range){o.visible=false;hidden.push(o);}};
    for(const c of this.chunks){
      for(const root of c.smallDecor126)hide(root,Math.abs(c.z+root.position.z-z));
      for(const w of c.waiters)hide(w.mesh,Math.abs(c.z+w.mesh.position.z-z));
    }
    try{return render();}finally{for(const o of hidden)o.visible=true;hidden.length=0;}
  }
  withMobileRender129(z,camera,traffic,render){
    this.skyline174?.sync();
    const draw193=render;render=()=>withCameraOcclusion193(camera?.userData?.occluders193,draw193);
    if(this.mobile96&&this.performance173){
      const actual=render,lite=this.lite175??=new LiteMaterials175();
      // Long procedural strips have sparse vertices: vertex lighting can
      // paint angular patches on the road under a local spotlight. Only
      // illuminated road surfaces use a low-cost per-pixel diffuse shader.
      const litRoad=!!this.headlight183||this.streetLight76>.025;
      const surfaces=[this.road,this.ground,this.median,this.bypass,this.localRoad65,this.diagonal79,...this.junctionMeshes,...this.street46.links];
      const scenery=[this.skyline174?.root,this.urbanBackdrop196?.root,this.streetscape52.root,this.paving52.root,this.sidewalk76.root,this.streetLife169.root,...this.roundabouts,...this.street46.bridges,...this.street46.chunks.map(c=>c.g)];
      render=()=>lite.render(litRoad?scenery:surfaces.concat(scenery),actual,litRoad?surfaces:[]);
    }
    return this.withMobileRender126(z,()=>{
      // Non-Ultra mobile has no shadow pass. Rendering visibility is temporary;
      // pedestrian reservations, collisions, vehicle movement, and pickup
      // remain on the original full scene between frames.
      if((!this.mobile96&&(this.renderScale81??1)>=.70)||(this.quality==='ultra'&&(this.renderScale81??1)>=.85))return render();
      const cull=this.cameraCull129??=new ActorCull129();cull.begin(camera);
      try{
        for(const c of this.chunks){
          for(const p of c.pedestrians)cull.hide(p.mesh);
          for(const w of c.waiters)cull.hide(w.mesh);
          // Only explicitly static props; moving vendors can change their LOD.
          if(this.staticCull134!==false&&c.props){const skip=c.cullAnimated134??=new Set((c.staticPeople126??[]).map(v=>v.root));for(const prop of c.props)if(!skip.has(prop))cull.hide(prop);}
        }
        // Cache per immutable building variant, not per recycled slot.
        if(this.staticCull134!==false)for(const l of this.streetscape52?.lots??[])if(l.building?.parent===l.slot)cull.hide(l.slot,l.building);
        for(const c of this.street46.chunks)for(const p of c.people)cull.hide(p.a);
        for(const b of this.street46.branchWalks55)if(b.g.visible)for(const p of b.people)cull.hide(p.a);
        for(const e of traffic?.list??[])if(e.type==='veh'||e.type==='ped')cull.hide(e.mesh);
        return render();
      }finally{cull.restore();}
    });
  }
  disposeRemaining125(){
    if(this.remainingDisposed125)return;this.remainingDisposed125=true;this.bayRender246?.dispose();this.lite175?.dispose();if(this.skyline174)this.disposeSkyline102();this.flyover130?.dispose();this.streetLife169?.dispose();this.cloudMap170?.dispose();this.urbanBackdrop196?.dispose();
    const street=this.street46;
    const roots=[this.road,this.ground,this.sky,this.median,this.bypass,this.localRoad65,this.wires,this.diagonal79,
      ...this.zebras,...this.junctionMeshes,...this.roundabouts,...this.busStops,...this.chunks.map(c=>c.group),this.crowd83,
      street.parliament,street.risk,street.crowd83,...street.chunks.map(c=>c.g),...street.links,...street.bridges,...street.branchWalks55.map(b=>b.g)];
    const seen=disposeTrees125(roots);
    // Pool entries not present in the final scene may still be resident in GPU memory.
    for(const r of [...this.propCache125.geos.values(),...this.propCache125.mats.values(),...this.colorBatches126.values()])if(!seen.has(r))r.dispose();
    this.propCache125.geos.clear();this.propCache125.mats.clear();this.colorBatches126.clear();this.boardTextures179?.clear();
    for(const root of roots)root?.removeFromParent?.();
  }
  disposeSkyline102(){
    if(this.skylineDisposed102)return;this.skylineDisposed102=true;this.skyline174?.dispose();
    for(const c of this.chunks)for(const b of c.blds){b.roofs.dispose();b.trims.dispose();b.m.removeFromParent();b.details.removeFromParent();}
    this.skylineGeo102.dispose();
    // bgeo, roof/trim material also serve roadside objects; do not dispose here.
    for(const m of this.bmats)m.dispose();
  }
  syncServiceBays246(pz,player){
    const key=[Math.floor(pz/15),this.walkKey125,this.shyamoli.layout?.anchor,player?.parked243?.site?.key246??''].join('|');
    if(key===this.serviceSync246)return;this.serviceSync246=key;
    const raw=this.streetscape52.restLots58().map(lot=>({kind:'food',lot}));
    for(const {p:place,g} of this.shyamoli.items)if(g?.visible&&place.type==='restaurant')raw.push({kind:'food',lot:{z:place.z,side:place.side,kind:'restaurant',name:place.bn,doorX:place.x-place.side*(place.depth/2+.16),doorZ:place.z}});
    for(const lot of this.streetscape52.workshopLots80())raw.push({kind:'repair',lot});
    const base=stationAt(pz);for(let i=-1;i<=1;i++)raw.push({kind:'charge',lot:{z:base+i*STATION_SPACING,side:-1,bayX:-9,kind:'charge'}});
    const sites=this.serviceRegistry246.update(raw,pz,this.walkStatic136);
    const parked=player?.parked243?.site;if(parked?.key246&&!sites.some(s=>s.key246===parked.key246)){const saved=this.serviceRegistry246.fixed.get(parked.key246);if(saved)sites.push(saved);}
    const bays=sites.map(s=>s.bay246),sig=bays.map(b=>b.key246).sort().join('|');
    if(this.serviceBaySignature246!==sig){this.serviceBaySignature246=sig;this.bayWalk249=bays.map(b=>{const samples=[];for(let dz=-BAY_REACH246;dz<=BAY_REACH246;dz+=1){const z=b.z+dz,d=depth246(b,z);if(d>.12)samples.push({wx:roadCenterX(z)+edge246(b,z)+b.side*d/2,z,hx:d/2+.06,hz:.5});}return {z:b.z,samples};});this.sidewalk76.setBays246(bays);this.paving52?.setBays246(bays);this.walkCache99?.setBays246(bays);this.bayRender246.update(sites);}
    // Waiting passengers use the diverted pavement, not the parking surface.
    for(const c of this.chunks)for(const w of c.waiters){if(w.used)continue;const z=c.z+w.mesh.position.z,x=c.group.position.x+w.mesh.position.x-roadCenterX(z),b=bays.find(b=>inBay246(b,x,z));if(b){w.mesh.position.x=roadCenterX(z)+edge246(b,z)+b.side*(depth246(b,z)+.8)-c.group.position.x;w.mesh.updateMatrix();}}
  }
  nearbyPedestrians97(p,signalOfficer,range=8){
    const out=[],pos=this.pedVec97??(this.pedVec97=new THREE.Vector3()),wx=roadCenterX(p.z)+p.x;
    const add=m=>{
      if(!m||!m.visible||!m.parent)return;
      let z=m.position.z,visible=true;
      for(let a=m.parent;a;a=a.parent){if(!a.visible){visible=false;break;}z+=a.position.z;}
      if(!visible||Math.abs(z-p.z)>range)return;
      m.getWorldPosition(pos);
      if(Math.abs(pos.x-wx)<range&&Math.abs(pos.z-p.z)<range)out.push({id:m,x:pos.x,z:pos.z});
    };
    for(const c of this.chunks){for(const ped of c.pedestrians)add(ped.mesh);if(Math.abs(c.z-p.z)<70)for(const w of c.waiters)if(!w.used)add(w.mesh);}
    for(const c of this.street46.chunks)for(const ped of c.people)add(ped.a);
    for(const b of this.street46.branchWalks55)if(b.g.visible)for(const ped of b.people)add(ped.a);
    for(const a of this.streetscape52?.actors98?.pool??[])add(a.a);
    add(this.street46.risk);for(const officer of Array.isArray(signalOfficer)?signalOfficer:[signalOfficer])add(officer);
    if(this.streetLife169)out.push(...this.streetLife169.peopleNear(p,range));
    return out;
  }
  /** t in [0,1): 0 midnight, 0.5 noon. */
  setTime(t) {
    this.t = t = ((t % 1) + 1) % 1;
    let a = KEYS[0], b = KEYS[1];
    for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i].t && t <= KEYS[i + 1].t) { a = KEYS[i]; b = KEYS[i + 1]; }
    const f = (t - a.t) / (b.t - a.t);
    this.skyU.top.value.copy(mix(a.top, b.top, f)); this.skyU.bot.value.copy(mix(a.bot, b.bot, f));
    this.scene.fog.color.copy(this.skyU.bot.value); this.scene.background = this.scene.fog.color;
    this.sun.color.copy(mix(a.sun, b.sun, f)); this.baseSun52=lerp(a.si,b.si,f);this.sun.intensity=this.baseSun52;
    this.baseHemi52=lerp(a.hemi,b.hemi,f);this.hemi.intensity=this.baseHemi52;
    this.night = clamp((0.3 - Math.min(t, 1 - t) < 0 ? 0 : 1) * (1 - Math.min(1, Math.min(t, 1 - t) / 0.24)), 0, 1);
    const nt = t > 0.5 ? clamp((t - 0.7) / 0.08, 0, 1) : clamp((0.3 - t) / 0.08, 0, 1);
    this.night = nt;this.stars145.visible=nt>.6;this.stars145.material.opacity=Math.max(0,(nt-.6)*1.6);this.moon145.visible=nt>.78;this.skyU.day.value=1-nt;const skyTime170=cinematicTime170(t);this.skyU.twilight170.value=skyTime170.twilight;this.skyU.visualSun170.value.set(Math.cos((t-.25)*Math.PI*2)*.96,skyTime170.solar,.30).normalize();this.streetLife169?.setNight170(nt);this.skyU.sunDir.value.copy(sunVector52(t));this.shyamoli?.setNight(nt);this.streetscape52?.setNight(nt);
    this.roadMat.emissiveIntensity=this.bypass.material.emissiveIntensity=roadLightFloor193(nt,.17);
    this.bmats.forEach((m) => (m.emissiveIntensity = facadeEmission220(nt)));this.cityFill220.intensity=cityFill220(nt); this.streetLight76=streetLightLevel76(t);this.lampMat.emissiveIntensity = this.streetLight76 * 2;
    return nt;
  }
  /** Gantry across the left lanes with a banner, used for pickup and drop-off. */
  addGantry(z, title, sub, color, zoneOn = true, roadOffset=null) {
    const g = new THREE.Group();
    // Location banners should be roadside furniture, not a screen-filling gantry.
    // The curb-side board is outside the driveable lanes and faces both directions.
    if(!zoneOn){
      const board=roadsideBoard(sub,title);
      board.scale.setScalar(.84);board.position.x=roadOffset??-12.65;
      g.add(board);g.position.set(roadCenterX(z),0,z);g.rotation.y=roadYaw(z);
      board.traverse(o=>{if(o.material?.map)o.material.map.userData.ownedMarker120=true;});
      this.scene.add(g);this.markers.push(g);return g;
    }
    const m = new THREE.MeshStandardMaterial({ color: 0xdddddd });
    for (const x of [-9.4, 0]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.5, 8), m); p.position.set(x, 3.25, 0); g.add(p); }
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: bannerTex(title, sub, color), side: THREE.DoubleSide }));
    banner.position.set(-4.7, 5.6, 0); g.add(banner);
    const zone = new THREE.Mesh(new THREE.PlaneGeometry(9, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.3, depthWrite: false }));
    zone.rotation.x = -Math.PI / 2; zone.position.set(-4.7, 0.05, 0); if (zoneOn) g.add(zone);
    g.position.set(roadCenterX(z), 0, z); g.rotation.y = roadYaw(z); this.scene.add(g); this.markers.push(g); return g;
  }
  addDestinationBeacon(z,name,target=null) {
    const g=new THREE.Group();
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(DROPOFF_ZONE.right-DROPOFF_ZONE.left,DROPOFF_ZONE.halfLength*2),new THREE.MeshBasicMaterial({color:0xff4040,transparent:true,opacity:.9,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set((DROPOFF_ZONE.left+DROPOFF_ZONE.right)/2,.08,0);g.add(ring);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,3.4,12),new THREE.MeshBasicMaterial({color:0xff4545,transparent:true,opacity:.8}));pole.position.set(-12.2,1.7,0);g.add(pole);
    const beacon=new THREE.Mesh(new THREE.OctahedronGeometry(.58,1),new THREE.MeshStandardMaterial({color:0xffcaca,emissive:0xff3030,emissiveIntensity:2.2,roughness:.2}));beacon.position.set(-11,3.8,0);g.add(beacon);
    const board=roadsideBoard('TOUCH • DROP OFF',name);board.scale.setScalar(.72);board.position.set(-13,0,0);g.add(board);
    if(target&&(target.type!=='main'||target.direction===1)){
      // Keep the painted bay and its sign together on the actual branch road.
      if(target.type==='side'){ring.geometry.dispose();ring.geometry=new THREE.PlaneGeometry(3,8);}ring.position.set(0,.08,0);pole.position.set(3.7,1.7,0);beacon.position.set(3.7,3.8,0);board.position.set(4.3,0,0);
      if(target.type==='main'&&target.direction===1){pole.position.set(3.2,1.7,0);beacon.position.set(3.2,3.8,0);board.position.set(4,0,0);}
      if(target.type==='local'){pole.position.set(-2.5,1.7,0);beacon.position.set(-2.5,3.8,0);board.position.set(-3.3,0,0);}
      if(target.type==='parallel'){pole.position.set(-3,1.7,0);beacon.position.set(-3,3.8,0);board.position.set(-4,0,0);}
      if(target.direction===1&&target.type!=='main'&&target.type!=='side'){pole.position.x*=-1;beacon.position.x*=-1;board.position.x*=-1;}g.position.set(roadCenterX(z)+target.x,0,z);g.rotation.y=roadYaw(z)+target.rotation;
    }else{g.position.set(roadCenterX(z),0,z);g.rotation.y=roadYaw(z);}
    this.scene.add(g);this.markers.push(g);return g;
  }
  removeDestinationBeacon(g) {
    this.scene.remove(g);this.markers=this.markers.filter(m=>m!==g);const geometries=new Set(),materials=new Set(),textures=new Set();g.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of [].concat(o.material)){materials.add(m);if(m.map?.userData.ownedMarker120)textures.add(m.map);}});for(const geo of geometries)geo.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();
  }
  addZebra(z) { /* Junction crossing paint is streamed by RoadDetail50. */ }
}
