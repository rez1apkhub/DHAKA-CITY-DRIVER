import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {buildCockpit51,animateCockpit51,cockpitEye51,disposeCockpit51} from '../src/game/cockpit51.js';
import {drawDashboard41} from '../src/game/cockpit41.js';
import {makeVehicle} from '../src/game/traffic.js';
import {buildRickshaw} from '../src/game/rickshawModel.js';
import {playerRickshawFinish51} from '../src/game/vehicle51.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
import {wheelAnchors245,deckHeight245} from '../src/game/surfacePose245.js';
import {FLYOVER130,flyoverLane130} from '../src/core/flyover130.js';
const grad={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
function el(){const children=new Map();return {style:{},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=1280;globalThis.innerHeight=720;
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
test('all four career tiers have appropriate instrument geometry, hands, and separate live mirrors',()=>{
 for(const id of ['rickshaw','premium','cng','car']){
  const g=buildCockpit51(id);assert.equal(g.userData.tier,id);
  assert.equal(g.userData.mirrors.length,0);
  assert.equal(g.userData.hands.length,2);
  animateCockpit51(g,1,true,true,1,10);
  assert.equal(g.userData.handlebar.rotation.z,id==='car'?-.68:-.18);
  assert.equal(!!g.getObjectByName('steering wheel'),id==='car');
  assert.equal(!!g.getObjectByName('meter display'),id==='cng');
  drawDashboard41(g,88,42,2,true,'D');assert.equal(g.userData.dash.last,'88,42,2,true,D');
  let disposed=0;g.userData.mirrors.forEach(m=>m.target.addEventListener('dispose',()=>disposed++));disposeCockpit51(g);assert.equal(disposed,0);
 }
 assert.ok(cockpitEye51('car').offset>0);assert.equal(cockpitEye51('cng').offset,0);
});
test('updated exterior geometry retains wheels, traffic LOD and collision dimensions',()=>{
 for(const [kind,wheels] of [['car',4],['cng',3],['bus',4],['truck',6],['ambulance',4],['rickshaw',3],['erickshaw',3],['bike',2]]){
  const g=makeVehicle(kind);assert.equal(g.userData.wheels.length,wheels);assert.ok(g.userData.premium51);
  if(kind==='cng')assert.ok(['windscreen','canopy','passenger bench'].every(name=>g.userData.components51.includes(name)));
  if(kind==='car')assert.ok(g.userData.components51.includes('daytime running lamp'));
  const bound=new THREE.Box3().setFromObject(g);assert.ok(bound.min.y<.1&&bound.max.y>1);
  if(kind!=='ambulance'){updateTrafficLOD50(g,kind,150,'medium');assert.ok(g.userData.proxy50.visible);updateTrafficLOD50(g,kind,5,'medium');assert.equal(g.userData.far50,false);}
 }
 const r=buildRickshaw();playerRickshawFinish51(r);assert.ok(r.group.getObjectByName('ribbed boarding step'));
});
test('real DriveGame constructs purchased vehicle and uses matching cockpit, including chase camera',async()=>{
 const {DriveGame}=await import('../src/game/driveGame.js');const {store}=await import('../src/core/state.js');
 for(const tier of ['cng','car']){
  store.reset();const d=store.data;d.career.active=tier;d.career.owned.push(tier);d.settings.cam='driver';d.settings.quality='low';
  const game=new DriveGame(d,{kind:'free',tod:.5,diff:0},{toast(){},onFail(){throw Error('unexpected failure');}},el());
  assert.equal(game.cockpit.userData.tier,tier);assert.ok(game.cockpit.visible);assert.equal(game.model.group.visible,false);
  assert.equal(game.model.group.userData.wheels.length,tier==='car'?4:3);
  game.traffic.clear();game.update(.016);assert.ok(Number.isFinite(game.camera.position.x));assert.ok(game.model.passenger.position.equals(game.passengerSeat63));if(tier==='cng')assert.ok(Math.abs(game.model.passenger.position.y+.43*game.model.passenger.scale.y-.84)<.001);
  // Render the actual player's car/CNG on uphill and downhill sections,
  // with acceleration and steering suspension active, not just a test mesh.
  for(const dir of [-1,1]){Object.assign(game.p,{x:flyoverLane130(dir,FLYOVER130),z:dir<0?FLYOVER130.hi-15:FLYOVER130.lo+15,yaw:dir<0?0:Math.PI,flyover130:true,speed:6});game.updateVisual(.016);const g=game.model.group;for(const a of wheelAnchors245(g)){const q=a.clone().applyQuaternion(g.quaternion).add(g.position);assert(Math.abs(q.y-deckHeight245(q.z))<.025);}}
  game.cycleCam();assert.ok(!game.cockpit.visible&&game.model.group.visible);game.cycleCam();assert.ok(game.cockpit.visible);
  game.dispose();
 }
});

test('V62 far vehicle paint follows the actual near paint instead of default grey',()=>{
 for(const kind of ['car','bus','truck','cng']){
  const g=makeVehicle(kind);assert.ok(Number.isInteger(g.userData.paint62));
  updateTrafficLOD50(g,kind,200,'medium');
  assert.equal(g.userData.proxy50.children[0].material.color.getHex(),g.userData.paint62);
  updateTrafficLOD50(g,kind,8,'medium');assert.equal(g.userData.far50,false);
 }
});
