import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {asphaltUV94,ASPHALT_TILE94,drawAsphalt94,drawBark94,drawTread94,visibility94} from '../src/game/visual94.js';
import {junctionSurface55,shortcutSurface59,diagonalGeometry79} from '../src/game/road50.js';
import {center} from '../src/core/roadplay.js';
import {buildPerson45,seatTrafficRider94,poseWalk} from '../src/game/human45.js';
function geoAt(x,z){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x,0,z],3));return g;}
test('V94 asphalt coordinates match across streamed origins without changing geometry',()=>{
 const a=geoAt(2,8),b=geoAt(-46,-40);const p=a.attributes.position.array.slice();
 asphaltUV94(a,100,200);asphaltUV94(b,148,248);
 assert.deepEqual(a.attributes.uv.array,b.attributes.uv.array);
 assert.deepEqual(a.attributes.position.array,p);
 assert.ok(Math.abs(a.attributes.uv.getX(0)-102/ASPHALT_TILE94)<1e-5);
});
test('V94 junction and shortcut use uniformly scaled world coordinates',()=>{
 for(const [g,z] of [[junctionSurface55(-120,true),-120],[shortcutSurface59(-75),-75],[diagonalGeometry79(0),0]]){
  const n=g.attributes.position.count,index=g.index.array.slice();asphaltUV94(g,center(z),z);
  assert.equal(g.attributes.uv.count,n);assert.deepEqual(g.index.array,index);
  for(let i=0;i<n;i++){assert.ok(Math.abs(g.attributes.uv.getX(i)-(g.attributes.position.getX(i)+center(z))/ASPHALT_TILE94)<.0001);assert.ok(Math.abs(g.attributes.uv.getY(i)-(g.attributes.position.getZ(i)+z)/ASPHALT_TILE94)<.0001);}
 }
});
test('V94 baked textures reproducible, periodic and bounded',()=>{
 const render=(draw,w,h)=>{let hash=0,n=0;const c={fillStyle:'',fillRect(...args){assert.ok(args.every(Number.isFinite));n++;for(const v of args)hash=(Math.imul(hash,31)+Math.round(v*100))|0;}};draw(c,w,h);return {hash,n};};
 const a=render(drawAsphalt94,1024,1024);assert.deepEqual(a,render(drawAsphalt94,1024,1024));assert.ok(a.n<24000);
 assert.ok(render(drawBark94,128,256).n<250);assert.ok(render(drawTread94,256,128).n<110);
});
test('V94 clear weather keeps distant roads crisp; fog/night remain bounded',()=>{
 const noon=visibility94(240,0),night=visibility94(240,1),mist=visibility94(105,0);
 assert.ok(noon.near>110&&noon.far<=300);
 assert.ok(night.near<noon.near&&night.far<noon.far);
 assert.ok(mist.near<mist.far&&mist.far<=105);
});
test('V94 riders sit forward with bent arms and separate foot anchors',()=>{
 const p=seatTrafficRider94(buildPerson45(0x345678,false,{driver72:true}),.14);
 assert.equal(p.userData.walkParts.legs.length,0);
 assert.equal(p.name,'seated traffic rider');
 assert.ok(p.rotation.x<0&&p.userData.walkParts.arms.every(a=>a.rotation.x>0));
 assert.equal(p.userData.walkParts.hands72.length,2);
 const pedestrian=buildPerson45();poseWalk(pedestrian,1.2,1);assert.ok(pedestrian.userData.walkParts.torso.rotation.y>0);
 poseWalk(pedestrian,1.2,0);assert.ok(Math.abs(pedestrian.userData.walkParts.torso.rotation.y)===0);
});
