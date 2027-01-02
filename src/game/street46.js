import {adoptGeometry176} from './streaming176.js';
import {BYPASS_X} from '../core/roadDimensions161.js';
import {sideShell182} from './facades182.js';
import {stableSlots155,slots155} from '../core/stream155.js';
import {clearSegment136,walkerMotion136} from '../core/walk136.js';
import {compactCrowd126,walkStep126} from '../core/performance126.js';
import {share125} from './optimization125.js';
import {walkerMayMove100} from '../core/contact100.js';
import {chooseWalk99} from '../core/walk99.js';
import {crowdWalk124} from '../core/crowd124.js';
import {crowdRange96} from '../core/performance96.js';
import {asphaltUV94} from './visual94.js';
import {poseDue93,effectiveQuality93} from '../core/performance93.js';
import {diagonalClear79} from '../core/diagonal79.js';
import * as THREE from 'three';
import {canvasTex} from './textures.js';
import {makePerson} from './rickshawModel.js';
import {poseWalk,characterDetail,crowdDetail61} from './human45.js';
import {center} from '../core/roadplay.js';
import {BYPASS_LEFT,BYPASS_RIGHT} from '../core/roadDimensions161.js';
import {bridgeSite89} from '../core/sidewalk76.js';
import {branchOpen,junctionAt} from '../core/junctions.js';
import {bypassNear,ROUND_R,ROUND_X,roundZ} from '../core/roundabout.js';
import {districtOccupies} from '../core/shyamoliDistrict.js';
import {batchStaticChildren} from './batching50.js';
import {shortcutSurface59} from './road50.js';
import {roadTex} from './textures.js';
import {shortcutZ,shortcutCenters} from '../core/urban46.js';
const geo=share125(new THREE.BoxGeometry(1,1,1)), mats=new Map();
function mat(c){if(!mats.has(c))mats.set(c,share125(new THREE.MeshStandardMaterial({color:c,roughness:.76})));return mats.get(c);}
function box(g,x,y,z,w,h,d,c){const m=new THREE.Mesh(geo,typeof c==='number'?mat(c):c);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
function label(g,t,color,x,y,z,w,h,rot=0){const tx=canvasTex('v46-'+t+color,768,192,(c,W,H)=>{c.fillStyle=color;c.fillRect(0,0,W,H);c.fillStyle='#f9f4e8';c.font='bold 86px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,H/2,W-20);});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx}));m.position.set(x,y,z);m.rotation.y=rot;g.add(m);return m;}
export function bikeVariant46(g,i){const c=[0xa71c29,0x236995,0x262a2f,0xe6b925][i];g.userData.bikeVariant=['sport','scooter','commuter','delivery'][i];const tank=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat(c));tank.scale.set(.29,.24,.46);tank.position.set(0,.75,-.13);g.add(tank);if(i===0){box(g,0,.66,-.54,.48,.43,.48,c);box(g,0,1.12,-.67,.3,.22,.045,0x557582);}if(i===1){box(g,0,.44,.13,.47,.27,.87,c);box(g,0,.78,-.6,.44,.58,.22,c);}if(i===2){box(g,0,.85,-.57,.32,.23,.09,0xcfd5d3);}if(i===3){box(g,0,1.09,.66,.54,.48,.52,c);label(g,'DELIVERY','#243039',0,1.1,.925,.48,.15);}}
export function policeDetails46(g){for(const s of [-1,1]){box(g,s*.65,.82,-2.43,.36,.19,.06,0xe8edf0);box(g,s*.65,.82,2.43,.28,.19,.06,0xc92832);box(g,s*.96,1.72,.55,.035,.43,1.6,0x294453);}box(g,0,.55,-2.45,1.85,.18,.15,0x30383e);box(g,0,.55,2.45,1.85,.18,.15,0x30383e);for(const s of [-1,1]){box(g,s*.967,1.05,0,.025,.35,4.5,0x1c4b8d);label(g,'POLICE  •  পুলিশ','#174579',s*.99,1.54,0,2.35,.39,s*Math.PI/2);box(g,s*.965,1.72,-1.55,.025,.44,.85,0x294453);}label(g,'POLICE','#174579',0,1.45,2.415,1.6,.26);}
const categories=[['মিষ্টির দোকান','#b53029'],['BAKERY','#b51d27'],['PHARMACY','#1d7444'],['সুপারশপ','#b4232c'],['মুদি বাজার','#79522e'],['CITY HOSPITAL','#157b82'],['ব্যাংক','#174467'],['ATM','#156c73'],['UNIVERSITY','#304566'],['SHOPPING MALL','#593765'],['মিষ্টান্ন ভান্ডার','#904134'],['সবজি বাজার','#3e792e'],['PARK','#277344'],['বাস কাউন্টার','#324d78'],['চায়ের দোকান','#267d60'],['পান সিগারেট','#75623e'],['ভাতের হোটেল','#a64a2b']];
function shop(i,side){const g=new THREE.Group(),[name,c]=categories[i%categories.length];const h=name==='CITY HOSPITAL'||name==='UNIVERSITY'||name==='SHOPPING MALL'?12.4:[3.1,5.4,8.4,12.4][i%4],w=7.8;if(name==='PARK'){box(g,0,.12,0,4.6,.24,7.8,0x567c43);for(const z of [-2.5,2.5]){box(g,0,.4,z,1.7,.15,.55,0x927852);box(g,0,1.3,z,.18,2.5,.18,0x65523d);const t=new THREE.Mesh(new THREE.IcosahedronGeometry(1.3,1),mat(0x3e6c3d));t.position.set(0,2.7,z);g.add(t);}label(g,'PARK','#277344',side*2.4,1.5,0,2,.5,side*Math.PI/2);return g;}sideShell182(box(g,0,h/2,0,4.6,h,w,[0xc9bfa9,0x929b9e,0xa9745d,0xccc9c1][i%4]),[0xc9bfa9,0x929b9e,0xa9745d,0xccc9c1][i%4]);box(g,side*2.33,1.4,0,.1,2.25,6.9,0x324d57);for(let j=0;j<4;j++){box(g,side*2.42,1.4,-3+j*2,.12,2.5,.11,0xbabcb4);if(h>4)for(let y=4;y<h-.4;y+=2.7)box(g,side*2.34,y,-3+j*2,.11,1.2,1.25,0x536d78);}box(g,side*2.6,2.9,0,.95,.19,7.5,0x343b3a);
 for(const j of [-1,1]){box(g,side*2.46,1.40,j*.65,.13,2.32,.065,0xc5c6bd);box(g,side*2.51,1.15,j*.37,.045,.055,.18,0xc5c6bd);}
 if(name==='SHOPPING MALL'||name==='CITY HOSPITAL'||name==='UNIVERSITY'){for(let y=3.65;y<h;y+=2.7)box(g,side*2.43,y,0,.21,.16,7.70,0xb9b9af);box(g,side*2.87,2.75,0,1.5,.15,3.5,0xa9adad);}
 else{for(let j=0;j<9;j++)box(g,side*2.94,2.76,-3.22+j*.76,.65,.10,.40,j%2?0xd7ceac:0x526e64);}
 label(g,name,c,side*2.68,3.18,0,6.9,.82,side*Math.PI/2);if(name==='ATM'){box(g,side*2.46,1.18,.4,.2,1.3,.8,0x9da9a7);const guard=makePerson(0x243d50,true,{style:'uniform'});guard.position.set(side*3,0,2.5);g.add(guard);}return g;}
function bridge(z0=0){const g=new THREE.Group();box(g,0,5.65,0,29,.38,2.1,0xa7a8a0);for(const s of [-1,1]){box(g,s*13,2.8,0,.42,5.6,.65,0x777f80);for(let j=0;j<19;j++){const zz=1.2+j*.46,yy=5.3-j*.29;const x=s*13+center(z0+zz)-center(z0);box(g,x,Math.max(.14,yy),zz,1.55,.22,.51,0xa3a6a0);for(const d of [-.82,.82])box(g,x+d,Math.max(.14,yy)+.48,zz,.07,.96,.07,0x45575a);}for(let j=0;j<13;j++)box(g,-12+j*2,6.15,s*.98,.055,1,.055,0x45575a);box(g,0,6.65,s*.98,29,.07,.07,0x45575a);box(g,0,5.99,s*.98,29,.07,.07,0x45575a);
 const steel=0x57696d;box(g,0,7.64,s*.98,29,.12,.13,steel);
 for(let j=0;j<12;j++){const x=-12.65+j*2.3;box(g,x,6.84,s*.98,.09,1.6,.09,steel);const br=box(g,x+1.15,6.85,s*.98,.075,2.78,.075,steel);br.rotation.z=(j%2?1:-1)*.99;}
 const roof=box(g,0,7.78,s*.60,29.3,.11,1.27,0x607c77);roof.rotation.x=s*.16;
 for(let j=0;j<6;j++)box(g,-12.5+j*5,7.66,0,.15,.15,2.50,steel);
 }box(g,0,7.88,0,29.3,.10,.15,0x98a7a0);return g;}
export function buildParliament46(){const g=new THREE.Group(), concrete=0xb7b4a9;box(g,0,.15,0,35,.3,35,0x526d50);box(g,0,.22,0,28,.16,29,0x486f78);box(g,0,.52,0,23,.65,22,0x95948b);
 const core=new THREE.Mesh(new THREE.CylinderGeometry(5.8,6.4,13,8),mat(concrete));core.position.y=7.1;g.add(core);
 for(let i=0;i<4;i++){const wing=new THREE.Group();wing.rotation.y=i*Math.PI/2;g.add(wing);box(wing,0,4.6,7.3,8,8.3,5,concrete);const s=new THREE.Shape();s.moveTo(-4,0);s.lineTo(4,0);s.lineTo(4,8.3);s.lineTo(-4,8.3);s.closePath();const hole=new THREE.Path();if(i%2){hole.moveTo(-2.6,2);hole.lineTo(2.6,2);hole.lineTo(0,6.8);hole.closePath();}else{hole.absarc(0,4.3,2.45,0,Math.PI*2,true);}s.holes.push(hole);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false}),mat(0xc0beb4));m.position.set(0,.65,10.0);wing.add(m);box(wing,0,4.65,9.85,6.1,5.8,.12,0x3d5054);for(let y=1;y<8;y+=2.2)box(wing,0,y,10.74,8,.075,.025,0xe2dfd2);}
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){const a=i*Math.PI/2+j*.24;box(g,Math.sin(a)*5.8,9.7,Math.cos(a)*5.8,.22,3.4,.22,0xe3e0d5);}
 label(g,'জাতীয় সংসদ ভবন','#33594a',0,1.3,14,9,1);return g;}
export class UrbanStreet46{
 constructor(scene,quality,flyover=false,compact175=false){const walkers175=compact175?4:quality==='low'?8:12;this.flyover136=flyover;this.scene=scene;this.quality=quality;this.chunks=[];this.parliament=buildParliament46();for(const child of this.parliament.children)if(child.isGroup)batchStaticChildren(child);batchStaticChildren(this.parliament);this.parliament.visible=false;scene.add(this.parliament);this.parliamentZ=null;
 for(let n=0;n<7;n++){const g=new THREE.Group(),items=[],people=[];scene.add(g);for(let i=0;i<3;i++){const z=-7-i*18,a=shop(n*3+i,1);batchStaticChildren(a);a.position.set(BYPASS_X-11.6,0,z);g.add(a);items.push({a,x:BYPASS_X-11.6,z,side:-1});}for(let i=0;i<walkers175;i++){const side=i%2===0?-1:1,z=-3-i*(52/walkers175),a=makePerson([0x9b4b40,0x467757,0x384e87,0xba8b39][i%4],true,{seed:i+n*14,style:i===0?'uniform':undefined});a.scale.setScalar(1.25);g.add(a);people.push({a,x:side<0?BYPASS_LEFT-1:BYPASS_RIGHT+1,z,side,phase:i});}this.chunks.push({g,items,people,z:Infinity});}
 this.crowd83=new THREE.Group();scene.add(this.crowd83);for(const c of this.chunks)for(const o of c.people)this.crowd83.add(o.a);
 this.links=[];this.bridges=[];for(let i=0;i<5;i++){const g=new THREE.Group();scene.add(g);const road=new THREE.Mesh(asphaltUV94(shortcutSurface59(0),center(0),0),new THREE.MeshStandardMaterial({color:0xb1b1a7,map:roadTex(false),roughness:.95,emissive:0x5e6669,emissiveIntensity:.23}));road.receiveShadow=true;g.add(road);this.links.push(g);const b=bridge();batchStaticChildren(b);scene.add(b);this.bridges.push(b);}
 // V55: active sidewalks on the right-hand branch of four-way junctions.
 this.branchWalks55=[];for(let i=0;i<5;i++){const g=new THREE.Group(),people=[];g.name='spur-sidewalk55';scene.add(g);
  for(const side of [-1,1]){
   for(let k=0;k<(quality==='low'?2:3);k++){const a=makePerson([0x875d43,0x4b7d85,0xb65066][k],true,{seed:55+i*19+k+side*3});a.scale.setScalar(1.24);g.add(a);people.push({a,x:14+k*5.1,side,phase:i+k*1.7});}}
  batchStaticChildren(g);this.branchWalks55.push({g,people});}
 this.risk=makePerson(0x51453e,true,{seed:46});this.risk.scale.setScalar(1.32);scene.add(this.risk);}
 setParliament(z){this.parliamentZ=Number.isFinite(z)?z:null;if(this.parliamentZ===null){this.parliament.visible=false;return;}this.parliament.position.set(center(z)+34,0,z);this.parliament.rotation.y=-Math.PI/2;this.parliament.visible=true;}
 riskAnchor(pz){const z=Math.round((pz+52)/360)*360-52;return {z,x:BYPASS_X-6.3};}
 prepare155(pz,layout=null){if(this.preparedZ155===pz&&this.preparedLayout155===layout&&this.preparedParliament155===this.parliamentZ&&this.preparedScale155===this.renderScale93)return;this.preparedZ155=pz;this.preparedLayout155=layout;this.preparedParliament155=this.parliamentZ;this.preparedScale155=this.renderScale93;const base=Math.floor(pz/60)*60+60;
  const changedSlots=this.base155!==base||this.layout155!==layout||this.parliament155!==this.parliamentZ;
  if(changedSlots){this.base155=base;this.layout155=layout;this.parliament155=this.parliamentZ;
  for(const [c,z] of stableSlots155(this.chunks,slots155(base,this.chunks.length,60),c=>c.z)){const changed=c.z!==z||c.layout57!==layout||c.parliament57!==this.parliamentZ;if(c.z!==z){c.z=z;c.g.position.set(center(z),0,z);for(const o of c.items){const zz=z+o.z;o.a.position.x=o.x+center(zz)-center(z);o.a.position.z=o.z;o.a.visible=o.main?!branchOpen(zz,1,9):!bypassNear(zz)&&!branchOpen(zz,-1,o.side?5:0)&&!diagonalClear79(zz,o.x,7);}}if(changed){c.layout57=layout;c.parliament57=this.parliamentZ;for(const o of c.items){if(o.main){const zz=z+o.z;o.a.visible=!branchOpen(zz,1,9)&&!districtOccupies(layout,zz,1,6)&&!(this.parliamentZ!==null&&Math.abs(zz-this.parliamentZ)<24);}}}}}
 const sh=shortcutZ(pz);
 if(this.linkAnchor155!==sh){
  this.linkAnchor155=sh;
  const sites=shortcutCenters(sh-2200,sh+2200).sort((a,b)=>Math.abs(a-sh)-Math.abs(b-sh)).slice(0,this.links.length);
  for(const [g,z] of stableSlots155(this.links,sites,g=>g.userData.z59))if(g.userData.z59!==z){
   g.userData.z59=z;g.position.set(center(z),0,z);const road=g.children[0];adoptGeometry176(road,asphaltUV94(shortcutSurface59(z),center(z),z));
  }
 }
 const br=Math.round((pz+160)/360)*360-160;
 if(this.bridgeAnchor155!==br){
  this.bridgeAnchor155=br;
  for(const [g,base] of stableSlots155(this.bridges,slots155(br+720,this.bridges.length,360),g=>g.userData.base89)){
   if(g.userData.base89===base)continue;g.userData.base89=base;const z=g.userData.site89=bridgeSite89(base,this.flyover136);
   if(z===null||g.userData.bridgeZ89===z)continue;
   const b=bridge(z);batchStaticChildren(b);for(const m of [...g.children]){g.remove(m);if(m.isInstancedMesh)m.dispose();}for(const m of [...b.children])g.add(m);g.userData.bridgeZ89=z;g.position.set(center(z),0,z);
  }
 }
 for(const g of this.bridges){const z=g.userData.site89;g.visible=z!==null&&Number.isFinite(z)&&Math.abs(z-pz)<270&&!(layout?.places??[]).some(p=>p.type==='bridge'&&Math.abs(z-p.z)<25);}
 const j=junctionAt(pz);
 if(this.branchAnchor155!==j.z){
  this.branchAnchor155=j.z;
  for(const [b,z] of stableSlots155(this.branchWalks55,slots155(j.z+360,this.branchWalks55.length,180),b=>b.site155)){
   if(b.site155===z)continue;b.site155=z;b.g.position.set(center(z),0,z);b.four155=junctionAt(z).four;
   for(const p of b.people){p.junction100=null;p.a.visible=false;p.anim59=0;}
  }
 }
 const range=Math.min(200,crowdRange96(this.mobile96,this.renderScale93)+8);
 for(const b of this.branchWalks55)b.g.visible=b.four155&&Math.abs(b.site155-pz)<range;

 }
 update(pz,dt,layout=null,grid=null,cache=null,player=null,flow=null){this.prepare155(pz,layout);this.chunks.forEach(c=>{const z=c.z;for(const o of c.people){
  if(!Number.isFinite(o.walkZ))o.walkZ=z+o.z;
  o.dir98??=o.side;const range=this.detailedRange169??crowdRange96(this.mobile96,this.renderScale93);if(Math.abs(o.walkZ-pz)>range+8){o.walkAccum126=0;o.walkDelay126=null;o.walkZ+=o.dir98*dt*.9;const d=o.walkZ-pz;if(d>260)o.walkZ-=520*Math.ceil((d-260)/520);if(d<-260)o.walkZ+=520*Math.ceil((-260-d)/520);o.a.visible=false;continue;}o.dir99??=o.dir98;const walkDt126=walkStep126(o,dt,Math.abs(o.walkZ-pz),compactCrowd126(this.mobile96,this.quality,this.renderScale93));if(walkDt126<=0&&o.a.visible&&flow?.get(o))continue;const before=o.walkZ,beforeX=o.x99;
  const radius=ROUND_R+1.1,desired=q=>ROUND_X+o.side*Math.max(Math.abs(o.x-ROUND_X),Math.sqrt(Math.max(0,radius*radius-Math.pow(Math.abs(q-roundZ(q)),2))));
  const valid=crowdWalk124(o,walkDt126,.83+(o.phase%3)*.06,desired,grid,cache,player,flow);o.dir98=o.dir99;
  const delta=o.walkZ-pz;if(delta>260)o.walkZ-=520*Math.ceil((delta-260)/520);if(delta<-260)o.walkZ+=520*Math.ceil((-260-delta)/520);
  const d=Math.abs(o.walkZ-pz);o.a.visible=d<Math.min(242,range);if(!o.a.visible)continue;
  const x=valid?o.x99:null;if(x===null){o.a.visible=false;continue;}
  const moving=Math.abs(o.walkZ-before)>1e-5||Math.abs(o.x99-beforeX)>1e-5;if(moving)o.phase+=walkDt126*5;const wx=center(o.walkZ)+x,gait=walkerMotion136(o,walkDt126,Number.isFinite(beforeX)?wx-center(before)-beforeX:0,Number.isFinite(beforeX)?o.walkZ-before:0);o.a.position.set(wx,.13+gait.bob,o.walkZ);o.a.rotation.y=gait.heading??(o.dir98>0?Math.PI:0);
  if(poseDue93(o,walkDt126,d,this.renderScale93)){crowdDetail61(o.a,d,effectiveQuality93(this.quality,this.renderScale93??1),compactCrowd126(this.mobile96,this.quality,this.renderScale93));poseWalk(o.a,gait.phase,gait.gait);}
 }});

 const j=junctionAt(pz);this.branchWalks55.forEach(b=>{const q=junctionAt(b.site155);if(!b.g.visible)return;for(const p of b.people){p.phase+=dt*4.3;if(Math.abs(q.z-pz)>45&&p.junction100===q.z&&p.a.visible&&(!flow||flow.get(p))){p.anim59=(p.anim59||0)+dt;if(p.anim59<.20)continue;p.anim59=0;}const t=p.phase*.07,off=Math.asin(Math.sin(t))*3.0,v=Math.cos(t);const wz=q.z+p.side*8.55,safe=chooseWalk99(wz,p.x+off,grid?.get(Math.floor(wz/5))??[],cache);p.a.visible=safe!==null;if(safe===null)continue;const same=p.junction100===q.z,from=same?p.a.position.x+center(q.z)-center(wz):safe;if(!clearSegment136(grid,wz,from,wz,safe)||!walkerMayMove100(player,wz,from,wz,safe)){if(!same)p.a.visible=false;else{p.phase-=dt*4.3;poseWalk(p.a,p.phase,0);}continue;}if(flow){if(!same)flow.release(p);if(!flow.move(p,center(wz)+safe,wz)){p.a.visible=same&&!!flow.get(p);p.phase-=dt*4.3;if(p.a.visible)poseWalk(p.a,p.phase,0);continue;}}p.junction100=q.z;p.a.position.set(safe+center(wz)-center(q.z),.15,p.side*8.55);p.a.rotation.y=v>=0?-Math.PI/2:Math.PI/2;poseWalk(p.a,p.phase,Math.abs(v));crowdDetail61(p.a,Math.abs(q.z-pz),effectiveQuality93(this.quality,this.renderScale93??1),compactCrowd126(this.mobile96,this.quality,this.renderScale93));}});
 const a=this.riskAnchor(pz);this.risk.position.set(center(a.z)+a.x,.13,a.z);this.risk.visible=Math.abs(a.z-pz)<100&&!diagonalClear79(a.z,a.x,2);this.risk.rotation.y=Math.PI/2;
 if(this.parliamentZ!==null)this.parliament.visible=Math.abs(pz-this.parliamentZ)<245;
 }
}
