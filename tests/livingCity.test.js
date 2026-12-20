import test from 'node:test';import assert from 'node:assert/strict';import {bargain,trackPose,routeLandmarks,banglaName} from '../src/core/livingCity.js';import {byId} from '../src/data/locations.js';
test('passenger counters then raises by twenty',()=>{const p={offer:200,maxPay:240};assert.equal(bargain(p,250,0).fare,200);assert.equal(bargain(p,250,1).fare,220);assert.equal(bargain(p,220,2).kind,'accept');});
test('unaffordable repeated quote can fail',()=>assert.equal(bargain({offer:200,maxPay:220},300,3).kind,'leave'));
test('track endpoints align with shared centerline',()=>{const c=z=>Math.sin(z/30)*20;for(let z=-100;z<100;z+=12){const p=trackPose(c,z,12);assert.ok(Math.abs(p.x-Math.sin(p.yaw)*p.length/2-c(z-6))<1e-9);}});
test('route signs ordered unique and exclude endpoints',()=>{const a=byId.shyamoli,b=byId['new-market'];const r=routeLandmarks(a,b,2000);assert.equal(new Set(r.map(v=>v.l.id)).size,r.length);assert.ok(r.every((v,i)=>v.l!==a&&v.l!==b&&(!i||v.t>r[i-1].t)));assert.equal(banglaName(b),'নিউ মার্কেট');});
import {areaRoute56,areaProgress56,metroSupportAllowed56} from '../src/core/livingCity.js';
import {LOCATIONS} from '../src/data/locations.js';
test('V56 district graph covers all 25 locations without duplicate or disconnected nodes',()=>{
 for(const a of LOCATIONS)for(const b of LOCATIONS){const route=areaRoute56(a,b);assert.equal(route[0].l,a);assert.equal(route.at(-1).l,b);assert.equal(new Set(route.map(v=>v.l.id)).size,route.length);assert.ok(route.every((v,i)=>Number.isFinite(v.t)&&(!i||v.t>route[i-1].t)));if(a!==b)assert.equal(route.at(-1).t,1);}
});
test('V56 district progress follows actual target in both travel directions',()=>{
 const route=areaRoute56(byId.shyamoli,byId['new-market']);assert.equal(areaProgress56(route,100,-200,100).current.id,'shyamoli');assert.equal(areaProgress56(route,100,-200,-200).current.id,'new-market');assert.equal(areaProgress56(route,-200,100,-50).fraction,.5);assert.equal(areaProgress56(route,100,-200,150).fraction,0);
});
test('V56 only support posts are excluded at bridges and junctions, not entire district',()=>{
 const layout={min:-500,max:500,places:[{type:'bridge',z:15,length:27}]};assert.equal(metroSupportAllowed56(15,layout),false);assert.equal(metroSupportAllowed56(-120,layout),false);assert.equal(metroSupportAllowed56(-160,layout),false);assert.equal(metroSupportAllowed56(40,layout),true);
});
