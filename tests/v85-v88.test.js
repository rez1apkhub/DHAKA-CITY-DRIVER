import test from 'node:test';
import assert from 'node:assert/strict';
import {tripCharge85,tripFits85,chooseTrip85,chargerMode85,canPickup} from '../src/core/charging41.js';
import {spawnTraffic86,crossingEntry86,trafficCull86} from '../src/core/traffic49.js';
import {signalViolation,dhakaDay} from '../src/core/safetyCareer.js';
import {reroute87,routeEta87} from '../src/core/smartNav.js';
import {Store} from '../src/core/state.js';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('V85 trip energy rises with distance and load, and preserves the 10% pickup rule',()=>{
 assert.ok(tripCharge85(500)>tripCharge85(250));
 assert.ok(tripCharge85(500,1,true)>tripCharge85(500,1,false));
 assert.ok(tripCharge85(500,.6)<tripCharge85(500,1));
 assert.equal(canPickup(10),false);assert.equal(canPickup(10.01),true);
 assert.ok(tripFits85(35,280));assert.equal(tripFits85(11,1500),false);
});
test('V85 low battery selects feasible shorter trip, fallback still allows player to decide',()=>{
 const short={id:'short',distance:280},long={id:'long',distance:1500};
 assert.equal(chooseTrip85([long,short],11,1,()=>0),short);
 assert.equal(chooseTrip85([long,short],11,1,()=>.99),short);
 assert.equal(chooseTrip85([long,short],2,1,()=>0),short);
 assert.equal(chooseTrip85([long,short],100,1,()=>0),long);
 assert.equal(chooseTrip85([],100),null);
});
test('V85 occupied vehicle can finish close destination before charging; empty and distant divert',()=>{
 assert.equal(chargerMode85({battery:8,distance:50}),false);
 assert.equal(chargerMode85({battery:8,distance:500}),true);
 assert.equal(chargerMode85({battery:8,distance:null}),true);
 assert.equal(chargerMode85({battery:60,distance:50,requested:true}),true);
 assert.equal(chargerMode85({battery:60,distance:500}),false);
});
test('V86 new traffic spawns ahead and behind in either direction',()=>{
 assert.ok(spawnTraffic86(0,0,false,false,()=>.8).z<0);
 const rev=spawnTraffic86(0,Math.PI,false,false,()=>.8);assert.ok(rev.z>0);assert.equal(rev.dir,1);
 const behind=spawnTraffic86(0,Math.PI,true,false,()=>.8);assert.ok(behind.z<0);assert.equal(behind.dir,1);
 assert.equal(trafficCull86({z:-180,dir:-1},{z:0}),false);
 assert.equal(trafficCull86({z:320,dir:1},{z:0}),true);
});
test('V86 pedestrian entry only if enough red phase remains',()=>{
 // Junction zero avoids per-junction offset.
 assert.equal(crossingEntry86(12,0,1.2),false);
 assert.equal(crossingEntry86(22,0,1.2),true);
 assert.equal(crossingEntry86(42,0,1.2),false);
 assert.equal(crossingEntry86(22,0,.1),false);
});
test('V86 opposite direction red-light crossing obeys same rule without punishing wrong lane reversal',()=>{
 const a={x:4.5,z:-130,speed:3},b={...a,z:-128};
 assert.equal(signalViolation(a,b,35),-120);assert.equal(signalViolation(a,b,10),null);
 assert.equal(signalViolation({...a,x:-4.5},{...b,x:-4.5},35),null);
 assert.equal(signalViolation({...a,z:-132},{...b,z:-131},35),null);
});
test('V87 route cache is not rebuilt every HUD tick, but handles target and genuine deviation',()=>{
 const p={x:-6.5,z:0},c={target:-400,targetX:-7.4,z:0,x:-6.5,t:10,route:{cost:410}};
 assert.equal(reroute87(c,p,-400,-7.4,10.1,{error:0}),false);
 assert.equal(reroute87(c,p,-400,-7.4,10.2,{error:8}),false);
 assert.equal(reroute87(c,p,-400,-7.4,10.8,{error:8}),true);
 assert.equal(reroute87(c,p,-500,-7.4,10.1,{error:0}),true);
 assert.equal(reroute87(c,p,-400,-7.4,15.1,{error:0}),true);
 assert.equal(reroute87({...c,route:{cost:Infinity}},p,-400,-7.4,10.1,null),false);
 assert.equal(reroute87({...c,route:{cost:Infinity}},p,-400,-7.4,11.1,null),true);
 assert.equal(routeEta87(400),50);assert.equal(routeEta87(400,460),60);assert.equal(routeEta87(Infinity),null);
});
test('V88 gross/net breakdown matches all actual cash movements and Dhaka day',()=>{
 const old=globalThis.localStorage, map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 try{
 const s=new Store();s.data.wallet=0;s.data.medical.debt=5;s.data.medical.trafficDebt=20;s.data.recovery84.debt=25;
 const r=s.earn(100,'ride');assert.deepEqual(r,{gross:100,medical:5,traffic:10,recovery:25,net:60});assert.equal(s.data.wallet,60);assert.equal(s.todayIncome(),100);assert.equal(s.data.daily[dhakaDay()],100);
 assert.equal(s.earn(NaN,'invalid'),undefined);assert.equal(s.data.wallet,60);
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});
test('V85–V88 gameplay wiring uses live estimates, charger switch, receipt and shared resources',()=>{
 const s=read('src/game/driveGame.js'),t=read('src/game/traffic.js');
 assert.match(s,/this.dialog=\{destination,km,target,distance/);assert.match(s,/id="h-charge-nav87"/);
 assert.match(s,/chargerMode85\(\{battery:this.battery/);assert.match(s,/Object.assign\(this.receipt,\{net:receipt88.net/);assert.match(s,/stationResources88\?\.forEach/);
 assert.match(t,/spawnTraffic86\(pz,heading/);assert.match(t,/e.crossed86=true/);
 assert.match(read('src/main.js'),/return breakdown/);
});

import {serviceDebt89,totalDebt89,chargeQuote89,foodQuote89} from '../src/core/state.js';
import {bridgeClear89,bridgeSite89,roadBands76} from '../src/core/sidewalk76.js';
import {signalHUD89,coordinatedPhase} from '../src/core/trafficNetwork.js';
import {resolution89} from '../src/core/render75.js';
import {REST_MENU58} from '../src/core/streetLife.js';
test('V89 low battery credit, partial refund and repayment never create cash',()=>{
 const old=globalThis.localStorage;globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 try{const s=new Store();s.data.wallet=0;s.data.battery=8;
 const q=chargeQuote89(s.data,8,100);assert.equal(q.target,35);assert.equal(q.cost,27);
 assert(s.beginCharge63(q.cost,8));assert.equal(serviceDebt89(s.data),27);assert.equal(s.finishCharge63(18),0);assert.equal(serviceDebt89(s.data),10);assert.equal(s.data.wallet,0);
 s.data.medical.trafficDebt=5;const r=s.earn(40,'ride');assert.equal(r.service,10);assert.equal(r.traffic,5);assert.equal(r.net,25);assert.equal(totalDebt89(s.data),0);
 assert.equal(chargeQuote89({...s.data,wallet:0},30,100).gain,0);
 }finally{globalThis.localStorage=old;}
});
test('V89 food credit at critical stamina only, no negative wallet',()=>{
 const s=new Store();s.data.wallet=0;s.data.driverEnergy=12;const m=REST_MENU58[0];
 assert(foodQuote89(s.data,m.id,12,m.kinds[0]));assert.equal(foodQuote89(s.data,m.id,30,m.kinds[0]),null);
 const q=s.buyRest58(m.id,m.kinds[0],12);assert.equal(q.borrowed,m.cost);assert.equal(s.data.wallet,0);assert.equal(serviceDebt89(s.data),m.cost);
});
test('V89 overbridge candidate sites exclude road apertures and stairs remain at least 0.9m outside lanes',()=>{
 for(let z=-1200;z<=1200;z+=37){const site=bridgeSite89(z);assert.notEqual(site,null);assert(bridgeClear89(site));for(let d=-12;d<=12;d+=.5)for(const side of [-1,1])assert(!roadBands76(site+d).some(([l,r])=>l<side*13+1.1&&r>side*13-1.1));}
});
test('V89 signal indicator follows coordinated phase and direction',()=>{
 for(let t=0;t<44;t++){const s=signalHUD89({x:-4,z:-50,yaw:0,speed:5},t);assert.equal(s.junction,-120);assert.equal(s.phase,coordinatedPhase(t,-120));}
 assert.equal(signalHUD89({x:-29,z:-50,yaw:0},0),null);
 assert.equal(signalHUD89({x:4,z:-180,yaw:Math.PI},0).junction,-120);
});
test('V89 resolution budget raises clarity within texture and area bounds',()=>{
 assert.equal(resolution89({width:1280,height:720,desktop:true}),1.5);
 assert(resolution89({width:1920,height:1080,desktop:true,scale:.6})<1.5);
 assert(resolution89({width:3840,height:2160,desktop:true,quality:'ultra'})**2*3840*2160<=7000000.01);
});

// V90 official brand: approved artwork, install identity, and native/web labels.
test('V97 DCD name and PWA identity stay compatible with existing installs',()=>{
 const manifest=JSON.parse(read('public/manifest.webmanifest'));
 assert.equal(manifest.name,'DHAKA CITY RIDER');
 assert.equal(manifest.short_name,'DHAKA CITY RIDER');
 for(const k of ['id','scope','start_url'])assert.equal(manifest[k],'./');
 assert.match(read('index.html'),/<title>DHAKA CITY RIDER — V244<\/title>/);
 assert.match(read('src/ui/screens.js'),/DHAKA CITY RIDER/);
 assert.match(read('src/core/state.js'),/dhaka-traffic-save-v1/);
 assert.match(read('public/sw.js'),/prefix\+'v244'/);
 assert.match(read('public/sw.js'),/dhaka-traffic:/);
});
test('V97 approved squircle artwork and web icon dimensions',async()=>{
 const {createHash}=await import('node:crypto');
 const bytes=p=>readFileSync(new URL('../'+p,import.meta.url));
 assert.equal(createHash('sha256').update(bytes('scripts/icon-source.png')).digest('hex'),'6496543ac63936612f74fcd2a73dc3e42772bfe84a076d33c6a7a53e1eeccf18');
 for(const icon of JSON.parse(read('public/manifest.webmanifest')).icons){
  const b=bytes('public/'+icon.src),[w,h]=icon.sizes.split('x').map(Number);
  assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);
 }
 for(const [p,size] of [['public/icons/logo-384.png',384],['public/icons/apple-touch-icon.png',180],['public/icons/favicon-32.png',32],['android/app/src/main/res/drawable-nodpi/dcd_squircle.png',512],['android/app/src/main/res/drawable-nodpi/dcd_foreground.png',432]]){
  const b=bytes(p);assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);
 }
});
test('V97 Android label and resource references retain original package and local web origin',()=>{
 assert.match(read('android/app/build.gradle'),/applicationId 'com\.dhakatraffic\.game'/);
 assert.match(read('android/app/build.gradle'),/versionCode 244/);
 assert.match(read('android/app/src/main/AndroidManifest.xml'),/android:label="DHAKA CITY RIDER"/);
 assert.match(read('android/app/src/main/AndroidManifest.xml'),/android:icon="@drawable\/dcd_squircle"/);
 assert.match(read('android/app/src/main/res/drawable-v26/dcd_launcher.xml'),/@drawable\/dcd_foreground/);
 assert.match(read('android/app/src/main/java/com/dhakatraffic/game/MainActivity.java'),/https:\/\/appassets\.androidplatform\.net\/assets\/index\.html/);
});

test('V244 single uploaded Turbo track; original background variations',async()=>{
 const {MUSIC_TRACKS,ORIGINAL_TRACK,NORMAL_TRACKS236}=await import('../src/core/music47.js');
 const {createHash}=await import('node:crypto');
 const hash=p=>createHash('sha256').update(readFileSync(new URL('../public/'+p,import.meta.url))).digest('hex');
 assert.equal(MUSIC_TRACKS.length,1);
 assert.equal(NORMAL_TRACKS236.length,5);
 assert.equal(MUSIC_TRACKS[0].file,'audio/dhoom-01.mp3');
 for(const t of NORMAL_TRACKS236){assert.ok(t.title.includes('Original'));assert.equal(hash(t.file).length,64);assert.ok(!t.file.includes('dhoom'));}
 assert.equal(hash(ORIGINAL_TRACK.file),'81e94e36310f07315e68ce6f43f3a999ecc6c93ffd4467cbc3ffd67835a6d8e4');
});
