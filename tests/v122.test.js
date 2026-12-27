import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildRickshaw} from '../src/game/rickshawModel.js';
import {buildCockpit41} from '../src/game/cockpit41.js';
import {makeVehicle} from '../src/game/traffic.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
function mock(fn){const old=globalThis.document,gradient={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});globalThis.document={createElement:()=>({getContext:()=>ctx})};try{return fn();}finally{globalThis.document=old;}}
test('V122 rounded player canopy and seating retain correct dimensions and tread texture',()=>mock(()=>{
 const model=buildRickshaw(),canopy=model.group.getObjectByName('rounded embroidered canopy'),seat=model.group.getObjectByName('driver seat cushion');
 for(const m of [canopy,seat]){assert.ok(m);m.geometry.computeBoundingBox();assert.ok(m.geometry.boundingBox.getSize(new THREE.Vector3()).length()>0);}
 assert.equal(model.wheels.front.getObjectByName('treaded rubber tire').material.map,model.wheels.rl.getObjectByName('treaded rubber tire').material.map);
 assert.ok(Math.abs(seat.geometry.boundingBox.getSize(new THREE.Vector3()).y-.12)<.001);
}));
test('V122 bus labels stay visible on cached low-detail model and full-detail return',()=>mock(()=>{
 const bus=makeVehicle('bus');const map=bus.children.find(o=>o.material?.isMeshBasicMaterial&&o.material?.map?.image?.width===1024)?.material.map;assert.ok(map);
 updateTrafficLOD50(bus,'bus',200,'low');let count=0;bus.traverse(o=>{if(o.material?.map===map)count++;});assert.ok(count>=1);
 updateTrafficLOD50(bus,'bus',0,'low');assert.equal(bus.userData.far50,false);assert.ok(bus.children.some(o=>o.material?.map===map));
}));
test('V122 cockpit both hands retain articulated fingers and sleeve cuff',()=>mock(()=>{
 const g=buildCockpit41(true);for(const {hand,fingers} of g.userData.hands){assert.ok(hand.getObjectByName('tailored sleeve cuff'));assert.equal(fingers.length,4);assert.ok(hand.getObjectByName('continuous forearm'));}
}));
