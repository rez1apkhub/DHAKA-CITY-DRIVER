import test from 'node:test';import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildPerson45,personIdentity,poseWalk,sidewalkMotion,characterDetail,crowdDetail61} from '../src/game/human45.js';
import {roundedBody45,vehicleDetail45,signalTraffic45,disposeVehicleDetail45} from '../src/game/vehicle45.js';
const mockCanvas=fn=>{const old=globalThis.document;const gradient={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});globalThis.document={createElement:()=>({getContext:()=>ctx})};try{return fn();}finally{globalThis.document=old;}};
test('six visible character archetypes, seated identity continuity, joint and material sharing',()=>{
 const styles=new Set();for(let i=0;i<6;i++){
 const id=personIdentity(0x336644,{seed:i}),a=buildPerson45(id.shirt,true,{identity:id}),b=buildPerson45(id.shirt,false,{identity:id});
 styles.add(a.userData.identity.style);assert.deepEqual(a.userData.identity,b.userData.identity);
 assert.equal(a.userData.walkParts.knees.length,2);assert.equal(b.userData.walkParts.knees.length,0);
 assert.ok(a.userData.walkParts.head.parent===a);
 const bounds=new THREE.Box3().setFromObject(a);assert.ok(bounds.max.y>1.2&&bounds.min.y>-.04);
 const c=buildPerson45(id.shirt,true,{identity:id});assert.equal(a.userData.walkParts.torso.geometry,c.userData.walkParts.torso.geometry);
 }assert.equal(styles.size,6);
});
test('distance LOD and articulating gait reset, smooth sidewalks and matching travel direction',()=>{
 const p=buildPerson45();poseWalk(p,Math.PI/2,1);
 assert.ok(p.userData.walkParts.legs[0].rotation.x>0);
 assert.ok(p.userData.walkParts.knees[0].rotation.x<0);
 assert.equal(p.userData.walkParts.legs[0].rotation.x+p.userData.walkParts.knees[0].rotation.x+p.userData.walkParts.feet[0].rotation.x,0);
 poseWalk(p,Math.PI/2,0);assert.ok(p.userData.walkParts.legs.every(l=>Math.abs(l.rotation.x)===0));characterDetail(p,30,'low');assert.equal(p.userData.walkParts.details.visible,false);characterDetail(p,30,'high');assert.equal(p.userData.walkParts.details.visible,true);
 assert.equal(sidewalkMotion(0).heading,Math.PI);assert.equal(sidewalkMotion(Math.PI/.18).heading,0);assert.ok(sidewalkMotion(Math.PI/2/.18).amount<.001);
});
test('rounded vehicle bounds, front/rear plates and independent traffic brake/turn lamps',()=>mockCanvas(()=>{
 const geo=roundedBody45(2.5,2.6,10,.17);geo.computeBoundingBox();assert.ok(Math.abs(geo.boundingBox.max.z-5)<.01);assert.equal(roundedBody45(2.5,2.6,10,.17),geo);
 const a=new THREE.Group(),b=new THREE.Group();vehicleDetail45(a,'truck',{w:2.4,l:7.5});vehicleDetail45(b,'truck',{w:2.4,l:7.5});
 assert.ok(a.children.length>40);assert.ok(a.userData.plateVariant>=0);
 signalTraffic45(a,true,-1,0);signalTraffic45(b,false,1,0);
 assert.equal(a.userData.trafficLights.tail[0].material.emissiveIntensity,1.55);
 assert.equal(b.userData.trafficLights.tail[0].material.emissiveIntensity,.15);
 assert.ok(a.userData.trafficLights.amber.filter(o=>o.side===-1).every(o=>o.m.material.emissiveIntensity===2));
 disposeVehicleDetail45(a);disposeVehicleDetail45(b);
}));

test('V61 crowd LOD detaches full model, keeps identity and restores articulated detail',()=>{
 const p=buildPerson45(0x345678,true,{seed:33}),head=p.userData.walkParts.head,identity=p.userData.identity;
 const count=()=>{let n=0;p.traverse(o=>{if(o.isMesh)n++;});return n;};const full=count();
 crowdDetail61(p,80,'medium');assert.equal(head.parent,null);assert.equal(p.userData.crowd61.far,true);assert.ok(count()<full/2);
 poseWalk(p,Math.PI/2,1);assert.ok(p.userData.crowd61.legs[0].rotation.x>0);
 crowdDetail61(p,43,'medium');assert.equal(p.userData.crowd61.far,true);
 crowdDetail61(p,25,'medium');assert.equal(head.parent,p);assert.equal(p.userData.identity,identity);assert.equal(count(),full);
 const seated=buildPerson45(0x654321,false);crowdDetail61(seated,100,'low');assert.equal(seated.userData.crowd61,undefined);
});
