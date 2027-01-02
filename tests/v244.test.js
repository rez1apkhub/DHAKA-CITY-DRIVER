import test from 'node:test';import assert from 'node:assert/strict';
import {curbSite243} from '../src/core/parking243.js';
import {center,localX65} from '../src/core/roadplay.js';
import {ribbon244} from '../src/game/marker244.js';
import {MARKER_LENGTH244,markerX244,contact244,servicePolicy244} from '../src/core/marker244.js';
test('V244 every marker vertex remains within its road on sampled curves, both sides and all roads',()=>{
 for(const type of ['main','parallel','local'])for(const side of [-1,1])for(let z=-530;z<=530;z+=17){
  const site=curbSite243(z,type==='main'?0:type==='parallel'?-82:localX65(z),side);
  for(const kind of Object.keys(MARKER_LENGTH244)){
   const g=ribbon244(site,MARKER_LENGTH244[kind]),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const q=z+p.getZ(i),x=center(z)+site.bayX+p.getX(i)-center(q);
    const mid=site.road==='local'?localX65(q):site.mid;
    assert(Math.abs(x-mid)<site.half-.5+1e-4);
    assert(Math.abs(x-markerX244(site,q))<=.901);
   }g.dispose();
  }
 }
});
test('V244 exact boundary and fast swept touch with no wrong-layer activation',()=>{
 const site=curbSite243(123,-9,-1),p={x:site.bayX,z:135,speed:30,width:1.35,length:2.6};
 for(const kind of Object.keys(MARKER_LENGTH244)){assert(contact244(p,{...p,z:110},site,kind));assert(!contact244({...p,x:site.bayX+3},{...p,x:site.bayX+3,z:110},site,kind));}
 assert.equal(servicePolicy244(29.999),'auto');assert.equal(servicePolicy244(30),'offer');
});
test('V244 AI aborts a blocked lane request without stopping in an otherwise clear forward lane',async()=>{
 const THREE=await import('three'),{Traffic}=await import('../src/game/traffic.js');
 for(const kind of ['car','erickshaw','bike','bicycle']){
  const t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0,speedMul:1},'low');t.flyoverEnabled130=true;
  const e={type:'veh',kind,x:-9.05,z:0,dir:-1,w:kind==='car'?1.8:1,l:kind==='car'?4.2:2,speed:0,cruise:6,laneTarget:-6.15,laneOrigin:-9.05,wantTurn:false,mesh:new THREE.Group()};
  const behind={...e,kind:'car',x:-6.15,z:4,w:1.8,l:4.2,laneTarget:null,speed:0,cruise:0,mesh:new THREE.Group()};
  t.list.push(e,behind);const p={x:-9.05,z:6,yaw:0,width:1.35,length:2.6,speed:0};
  t.update(.05,p);assert.equal(e.laneTarget,null,kind);assert(e.speed>0,kind);assert(e.z<0,kind);t.clear();
 }
});
test('V244 service scan for all three types offers at 30 or above; auto below 30; latch until exit',async()=>{
 const {DriveGame}=await import('../src/game/driveGame.js');
 const scan=DriveGame.prototype.scanServices244,site=curbSite243(50,-9,-1);
 for(const kind of ['food','repair','charge'])for(const level of [29.9,30,65]){
  let opened=0,offers=0;
  const p={x:site.bayX,z:50,speed:11,width:1.3,length:2.6};
  const g={p,elapsed:10,serviceSites244:()=>[[kind,[site]]],serviceLevel244:()=>level,openServiceMenu244(k,l){assert.equal(k,kind);assert.equal(l,site);opened++;return true;},updateServiceOffer244(){offers++;}};
  g.scanServices244=scan;
  assert.equal(scan.call(g,{...p,z:62}),level<30);
  assert.equal(opened,level<30?1:0);assert.equal(offers,level<30?0:1);
  assert(!scan.call(g,p));assert.equal(opened,level<30?1:0);
  p.z=65;assert(!scan.call(g,p));p.z=50;assert.equal(scan.call(g,{...p,z:62}),level<30);
  assert.equal(opened,level<30?2:0);
 }
});
