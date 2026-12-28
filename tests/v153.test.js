import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FLEET153,routeBus153,routeTruck153,takeFleetMesh153} from '../src/core/fleet153.js';
import {makeVehicle,KINDS} from '../src/game/traffic.js';
import {busPaint153} from '../src/game/busLivery153.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
const gradient={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
function mock(fn){const old=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>ctx})};try{return fn();}finally{globalThis.document=old;}}
const sequence=(...values)=>()=>values.shift()??.5;
const materials=g=>{const m=new Set();g.traverse(o=>{if(o.isMesh)m.add(o.material);});return m;};
test('V153 all 18 original bus liveries are reachable and route preferences use current district',()=>{
 assert.equal(FLEET153.length,18);assert.equal(new Set(FLEET153.map(d=>d.style[0])).size,18);
 assert.equal(routeBus153('shyamoli',sequence(.1,0))[0],'সাভার পরিবহন');
 assert.equal(routeBus153('uttara',sequence(.1,0))[0],'বিআরটিসি পিংক');
 assert.equal(routeBus153('uttara',sequence(.1,.25))[0],'ডি.আই.পি');
 assert.equal(routeBus153('motijheel',sequence(.1,.12))[0],'BRTC DOUBLE DECKER');
 for(let i=0;i<FLEET153.length;i++)assert.equal(routeBus153('shyamoli',sequence(.99,(i+.5)/FLEET153.length)),FLEET153[i].style);
 assert.equal(routeTruck153('shyamoli',()=>.1),'vaccine');assert.equal(routeTruck153('shyamoli',()=>.3),'medicine');assert.equal(routeTruck153('shyamoli',()=>.9),'cargo');
});
test('V153 each bus model preserves collision dimensions and painted fascia across actual LOD switching',()=>mock(()=>{
 for(const d of FLEET153){
  const g=makeVehicle('bus',d.style),m=busPaint153(d.style),full=materials(g);
  assert.equal(g.userData.busStyle,d.style);assert.equal(g.userData.w,KINDS.bus.w);assert.equal(g.userData.l,KINDS.bus.l);
  assert.ok(full.has(m.side)&&full.has(m.front));assert.equal(m,busPaint153(d.style));
  const h=new THREE.Box3().setFromObject(g).max.y;assert.ok(d.double?h>4.1:h<3.6);
  updateTrafficLOD50(g,'bus',150,'low',true);assert.ok(g.userData.far50);
  const far=materials(g);assert.ok(far.has(m.side)&&far.has(m.front));
  assert.ok([...far].some(x=>x.isMeshBasicMaterial&&x.map?.image?.width===1024));
  updateTrafficLOD50(g,'bus',0,'low',true);assert.ok(!g.userData.far50);assert.ok(materials(g).has(m.side));
 }
}));
test('V153 cold-chain truck stays blue, white cab and legible in LOD, medicine variant retained',()=>mock(()=>{
 const g=makeVehicle('truck','vaccine');assert.equal(g.userData.cargoPaint153,0x173c83);assert.equal(g.userData.paint62,0xf5f5ef);
 assert.ok(g.getObjectByName('vaccine refrigeration unit153'));const label=[...materials(g)].find(m=>m.isMeshBasicMaterial&&m.map?.image?.width===1024);assert.ok(label);
 updateTrafficLOD50(g,'truck',200,'low',true);assert.ok(materials(g).has(label));assert.ok([...materials(g)].some(m=>m.color?.getHex()===0x173c83)||g.userData.proxy50.getObjectByName('proxy-paint129'));
 const med=makeVehicle('truck','medicine');assert.equal(med.userData.cargoPaint153,0xf5f5ef);assert.equal(med.userData.medicine117,true);
}));
test('V153 pool reuses only compatible variants at constant existing pool cap',()=>{
 const savar={userData:{busStyle:FLEET153[1].style}},pink={userData:{busStyle:FLEET153[12].style}},bucket=[savar,pink];
 assert.equal(routeBus153('shyamoli',()=>0,bucket),FLEET153[1].style);assert.equal(takeFleetMesh153(bucket,'bus',FLEET153[12].style),pink);
 assert.equal(takeFleetMesh153(bucket,'bus',FLEET153[6].style),null);assert.deepEqual(bucket,[savar]);
 const cold={userData:{truckStyle153:'vaccine'}},cargo={userData:{truckStyle153:'cargo'}},trucks=[cold,cargo];
 assert.equal(takeFleetMesh153(trucks,'truck','vaccine'),cold);assert.equal(takeFleetMesh153(trucks,'truck','medicine'),null);
});
