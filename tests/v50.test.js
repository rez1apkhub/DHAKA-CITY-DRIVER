import test from 'node:test';import assert from 'node:assert/strict';
import * as THREE from 'three';
import {worldPose,overlap,sweptImpact,relativeImpact,driveResponse,suspensionStep,simulationSteps57,smoothAngle57,mirrorPlan57,sweepZMayOverlap61,mirrorSize61} from '../src/core/physics50.js';
import {paintGeometry,RoadDetail50} from '../src/game/road50.js';
import {batchStaticChildren} from '../src/game/batching50.js';
import {updateTrafficLOD50} from '../src/game/trafficLOD50.js';
import {Traffic} from '../src/game/traffic.js';
import {center} from '../src/core/roadplay.js';
const pose=(x,z,yaw=0,w=1.2,l=2.6)=>({x,z,yaw,w,l});
test('swept world collision catches vehicles moving through each other at speed',()=>{
 const h=sweptImpact(pose(0,4),pose(0,-4),pose(0,-4),pose(0,4));
 assert.ok(h&&h.t>.2&&h.t<.5);assert.ok(h.safe<h.t);
 assert.equal(sweptImpact(pose(0,4),pose(0,-4),pose(3,-4),pose(3,4)),null);
});
test('rotated vehicle body respects world-space curved road and corners',()=>{
 const p={x:-4.5,z:85,yaw:.7,speed:5,width:1.3,length:2.6},a=worldPose(p);
 assert.equal(a.x,center(85)-4.5);
 assert.ok(overlap(pose(0,0,Math.PI/2,1.8,4),pose(1.7,0)));
 assert.ok(!overlap(pose(0,0,0,1.8,4),pose(2.0,0)));
 assert.ok(relativeImpact({...p,yaw:0,speed:20},{x:p.x,z:p.z,type:'veh',dir:1,speed:12})>31.9);
});
test('torque ramps smoothly, brake wins and reserve cuts acceleration',()=>{
 const cfg={speed:0,gas:true,brake:false,reverse:false,accel:11.2,brakeRate:20,maxSpeed:82/3.6,battery:80,dt:.05};
 const first=driveResponse(cfg);assert.ok(first.speed>0&&first.speed<.4);
 let v=first;for(let i=0;i<300;i++)v=driveResponse({...cfg,speed:v.speed,previousTorque:v.torque});assert.ok(v.speed>22&&v.speed<=cfg.maxSpeed);
 const b=driveResponse({...cfg,speed:10,brake:true,previousTorque:1});assert.equal(b.speed,9);
 assert.equal(driveResponse({...cfg,battery:0}).speed,0);
 const body=suspensionStep({},12,11,1,.05);assert.ok(body.roll<0&&body.pitch>0);assert.ok(Math.abs(body.roll)<.05);
});
test('road paint is streamed in three draw layers, world-anchored, finite and flush',()=>{
 const a=paintGeometry({x:center(0),z:0},'white'),b=paintGeometry({x:center(24),z:24},'white');
 const world=(g,z)=>{const p=g.attributes.position;return Array.from({length:p.count},(_,i)=>[Math.round((p.getX(i)+center(z))*1e3),Math.round(p.getY(i)*1e3),Math.round((p.getZ(i)+z)*1e3)].join(','));};
 const keys=new Set(world(a,0));assert.ok(world(b,24).filter(v=>keys.has(v)).length>100);
 const scene=new THREE.Scene(),r=new RoadDetail50(scene);r.update(0);assert.equal(r.root.children.length,3);assert.ok(r.layers.every(({m})=>m.geometry.attributes.position.count>0));r.update(48);assert.equal(r.snap,48);r.dispose();assert.equal(scene.children.length,0);
});
test('opaque static batching preserves transforms and excludes dynamic objects',()=>{
 const group=new THREE.Group(),geo=new THREE.BoxGeometry(),mat=new THREE.MeshStandardMaterial();
 const a=new THREE.Mesh(geo,mat),b=new THREE.Mesh(geo,mat),c=new THREE.Mesh(geo,mat);a.position.x=3;b.position.x=5;c.position.x=9;group.add(a,b,c);
 assert.equal(batchStaticChildren(group,new Set([c])),1);assert.equal(group.children.length,2);assert.ok(group.children.includes(c));
 const batch=group.children.find(x=>x.isInstancedMesh),m=new THREE.Matrix4();batch.getMatrixAt(1,m);assert.equal(m.elements[12],5);
});
test('distance vehicle LOD uses hysteresis and restores original visibility',()=>{
 const g=new THREE.Group();g.userData={w:1.8,l:4.2};const a=new THREE.Group(),b=new THREE.Group();b.visible=false;g.add(a,b);
 updateTrafficLOD50(g,'car',80,'medium');assert.equal(g.userData.far50,true);assert.equal(a.parent,null);assert.equal(b.parent,null);assert.ok(g.userData.proxy50.visible);
 updateTrafficLOD50(g,'car',60,'medium');assert.equal(g.userData.far50,true);updateTrafficLOD50(g,'car',40,'medium');assert.equal(a.visible,true);assert.equal(b.visible,false);assert.equal(a.parent,g);assert.equal(b.parent,g);assert.equal(g.userData.proxy50.parent,null);assert.equal(g.userData.proxy50.visible,false);
});
test('actual Traffic collision detects moving actor contact and parked non-contact',()=>{
 const t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');
 const p={x:-4.5,z:-2,yaw:0,speed:25,width:1.3,length:2.6},before={...p,z:2};
 const e={type:'veh',kind:'car',dir:1,x:-4.5,z:1,speed:12,w:1.8,l:4.2,mesh:new THREE.Group()};e.mesh.rotation.y=Math.PI;e.previous50=worldPose({...e,z:-4},true);t.list=[e];
 assert.equal(t.collide(p,before)[0].kind,'crash');
 const parked={x:-8,z:0,yaw:0,speed:0,width:1.3,length:2.6};e.x=-4.5;e.z=0;e.previous50=worldPose(e,true);assert.equal(t.collide(parked).length,0);
});
test('traffic model recycling is bounded and scene teardown clears retained instances',()=>{
 const scene=new THREE.Scene(),t=new Traffic(scene,{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');
 for(let i=0;i<4;i++){const mesh=new THREE.Group();scene.add(mesh);t.list.push({type:'veh',kind:'car',mesh});t.remove(0);}
 assert.equal(t.pool50.get('car').length,2);assert.equal(scene.children.length,0);t.clear();assert.equal(t.pool50.size,0);
});

test('V57 bounded simulation catch-up, invalid delta and wrapped camera yaw',()=>{
 const a=simulationSteps57(8);assert.equal(a.total,.12);assert.equal(a.n,4);assert.ok(a.dt<=1/30);
 assert.equal(simulationSteps57(NaN).total,0);assert.equal(simulationSteps57(-1).total,0);
 const b=simulationSteps57(.095);assert.equal(b.n,3);assert.ok(Math.abs(b.dt*b.n-.095)<1e-9);
 const yaw=smoothAngle57(Math.PI-.02,-Math.PI+.02,.2);assert.ok(yaw>Math.PI-.02&&yaw<Math.PI+.02);
});
test('V57 mirror cadence alternates, adapts to quality, resets on hidden',()=>{
 const a=mirrorPlan57(0,null,'low',1);assert.equal(a.index,0);
 assert.equal(mirrorPlan57(149,a.state,'low',1).index,null);
 const b=mirrorPlan57(150,a.state,'low',1);assert.equal(b.index,1);
 assert.equal(mirrorPlan57(300,b.state,'low',.7).index,null);
 const c=mirrorPlan57(400,b.state,'low',.7,false);assert.equal(c.index,null);assert.equal(mirrorPlan57(401,c.state,'low').index,0);
});
test('V57 rotation-only sweep detects mid-turn contact even with clear endpoints',()=>{
 const a=pose(0,0,0,1,4),b=pose(0,0,Math.PI,1,4),ob=pose(1.8,0,0,.5,.5);
 assert.equal(overlap(a,ob),false);assert.equal(overlap(b,ob),false);
 const h=sweptImpact(a,b,ob,ob);assert.ok(h&&h.t>0&&h.t<1);
});

test('V61 broad phase rejects distant traffic but never rejects swept collisions',()=>{
 assert.equal(sweepZMayOverlap61(pose(0,0),pose(0,2),100,110,1.8,4.2),false);
 assert.equal(sweepZMayOverlap61(pose(0,4),pose(0,-4),-4,4,1.8,4.2),true);
 let seed=921;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<1000;i++){
  const randomPose=()=>pose(r()*12-6,r()*40-20,r()*Math.PI*2,1+r()*2,1+r()*6);
  const a=randomPose(),b={...a,z:(r()-.5)*40,yaw:r()*6.28},c=randomPose(),d={...c,z:(r()-.5)*40,yaw:r()*6.28};
  if(sweptImpact(a,b,c,d))assert.ok(sweepZMayOverlap61(a,b,c.z,d.z,d.w,d.l));
 }
});
test('V61 mirror resolution uses hysteresis while retaining two live mirror passes',()=>{
 assert.equal(mirrorSize61('low',1,320),192);
 assert.equal(mirrorSize61('medium',.71,320),192);
 assert.equal(mirrorSize61('medium',.80,192),192);
 assert.equal(mirrorSize61('medium',.86,192),320);
 assert.equal(mirrorSize61('high',1,320),320);
});
test('V61 detached far vehicle detail is restored for disposal, even when pooled',()=>{
 const t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'medium');
 const g=new THREE.Group();g.userData={kind61:'car',w:1.8,l:4.2};
 const child=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),1);let disposed=0;
 child.addEventListener('dispose',()=>disposed++);g.add(child);
 updateTrafficLOD50(g,'car',100,'medium');assert.equal(child.parent,null);
 t.pool50.set('car',[g]);t.clear();assert.equal(disposed,1);
});
