import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {refreshGraphics237} from '../src/core/resume237.js';
import {chargingReady,chargeQuote,stationsNear,stationAt,canPickup} from '../src/core/charging41.js';
import {buyVehicle,vehicleTier,careerXP} from '../src/core/career41.js';
import {buildCockpit41,drawDashboard41,animateCockpitHands} from '../src/game/cockpit41.js';
import {vehicleStats} from '../src/data/vehicleData.js';
import {junctionAt} from '../src/core/junctions.js';
test('charging reserve, cash-capped quote, duration and station geometry',()=>{assert.equal(canPickup(10),false);assert.equal(canPickup(10.01),true);assert.deepEqual(chargeQuote(40,100,15),{gain:15,cost:15,target:55,seconds:4.5});assert.equal(chargeQuote(98.8,100,10).cost,2);assert.ok(chargingReady({x:-7.85,z:-30,speed:0},-30));assert.ok(!chargingReady({x:-4.5,z:-30,speed:0},-30));for(const z of stationsNear(0,1000)){assert.ok(Math.abs(z-junctionAt(z).z)>=30);assert.equal(stationAt(z),z);}});
test('career purchase requires XP and funds, re-selection free',()=>{const d={wallet:60000,career:{xp:100,owned:['rickshaw'],active:'rickshaw'}};assert.equal(buyVehicle(d,'cng'),false);d.career.xp=3000;assert.ok(buyVehicle(d,'car'));assert.equal(d.wallet,37000);assert.equal(d.career.active,'car');assert.ok(buyVehicle(d,'rickshaw'));assert.ok(buyVehicle(d,'car'));assert.equal(d.wallet,37000);assert.equal(vehicleTier('car').speed,110);assert.ok(careerXP(100,0,0)>careerXP(50,2,1));});
test('30–40 km/h upgrade range',()=>{const up={speed:0,motor:0,brake:0,steering:0,battery:0,suspension:0};assert.equal(Math.round(vehicleStats(up).maxSpeed*3.6),30);up.speed=5;assert.equal(Math.round(vehicleStats(up).maxSpeed*3.6),40);});
test('actual cockpit Three.js geometry and dual independent render targets; simulated Canvas only',()=>{const prev=globalThis.document;const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{})});globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};try{const g=buildCockpit41();assert.ok(g instanceof THREE.Group);const m=g.userData.mirrors;assert.equal(m.length,0);assert.equal(g.userData.hands.length,2);assert.ok(g.userData.hands.every(h=>h.fingers.length===4&&h.hand.getObjectByName('thumb')));animateCockpitHands(g,1,true,true,1,10);assert.equal(g.userData.handlebar.rotation.z,-.18);assert.equal(g.userData.hands[0].fingers[0].rotation.x,-.25);assert.equal(g.userData.hands[1].hand.rotation.x,-.06);drawDashboard41(g,42,68,1,true);assert.equal(g.userData.dash.last,'42,68,1,true,D');m.forEach(v=>v.target.dispose());}finally{globalThis.document=prev;}});
test('DriveGame scene construction, charging, mirrors, U-turn and two-camera cycle integration (mock DOM and renderer)',async()=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window};
 const grad={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
 function el(){const children=new Map(),events=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(k,f){events.set(k,f);},removeEventListener(k){events.delete(k);},fire(k,x,y){events.get(k)?.({pointerId:1,button:0,clientX:x,clientY:y,preventDefault(){}});},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=1280;globalThis.innerHeight=720;
 try{
 const {DriveGame}=await import('../src/game/driveGame.js');const {store}=await import('../src/core/state.js');store.reset();store.data.settings.cam='driver';store.data.settings.quality='low';store.data.battery=50;
 let cash=200,save=50,paid=0,payments=0;const game=new DriveGame(store.data,{kind:'free',tod:.5,diff:0},{onFarePaid:(n,d,s,c,v,id,km,p)=>{paid+=n;payments++;assert.equal(p.tip,30);return {gross:n,net:n-25};},onRestPurchase:(id,kind,energy)=>store.buyRest58(id,kind,energy),onDriverEnergy:v=>{store.data.driverEnergy=v;},onCharge:n=>{cash-=n;return true;},onEnergy:n=>{save=n;},onChargeRefund:n=>{cash+=n;},toast(){},onPedestrianHit:()=>({name:'Minor',paid:0,debt:0,fine:50}),onFail:()=>{throw Error('unexpected failure');}},el());
 assert.equal(game.cockpit.visible,true);
 const cameraAspect249=game.camera.aspect,speed249=game.p.speed;
 const {driverFov249}=await import('../src/core/driverView249.js');
 for(const aspect of [.56,1.78]){game.camera.aspect=aspect;game.camera.updateProjectionMatrix();game.p.speed=0;game.updateCamera(.016,true);assert.equal(game.camera.fov,driverFov249(aspect));game.p.speed=14;game.updateCamera(.016,false);assert.equal(game.camera.fov,driverFov249(aspect));assert.equal(game.cabin218.userData.mirrors243.length,2);}
 game.camera.aspect=cameraAspect249;game.p.speed=speed249;game.updateCamera(.016,true);
 game.traffic.clear();game.p.x=-7.85;game.p.z=-30;game.startCharge(75);assert.equal(game.phase,'charging');assert.equal(cash,175);
 // A phone call during refuelling keeps the active service and player
 // snapshots intact; GPU refresh does not recreate the game.
 const pos237={...game.p},elapsed237=game.elapsed,service237=game.charge,battery237=game.battery;
 game.setPaused(true);game.stepFrame(120,120000);const report237=refreshGraphics237([game.scene],{releaseMaterials:true});
 assert(report237.textures>20&&report237.materials>20);assert.equal(game.charge,service237);assert.equal(game.battery,battery237);assert.equal(game.elapsed,elapsed237);assert.deepEqual(game.p,pos237);assert.equal(cash,175);
 game.setPaused(false);game.tickCharge(7.5);assert.equal(game.battery,75);assert.equal(save,75);game.startCharge(100);game.tickCharge(3);assert.equal(game.battery,85);assert.equal(game.cancelCharge(),15);assert.equal(cash,165);assert.equal(game.cancelCharge(),0);
 assert.equal(game.cockpit.userData.mirrors.length,0);assert.equal(game.renderMirrors,undefined);
 game.p.x=-4.5;game.p.z=-120;game.startUTurn();assert.equal(game.phase,'uturn');game.tickUTurn(2.8);assert.equal(game.p.x,4.5);assert.equal(game.p.yaw,Math.PI);assert.equal(game.phase,'drive');
 game.cycleCam();assert.equal(store.data.settings.cam,'chase');game.cycleCam();assert.equal(store.data.settings.cam,'driver');
 game.traffic.clear();game.update(.016);
 // V119 removes the wheel UI; verify held arrow input reaches simulation.
 const {setControl,releaseAll:clear119}=await import('../src/core/controls.js');game.steer=0;setControl('left','test',true);game.update(.05);assert.ok(game.steer>0);clear119();game.steer=0;

 // Exercise the actual simulation step, not just the boost helper.
 const {input,releaseAll}=await import('../src/core/controls.js');
 game.reverseHeading=false;game.p.yaw=0;game.p.x=-4.5;game.p.z=0;game.p.speed=5;game.battery=75;game.traffic.clear();game.traffic.update=()=>{};
 input.gas=1;game.update(.05);const speedNormal=game.p.speed,drainNormal=75-game.battery;
 releaseAll();game.p.x=-4.5;game.p.z=0;game.p.yaw=0;game.p.speed=5;game.battery=75;input.turbo=1;game.update(.05);
 assert.ok(game.turboActive&&game.p.speed>speedNormal);assert.ok(75-game.battery>drainNormal*2.5);
 input.brake=1;game.update(.05);assert.equal(game.turboActive,false);releaseAll();
 const visual=game.updateVisual.bind(game);let visualCount=0,simCount=0;game.updateVisual=dt=>{visualCount++;visual(dt)};game.traffic.update=()=>{simCount++};const elapsed=game.elapsed;game.stepFrame(.095);assert.equal(visualCount,1);assert.equal(simCount,3);assert.ok(Math.abs(game.elapsed-elapsed-.095)<.00001);game.paused=true;const pausedAt=game.elapsed;game.stepFrame(.12);assert.equal(game.elapsed,pausedAt);assert.equal(visualCount,1);game.paused=false;game.updateVisual=visual;game.traffic.update=()=>{};
 game.battery=10;input.turbo=1;game.update(.05);assert.equal(game.turboActive,false);releaseAll();game.battery=75;
 game.cycleCam();assert.equal(game.$('h-instruments').hidden,false);game.cycleCam();assert.equal(game.$('h-instruments').hidden,true);

 const {LOCATIONS}=await import('../src/data/locations.js');game.reverseHeading=false;game.p.yaw=0;
 game.passengerRoute={destination:LOCATIONS[1],fare:200,startZ:0,meters:100,elapsed:20,expected:80,sat:100,startCollisions:game.collisions,startViolations:game.violations||0,startFines:game.fines};
 game.model.passenger.visible=true;game.p.x=-5.8;game.p.z=-104;game.p.speed=6;
 game.updatePassengerTrip(.05,true);assert.equal(game.phase,'dropoff');assert.equal(game.p.speed,0);assert.equal(paid,0);
 game.updatePassengerTrip(1.7);assert.equal(game.phase,'drive');assert.equal(game.passengerRoute,null);assert.equal(paid,250);
 game.updatePassengerTrip(2);assert.equal(payments,1);assert.equal(game.receipt.tip,30);assert.equal(game.receipt.net,225);assert.equal(game.receipt.deduction,25);game.updateHud();assert.match(game.$('h-receipt').textContent,/হাতে ৳225/);assert.ok(game.driverEnergy<96);
 // V89: next pickup is a live unused waiter, with real route; low-charge and
 // low-energy guidance take precedence without deleting the passenger.
 game.driverEnergy=85;game.battery=75;game.updateHud();
 assert(game.nextWaiter89);assert(!game.nextWaiter89.ref.used);assert.equal(game.routeCache.target,game.nextWaiter89.z);
 game.battery=19;game.updateHud();assert(game.charger68);assert.equal(game.routeCache.target,game.charger68.z);
 game.battery=75;game.driverEnergy=15;game.updateHud();
 const food=game.restLots78();assert(food.length);assert(food.some(l=>game.routeCache.target===l.z));game.driverEnergy=85;
 store.data.serviceDebt89=12;game.updateHud();assert.match(game.$('h-debt89').textContent,/৳12/);store.data.serviceDebt89=0;
 
 game.world.streetscape52.update(game.p.z,null,null);const lot=game.world.streetscape52.restLots58().find(v=>v.side===-1&&v.kind==='tea');assert.ok(lot);
 game.p.x=lot.bayX??-7.95;game.p.z=lot.z;game.p.speed=0;game.driverEnergy=60;const wallet=store.data.wallet;
 assert.ok(game.openRest58(lot));assert.equal(game.phase,'restmenu58');assert.ok(game.startRest58('tea'));assert.equal(game.phase,'resting58');
 const walk=game.rest58.walk;game.tickRest58(walk/2);game.updateCamera(.1,true);assert.ok(game.restWalker59.visible);assert.equal(game.model.driver.visible,false);assert.equal(game.cockpit.visible,false);
 assert.equal(store.data.wallet,wallet);assert.equal(game.driverEnergy,60);
 game.tickRest58(walk/2+1);assert.equal(game.rest58.stage,'eat');assert.equal(game.restWalker59.visible,false);
 game.tickRest58(5);assert.equal(game.rest58.stage,'return');assert.equal(game.driverEnergy,78);assert.equal(store.data.wallet,wallet-18);
 game.tickRest58(walk+.01);assert.equal(game.phase,'drive');game.updateCamera(.1,true);assert.ok(game.cockpit.visible);assert.equal(store.data.wallet,wallet-18);
 assert.ok(game.openRest58(lot));assert.ok(game.startRest58('tea'));game.tickRest58(.5);game.closeRest58();game.tickRest58(game.rest58.walk+.1);assert.equal(store.data.wallet,wallet-18);assert.equal(game.driverEnergy,78);assert.equal(game.phase,'drive');
 assert.ok(game.hudEl.innerHTML.includes('h-area'));assert.ok(game.junctionSignals59.length===6);
 assert.ok(!game.hudEl.innerHTML.includes('h-district'));
 const chunk=game.world.chunks[0],waiting=chunk.waiters[0],id=waiting.mesh.userData.identity;
 game.waiter={ref:waiting,chunk};game.dialog={km:1.5,destination:LOCATIONS[2],passenger:{name:'Test',trait:'normal'}};
 game.battery=10;game.confirmPassengerRide(100);assert.equal(game.phase,'drive');
 game.battery=75;input.gas=1;game.confirmPassengerRide(100);assert.equal(input.gas,0);
 assert.deepEqual(game.rideIdentity,id);assert.deepEqual(game.model.passenger.userData.identity,id);assert.equal(game.phase,'boarding');
 const seat=game.passengerSeat63.clone();game.updateVisual(.1);assert.ok(game.model.passenger.position.equals(seat));
 game.world.setParliament(-300);assert.equal(game.world.street46.parliamentZ,-300);game.world.setParliament(null);assert.equal(game.world.street46.parliament.visible,false);
 assert.equal(game.world.sidewalk76.surface.material.map.repeat.y,1);assert.ok(game.world.sidewalk76.surface.geometry.attributes.position.count>0);
 assert.ok(game.world.chunks.some(c=>c.group.getObjectByName('debdaru-tree')));
 // V67/68 actual drive integration: accept a positive-direction ride, zoom,
 // switch to reachable charge guidance and resume the original route.
 game.phase='drive';game.passengerRoute=null;game.boarder=null;game.p.x=7.85;game.p.z=0;game.p.yaw=Math.PI;game.reverseHeading=true;game.battery=75;
 game.dialog={km:1.5,destination:LOCATIONS[2],passenger:{name:'Reverse trip',trait:'normal'}};game.confirmPassengerRide(100);
 assert.equal(game.passengerRoute.target.direction,1);assert(game.passengerRoute.target.z>0);
 game.updateHud();assert(game.remaining68>0);const dest=game.passengerRoute.target.z;
 game.$('h-nav').onclick();assert.equal(game.localMap68,true);
 game.battery=3;game.updateHud();assert(game.charger68);assert.equal(game.routeCache.target,game.charger68.z);
 assert(game.remaining68>0);assert.equal(game.passengerRoute.target.z,dest);
 game.battery=25;game.updateHud();assert.equal(game.charger68,null);assert.equal(game.routeCache.target,dest);
 game.$('h-charge-nav87').onclick();assert.equal(game.chargeNav87,true);assert.equal(game.routeCache.target,game.charger68.z);game.$('h-charge-nav87').onclick();assert.equal(game.chargeNav87,false);assert.equal(game.routeCache.target,dest);
 // V244: touching an actual streamed passenger mark opens the fare
 // dialogue on the same scan, even at high speed; no service bay.
 const {curbSite243,manoeuvreClear243}=await import('../src/core/parking243.js');
 game.phase='drive';game.passengerRoute=null;game.boarder=null;game.model.passenger.visible=false;game.traffic.clear();
 const choices244=game.world.chunks.flatMap(c=>c.waiters.map(w=>({c,w}))).filter(({w})=>!w.used&&w.mesh.visible);
 const {w}=choices244[0],site244=curbSite243(w.pickupZ243,w.bay67,w.side);
 Object.assign(game.p,{x:site244.bayX,z:site244.z,yaw:site244.yaw,speed:11,flyover130:false});
 game.reverseHeading=w.side>0;game.scanPassengers(.016);
 assert(game.dialogOpen);assert.equal(game.phase,'drive');assert(!game.parking243);assert(!game.p.parked243);assert.equal(game.p.speed,0);
 assert.ok(game.dialog.distance>0);assert.ok(game.dialog.target);assert.equal(game.waiter.ref,w);assert.equal(game.pickupGlow.visible,false);
 game.closePassengerDialog(true);assert(w.used);assert(!game.dialogOpen);
 // V72 gameplay applies the same grip pose during steering.
 game.steer=.84;game.updateVisual(.016);
 for(let i=0;i<2;i++){
  const grip=game.model.steeringGrips[i].getWorldPosition(new THREE.Vector3());
  const hand=game.model.driver.userData.walkParts.hands72[i].getWorldPosition(new THREE.Vector3());
  assert.ok(grip.distanceTo(hand)<.012);
 }
 // V78 actual state: small impact wears the car without charging cash.
 const condition=game.condition;let charged=0;game.cb.onCollisionFine=n=>{charged+=n;return n;};game.hitCd=0;game.p.x=-4.5;game.p.speed=5;game.hit(5,'crash');assert.equal(charged,0);assert.ok(game.condition<condition);
 // Area state changes on a local-road journey and returns to the original area.
 const {localX65}=await import('../src/core/roadplay.js');game.phase='drive';game.passengerRoute=null;game.freeAreas78=null;game.freeAreaAnchor59=0;game.p.z=0;game.stepFreeArea78();const area=game.origin.id;
 game.p.z=-361;game.p.x=localX65(game.p.z);game.stepFreeArea78();assert.notEqual(game.origin.id,area);
 game.p.z=0;game.stepFreeArea78();assert.equal(game.origin.id,area);
 // V80 real workshop marker, service and cancellation integration.
 game.world.streetscape52.update(-45,null,null);const workshop=game.world.streetscape52.workshopLots80().find(v=>v.z===-45);assert.ok(workshop);
 game.p.x=workshop.bayX;game.p.z=workshop.z;game.p.speed=0;game.phase='drive';game.passengerRoute=null;game.dialogOpen=false;
 game.condition=store.data.condition=50;store.data.wallet=150;
 game.cb.onRepair80=(gain,start)=>store.repair80(gain,start);
 game.updateHud();assert.equal(game.$('h-repair-25').hidden,true);
 assert.ok(game.startRepair80(25));assert.equal(game.phase,'repair80');assert.ok(game.mechanic80.visible);
 game.tickRepair80(2);assert.equal(store.data.wallet,150);assert.equal(game.condition,50);
 const site=game.repair80.mechanicSite234,m=game.mechanic80;assert(site);m.updateMatrixWorld(true);
 const facing=m.getWorldDirection(new THREE.Vector3()).negate(),toward=new THREE.Vector3(site.wx-site.x,0,site.wz-site.z).normalize();assert(facing.dot(toward)>.999);
 assert(m.userData.walkParts.head.rotation.x<0);assert(m.userData.walkParts.arms.every(a=>a.rotation.x>0));
 assert.ok(game.cancelRepair80());assert.equal(store.data.wallet,150);assert.equal(game.condition,50);
 assert.ok(game.startRepair80(25));game.tickRepair80(10);assert.equal(store.data.wallet,75);assert.equal(game.condition,75);assert.equal(game.phase,'drive');assert.equal(game.mechanic80.visible,false);
 // Real service entry handlers must park BEFORE opening the service/meal.
 game.traffic.clear();game.world.nearbyPedestrians97=()=>[];
 const {fixedParking246}=await import("../src/core/serviceBay246.js");
 game.p.z=0;game.p.x=-9;game.world.update(0,0,game.weather,-9,game.p,[]);game.updateStations();
 const parkTicks=()=>{for(let i=0;i<400&&game.parking243;i++)game.tickParking243(.05);assert(!game.parking243);};
 const merge243=()=>{input.gas=1;game.tickParking243(.05);assert(game.parking243);parkTicks();assert(!game.p.parked243);releaseAll();};
 const approach243=sites=>{for(const l of sites){Object.assign(game.p,{x:l.bayX,z:l.z-l.side*2,yaw:l.yaw,speed:0,flyover130:false});if(fixedParking246(game.p,l,game.world.walkStatic136))return l;}return null;};
 const food243=approach243(game.restLots78().filter(l=>l.kind==='tea'||l.kind==='paan'||l.kind==='restaurant'||l.kind==='hotel'));assert(food243,'no food parking bay');game.driverEnergy=62;store.data.wallet=500;
 game.foodStops78.activeLots227=[food243];game.p.speed=8;game.scanServices244({...game.p,z:game.p.z-food243.side*7});assert.equal(game.phase,'drive');assert(!game.$('h-service-offer244').hidden);assert(game.chooseService244());assert.equal(game.phase,'servicemenu244');assert(!game.parking243);
 const item243=({tea:'tea',restaurant:'tea',paan:'paan',hotel:'rice'})[food243.kind];
 assert(game.acceptService244(item243));assert.equal(game.phase,'parking243');parkTicks();assert.equal(game.phase,'resting58');assert(game.p.parked243);assert.equal(game.p.z,food243.bay246.z);game.tickRest58(150);assert.equal(game.phase,'drive');assert(game.driverEnergy>62);assert(game.completion246);merge243();assert(!game.completion246);
 const fix243=approach243(game.workshopLots243());assert(fix243,'no workshop parking bay');game.condition=store.data.condition=29;store.data.wallet=500;game.workshopMarkers80.activeLots227=[fix243];game.foodStops78.activeLots227=[];game.p.speed=11;assert(game.scanServices244({...game.p,z:game.p.z-fix243.side*7}));assert.equal(game.phase,'servicemenu244');assert(!game.parking243);assert(game.acceptService244(25));assert.equal(game.phase,'parking243');parkTicks();assert.equal(game.phase,'repair80');assert(game.mechanic80.visible);game.tickRepair80(20);assert.equal(game.condition,54);assert(game.p.parked243);assert(game.completion246);merge243();
 const fuel243=approach243(game.chargeLots246());assert(fuel243,'no fuel parking bay');game.battery=29;game.workshopMarkers80.activeLots227=[];game.p.speed=11;assert(game.scanServices244({...game.p,z:game.p.z-fuel243.side*7}));assert.equal(game.phase,'servicemenu244');assert(!game.parking243);assert(game.acceptService244(54));assert.equal(game.phase,'parking243');parkTicks();assert.equal(game.phase,'charging');assert(game.chargeCable.visible);game.tickCharge(20);assert.equal(game.battery,54);assert(game.p.parked243);assert(game.completion246);merge243();
 // Cancelling the parking entry returns to the approach rather than teleporting.
 Object.assign(game.p,{x:fuel243.bayX,z:fuel243.z-fuel243.side*2,yaw:fuel243.yaw,speed:0});const start243={...game.p};
 assert(game.beginParking243(fuel243,'charge',()=>assert.fail('cancelled service opened')));game.tickParking243(.2);assert(game.cancelParking243());parkTicks();assert.equal(game.p.x,start243.x);assert.equal(game.p.z,start243.z);assert(!game.p.parked243);
 game.dispose();
 }finally{Object.assign(globalThis,prev);}
});
