import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {roadLightFloor193,fogVisibility193,boxEntry193,cameraLimit193,cameraRecovery193,withCameraOcclusion193,newAIOverlap193} from '../src/core/stability193.js';
import {LiteMaterials175} from '../src/game/liteMaterials175.js';
import {addObstacle136} from '../src/core/walk136.js';
import {flyoverHeight130,FLYOVERS136} from '../src/core/flyover130.js';
import {center} from '../src/core/roadplay.js';
const actor=(x,z,y=0,kind='bus')=>({type:'veh',kind,z,w:2.5,l:10,mesh:{visible:true,position:{x,y,z},rotation:{y:0}}});
const a={x:0,y:1.5,z:0},b={x:0,y:4.4,z:9.5};
test('V193 road light floor survives all time and weather conditions and both lightweight shaders',()=>{
 const material=new THREE.MeshStandardMaterial({color:0x777777,emissive:0x5e6669});
 const lite=new LiteMaterials175();
 for(let n=0;n<=1;n+=.1){material.emissiveIntensity=roadLightFloor193(n,.68);lite.epoch++;
  assert.ok(material.emissiveIntensity>=.16&&material.emissiveIntensity<.31);
  for(const pixel of [false,true]){const m=lite.material(material,pixel);assert.equal(m.emissiveIntensity,material.emissiveIntensity);assert.ok(m.emissive.equals(material.emissive));}
 }
 material.dispose();assert.equal(lite.cache.size+lite.pixel183.size,0);lite.dispose();
 assert.equal(fogVisibility193(75,'Fog'),105);assert.equal(fogVisibility193(105,'Monsoon rain'),105);assert.equal(fogVisibility193(240,'Clear'),240);
});
test('V193 aligned and rotated vehicle bounds, vertical separation and near camera protection',()=>{
 assert.equal(boxEntry193(a,b,8,0,7,2.5,4.4,10),Infinity);
 assert.ok(boxEntry193(a,b,0,0,7,2.5,4.4,10,Math.PI/4)<1);
 assert.equal(boxEntry193(a,b,0,7,7,2.5,4.4,10),Infinity);
 const hidden=[],bus=actor(0,12),near=actor(0,3),above=actor(0,4,7);
 const limit=cameraLimit193(a,b,[bus,above],hidden,null);assert.ok(limit<.9&&limit>.4);assert.equal(hidden.length,0);
 assert.equal(cameraLimit193(a,b,[near,above],hidden,null),1);assert.deepEqual(hidden,[near.mesh]);
 assert.ok(cameraRecovery193(1,.4,.01)===.4);assert.ok(cameraRecovery193(.4,1,.05)<.7);
});
test('V193 render-only obstruction is restored even if rendering throws or the game is paused',()=>{
 const bus=actor(0,4),already={visible:false},hidden=[bus.mesh,already];
 for(let i=0;i<3;i++){
  assert.throws(()=>withCameraOcclusion193(hidden,()=>{assert.equal(bus.mesh.visible,false);throw Error('draw');}),/draw/);
  assert.equal(bus.mesh.visible,true);assert.equal(already.visible,false);assert.equal(hidden.length,2);
 }
});
test('V193 static camera obstacles use real bounds and do not collide with elevated road traffic',()=>{
 const hidden=[],grid=new Map(),o=addObstacle136(grid,0,7,1,1);o.cameraTop193=8;
 assert.ok(cameraLimit193(a,b,[],hidden,grid)<.8);
 o.cameraTop193=.5;assert.equal(cameraLimit193(a,b,[],hidden,grid),1);
 const p=FLYOVERS136[0],z=p.lo+p.ramp+12,h=flyoverHeight130(z);
 const aa={x:center(z),y:h-2,z},bb={x:center(z+8),y:h+2,z:z+8};
 assert.ok(cameraLimit193(aa,bb,[],hidden,null,true)<1);
});
test('V193 newly introduced AI overlaps are blocked, original contacts can separate, bridge lanes remain independent',()=>{
 const pose=(z,y=0)=>({x:0,z,y,w:2,l:4,h:2.4,yaw:0});
 assert.equal(newAIOverlap193(pose(5),pose(3),pose(0),pose(0)),true);
 assert.equal(newAIOverlap193(pose(2),pose(1),pose(0),pose(0)),false);
 assert.equal(newAIOverlap193(pose(5),pose(3,7),pose(0),pose(0)),false);
 assert.equal(newAIOverlap193(pose(5),pose(3),pose(-.5),pose(0)),true);
 assert.equal(newAIOverlap193(pose(5),pose(4),pose(0),pose(2)),true);
});
