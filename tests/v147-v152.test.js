import {reward200} from '../src/core/event200.js';
import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {wheelTravel147,brakeGlow147} from '../src/core/vehicle147.js';
import {CIVIC_LOTS148,civicVariant148,browse148} from '../src/core/street148.js';
import {lotVariant139} from '../src/game/neighborhood139.js';
import {Streetscape52,STREET_TYPES52} from '../src/game/city52.js';
import {groundLanes138} from '../src/core/flyover130.js';
import {preferredLane149,busTarget149} from '../src/core/traffic149.js';
import {DISPATCH150,dispatchLock150,progressDispatch150} from '../src/core/dispatch150.js';
import {contractConfig142} from '../src/core/career146.js';
import {Store} from '../src/core/state.js';
import {contractsScreen146} from '../src/ui/contracts146.js';
import {buildRickshaw} from '../src/game/rickshawModel.js';
import {DriveGame,evaluateObjectives} from '../src/game/driveGame.js';
import {WetRoad151} from '../src/game/wet151.js';
import {TrafficGrid137} from '../src/core/traffic137.js';
import {overlap} from '../src/core/physics50.js';
import {disposeTrees125} from '../src/game/optimization125.js';
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=1280;globalThis.innerHeight=720;
test('V147 directional wheel travel, no wheel spin at idle, reverse, braking lamps',()=>{
 assert.deepEqual(wheelTravel147(4,0,.5),{front:2,left:2,right:2});
 let q=wheelTravel147(4,1,.5);assert(q.left>q.right&&q.front>2);
 q=wheelTravel147(-4,-1,.5);assert(q.front<0&&q.left>q.right);
 assert.equal(wheelTravel147(0,1,.5).left,0);
 assert(brakeGlow147(5,3,false,.2)>brakeGlow147(5,5,false,.2));
 assert(brakeGlow147(0,0,true,.2)>brakeGlow147(0,0,false,.2));
});
test('V147 added accessories use saved state and brake caliper stays off rotating tire',()=>{
 const store=new Store(),m=buildRickshaw();
 assert.equal(m.caliper.parent,m.pivot);assert(m.tailMat147.isMeshStandardMaterial);
 store.data.custom.body='jade147';store.data.custom.acc.push('piping147','badges147');m.apply(store.data);
 assert.equal(m.mats.body.color.getHex(),0x168f80);assert(m.acc.piping147.visible&&m.acc.badges147.visible);
 store.data.custom.acc=[];m.apply(store.data);assert(!m.acc.piping147.visible&&!m.acc.badges147.visible);
 disposeTrees125([m.group]);
});
test('V148 added civic lots appear deterministically, keep original service locations and 72 slots',()=>{
 const found=new Set();
 for(let n=-200;n<=200;n++)for(const side of [-1,1]){const k=lotVariant139(n,side,false,STREET_TYPES52);assert(k>=0);found.add(STREET_TYPES52[k].kind);}
 for(const l of CIVIC_LOTS148)assert(found.has(l.kind),l.kind);
 for(const old of ['tea','hotel','paan','restaurant','workshop','market','home-brick'])assert(found.has(old),old);
 const scene=new THREE.Scene(),city=new Streetscape52(scene,'low');city.update(-720,null,null);
 assert.equal(city.lots.length,72);assert.equal(city.templates.length,33);assert(city.farTemplates.every(g=>g.getObjectByName('building-shell58')));
 city.dispose();assert.equal(scene.children.length,0);
 for(const r of ['queue','shopping','medicine','food'])for(let t=0;t<20;t++){const b=browse148(r,t,1);assert(Math.abs(b.z)<1&&b.walk>=0&&b.walk<1);}
});
const pFar={x:20,z:10000,speed:0,width:1.3,length:2.6};
const actor=(dir,kind,x,z)=>({dir,kind,x,z,speed:5,cruise:8,w:kind==='bus'?2.5:1.8,l:kind==='bus'?10:4.2,type:'veh',flyoverEnabled130:true});
test('V149 buses approach curb lane in either direction, respect blocker and skip if not safe',()=>{
 for(const dir of [-1,1]){
  const [inner,outer]=groundLanes138(dir),e=actor(dir,'bus',inner,-60-dir*50);
  assert.equal(preferredLane149(e,[e],pFar,70,50),outer);
  const b=actor(dir,'car',outer,e.z);assert.equal(preferredLane149(e,[e,b],pFar,70,50),null);
  assert.equal(preferredLane149(e,[e],pFar,10,50),null);
  e.z=-60-dir*.4;e.speed=.1;assert.equal(busTarget149(e,.1),Infinity);
  e.x=outer;assert.equal(busTarget149(e,.1),0);assert.equal(e.stopWait,5);
  assert.equal(busTarget149(e,5),0);assert.equal(busTarget149(e,.1),Infinity);
 }
});
test('V149 return after overtaking only when safe and distant from junction',()=>{
 const [inner,outer]=groundLanes138(-1),e=actor(-1,'car',inner,-90);
 assert.equal(preferredLane149(e,[e],pFar,60,40),outer);
 const blocker=actor(-1,'car',outer,-110);
 assert.equal(preferredLane149(e,[e,blocker],pFar,60,40),null);
 assert.equal(preferredLane149(e,[e],pFar,20,40),null);
});
test('V150 dispatch access gates, scaled payout, safe objectives and persistent once-only milestones',()=>{
 const d=new Store().data;assert.equal(DISPATCH150.length,4);
 assert(contractConfig142('dispatch-wholesale',d));assert.equal(contractConfig142('dispatch-vip',d),null);
 const html=contractsScreen146({d,p:{tab:'dispatch'}});assert.match(html,/Wholesale Express/);assert.match(html,/VIP Business Ride/);assert.match(html,/disabled/);
 d.career.xp=500;d.career.active='cng';d.stats.reputation=80;
 for(const j of DISPATCH150){const c=contractConfig142(j.id,d);assert(c&&c.dispatch150);assert.equal(c.reward,reward200(j,d));assert.equal(c.cargo142,!j.passenger);assert(evaluateObjectives(c.obj,{collisions:0,violations:0,sat:100}).every(x=>x.ok));assert(!evaluateObjectives(c.obj,{collisions:1,violations:0,sat:100}).every(x=>x.ok));if(j.passenger)assert(!evaluateObjectives(c.obj,{collisions:0,violations:0,sat:80}).every(x=>x.ok));}
 const a={};const bonuses=[];for(let i=0;i<18;i++)bonuses.push(progressDispatch150(a,100).bonus);
 assert.deepEqual(bonuses.filter(Boolean),[250,650,1300]);assert.equal(a.dispatch150.earned,1800);
 const store=new Store();store.data.wallet=500;assert.equal(store.finishDispatch150(0,'fail'),false);
 assert.equal(store.finishDispatch150(800,'Rail',true,96).net,800);assert.equal(store.data.dispatch150.done,1);assert.equal(store.data.stats.rides,1);assert.equal(store.data.career.xp,80);
});
test('V150 actual boarding-free passenger dispatch drives to main marker and settles once',()=>{
 const s=new Store();s.data.settings.quality='low';s.data.career.xp=100;s.data.stats.reputation=75;
 const cfg=contractConfig142('dispatch-rail',s.data);let settled=0,result=null,g;
 try{
  g=new DriveGame(s.data,cfg,{toast(){},onEnergy(){},onDriverEnergy(){},onFinish:r=>{settled++;result=r;},onFail:r=>{throw Error(r);}},el());
  assert.equal(g.phase,'drive');assert(g.model.passenger.visible);assert.equal(g.model.group.getObjectByName('delivery-cargo142'),undefined);
  g.traffic.clear();g.traffic.update=()=>{};g.p.x=-7.25;g.p.z=g.destination54.z;g.p.speed=0;
  for(let i=0;i<100&&!g.done;i++)g.update(.04);
  assert.equal(settled,1);assert.equal(result.payout,cfg.reward);assert(result.allOk);g.finish();assert.equal(settled,1);
 }finally{g?.dispose();}
});
test('V151 wet road uses one bounded instanced mesh, no clear-weather draw and releases resources',()=>{
 const scene=new THREE.Scene(),wet=new WetRoad151(scene);wet.update(0,0,0);assert(!wet.mesh.visible);
 wet.update(-20,.8,.1);assert(wet.mesh.visible&&wet.mesh.isInstancedMesh);assert(wet.mesh.count>0&&wet.mesh.count<=24);
 const ver=wet.mesh.instanceMatrix.version;wet.update(-21,.8,.1);assert.equal(wet.mesh.instanceMatrix.version,ver+1);const v=wet.mesh.instanceMatrix.version;wet.update(-22,.7,.1);assert.equal(wet.mesh.instanceMatrix.version,v);
 wet.update(-22,0,0);assert(!wet.mesh.visible);wet.dispose();assert.equal(scene.children.length,0);
});
test('V152 cached ranges retain exact live candidate order and removal across steps',()=>{
 const grid=new TrafficGrid137(),actors=Array.from({length:52},(_,i)=>({z:((i*71)%503)-250}));
 grid.rebuild(actors);
 for(let z=-200;z<=200;z+=7){assert.deepEqual([...grid.near(z,100)],actors.filter(a=>Math.abs(a.z-z)<=100));}
 grid.remove(actors[5]);actors[6].z+=.3;
 for(let z=-200;z<=200;z+=7){assert.deepEqual([...grid.near(z,100)],actors.filter((a,i)=>i!==5&&Math.abs(a.z-z)<=100));}
 grid.rebuild(actors.slice(0,2));assert.deepEqual([...grid.near(0,999)],actors.slice(0,2));
 assert(grid.rangePool152.length<=48);
});
function oldOverlap(a,b){
 if((a.y??0)+(a.h??2.6)<=(b.y??0)||(b.y??0)+(b.h??2.6)<=(a.y??0))return false;
 const axes=h=>[{x:Math.cos(h),z:-Math.sin(h)},{x:Math.sin(h),z:Math.cos(h)}],dot=(a,b)=>a.x*b.x+a.z*b.z;
 const aa=axes(a.yaw),bb=axes(b.yaw),d={x:a.x-b.x,z:a.z-b.z};
 for(const n of [...aa,...bb]){const ra=Math.abs(dot(n,aa[0]))*a.w/2+Math.abs(dot(n,aa[1]))*a.l/2,rb=Math.abs(dot(n,bb[0]))*b.w/2+Math.abs(dot(n,bb[1]))*b.l/2;if(Math.abs(dot(n,d))>=ra+rb)return false;}return true;
}
test('V152 scalar SAT matches previous collision geometry for 12,000 seeded rotated pairs',()=>{
 let seed=152;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<12000;i++){const a={x:r()*10,z:r()*10,y:r()*2,h:2.6,yaw:r()*6.3,w:.6+r()*2,l:.6+r()*9},b={x:r()*10,z:r()*10,y:r()*6,h:2.6,yaw:r()*6.3,w:.6+r()*2,l:.6+r()*9};assert.equal(overlap(a,b),oldOverlap(a,b));}
});
test('V149 actual traffic bus reaches outer stop lane, dwells, and continues in both directions',async()=>{
 const {Traffic}=await import('../src/game/traffic.js');
 for(const dir of [-1,1]){
  const [inner,outer]=groundLanes138(dir),t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');
  t.flyoverEnabled130=true;t.spawnVehicle=()=>false;t.spawnPed=()=>false;t.spawnObstacle=()=>false;
  const e={...actor(dir,'bus',inner,-60-dir*55),mesh:new THREE.Group(),wantTurn:false,speed:4,cruise:5};
  t.list.push(e);const p={...pFar,z:-60};let dwelled=false,continued=false;
  for(let i=0;i<1600;i++){t.update(.04,p);if(e.stopWait>0){assert(Math.abs(e.x-outer)<.65);dwelled=true;}if(dwelled&&(e.z+60)*dir>8){continued=true;break;}}
  assert(dwelled&&continued,'bus must dwell and continue dir='+dir+' z='+e.z+' x='+e.x);t.clear();
 }
});
