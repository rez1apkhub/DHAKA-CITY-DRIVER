import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildPerson45} from '../src/game/human45.js';
import {mechanicSite234,poseMechanic234} from '../src/game/mechanic234.js';
import {center,yaw} from '../src/core/roadplay.js';
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
test('V234 mechanic head, arms and actual hand meshes face the same work surface on either curb and both vehicle travel directions',()=>{
 const m=buildPerson45(0x32616b,true,{style:'uniform',accessory:'none'}),parts=m.userData.walkParts;
 for(const [tier,width,length] of [['rickshaw',1.3,2.6],['premium',1.3,2.6],['cng',1.35,2.35],['car',1.8,4.2]])for(const z of [-480,-45,100,530])for(const side of [-1,1])for(const heading of [0,.32,Math.PI,Math.PI-.6,1.4]){
  const p={x:side*8.6,z,yaw:heading,width,length},site=mechanicSite234(p,side,tier);
  const out=v(site.x-site.wx,0,site.z-site.wz).normalize(),roadRight=v(Math.cos(yaw(z)),0,-Math.sin(yaw(z)));
  assert(out.dot(roadRight)*side>0);
  for(const t of [0,.3,.7,1.1,2.4,6]){
   poseMechanic234(m,site,t);m.updateMatrixWorld(true);
   const facing=m.getWorldDirection(v(0,0,0)).negate();assert(facing.dot(out)<-.9999);
   const eye=parts.head.getWorldPosition(v(0,0,0)),look=parts.head.getWorldDirection(v(0,0,0)).negate();
   assert(look.y<-.4);
   for(const [i,e] of parts.elbows.entries()){
    const hand=e.localToWorld(v(0,-.169,-.008)),surface=v(site.wx,hand.y,site.wz),distance=hand.clone().sub(surface).dot(out);
    assert(distance>=.005&&distance<=.09,JSON.stringify({tier,side,z,heading,t,distance}));
    assert(parts.arms[i].rotation.x>0&&e.rotation.x>0);
    const shoulder=parts.arms[i].getWorldPosition(v(0,0,0));
    assert(hand.clone().sub(shoulder).dot(facing)>.30);
    if(i===0)assert(look.dot(hand.clone().sub(eye).normalize())>.92);
   }
  }
 }
});
test('V234 position is not fixed to world X: rotated vehicle work surface and stance use the same vehicle-local side plane',()=>{
 for(const dir of [0,Math.PI,.4,-.4,Math.PI/2]){
  const p={x:8.6,z:-45,yaw:dir,width:1.35,length:2.35},s=mechanicSite234(p,1,'cng'),h=yaw(p.z)+dir,right=v(Math.cos(h),0,-Math.sin(h)),rear=v(Math.sin(h),0,Math.cos(h)),delta=v(s.wx-center(p.z)-p.x,0,s.wz-p.z);
  assert(Math.abs(delta.dot(right)-s.side*p.width/2)<1e-9);
  assert(Math.abs(delta.dot(rear)-p.length*.20)<1e-9);
  assert(Math.abs(Math.hypot(s.x-s.wx,s.z-s.wz)-s.gap)<1e-9);
 }
});
