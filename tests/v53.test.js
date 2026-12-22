import test from 'node:test';
import assert from 'node:assert/strict';
import {markerContact,pickupContact,dropoffContact,chargeRefund,chargerAhead} from '../src/core/release53.js';
import {chargingReady} from '../src/core/charging41.js';
import {input,setControl,releaseAll} from '../src/core/controls.js';
import {networkRoute} from '../src/core/network.js';
test('swept marker contact detects pass-through but rejects diagonal miss',()=>{
 assert.ok(markerContact({x:-8,z:-15},{x:-8,z:15},-8,0,2,4));
 assert.ok(pickupContact({x:-6,z:-7},{x:-6,z:7},0));
 assert.equal(pickupContact({x:4,z:-7},{x:4,z:7},0),false);
 assert.equal(markerContact({x:12,z:1},{x:1,z:12},0,0,3,3),false);
});
test('dropoff footprint and brake gate',()=>{
 assert.ok(dropoffContact({x:-7,z:-110,speed:10},{x:-7,z:-90},-100,true));
 assert.equal(dropoffContact({x:-7,z:-100,speed:20},null,-100,true),false);
 assert.equal(dropoffContact({x:-29,z:-100,speed:0},null,-100,false),false);
});
test('charge pad overlap and reachable station near passed bay',()=>{
 assert.ok(chargingReady({x:-6.5,z:-30,speed:0},-30));
 assert.equal(chargingReady({x:-6.5,z:-30,speed:2},-30),false);
 assert.equal(chargerAhead(-31),-30);assert.equal(chargerAhead(-37),-390);
 assert.equal(chargerAhead(-29,true),-30);assert.equal(chargerAhead(-23,true),330);
});
test('charging refund preserves paid energy and does not credit extra',()=>{
 const q={cost:25,start:50};assert.equal(chargeRefund(q,50),25);assert.equal(chargeRefund(q,60.1),14);assert.equal(chargeRefund(q,75),0);assert.equal(chargeRefund(q,100),0);
});
test('multiple key and pointer holds are independent',()=>{
 setControl('gas','key:w',true);setControl('gas','pointer:1',true);
 setControl('gas','key:w',false);assert.equal(input.gas,1);
 setControl('gas','pointer:1',false);assert.equal(input.gas,0);
 setControl('turbo','key:shift',true);releaseAll();assert.equal(input.turbo,0);
});
test('navigation ends at actual charging bay',()=>{
 const r=networkRoute({x:-17,z:-75},-150,()=>0,-7.4);
 assert.deepEqual(r.path.at(-1),{x:-7.4,z:-150});assert.ok(Number.isFinite(r.cost));
});
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
test('service worker precaches scoped assets, serves offline shell and audio ranges',async()=>{
 const handlers={},scope='https://test.invalid/game/',data=new Map(),deleted=[];
 let installed=false,claimed=false,offline=false;
 const cache={addAll:async list=>{for(const r of list)data.set(r.url,new Response(r.url.endsWith('.mp3')?new Uint8Array([1,2,3,4,5]):'app'));},match:async r=>data.get(typeof r==='string'?r:r.url)?.clone(),put:async(r,res)=>data.set(r.url,res)};
 const self={registration:{scope},location:{origin:'https://test.invalid'},addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>{installed=true;},clients:{claim:async()=>{claimed=true;}}};
 const caches={open:async()=>cache,keys:async()=>['dhaka-traffic:'+scope+':v52','dhaka-traffic:https://test.invalid/other/:v52'],delete:async k=>deleted.push(k)};
 const fetch=async()=>{if(offline)throw Error('offline');return new Response(JSON.stringify(['./','./assets/app.js','./audio/test.mp3']));};
 vm.runInNewContext(readFileSync(new URL('../public/sw.js',import.meta.url),'utf8'),{self,caches,fetch,Request,Response,URL,Number,Math});
 let pending;handlers.install({waitUntil:p=>pending=p});await pending;assert.ok(installed);
 handlers.activate({waitUntil:p=>pending=p});await pending;assert.ok(claimed);assert.equal(deleted.length,1);
 offline=true;
 const request=async(url,headers={},mode='cors')=>{handlers.fetch({request:{url:scope+url,method:'GET',headers:new Headers(headers),mode},respondWith:p=>pending=p});return pending;};
 assert.equal(await (await request('assets/app.js')).text(),'app');
 assert.equal(await (await request('?restart=1',{},'navigate')).text(),'app');
 const part=await request('audio/test.mp3',{range:'bytes=1-3'});assert.equal(part.status,206);assert.deepEqual([...new Uint8Array(await part.arrayBuffer())],[2,3,4]);
 const invalid=await request('audio/test.mp3',{range:'bytes=-0'});assert.equal(invalid.status,416);
});

import {bindKeyboard} from '../src/core/controls.js';
test('V63 held keyboard cannot reactivate throttle by auto-repeat after service reset',()=>{
 const prev=globalThis.addEventListener,events={};globalThis.addEventListener=(name,fn)=>events[name]=fn;
 try{bindKeyboard(()=>{});const key={code:'KeyW',repeat:false};events.keydown(key);assert.equal(input.gas,1);
 releaseAll();events.keydown({...key,repeat:true});assert.equal(input.gas,0);
 events.keyup(key);events.keydown(key);assert.equal(input.gas,1);events.keyup(key);assert.equal(input.gas,0);
 }finally{releaseAll();globalThis.addEventListener=prev;}
});
