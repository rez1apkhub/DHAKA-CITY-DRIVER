import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {selectProfile187,applyProfile187,comfortPenalty187,tripGrace187} from '../src/core/passenger187.js';
import {cityRhythm188,rhythmCap188,rhythmPace188} from '../src/core/cityRhythm188.js';
import {blankService189,recordService189,regularOffer189,rank189,normalizeService189} from '../src/core/service189.js';
import {blankOwnership190,record190,validTravel190,addMileage190,markService190,serviceDue190,normalizeOwnership190} from '../src/core/ownership190.js';
import {blankPassport191,normalizePassport191,awardPassport191} from '../src/core/passport191.js';
import {Store} from '../src/core/state.js';
import {DISTRICTS163} from '../src/core/district163.js';
import {StreetLife169} from '../src/game/streetLife169.js';
import {serviceCard189,ownershipCard190,passportCard191} from '../src/ui/progression192.js';

test('V187 context creates different actual bargaining profiles and comfortable driving priorities',()=>{
 const commute=selectProfile187('commute',.01),market=selectProfile187('market',.01),family=selectProfile187('family',.01),night=selectProfile187('night',.01);
 assert.equal(commute.id,'commuter');assert.equal(market.id,'shopper');assert.equal(family.trait,'family');assert.equal(night.id,'evening');
 const student=applyProfile187({},selectProfile187('general',0),200,.5),office=applyProfile187({},commute,200,.5);
 assert(student.maxPay<office.maxPay);assert(student.offer<office.offer);
 assert(comfortPenalty187('elder',3)>comfortPenalty187('commuter',3));assert(tripGrace187('elder')>tripGrace187('commuter'));
 for(let i=0;i<100;i++){const p=applyProfile187({},selectProfile187('general',i/100),65,i/100);assert(p.offer<=p.maxPay&&p.offer>=20);}
});
test('V188 district/time rhythm varies with no increase to existing adaptive caps or emergency slowdown',()=>{
 assert.equal(cityRhythm188(-720,.5).id,'market');assert.equal(cityRhythm188(0,.3).id,'morning');assert.equal(cityRhythm188(0,.7).id,'evening');assert.equal(cityRhythm188(0,.98).id,'quiet');
 for(const d of DISTRICTS163)for(let i=0;i<24;i++){const e=cityRhythm188(d.z,i/24);for(const cap of [0,1,8,30,60])assert(rhythmCap188(cap,e)<=cap);assert.equal(rhythmPace188(e,'ambulance'),1);assert.equal(rhythmPace188(e,'police'),1);}
 assert(rhythmCap188(20,cityRhythm188(0,0))<20);
});
test('V189 clean local rides unlock bounded preferred fare requests, never grant standalone cash',()=>{
 const s=blankService189(),clean={origin:'shyamoli',sat:92,collisions:0,violations:0};
 assert.equal(regularOffer189(s,99,'shyamoli',500,.01).premium,0);
 for(let i=0;i<5;i++)recordService189(s,clean);
 assert.equal(rank189(s,85),'Trusted driver');assert.equal(regularOffer189(s,85,'shyamoli',500,.1).premium,25);
 assert.equal(regularOffer189(s,85,'uttara',500,.1).premium,0);assert.equal(regularOffer189(s,79,'shyamoli',500,.1).premium,0);
 assert.equal(regularOffer189(s,85,'shyamoli',500,.9).premium,0);
 recordService189(s,{...clean,violations:1});assert.equal(s.streak,0);assert.equal(s.clean,5);assert.equal(normalizeService189(s).best,5);
});
test('V190 mileage excludes invalid movement; routine wear bounded and service history isolated by vehicle',()=>{
 const d={career:{active:'rickshaw'},business160:{activeId:1},condition:100,ownership190:blankOwnership190()};
 assert.equal(validTravel190(0,.05),0);assert.equal(validTravel190(50,.05),0);assert.equal(validTravel190(.5,.05),.5);
 for(let i=0;i<12;i++)addMileage190(d,500);
 assert.equal(record190(d).meters,6000);assert(serviceDue190(record190(d)));assert(Math.abs(d.condition-97.9)<1e-8);
 markService190(d,7,100);assert.equal(record190(d).sinceService,0);assert.equal(record190(d).services,1);
 d.career.active='car';addMileage190(d,100);assert.equal(record190(d).meters,100);
 d.business160.activeId=2;assert.equal(record190(d).meters,0);
 d.condition=45.01;addMileage190(d,100);assert.equal(d.condition,45);
 d.condition=20;addMileage190(d,100);assert.equal(d.condition,20);
 assert.deepEqual(normalizeOwnership190({vehicles:{bad:{meters:2}}}),blankOwnership190());
});
test('V191 stamps grant only one-time modest XP and legacy progression remains intact',()=>{
 const d={explorer170:{stamps:DISTRICTS163.slice(0,5).map(x=>x.id)},career:{xp:100},wallet:500,passport191:blankPassport191()};
 assert.equal(awardPassport191(d,[{kind:'checkpoint'}]).length,0);
 assert.equal(awardPassport191(d,[{kind:'stamp'}])[0].xp,25);assert.equal(d.career.xp,125);assert.equal(d.wallet,500);
 assert.equal(awardPassport191(d,[{kind:'stamp'}]).length,0);
 assert.deepEqual(normalizePassport191(null,15,true).claimed,[5,15]);
});
test('V190/V191 Store repair and passport settlement persist without resetting existing wallet, rides or assets',()=>{
 const old=globalThis.localStorage;let raw=JSON.stringify({wallet:930,stats:{rides:16},career:{xp:450},condition:98,explorer170:{stamps:DISTRICTS163.slice(0,4).map(x=>x.id)}});
 globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>raw=v,removeItem(){}};
 try{
  const st=new Store(),d=st.data;assert.equal(d.stats.rides,16);assert.equal(d.wallet,930);
  st.mileage190(100);assert.equal(record190(d).meters,100);
  const r=st.repairGarage190();assert.equal(d.condition,100);assert.equal(d.wallet,930-r.cost);assert.equal(record190(d).services,1);
  d.explorer170.stamps.push(DISTRICTS163[4].id);st.passportProgress191(d.explorer170,[{kind:'stamp'}]);assert.equal(d.career.xp,475);
  st.passportProgress191(d.explorer170,[{kind:'stamp'}]);assert.equal(d.career.xp,475);
  st.recordService189({origin:'shyamoli',sat:100,collisions:0,violations:0});
  const again=new Store();assert.equal(again.data.service189.clean,1);assert.equal(record190(again.data).meters,100);assert.equal(again.data.career.xp,475);
  assert.match(serviceCard189(again.data),/Clean local rides/);assert.match(ownershipCard190(again.data),/0.10 km/);assert.match(passportCard191(again.data),/Unlocked/);
 }finally{globalThis.localStorage=old;}
});
test('V192 street-life texture reuse preserves 25 bounded batches and isolates sign glow in compact mask',()=>{
 const old=globalThis.document;const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 let a,b;
 try{
  a=new StreetLife169(new THREE.Scene(),true);b=new StreetLife169(new THREE.Scene(),true);
  const am=a.signs.get('tea').material,bm=b.signs.get('tea').material;
  assert.equal(am.map,bm.map);assert.equal(am.emissiveMap,bm.emissiveMap);assert.notEqual(am.map,am.emissiveMap);assert.equal(am.emissiveMap.image.width,128);assert.equal(am.emissiveMap.image.height,96);
  let n=0;a.root.traverse(o=>{if(o.isInstancedMesh)n++;});assert.equal(n,25);
  a.setNight170(.8);assert(am.emissiveIntensity>.5);a.dispose();a=null;assert.equal(bm.map.image.width,512);
 }finally{a?.dispose();b?.dispose();globalThis.document=old;}
});
test('V192 integrated local pickup, preferred request, ride settlement and mileage flush',async(t)=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window,localStorage:globalThis.localStorage};
 t.after(()=>Object.assign(globalThis,prev));
 const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(o,k)=>o[k]??(()=>{})});
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 const {DriveGame}=await import('../src/game/driveGame.js');
 const {byId}=await import('../src/data/locations.js');const st=new Store(),d=st.data;d.stats.reputation=90;
 for(let i=0;i<5;i++)st.recordService189({origin:'shyamoli',sat:95,collisions:0,violations:0});
 const cfg={kind:'free',title:'Free Ride',pickup:byId.shyamoli,diff:0,tod:.3,obj:[],mobile96:true,quality167:'low',scale167:.48};let settlements=0,profile;
 const g=new DriveGame(d,cfg,{toast(){},onMileage190:m=>st.mileage190(m),onFarePaid:(amount,dest,sat,collisions,violations,place,km,payment,service)=>{settlements++;profile=service;st.recordService189({...service,sat,collisions,violations});return {gross:amount,net:amount};}},el());
 try{
  g.traffic.update=()=>{};g.traffic.collide=()=>[];g.traffic.nearMiss=()=>[];g.world.nearbyPedestrians97=()=>[];
  g.p.speed=3;for(let i=0;i<4;i++)g.update(.025,false);g.flushMileage190();assert(record190(d).meters>0);
  g.phase='drive';g.dialogOpen=false;g.passengerRoute=null;
  const random=Math.random;Math.random=()=>.1;
  try{g.openRoadsidePassenger({bayX:g.p.x,worldZ:g.p.z});}finally{Math.random=random;}
  assert(g.dialog);assert.equal(g.dialog.profile187,'commuter');assert(g.dialog.regular);const fare=g.dialog.fair;
  g.confirmPassengerRide(fare);assert(g.passengerRoute.regular);assert.equal(g.passengerRoute.profile187,'commuter');
  g.phase='dropoff';g.phaseT=3;g.updatePassengerTrip(.05);assert.equal(settlements,1);assert.equal(profile.origin,'shyamoli');assert.equal(g.passengerRoute,null);
  g.updatePassengerTrip(.05);assert.equal(settlements,1);assert.equal(d.service189.premiumRides,1);
 }finally{g.dispose();}
});
