import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {center,localX65} from '../src/core/roadplay.js';
import {curbSite243} from '../src/core/parking243.js';
import {roadBands76} from '../src/core/sidewalk76.js';
import {ServiceSites246,fixedSite246,edge246,depth246,sidewalkAt246,parkingClear246,bayHeading246,bayExit246,fixedParking246,BAY_DEPTH246} from '../src/core/serviceBay246.js';
import {BayRender246,bayGeometry246} from '../src/game/serviceBay246.js';
import {buildRickshaw,poseDriver72} from '../src/game/rickshawModel.js';
import {AudioSys} from '../src/core/audio.js';
import {NORMAL_TRACKS236,ORIGINAL_TRACK,MUSIC_TRACKS} from '../src/core/music47.js';
import {existsSync} from 'node:fs';
const grad={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={baseURI:'https://test.invalid/game/',createElement:()=>({getContext:()=>ctx}),querySelector:()=>null};
function candidate(road,side){
 for(let z=-400;z<400;z+=10){
  const x=road==='main'?side*8:road==='parallel'?-82+side*3:localX65(z)+side*3;
  const c=curbSite243(z,x,side);if(c.road!==road)continue;
  const lot={z,side,bayX:c.bayX,kind:'workshop'};
  const s=fixedSite246('repair',lot,null);if(s)return {s,lot};
 }
 throw Error('no candidate '+road+' '+side);
}
test('V246 fixed bays follow road edge, retain separate pedestrian pavement and do not move after streaming',()=>{
 for(const road of ['main','parallel','local'])for(const side of [-1,1]){
  const {s,lot}=candidate(road,side),b=s.bay246;
  const registry=new ServiceSites246(),raw=[{kind:'repair',lot}];
  const first=registry.update(raw,lot.z,null)[0];assert(first);
  const scene=new THREE.Scene(),r=new BayRender246(scene);r.update([first]);
  const mesh=r.items.get(first.key246),pos=mesh.position.clone();
  const second=registry.update(raw,lot.z+25,null)[0];assert.deepEqual(second.bay246,first.bay246);
  r.update([second]);assert.equal(r.items.get(first.key246),mesh);assert.deepEqual(mesh.position,pos);
  r.update([]);registry.update([],lot.z+1000,null);r.update(registry.update(raw,lot.z-10,null));assert.deepEqual(r.items.get(first.key246).position,pos);
  for(let z=b.z-4;z<b.z+4;z+=.5){
   const e=edge246(b,z),d=depth246(b,z),bayMid=e+side*d*.5;
   assert(!roadBands76(z).some(([lo,hi])=>bayMid>lo&&bayMid<hi));
   assert(!sidewalkAt246(z,[b]).some(([lo,hi])=>bayMid>lo&&bayMid<hi));
   const walk=e+side*(d+.8);assert(sidewalkAt246(z,[b]).some(([lo,hi])=>walk>=lo&&walk<=hi));
  }
  const g=bayGeometry246(b),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const z=b.z+p.getZ(i),x=p.getX(i)+center(b.z)-center(z);assert((x-edge246(b,z))*side>=-.002);assert((x-edge246(b,z))*side<=depth246(b,z)+.002);}
  g.dispose();r.dispose();
 }
});
test('V246 pedestrian bypass stays outside the real swept vehicle footprint, obstruction inside pauses parking',()=>{
 for(const side of [-1,1]){
  const {s}=candidate('main',side),b=s.bay246;
  const p={x:s.bayX,z:s.z,yaw:s.yaw,width:1.35,length:2.6,speed:0};
  const to={x:b.parkX,z:b.z,yaw:bayHeading246(b,b.z),parkHeight243:0};
  assert.equal(fixedParking246(p,s,null),b);
  assert(!fixedParking246({...p,z:b.z+side},s,null));
  const ped={id:1,x:center(b.z)+edge246(b,b.z)+side*(BAY_DEPTH246+.85),z:b.z};
  assert(parkingClear246(p,to,[],[ped]));
  assert(!parkingClear246(p,to,[],[{...ped,x:center(b.z)+b.parkX}]));
  const parked={...p,...to},exit=bayExit246(b);
  assert(parkingClear246(parked,exit,[],[ped],true));
  assert(!parkingClear246(parked,exit,[],[{...ped,x:center(exit.z)+exit.x,z:exit.z}],true));
 }
});
test('V246 old regular track loops, stage resets and returns from the separate existing Turbo resource',()=>{
 const a=new AudioSys();a.musicTrack={currentTime:0,paused:true,pause(){this.paused=true;},play(){this.paused=false;return Promise.resolve();}};
 assert.deepEqual(NORMAL_TRACKS236,[ORIGINAL_TRACK]);assert(existsSync(new URL('../public/'+ORIGINAL_TRACK.file,import.meta.url)));
 a.stageMusic243();assert(a.musicTrack.src.endsWith('/audio/night-drive.mp3'));assert(a.musicTrack.loop);
 a.musicTrack.currentTime=19;a.setTurboMusic(true);assert(a.musicTrack.src.endsWith('/'+MUSIC_TRACKS[0].file));a.musicTrack.currentTime=4;
 a.setTurboMusic(false);assert(a.musicTrack.src.endsWith('/audio/night-drive.mp3'));assert.equal(a.musicTrack.currentTime,19);a.stageMusic243();assert.equal(a.musicTrack.currentTime,0);
});
test('V246 realistic electric auto has a 3-wheel grounded stance, preserved steering anchors and curved body equipment',()=>{
 const a=buildRickshaw(),g=a.group;
 assert(g.userData.realisticAuto246);
 for(const n of ['formed lower chassis246','traction battery case246','pressed front nose246','rounded embroidered canopy','rear weather curtain246','windshield wiper246','curved front mudguard246','curved rear mudguard246','rear rubber mudflap246'])assert(g.getObjectByName(n),n);
 assert.deepEqual(a.pivot.position.toArray(),[0,0,-1.1]);assert.deepEqual(a.wheels.front.position.toArray(),[0,.3,-.05]);assert.deepEqual(a.wheels.rl.position.toArray(),[-.62,.3,.85]);assert.deepEqual(a.wheels.rr.position.toArray(),[.62,.3,.85]);
 for(const w of Object.values(a.wheels))assert(Math.abs(w.position.y-w.getObjectByName('treaded rubber tire').geometry.parameters.radiusTop)<1e-6);
 for(const angle of [-.55,0,.55]){a.pivot.rotation.y=angle;poseDriver72(a);g.updateMatrixWorld(true);const wp=a.driver.userData.walkParts;for(let i=0;i<2;i++){const hand=wp.hands72[i].getWorldPosition(new THREE.Vector3()),grip=a.steeringGrips[i].getWorldPosition(new THREE.Vector3());assert(hand.distanceTo(grip)<.12);}}
});
