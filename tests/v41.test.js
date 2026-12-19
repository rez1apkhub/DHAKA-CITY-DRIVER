import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {chargingReady,chargeQuote,stationsNear,stationAt,canPickup} from '../src/core/charging41.js';
import {buyVehicle,vehicleTier,careerXP} from '../src/core/career41.js';
import {buildCockpit41,drawDashboard41} from '../src/game/cockpit41.js';
import {vehicleStats} from '../src/data/vehicleData.js';
import {junctionAt} from '../src/core/junctions.js';
test('charging reserve, cash-capped quote, duration and station geometry',()=>{assert.equal(canPickup(10),false);assert.equal(canPickup(10.01),true);assert.deepEqual(chargeQuote(40,100,15),{gain:15,cost:15,target:55,seconds:4.5});assert.equal(chargeQuote(98.8,100,10).cost,2);assert.ok(chargingReady({x:-7.85,z:-30,speed:0},-30));assert.ok(!chargingReady({x:-4.5,z:-30,speed:0},-30));for(const z of stationsNear(0,1000)){assert.ok(Math.abs(z-junctionAt(z).z)>=30);assert.equal(stationAt(z),z);}});
test('career purchase requires XP and funds, re-selection free',()=>{const d={wallet:60000,career:{xp:100,owned:['rickshaw'],active:'rickshaw'}};assert.equal(buyVehicle(d,'cng'),false);d.career.xp=3000;assert.ok(buyVehicle(d,'car'));assert.equal(d.wallet,10000);assert.equal(d.career.active,'car');assert.ok(buyVehicle(d,'rickshaw'));assert.ok(buyVehicle(d,'car'));assert.equal(d.wallet,10000);assert.equal(vehicleTier('car').speed,80);assert.ok(careerXP(100,0,0)>careerXP(50,2,1));});
test('50–65 km/h upgrade range',()=>{const up={speed:0,motor:0,brake:0,steering:0,battery:0,suspension:0};assert.equal(Math.round(vehicleStats(up).maxSpeed*3.6),50);up.speed=5;assert.equal(Math.round(vehicleStats(up).maxSpeed*3.6),65);});
test('actual cockpit Three.js geometry and dual independent render targets; simulated Canvas only',()=>{const prev=globalThis.document;const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{})});globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};try{const g=buildCockpit41();assert.ok(g instanceof THREE.Group);const m=g.userData.mirrors;assert.equal(m.length,2);assert.notEqual(m[0].target,m[1].target);assert.ok(m.every(v=>v.camera instanceof THREE.PerspectiveCamera&&v.target.texture.repeat.x===-1));drawDashboard41(g,42,68,1,true);assert.equal(g.userData.dash.last,'42,68,1,true,D');m.forEach(v=>v.target.dispose());}finally{globalThis.document=prev;}});
test('DriveGame scene construction, charging, mirrors, U-turn and camera cycle integration (mock DOM and renderer)',async()=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window};
 const grad={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*12}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
 function el(){const children=new Map();return {style:{},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=1280;globalThis.innerHeight=720;
 try{
 const {DriveGame}=await import('../src/game/driveGame.js');const {store}=await import('../src/core/state.js');store.reset();store.data.settings.cam='driver';store.data.settings.quality='low';store.data.battery=50;
 let cash=200,save=50;const game=new DriveGame(store.data,{kind:'free',tod:.5,diff:0},{onCharge:n=>{cash-=n;return true;},onEnergy:n=>{save=n;},toast(){},onPedestrianHit:()=>({name:'Minor',paid:0,debt:0,fine:50}),onFail:()=>{throw Error('unexpected failure');}},el());
 assert.equal(game.cockpit.visible,true);game.traffic.clear();game.p.x=-7.85;game.p.z=-30;game.startCharge(75);assert.equal(game.phase,'charging');assert.equal(cash,175);game.tickCharge(7.5);assert.equal(game.battery,75);assert.equal(save,75);
 const renders=[];const r={getRenderTarget:()=>null,setRenderTarget:t=>{renders.push(t);},render:()=>{assert.equal(game.cockpit.visible,false);}};game.renderMirrors(r,1000);assert.equal(renders.length,3);assert.equal(renders[2],null);assert.equal(game.cockpit.visible,true);
 game.p.x=-4.5;game.p.z=-120;game.startUTurn();assert.equal(game.phase,'uturn');game.tickUTurn(2.8);assert.equal(game.p.x,4.5);assert.equal(game.p.yaw,Math.PI);assert.equal(game.phase,'drive');
 game.cycleCam();assert.equal(store.data.settings.cam,'chase');game.cycleCam();assert.equal(store.data.settings.cam,'far');game.cycleCam();assert.equal(store.data.settings.cam,'driver');
 game.traffic.clear();game.update(.016);game.dispose();
 }finally{Object.assign(globalThis,prev);}
});
