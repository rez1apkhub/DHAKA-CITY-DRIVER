import test from 'node:test';import assert from 'node:assert/strict';
import * as THREE from 'three';
import {walkerMayMove100} from '../src/core/contact100.js';
import {center} from '../src/core/roadplay.js';
import {worldPose} from '../src/core/physics50.js';
import {selectLot100,disposeLot100} from '../src/game/static100.js';
import {simpleVehicle50} from '../src/game/trafficLOD50.js';
import {buildPerson45} from '../src/game/human45.js';
import {readFileSync} from 'node:fs';
test('V100 parked vehicle blocks pedestrian sweep in both headings; retreat allowed',()=>{
 for(const yaw of [0,.7,Math.PI/2,Math.PI]){
  const p={x:11,z:25,width:1.3,length:2.6,yaw},w=worldPose(p),c=Math.cos(w.yaw),s=Math.sin(w.yaw);
  const pos=(x,z)=>{const q=w.z-x*s+z*c;return [q,w.x+x*c+z*s-center(q)];};
  const from=pos(-2,0),to=pos(2,0),inside=pos(0,0),out=pos(-2,0),safe=pos(2,2.5);
  assert.equal(walkerMayMove100(p,...from,...to),false);
  assert.equal(walkerMayMove100(p,...from,...inside),false);
  assert.equal(walkerMayMove100(p,...inside,...out),true);
  assert.equal(walkerMayMove100(p,...safe,...safe),true);
 }
});
test('V100 lot switches reuse a bounded pair of static clones per variant',()=>{
 const mk=()=>{const g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial());m.position.set(1,2,3);g.add(m);return g;};
 const lot={slot:new THREE.Group(),variant:-1},near=[mk(),mk()],far=[mk(),mk()];
 assert.equal(selectLot100(lot,0,true,near,far),true);const a=lot.building;
 assert.equal(a.children[0].matrixAutoUpdate,false);assert.equal(a.children[0].matrix.elements[13],2);
 selectLot100(lot,0,false,near,far);const b=lot.building;assert.notEqual(a,b);
 selectLot100(lot,0,true,near,far);assert.equal(lot.building,a);assert.equal(lot.slot.children.length,1);
 selectLot100(lot,1,false,near,far);assert.equal(Object.keys(lot.lod100).length,1);disposeLot100(lot);
});
test('V100 recognizable distant traffic proxies retain paint and bounded complexity',()=>{
 for(const [kind,w,l] of [['car',1.8,4.3],['bus',2.5,10],['truck',2.4,7.5],['cng',1.4,2.1]]){
  const g=new THREE.Group();g.userData={w,l,paint62:0x467882};const proxy=simpleVehicle50(g,kind);
  assert.equal(proxy.children[0].material.color.getHex(),0x467882);assert.ok(proxy.children.length<24);assert.equal(proxy.matrixAutoUpdate,false);
 }
});
test('V100 child proportions are separate from adults, WebGL lost state stops frame simulation',()=>{
 const adult=buildPerson45(0x345679,true,{seed:3}),child=buildPerson45(0x345679,true,{seed:3,child100:true});
 assert.ok(child.userData.walkParts.head.scale.x>adult.userData.walkParts.head.scale.x);
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/webglcontextlost/);assert.match(main,/webglcontextrestored/);assert.ok(main.indexOf('if(contextLost100)')<main.indexOf('a.stepFrame(dt,now)'));
});
