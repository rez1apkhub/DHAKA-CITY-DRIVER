import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {emergencyPlan,sirenLevel,theftEvent,shortcutAt,shortcutRoughness,closestEmergency} from '../src/core/urban46.js';
import {roadAllowed,networkRoute} from '../src/core/network.js';
import {coordinatedPhase} from '../src/core/trafficNetwork.js';
import {Traffic,makeVehicle} from '../src/game/traffic.js';
import {UrbanStreet46,bikeVariant46} from '../src/game/street46.js';
const player={x:-7.5,z:50,yaw:0,speed:0,w:1.3,l:2.6};const em={kind:'ambulance',type:'veh',dir:-1,x:-1.5,z:-120,w:1.9,l:4.8,cruise:15,speed:15};
test('ambulance free path ignores signals, opposite lane only at junction, obstacle still limits speed',()=>{assert.equal(emergencyPlan(em,[em],player,0).target,15);const block=[-7.5,-4.5,-1.5].map(x=>({x,z:-125,w:2,l:5,dir:-1,type:'veh'}));assert.ok(emergencyPlan(em,[em,...block],player,0).contra);assert.ok(!emergencyPlan(em,[em,...block],player,10).contra);assert.ok(emergencyPlan(em,[em,...block],player,0).target<3);});
test('siren falloff, nearest emergency and cash capped by remaining wallet',()=>{assert.ok(sirenLevel(5)>sirenLevel(40));assert.equal(sirenLevel(90),0);assert.equal(closestEmergency({x:0,z:0},[em,{kind:'ambulance',x:0,z:5}]).z,5);assert.equal(theftEvent({distance:4,seconds:5,wallet:17}).loss,17);assert.equal(theftEvent({distance:4,seconds:5,wallet:90,policeNear:true}).loss,0);});
test('rough shortcut is connected to main and bypass, route finds shortcut',()=>{assert.ok(shortcutAt(-75,-17));assert.ok(roadAllowed(-75,-17));assert.ok(!roadAllowed(-85,-17));assert.ok(shortcutRoughness({x:-17,z:-75},0)>0);const r=networkRoute({x:-29,z:-75},-75);assert.ok(r.path.some(p=>p.x===-6.5&&p.z===-75));assert.ok(r.distance<24);});
function mock(fn){const old=globalThis.document;const gradient={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});globalThis.document={createElement:()=>({getContext:()=>ctx})};try{return fn();}finally{globalThis.document=old;}}
test('actual traffic update carries ambulance across red while normal motorist brakes',()=>mock(()=>{const scene=new THREE.Scene(),t=new Traffic(scene,{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');t.signalClock=30;const a={...em,z:-102,x:-1.5,mesh:makeVehicle('ambulance')};const b={...em,kind:'car',z:-102,x:-7.5,mesh:makeVehicle('car'),wantTurn:false};t.list=[a,b];assert.equal(coordinatedPhase(t.signalClock,-120),'red');for(let i=0;i<40;i++)t.update(.05,{...player,x:7.5});assert.ok(a.z<-120);assert.ok(a.speed>12);assert.ok(b.z>-120);}));
test('three-dimensional street assets and multiple motorcycle styles',()=>mock(()=>{const scene=new THREE.Scene(),s=new UrbanStreet46(scene,'low');s.setParliament(-100);s.update(-75,.02);assert.equal(s.parliament.visible,true);assert.ok(s.parliament.children.some(o=>o.children.some(c=>c.geometry?.type==='ExtrudeGeometry')));assert.ok(s.chunks.every(c=>c.people.length===8));assert.ok(s.links.some(g=>g.position.z===-75));const variants=new Set();for(let i=0;i<4;i++){const g=new THREE.Group();bikeVariant46(g,i);variants.add(g.userData.bikeVariant);}assert.equal(variants.size,4);assert.ok(makeVehicle('police').userData.beacons.length===2);}));

import {closestEmergency as closest63} from '../src/core/urban46.js';
test('V63 nearest ambulance search handles multiple emergency vehicles without sorting',()=>{
 const p={x:0,z:0},a={kind:'ambulance',x:3,z:4},b={kind:'ambulance',x:1,z:0};
 assert.equal(closest63(p,[a,{kind:'car',x:0,z:0},b]),b);assert.equal(closest63(p,[]),null);
});
