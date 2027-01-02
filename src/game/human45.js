import {bakeProxyJoint126} from './optimization126.js';
import {crowdLimit126} from '../core/performance126.js';
import {share125} from './optimization125.js';
import {accessory98} from '../core/pedestrian98.js';
// Original procedural local character archetypes and distance-aware gait.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const geoCache=new Map(), materials=new Map();
const geo=(key,build)=>{if(!geoCache.has(key))geoCache.set(key,share125(build()));return geoCache.get(key);};
const mat=(color)=>{if(!materials.has(color))materials.set(color,share125(new THREE.MeshStandardMaterial({color,roughness:.86})));return materials.get(color);};
const sphere=geo('sphere',()=>new THREE.SphereGeometry(1,18,12));
const box=geo('box',()=>new THREE.BoxGeometry(1,1,1));
const cyl=geo('cylinder',()=>new THREE.CylinderGeometry(1,1,1,12));
const farSphere99=geo('far-sphere99',()=>new THREE.SphereGeometry(1,8,6)),farCyl99=geo('far-cylinder99',()=>new THREE.CylinderGeometry(1,1,1,6));
const profile=(name,points)=>geo(name,()=>new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),20));
const chest=profile('shirt',[[0,-.26],[.13,-.26],[.145,-.22],[.15,-.08],[.18,.08],[.192,.15],[.16,.19],[.06,.22],[0,.22]]);
const tunic=profile('tunic',[[0,-.37],[.174,-.37],[.17,-.32],[.148,-.11],[.15,.03],[.18,.12],[.17,.18],[.06,.22],[0,.22]]);
const faceGeo=profile('face',[[0,-.13],[.052,-.122],[.068,-.108],[.078,-.092],[.088,-.065],[.091,-.043],[.094,.035],[.094,.06],[.091,.081],[.072,.12],[.039,.139],[0,.141]]);
const limb=(a,b,l)=>geo('limb'+a+b+l,()=>new THREE.CylinderGeometry(a,b,l,12));
const add=(g,geometry,color,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;};
const oval=(g,c,x,y,z,sx,sy,sz)=>add(g,sphere,c,x,y,z,sx,sy,sz);
const cub=(g,c,x,y,z,w,h,d)=>add(g,box,c,x,y,z,w,h,d);
const STYLES=['shirt','kurta','salwar','hijab','office','polo'];
// Combine static meshes of each articulated joint into shared geometry.
// Separate torso/head/limb pivots remain independently animated.
function batchJoint(group,exclude){
 const sets=new Map();
 for(const mesh of group.children){if(!mesh.isMesh||mesh===exclude)continue;const arr=sets.get(mesh.material)||[];arr.push(mesh);sets.set(mesh.material,arr);}
 for(const [material,arr] of sets){if(arr.length<2)continue;
  const key='joint:'+arr.map(m=>{m.updateMatrix();return m.geometry.uuid+':'+m.matrix.elements.join(',');}).join('|');
  const geometry=geo(key,()=>{const parts=arr.map(m=>{const c=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();c.applyMatrix4(m.matrix);return c;});const merged=mergeGeometries(parts);parts.forEach(p=>p.dispose());return merged;});
  if(!geometry)continue;group.remove(...arr);group.add(new THREE.Mesh(geometry,material));
 }
}
export function personIdentity(shirt=0x2a6f4e, options={}){
 const seed=Math.abs(Math.trunc(options.seed??shirt));
 return {shirt,seed,style:options.style??STYLES[seed%STYLES.length],skin:[0xbd835e,0x9d6748,0xd19a72,0xa97150][Math.floor(seed/7)%4],hair:[0x211b18,0x312823,0x171b1b][Math.floor(seed/11)%3],pants:[0x343944,0x54564b,0x4e3e35,0x263c4e][Math.floor(seed/13)%4]};
}
export function buildPerson45(shirt=0x2a6f4e,standing=true,options={}){
 const id=options.identity??personIdentity(shirt,options),{skin,hair,pants,style,seed}=id;
 const g=new THREE.Group();g.name='person-'+style;g.userData.identity={...id};g.userData.child100=!!options.child100;
 const arms=[],legs=[],knees=[],elbows=[],feet=[],hands72=[];
 const driver72=!standing&&options.driver72===true;
 const long=style==='kurta'||style==='salwar'||style==='hijab';
 const build136=standing?.92+((Math.floor(seed/17)%7)/6)*.16:1,face136=standing?.94+(Math.floor(seed/19)%5)*.03:1;
 const torso=add(g,long?tunic:chest,id.shirt,0,.72,0,build136,1,.62);torso.name='tailored torso';
 oval(g,pants,0,.46,.018,.138,.082,.094);
 add(g,cyl,skin,0,.956,0,.048,.10,.047);
 const head=new THREE.Group();head.position.set(0,1.086,-.004);if(options.child100)head.scale.set(1.13,1.1,1.13);else if(standing)head.scale.set(face136,1,1);g.add(head);
 add(head,faceGeo,skin,0,0,0,1,1,.94);
 // Skull cap at the back and naturally varying hairline.
 oval(head,hair,0,.089,.018,.098,.063,.088);
 oval(head,hair,0,.012,.057,.091,.108,.052);
 const details=new THREE.Group();head.add(details);
 for(const s of [-1,1]){
  oval(head,skin,s*.091,-.005,.005,.019,.032,.017);
  oval(details,0x744b3a,s*.095,-.006,-.003,.009,.017,.008);
  oval(details,0xe5d6c5,s*.035,.018,-.083,.020,.008,.009);
  oval(details,hair,s*.035,.019,-.091,.008,.008,.005);
  const brow=oval(details,hair,s*.035,.038,-.082,.022,.006,.006);brow.rotation.z=s*.11;
 }
 oval(head,skin,0,-.014,-.086,.018,.027,.028);
 oval(details,0x754a43,0,-.066,-.075,.024,.005,.008);
 if(!options.child100&&seed%3===0&&style!=='hijab'&&style!=='salwar'){oval(details,hair,0,-.052,-.076,.03,.009,.011);oval(head,hair,0,-.102,-.015,.078,.034,.060);}
 if(style==='hijab'){oval(head,id.shirt,0,.035,.031,.115,.134,.074);oval(head,id.shirt,0,-.105,.028,.105,.095,.075);}
 if(style==='salwar'){oval(head,hair,0,-.12,.065,.059,.12,.044);}
 if(style==='uniform'){oval(head,0x263950,0,.124,.007,.111,.028,.108);oval(head,0x1c2735,0,.105,-.095,.10,.012,.058);}
 // Collar/placket, pocket, neck scarf or tie.
 for(const s of [-1,1]){const collar=cub(g,style==='office'?0xe8e5da:id.shirt,s*.034,.902,-.059,.064,.050,.025);collar.rotation.z=s*.38;}
 if(style==='office'){const tie=cub(g,0x384450,0,.772,-.116,.035,.23,.015);tie.rotation.z=.04;}
 else if(style==='salwar'||style==='hijab'){const scarf=oval(g,style==='hijab'?id.shirt:0xcba77d,.090,.745,-.084,.062,.222,.036);scarf.rotation.z=-.23;}
 else{cub(g,id.shirt,0,.77,-.113,.026,.255,.012);for(let i=0;i<3;i++)oval(g,0xbfb4a7,0,.83-i*.07,-.126,.007,.007,.004);const seam=new THREE.Color(id.shirt).multiplyScalar(.75).getHex();
 cub(g,seam,.092,.78,-.105,.065,.064,.009);
 cub(g,id.shirt,.092,.78,-.112,.057,.051,.009);
 cub(g,seam,0,.902,-.079,.07,.009,.01);}
 if(style==='uniform')cub(g,0xd9c38c,.086,.84,-.12,.052,.027,.009);
 if(options.trafficPolice227){
  // High visibility panels, reflective bands and belt; existing shared
  // person geometries/material batching and articulated arms remain intact.
  for(const s of [-1,1]){
   cub(g,0xa1cf37,s*.075,.785,-.123,.080,.245,.022);
   cub(g,0xdde3db,s*.075,.717,-.138,.082,.032,.012);
   cub(g,0xa1cf37,s*.074,.785,.123,.080,.245,.021);
   cub(g,0xdde3db,s*.074,.717,.137,.081,.032,.012);
  }
  cub(g,0x24343c,0,.52,0,.255,.047,.135);
  cub(g,0xabb4ad,0,.52,-.078,.043,.035,.018);
 }
 for(const s of [-1,1]){
  const a=new THREE.Group();a.position.set(s*.169*build136,.849,0);a.rotation.z=s*.085;g.add(a);arms.push(a);
  oval(a,id.shirt,0,-.038,0,.063,.069,.061);
  add(a,limb(.055,.043,driver72?.22:.16),id.shirt,0,driver72?-.135:-.113,0,1,1,.95);
  if(standing){const cuff=new THREE.Color(id.shirt).multiplyScalar(.83).getHex();add(a,limb(.047,.046,.024),cuff,0,-.182,0,1,1,.96);}
  const e=new THREE.Group();e.position.y=driver72?-.245:-.19;e.rotation.x=standing?-.12:-.55;a.add(e);elbows.push(e);
  add(e,limb(.044,.028,driver72?.205:.145),long||style==='uniform'?id.shirt:skin,0,driver72?-.106:-.07,0,1,1,.95);
  if(driver72){
   // Separate wrist group: its origin is the actual grip contact, with fingers
   // wrapped around the horizontal bar rather than a hand pointing behind.
   const hand=new THREE.Group();hand.name='driver grip hand';hand.position.y=-.235;e.add(hand);hands72.push(hand);
   oval(hand,skin,0,.035,.012,.049,.024,.036);
   for(let i=0;i<4;i++){const x=-.033+i*.022;oval(hand,skin,x,.004,-.031,.011,.034,.015);oval(hand,skin,x,-.024,-.009,.011,.013,.023);}
   oval(hand,skin,-s*.045,.012,.021,.015,.027,.016);
   batchJoint(hand);
  }else{
   oval(e,skin,0,-.169,-.008,.031,.047,.021);
   oval(e,skin,-s*.027,-.153,-.011,.012,.026,.014);
  }
  if(standing){
   const l=new THREE.Group();l.position.set(s*.077*build136,.455,.014);g.add(l);legs.push(l);
   add(l,limb(.074,.049,.222),pants,0,-.109,0,1,1,.98);
   const k=new THREE.Group();k.position.y=-.218;l.add(k);knees.push(k);
   add(k,limb(.049,.033,.196),pants,0,-.096,0,1,1,.95);
   const foot=new THREE.Group();foot.position.y=-.199;k.add(foot);feet.push(foot);
   oval(foot,0x252620,0,-.017,-.041,.057,.036,.091);
   cub(foot,0x3a3932,0,-.041,-.035,.107,.017,.151);
   if(seed%3===0)for(let j=0;j<3;j++)cub(foot,0x3a3932,0,.009,-.045-j*.012,.07,.007,.006);
  }else if(driver72){
   // Separate thighs, knees and shins with feet above the front floor.
   oval(g,pants,s*.103,.433,-.117,.075,.065,.162);
   oval(g,pants,s*.103,.389,-.244,.067,.082,.073);
   const shin=oval(g,pants,s*.103,.299,-.254,.050,.105,.051);shin.rotation.x=-.11;
   const shoe=oval(g,0x252620,s*.103,.203,-.302,.055,.027,.093);shoe.name='driver foot';const foot=new THREE.Object3D();foot.name='driver foot anchor';foot.position.copy(shoe.position);g.add(foot);
  }else{
   oval(g,pants,s*.075,.43,-.104,.071,.064,.14);
   oval(g,pants,s*.075,.292,-.21,.046,.14,.048);
   oval(g,0x252620,s*.075,.153,-.242,.051,.026,.075);
  }
 }
 const accessory=options.accessory??accessory98(seed,style);g.userData.accessory98=standing?accessory:'none';
 if(standing&&accessory==='backpack'){
  cub(g,0x3d494b,0,.732,.145,.23,.29,.125);
  for(const s of [-1,1]){const strap=cub(g,0x3d494b,s*.12,.81,-.071,.027,.27,.024);strap.rotation.z=s*.15;}
 }
 if(standing&&(accessory==='shopping'||accessory==='briefcase')){const e=elbows[1];cub(e,accessory==='shopping'?0xd7c6a4:0x4e392c,0,-.24,.025,.115,.14,.075);cub(e,0x846e4e,0,-.16,.025,.06,.04,.025);}
 for(const joint of [head,details,...arms,...elbows,...legs,...knees,...feet])batchJoint(joint);batchJoint(g,torso);
 g.userData.walkParts={arms,legs,torso,knees,elbows,feet,head,details,hands72};
 return g;
}
export function poseWalk(person,phase,amount=1,turn=0){
 const p=person.userData.walkParts;if(!p)return;
 const proxy=person.userData.crowd61;
 if(proxy?.far){const stride=Math.sin(phase)*Math.min(1,Math.max(0,amount));proxy.legs[0].rotation.x=.38*stride;proxy.legs[1].rotation.x=-.38*stride;return;}
 const a=THREE.MathUtils.clamp(amount,0,1),s=Math.sin(phase)*a;
 for(let i=0;i<p.legs.length;i++){
  const q=phase+i*Math.PI,step=Math.sin(q);
  p.legs[i].rotation.x=(.48*step+.045*Math.sin(q*2))*a;
  // Negative X knee flex pushes the swing foot backward relative to travel.
  p.knees[i].rotation.x=-Math.max(0,step)*.77*a-.045*a;
  if(p.feet[i])p.feet[i].rotation.x=-p.legs[i].rotation.x-p.knees[i].rotation.x;
 }
 p.arms.forEach((arm,i)=>{arm.rotation.x=(i===0?-1:1)*s*.40;arm.rotation.z=(i===0?-1:1)*(.085+.022*Math.cos(phase)*a);});
 p.elbows?.forEach((e,i)=>e.rotation.x=-.12-Math.max(0,Math.sin(phase+i*Math.PI))*.32*a);
 p.torso.rotation.z=.038*s;p.torso.rotation.y=.065*s;p.head.rotation.y=turn*.24-.020*s;p.head.rotation.z=-s*.019;
}
export function sidewalkMotion(phase){
 // One smooth forward/back pacing cycle. Decelerates before turning.
 const t=phase*.18,v=Math.cos(t),heading=Math.PI*THREE.MathUtils.smoothstep(v,-.26,.26);
 return {offset:Math.sin(t)*2.1,amount:Math.min(1,Math.abs(v)*1.3),heading,bob:Math.abs(Math.sin(phase))*.018*Math.abs(v)};
}
export function characterDetail(person,distance,quality='medium'){
 const p=person.userData.walkParts;if(p?.details)p.details.visible=distance<({low:13,medium:26,high:42,ultra:60}[quality]??26);
}

// Crowd-only LOD. The detailed articulated person is retained off-scene, not rebuilt.
// Crossing logic, identity, collision dimensions, and world movement are unchanged.
export function crowdDetail61(person,distance,quality='medium',compact=false){
 characterDetail(person,distance,quality);
 const p=person.userData.walkParts;if(!p?.legs?.length)return;
 const limit=crowdLimit126(quality,compact);
 let c=person.userData.crowd61;
 const far=distance>limit+(c?.far?-6:6);
 if(far===!!c?.far)return false;
 if(!c){
  const id=person.userData.identity,group=new THREE.Group(),legs=[];
  group.name='crowd-proxy61';
  add(group,farSphere99,id.shirt,0,.72,0,.18,.24,.11);
  add(group,farSphere99,id.skin,0,1.086,0,.092,.136,.091);
  add(group,farSphere99,id.hair,0,1.17,.025,.095,.061,.085);
  for(const side of [-1,1]){
   const leg=new THREE.Group();leg.position.set(side*.077,.45,0);group.add(leg);legs.push(leg);
   add(leg,farCyl99,id.pants,0,-.21,0,.057,.42,.053);
   add(leg,farSphere99,0x252620,0,-.424,-.035,.057,.025,.082);
   add(group,farCyl99,id.shirt,side*.19,.66,0,.047,.30,.048);
  }
  // Three draw submissions instead of nine; leg pivots still animate independently.
  bakeProxyJoint126(group);for(const leg of legs)bakeProxyJoint126(leg);
  c=person.userData.crowd61={group,legs,full:person.children.slice(),far:false};
 }
 if(far){person.remove(...c.full);person.add(c.group);}
 else{person.remove(c.group);person.add(...c.full);}
 c.far=far;return true;
}

// Traffic-only seated riding pose; does not alter player grip anchors or collision.
export function seatTrafficRider94(rider,lean=.12){
 const p=rider.userData.walkParts;
 rider.rotation.x=-lean;rider.name='seated traffic rider';
 if(p){for(let i=0;i<p.arms.length;i++){p.arms[i].rotation.x=1.03;p.arms[i].rotation.z=(i===0?-1:1)*.12;p.elbows[i].rotation.x=.24;}}
 return rider;
}
