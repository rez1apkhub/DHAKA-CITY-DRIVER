import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildCabin218,fitCabin218,disposeCabin218} from '../src/game/cabin218.js';
import {QUICK_JOBS142,CITY_EVENTS144,contractConfig142} from '../src/core/career146.js';
import {DISPATCH150} from '../src/core/dispatch150.js';
import {business160,blankBusiness160,startExtra156,endExtra156,extraLock156,settleDay160,normalizeBusiness160,EXTRA_LIMIT,EVENT_LIMIT231} from '../src/core/business160.js';
import {eventStart200,eventLock200,eventComplete200,eventAbort200,eventPackage231,reward200,eventSession200} from '../src/core/event200.js';
import {contractsScreen146} from '../src/ui/contracts146.js';
import {fmtMoney} from '../src/core/util.js';
const fixture=()=>({career:{active:'cng',xp:2000},upgrades:{},stats:{reputation:90},settings:{language:'en'},wallet:1000,business160:{...blankBusiness160(),localToday:5}});

test('V231 portrait header projects visibly below the screen edge at mobile FOV and aspect; road center remains open',()=>{
 for(const tier of ['cng','car','rickshaw','premium']){
  const root=buildCabin218(tier),cam=new THREE.PerspectiveCamera(72,.5,.05,100),ray=new THREE.Raycaster();cam.add(root);root.visible=true;
  const wide=root.userData.cabinVariants231.wide,tall=root.userData.cabinVariants231.tall;
  const hit=(x,y)=>{ray.setFromCamera(new THREE.Vector2(x,y),cam);return ray.intersectObjects(root.children.slice(1)).length>0;};
  for(const a of [.36,.45,.56,.85,1.78,2.2,.48])for(const fov of [49,62,72,75]){
   cam.aspect=a;cam.fov=fov;cam.updateProjectionMatrix();fitCabin218(root,a,fov);cam.updateMatrixWorld(true);
   assert.equal(root.children.length,4);
   assert.equal(root.children[1].geometry,(a<1?tall:wide)[0]);
   assert.equal(root.children[2].geometry,(a<1?tall:wide)[1]);
   assert(hit(.22,.87),'headliner missing');
   assert(!hit(.20,.18),'center road obscured');
   if(a<1){assert(hit(.20,.62),'portrait header not visible low enough');assert(hit(.92,.30),'pillar missing');assert(!hit(.78,.30),'widened side visibility blocked');}
  }
  let disposed=0;for(const g of [...wide,...tall])g.addEventListener('dispose',()=>disposed++);
  disposeCabin218(root);assert.equal(disposed,6);assert.equal(root.parent,null);
 }
});

test('V231 attractive package and quoted totals equal all successful legs plus capped completion bonus',()=>{
 const d=fixture();
 assert.deepEqual(QUICK_JOBS142.map(j=>reward200(j,d)),[390,570,780]);
 assert.deepEqual(DISPATCH150.map(j=>reward200(j,d)),[1260,1440,1980,2400]);
 for(const q of CITY_EVENTS144){
  const d=fixture(),pack=eventPackage231(q,d);
  assert(pack.total>=1900&&pack.total<=4500);assert(pack.bonus>=200&&pack.bonus<=600);
  assert(eventStart200(d,q.id));assert(startExtra156(d));
  let paid=0;
  for(const [i,expected] of pack.amounts.entries()){
   const c=contractConfig142(q.id,d);assert.equal(c.reward,expected);
   const quote=eventPackage231(q,d);assert.equal(quote.total,pack.total);assert.equal(quote.earned,paid);
   paid+=c.reward;const r=eventComplete200(d,q.id,c.reward);paid+=r.bonus;
   if(i+1<pack.amounts.length){endExtra156(d);assert(extraLock156(d));assert(!eventLock200(d,q.id));assert(eventStart200(d,q.id));}
   else assert(r.done);
  }
  assert.equal(paid,pack.total);assert.equal(eventComplete200(d,q.id,5000).bonus,0);assert.equal(d.business160.extraToday,1);
  assert.match(eventLock200(d,q.id),/daily limit/);
 }
});

test('V231 premium event cap persists after abandonment and reload, while remaining shared slots require active cooldown',()=>{
 const d=fixture(),b=business160(d);b.localToday=4;assert.match(eventLock200(d,'event-night'),/1 more/);
 b.localToday=5;assert(eventStart200(d,'event-night'));assert(startExtra156(d));eventAbort200(d);endExtra156(d);
 const save=JSON.parse(JSON.stringify(d));normalizeBusiness160(save);
 assert.equal(save.business160.eventToday231,EVENT_LIMIT231);assert.match(eventLock200(save,'event-dawn'),/daily limit/);
 assert(!startExtra156(save));save.business160.seconds=600;assert(startExtra156(save));save.business160.seconds=1200;assert(startExtra156(save));assert.equal(save.business160.extraToday,EXTRA_LIMIT);
 assert(!startExtra156(save));settleDay160(save);assert.equal(save.business160.eventToday231,0);assert.match(eventLock200(save,'event-night'),/5 more/);
});

test('V231 active event crossing Game Day boundary keeps all legs and prevents two premium packages in the new day',()=>{
 const d=fixture(),q=CITY_EVENTS144.find(j=>j.id==='event-night');
 assert(eventStart200(d,q.id));assert(startExtra156(d));
 const first=contractConfig142(q.id,d);assert(!eventComplete200(d,q.id,first.reward).done);
 settleDay160(d);assert(eventSession200(d));assert.equal(eventLock200(d,q.id),'');
 assert(eventStart200(d,q.id));assert(!eventComplete200(d,q.id,contractConfig142(q.id,d).reward).done);
 assert(eventStart200(d,q.id));assert(eventComplete200(d,q.id,contractConfig142(q.id,d).reward).done);
 assert.match(eventLock200(d,'event-rain'),/daily limit/);
});

test('V231 live menu prominently displays full package, leg price, completion bonus and daily limit',()=>{
 const d=fixture(),html=contractsScreen146({d,p:{tab:'events'}}),q=CITY_EVENTS144.find(j=>j.id==='event-night'),pack=eventPackage231(q,d);
 assert(html.includes('FULL PACKAGE'));assert(html.includes('<strong>'+fmtMoney(pack.total)+'</strong>'));assert(html.includes('Ride 1: <b>'+fmtMoney(pack.amounts[0])+'</b>'));assert(html.includes('Finish bonus: <b>'+fmtMoney(pack.bonus)+'</b>'));assert(html.includes('City Event packages: 0/1'));
});
