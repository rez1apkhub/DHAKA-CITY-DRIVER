import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {normalizeOrientation134,viewportOrientation134,orientationBlocked134,applyOrientation134,showroomScene134,showroomFit134} from '../src/core/orientation134.js';
import {mobileResolution134,drivingFov134,MobileBudget134} from '../src/core/performance134.js';
import {mobileResolution120} from '../src/core/clarity120.js';
import {ActorCull129} from '../src/game/optimization129.js';
import {World} from '../src/game/world.js';
import {Store} from '../src/core/state.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('V134 portrait is default and saved landscape/auto work; desktop remains flexible',()=>{
 assert.equal(normalizeOrientation134(undefined),'portrait');assert.equal(normalizeOrientation134('broken'),'portrait');
 for(const preference of ['portrait','landscape','auto'])assert.equal(normalizeOrientation134(preference),preference);
 const base={mobile:true,width:390,height:844};
 assert(!orientationBlocked134({...base,preference:'portrait',type:'portrait-primary'}));
 assert(orientationBlocked134({...base,preference:'landscape',type:'portrait-primary'}));
 assert(orientationBlocked134({...base,preference:'portrait',type:'landscape-primary'}));
 assert(!orientationBlocked134({...base,preference:'auto',type:'landscape-primary'}));
 assert(!orientationBlocked134({...base,mobile:false,preference:'landscape'}));
 for(const type of ['landscape-primary','landscape-secondary',undefined])assert(!orientationBlocked134({mobile:true,width:844,height:390,type,preference:'landscape'}));
 assert.equal(viewportOrientation134(844,390),'landscape');assert.equal(viewportOrientation134(390,844),'portrait');
});
test('V134 existing progress survives and missing orientation migrates to portrait',()=>{
 const old=globalThis.localStorage;
 try{for(const pref of [undefined,'invalid','landscape','auto']){
  globalThis.localStorage={getItem:()=>JSON.stringify({wallet:1250,battery:74,settings:{orientation134:pref,quality:'high',cam:'driver'}}),setItem(){}};
  const store=new Store();assert.equal(store.data.wallet,1250);assert.equal(store.data.battery,74);assert.equal(store.data.settings.quality,'high');assert.equal(store.data.settings.cam,'driver');assert.equal(store.data.settings.orientation134,normalizeOrientation134(pref));
 }}finally{globalThis.localStorage=old;}
});
test('V134 native bridge and web lock both accept portrait, landscape and auto; denied API keeps fallback',async()=>{
 const logs=[],orientation={lock:async mode=>logs.push(mode),unlock:()=>logs.push('unlock')};
 const native={setOrientation:mode=>logs.push('native:'+mode)};
 for(const mode of ['portrait','landscape','auto'])assert(await applyOrientation134({mobile:true,installed:true,orientation,preference:mode}));
 for(const mode of ['portrait','landscape','auto'])assert(await applyOrientation134({mobile:true,installed:false,native,preference:mode}));
 assert.deepEqual(logs,['portrait','landscape','unlock','native:portrait','native:landscape','native:auto']);
 assert.equal(await applyOrientation134({mobile:true,installed:false,orientation,preference:'portrait'}),false);
 assert.equal(await applyOrientation134({mobile:true,installed:true,orientation:{lock:async()=>{throw Error('denied')}},preference:'landscape'}),false);
 assert.equal(await applyOrientation134({mobile:false,installed:true,orientation,preference:'landscape'}),false);
 assert.match(read('src/main.js'),/orientation134-auto.*addEventListener/);assert.match(read('src/main.js'),/orientation134-use.*addEventListener/);
 assert.match(read('src/ui/screens.js'),/data-change="setOrientation134"/);assert.match(read('src/ui/screens.js'),/data-act="fullscreen134"/);
 assert.match(read('android/app/src/main/java/com/dhakatraffic/game/MainActivity.java'),/SCREEN_ORIENTATION_SENSOR_LANDSCAPE/);
});
test('V134 portrait and landscape budgets substantially reduce medium framebuffer pixels without shrinking the HUD',()=>{
 const opts={width:844,height:390,dpr:2.5,quality:'medium',maxTexture:4096};
 const old=mobileResolution120({...opts,pixelScale:.9});
 const landscape=mobileResolution134({...opts,landscape:true}),portrait=mobileResolution134({...opts,width:390,height:844,landscape:false});
 assert(landscape*landscape/old**2<.54);assert(portrait*portrait/old**2<.70);assert(landscape<portrait);
 assert(mobileResolution134({...opts,landscape:true,pixelScale:.01})>=.9);
 for(const quality of ['low','medium','high'])for(const landscape of [false,true]){
  const width=2400,height=1800,r=mobileResolution134({width,height,dpr:3,quality,landscape,maxTexture:1800});
  assert(width*r<=1800+.001);assert(height*r<=1800+.001);assert(width*height*r*r<=(landscape?1100000:1550000)+.01);
 }
 const ultra={...opts,quality:'ultra',pixelScale:.95};assert.equal(mobileResolution134(ultra),mobileResolution120(ultra));
});
test('V134 landscape frustum narrows but keeps portrait, desktop and Ultra FOV unchanged',()=>{
 const wide=844/390,p=390/844;
 for(const base of [60,69,72,74]){
  assert.equal(drivingFov134(base,p,true,'medium'),base);
  assert.equal(drivingFov134(base,wide,false,'medium'),base);
  assert.equal(drivingFov134(base,wide,true,'ultra'),base);
  const f=drivingFov134(base,wide,true,'medium');assert(f<base&&f>=42);
  const h=2*Math.atan(wide*Math.tan(f*Math.PI/360))*180/Math.PI;assert(h<=92.5);
 }
 assert(drivingFov134(72,wide,true,'medium',true)>=49);
});
test('V134 budget absorbs isolated stalls first, responds to sustained lag and gradually recovers',()=>{
 const g=new MobileBudget134('medium',true),initial=g.scale;
 assert.equal(g.pixelScale,1);assert.equal(g.sample(300,4,33),false);assert.equal(g.scale,initial);
 for(let i=0;i<300;i++)g.sample(65,18,33);
 assert(g.scale<=.58);assert(g.pixelScale<1&&g.pixelScale>=.9);
 for(let i=0;i<1200;i++)g.sample(33,8,33);
 assert.equal(g.pixelScale,1);assert(g.scale<=.82);
 g.reset('medium',false);assert.equal(g.scale,.74);assert.equal(g.pixelScale,1);
});
test('V134 wide showroom camera centers the vehicle left, opaque menus do not run live showroom',()=>{
 for(const screen of ['menu','garage']){
  const f=showroomFit134(844,390,screen);assert.equal(f.offsetX,844*.27);assert(f.distance>=8.2);
  const p=showroomFit134(390,844,screen);assert.equal(p.offsetX,0);
 }
 for(const name of ['settings','map','missions','profile','wallet','rules'])assert(!showroomScene134(name));
 assert(showroomScene134('menu'));assert(showroomScene134('garage'));
 assert.match(read('src/main.js'),/engine.idle=name==='map'\|\|\(!this.game&&!showroomScene134\(name\)\)/);
 assert.match(read('src/style.css'),/\.garage \.gpanel\{width:54%/);
});
test('V134 recycled lot culling uses its current immutable building bound, not the previous variant; restores even on errors',()=>{
 const scene=new THREE.Scene(),slot=new THREE.Group(),small=new THREE.Group(),big=new THREE.Group();
 small.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial()));
 big.add(new THREE.Mesh(new THREE.BoxGeometry(160,1,1),new THREE.MeshBasicMaterial()));
 scene.add(slot);slot.position.x=50;slot.add(small);
 const cam=new THREE.PerspectiveCamera(50,1,.1,100);cam.position.z=10;cam.lookAt(0,0,0);
 const c=new ActorCull129();c.begin(cam);assert(c.hide(slot,small));assert(!slot.visible);c.restore();assert(slot.visible);
 slot.remove(small);slot.add(big);c.begin(cam);assert.equal(c.hide(slot,big),false);assert(slot.visible);
 slot.remove(big);slot.add(small);
 const fake={mobile96:true,quality:'medium',chunks:[],streetscape52:{lots:[{slot,building:small}]},street46:{chunks:[],branchWalks55:[]},withMobileRender126:(z,f)=>f()};
 assert.throws(()=>World.prototype.withMobileRender129.call(fake,0,cam,null,()=>{assert(!slot.visible);throw Error('render');}),/render/);assert(slot.visible);
 fake.quality='ultra';World.prototype.withMobileRender129.call(fake,0,cam,null,()=>assert(slot.visible));
});
