import {BYPASS_X} from '../src/core/roadDimensions161.js';
import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';import {readFileSync} from 'node:fs';
import {roundLimit97,roundSpeed97,pedestrianContact97,steerScale97} from '../src/core/roadContact97.js';
import {ROUND_R,roundDistance,roundZ} from '../src/core/roundabout.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {roadAllowed} from '../src/core/network.js';
import {center} from '../src/core/roadplay.js';
import {worldPose,overlap} from '../src/core/physics50.js';
import {World} from '../src/game/world.js';
import {Traffic} from '../src/game/traffic.js';
import {fairFare} from '../src/game/negotiate.js';
test('roundabout approach slows, wider arc stays driveable, island remains blocked',()=>{
 assert.equal(ROUND_R,12.5);assert.equal(roundLimit97({x:BYPASS_X-6,z:-30}),5);assert.equal(roundLimit97({x:-4.5,z:-30}),Infinity);
 assert.ok(roundSpeed97(12,{x:BYPASS_X-6,z:-30},.1)<12);assert.equal(roundSpeed97(-2,{x:BYPASS_X-6,z:-30},.1),-2);assert.equal(steerScale97({speed:3}),1);assert.ok(steerScale97({speed:12})<1);
 for(let a=0;a<Math.PI*2;a+=.1){const z=-30+8.75*Math.sin(a),x=BYPASS_X+8.75*Math.cos(a);assert.ok(roadAllowed(z,x));}
 assert.ok(!roadAllowed(-30,BYPASS_X));assert.ok(advanceRoad({x:BYPASS_X,z:-35,yaw:Math.PI,speed:4},1).hit);
});
test('swept scenery-pedestrian contact stops vehicle, allows reversing out of existing overlap',()=>{
 const before={x:-4.5,z:2,yaw:0,speed:8},after={...before,z:-2},actor={id:'walker',x:center(0)-4.5,z:0};
 const h=pedestrianContact97(before,after,[actor]);assert.ok(h&&h.t>0&&h.t<1);assert.equal(h.person,'walker');
 assert.ok(!overlap(worldPose({...after,x:h.x,z:h.z,yaw:h.yaw}),{x:actor.x,z:actor.z,yaw:0,w:.72,l:.66}));
 const near={x:-4.5,z:0,yaw:0,speed:-1};assert.equal(pedestrianContact97(near,{...near,z:1},[actor]),null);
});
test('scene registry sees real local world position and excludes hidden walkers',()=>{
 const scene=new THREE.Scene(),root=new THREE.Group(),branch=new THREE.Group(),ped=new THREE.Group(),hidden=new THREE.Group();scene.add(root,branch);root.add(ped,hidden);branch.position.set(5,0,2);const p2=new THREE.Group();branch.add(p2);ped.position.set(-4.5,0,0);hidden.visible=false;
 const w={chunks:[{z:0,pedestrians:[{mesh:ped},{mesh:hidden}],waiters:[]}],street46:{chunks:[],branchWalks55:[{g:branch,people:[{a:p2}]}]}};
 const near=World.prototype.nearbyPedestrians97.call(w,{x:-4.5,z:0});assert.equal(near.length,1);assert.equal(near[0].id,ped);
});
test('actual traffic pedestrian remains after contact and player stops',()=>{
 const t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low'),e={type:'ped',kind:'ped',x:-4.5,z:0,w:.6,l:.6,mesh:new THREE.Group(),vx:0,speed:0};
 t.list=[e];const p={x:-4.5,z:-2,yaw:0,speed:8},before={...p,z:2};
 const hits=t.collide(p,before);assert.equal(hits[0].kind,'ped');assert.equal(p.speed,0);assert.equal(t.list[0],e);assert.equal(t.collide(p).length,0);
});
test('raised fare and responsive status placement in HUD flow',()=>{
 assert.equal(fairFare(1),65);assert.equal(fairFare(3),130);
 const source=readFileSync(new URL('../src/game/driveGame.js',import.meta.url),'utf8');assert.match(source,/id="h-debt89"[^]*?<\/span><\/div><div class="advanced-status" id="h-advanced"><\/div>/);
 const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');assert.match(css,/#hud \.hud-mid \.advanced-status\{position:static/);
});
