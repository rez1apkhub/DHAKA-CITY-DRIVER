import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CNG_LENGTH217,cngZ217} from '../src/core/refinement217.js';
import {makeVehicle} from '../src/game/traffic.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
import {THREE_WHEELS154} from '../src/core/threeFleet154.js';
import {chaseBack218,chaseElevation218,chaseOccluders218} from '../src/core/chase218.js';
import {withCameraOcclusion193} from '../src/core/stability193.js';
import {buildCabin218,fitCabin218,disposeCabin218} from '../src/game/cabin218.js';
import {turboYaw219,turboEnvelope219,turboRoadRisk219} from '../src/core/turboHandling219.js';
import {center, yaw} from '../src/core/roadplay.js';
import {facadeEmission220,cityFill220} from '../src/core/lighting220.js';
import {facadeLit,facadeTex} from '../src/game/textures.js';
import {LiteMaterials175} from '../src/game/liteMaterials175.js';
import {canopyGeometry221,branchGeometry221} from '../src/game/vegetation221.js';
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*11}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
test('V217 CNG shell shortened 18% without flattening human body or rolling tyres; same proxy and retained lights',()=>{
 const g=makeVehicle('cng','cng-classic',true),shell=g.getObjectByName('compact-cng-body217');
 assert.equal(shell.scale.z,CNG_LENGTH217);
 assert.equal(shell.scale.x,1);assert.equal(shell.scale.y,1);
 for(let i=0;i<3;i++){
  const {axle,r}=g.userData.wheels[i],d=THREE_WHEELS154.cng[i];
  assert.equal(axle.parent,g);assert.equal(axle.position.z,cngZ217(d[2]));assert.equal(r,d[3]);assert.equal(axle.scale.z,1);
 }
 const driver=g.getObjectByName('seated traffic rider');assert.equal(driver.parent,g);assert.equal(driver.scale.z,driver.scale.x);
 const lamp=g.userData.headlamps210[0];assert(shell.getObjectById(lamp.id));
 updateTrafficLOD50(g,'cng',200,'medium',true);
 assert.equal(g.userData.proxy50.getObjectByName('compact-cng-body217').scale.z,CNG_LENGTH217);
 assert(g.userData.proxy50.getObjectByName('proxy-paint129'));
 updateTrafficLOD50(g,'cng',0,'medium',true);
 assert.equal(g.userData.headlamps210[0],lamp);
 assert(!makeVehicle('erickshaw').userData.compact217);
});
test('V218 chase keeps camera radius independent of parking and temporarily hides exact obstructors only',()=>{
 assert.equal(chaseBack218,9.5);
 const a={x:0,y:1.5,z:0},b={x:0,y:4.4,z:9.5};
 const near=new THREE.Group();near.position.set(0,0,4);
 const outside=new THREE.Group();outside.position.set(12,0,4);
 const sign=new THREE.Group(),bridge=new THREE.Group(),hidden=[];
 const grid=new Map([[0,[{wx:0,z:2.5,hx:.9,hz:.3,cameraBottom193:1,cameraTop193:4,cameraRoot218:sign}]]]);
 const overhead=[{wx:0,z:8,hx:9,hz:1,cameraBottom193:3.3,cameraTop193:6,cameraRoot218:bridge}];
 chaseOccluders218(a,b,[{type:'veh',kind:'bus',mesh:near,z:4,w:2.4,l:5},{type:'veh',kind:'bus',mesh:outside,z:4,w:2.4,l:5}],grid,overhead,hidden);
 assert.deepEqual(new Set(hidden),new Set([near,sign,bridge]));assert(outside.visible);
 withCameraOcclusion193(hidden,()=>{assert(!near.visible&&!sign.visible&&!bridge.visible);assert(outside.visible);});
 assert(near.visible&&sign.visible&&bridge.visible);
 assert(chaseElevation218(center(0)-6,0,0,center(9.5)-6,9.5,false)>=2.45);
});
test('V218 cabin trim remains at the windshield edges across aspect ratios, without mirror render targets',()=>{
 const group=buildCabin218('cng');
 for(const a of [.45,.56,1,1.78,2.2]){
  fitCabin218(group,a,62);assert.equal(group.children.length,4);assert(group.children[0].material.transparent);
  assert(Math.abs(group.scale.x/group.scale.y-a)<1e-10);
  const geo=group.children[1].geometry;geo.computeBoundingBox();assert(geo.boundingBox.max.y>1);assert(geo.boundingBox.min.x<-1);
 }
 disposeCabin218(group);
});
test('V219 turbo reduces sharp high-speed outward turns but keeps normal and corrective steering responsive',()=>{
 assert.equal(turboYaw219({speed:4,yaw:.15},.55,true),.55);
 assert.equal(turboYaw219({speed:14,yaw:.15},.55,false),.55);
 const outward=turboYaw219({speed:14,yaw:.15},.55,true),corrective=turboYaw219({speed:14,yaw:.15},-.55,true);
 assert(outward>0&&outward<.24);assert(Math.abs(corrective)>outward);
 const p={speed:14,z:100,x:-5.5,yaw:0,width:1.3,flyoverEnabled130:true,flyover130:false};
 const base={cap:20,decel:4};assert.equal(turboEnvelope219(p,1,false,base),base);
 const turning=turboEnvelope219(p,.95,true,base);assert(turning.cap<20&&turning.cap>=6.8);
 for(const z of [-320,100,600]){const p={speed:12,z,x:-9.6,yaw:.6,width:1.3,flyoverEnabled130:true,flyover130:false};assert.equal(typeof turboRoadRisk219(p),'boolean');}
});
test('V220 facade retains ambient texture contribution in noon/night and uses per-pixel diffuse performance path',()=>{
 for(const t of [0,.4,1]){assert(facadeEmission220(t)>=.42);assert(cityFill220(t)>=.22);}
 const map=facadeTex(2),em=facadeLit(2),m=new THREE.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:em,emissiveIntensity:facadeEmission220(.5)});
 m.userData.facade220=true;const lite=new LiteMaterials175(),p=lite.material(m);
 assert(p.isMeshPhongMaterial);assert.equal(p.map,map);assert.equal(p.emissiveMap,em);assert.equal(p.emissiveIntensity,m.emissiveIntensity);
 lite.dispose();
});
test('V221 canopy mesh has textured organic multicluster silhouettes with bounded low-detail triangle budget',()=>{
 const near=canopyGeometry221(),far=canopyGeometry221(true),trunk=branchGeometry221();
 assert(near.index.count>far.index.count);assert(far.index.count/3<280);
 for(const g of [near,far,trunk]){
  assert(g.attributes.position.array.every(Number.isFinite));assert(g.attributes.normal.array.every(Number.isFinite));assert(g.boundingSphere.radius>0);
 }
 assert(near.attributes.color);assert(far.attributes.color);
 near.dispose();far.dispose();trunk.dispose();
});
