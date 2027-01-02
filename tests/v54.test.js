import test from 'node:test';import assert from 'node:assert/strict';
import {AudioSys} from '../src/core/audio.js';
import {destination54,arrival54} from '../src/core/routes54.js';
import {roadAllowed,networkRoute,routeWorld} from '../src/core/network.js';
import {center} from '../src/core/roadplay.js';
import {junctionAt} from '../src/core/junctions.js';
import {DHAKA54,district54} from '../src/data/dhaka54.js';
import {makeShyamoliLayout} from '../src/core/shyamoliDistrict.js';
import {LOCATIONS} from '../src/data/locations.js';
import {Traffic} from '../src/game/traffic.js';
import {buildRickshaw} from '../src/game/rickshawModel.js';
import {GarageView} from '../src/game/garageView.js';
import {Scene} from 'three';
test('Turbo audio switches only on state transitions and restores sound position',()=>{
 const old=globalThis.document;globalThis.document={baseURI:'https://example.test/game/',querySelector:()=>null};
 try{const a=new AudioSys();let srcWrites=0,src='';a.musicTrack={currentTime:19,loop:false,pause(){},play(){return Promise.resolve();},get src(){return src},set src(v){src=v;srcWrites++;}};
 a.loadMusic();a.musicTrack.currentTime=22;a.setTurboMusic(true);assert.ok(src.endsWith('dhaka-rush236.mp3'));a.musicTrack.currentTime=8;const c=srcWrites;a.setTurboMusic(true);assert.equal(srcWrites,c);a.setTurboMusic(false);assert.ok(src.endsWith('night-drive.mp3'));assert.equal(a.musicTrack.currentTime,22);a.setTurboMusic(true);assert.equal(a.musicTrack.currentTime,8);a.nextMusic();assert.ok(src.endsWith('dhaka-motion236.mp3'));a.setTurboMusic(false);
 }finally{globalThis.document=old;}
});
test('actual multi-road endpoints and wrong-road rejection',()=>{
 const seen=new Set();for(const p of LOCATIONS){const d=destination54(p,-324);seen.add(d.type);assert.ok(roadAllowed(d.z,d.x));const route=networkRoute({x:-4.5,z:0},d.z,()=>0,d.x);assert.deepEqual(route.path.at(-1),{x:d.x,z:d.z});assert.ok(route.distance>0);assert.ok(routeWorld(route.path).length>0);assert.ok(arrival54({...d,speed:0},null,d,false));if(d.type!=='main')assert.equal(arrival54({x:-7.15,z:d.z,speed:0},null,d,false),false);}
 assert.equal(seen.size,3);const side=destination54(null,-324,'side');assert.ok(junctionAt(side.z).four);assert.equal(roadAllowed(side.z+22,22),false);assert.ok(networkRoute({x:side.x,z:side.z},-30,()=>0,-7.4).path.some(p=>p.x===-6.5));
});
test('district names and route scenery placements are finite',()=>{
 let n=0;for(const [id,list] of Object.entries(DHAKA54)){assert.ok(LOCATIONS.some(l=>l.id===id));const d=makeShyamoliLayout(0,-1,district54(id));assert.equal(d.places.length,list.length);for(const p of d.places){assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));if(p.side!==0)assert.ok(!roadAllowed(p.z,p.x-center(p.z)));n++;}}
 assert.ok(n>=20);
});
test('driver seat supports seated pelvis, traffic density remains quality-scaled',()=>{
 const old=globalThis.document;const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:x=>({width:x.length*8})},{get:(t,k)=>t[k]??(()=>{})});globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{const m=buildRickshaw(),seat=m.group.getObjectByName('driver seat cushion');assert.ok(seat);const top=seat.position.y+.06,bottom=m.driver.position.y+(0.46-.082)*m.driver.scale.y;assert.ok(Math.abs(top-bottom)<.03);assert.ok(m.group.getObjectByName('driver seat pedestal'));assert.ok(m.group.getObjectByName('driver seat back'));const low=new Traffic(new Scene(),{vehicles:9},'low'),high=new Traffic(new Scene(),{vehicles:9},'high');assert.ok(low.target>=12);assert.equal(high.target,31);assert(high.target>low.target);}finally{globalThis.document=old;}
});
test('V67 positive-direction destination bays and routes on all road classes',()=>{
 for(const mode of ['main','parallel','local','side']){const d=destination54(null,235,mode,1);assert(roadAllowed(d.z,d.x));assert.equal(d.direction,1);assert(arrival54({...d,speed:0},null,d,false));assert(networkRoute({x:7,z:0},d.z,()=>0,d.x).distance>0);}
});

import {poseDriver72} from '../src/game/rickshawModel.js';
import {Vector3,Group} from 'three';
test('V72 driver fingers stay at steering grips through steering and 360 degree showroom rotation',()=>{
 const old=globalThis.document,ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:x=>({width:x.length*8})},{get:(t,k)=>t[k]??(()=>{})});globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  const m=buildRickshaw(),turn=new Group();turn.add(m.group);
  const p=m.driver.userData.walkParts;
  assert.equal(p.hands72.length,2);
  for(let yaw=0;yaw<Math.PI*2;yaw+=Math.PI/8){
   turn.rotation.y=yaw;
   for(const steer of [-.45,-.3,-.15,0,.15,.3,.45]){
    m.pivot.rotation.y=steer;poseDriver72(m);
    for(let i=0;i<2;i++){
     const grip=m.steeringGrips[i].getWorldPosition(new Vector3()),hand=p.hands72[i].getWorldPosition(new Vector3());
     assert.ok(grip.distanceTo(hand)<.012,'steering '+steer+' contact gap '+grip.distanceTo(hand));
     const local=m.group.worldToLocal(hand.clone());
     assert.ok(local.z<m.driver.position.z-.08,'hand must face front');
     assert.ok(Math.abs(local.x)<.54,'hand within cabin');
    }
   }
  }
  const feet=m.driver.children.filter(v=>v.name==='driver foot anchor');assert.equal(feet.length,2);
  for(const f of feet){const local=m.group.worldToLocal(f.getWorldPosition(new Vector3()));assert.ok(local.y-.027*m.driver.scale.y>=.42);assert.ok(local.z<-.4&&local.z>-1.1);}
  const prev=p.arms[0].quaternion.clone();poseDriver72(m);assert.ok(prev.equals(p.arms[0].quaternion));
 }finally{globalThis.document=old;}
});

test('V72 welcome showroom initializes and keeps the driving pose during rotation and upgrade refresh',()=>{
 const old={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight};
 const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:x=>({width:x.length*8})},{get:(t,k)=>t[k]??(()=>{})});
 Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>ctx})},innerWidth:720,innerHeight:1280});
 const data={career:{active:'rickshaw'},custom:{body:'lime',seat:'black',roof:'green',acc:[]},upgrades:{motor:0,battery:0,speed:0,brake:0,suspension:0,steering:0,lighting:0}};
 try{
  const g=new GarageView(data);assert.equal(g.model.passenger.visible,false);
  for(let frame=0;frame<24;frame++){g.update(.6);for(let i=0;i<2;i++){const hand=g.model.driver.userData.walkParts.hands72[i],grip=g.model.steeringGrips[i];assert.ok(hand.getWorldPosition(new Vector3()).distanceTo(grip.getWorldPosition(new Vector3()))<.012);}}
  data.upgrades.steering=3;g.refresh(data);assert.equal(g.model.steeringGrips[0].material.color.getHex(),0xc99a14);
 }finally{Object.assign(globalThis,old);}
});
