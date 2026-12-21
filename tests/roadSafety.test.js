import {lateralLimit} from '../src/core/junctions.js';
import test from 'node:test';import assert from 'node:assert/strict';import {advanceRoad,safeFront,roadPreview,ROAD_LIMIT} from '../src/core/roadSafety.js';import {center} from '../src/core/roadplay.js';
test('building fronts remain outside corridor across bends',()=>{for(let z=-3000;z<3000;z+=3)for(const s of [-1,1])for(let d=-6.5;d<=6.5;d+=.5)assert.ok(s*(safeFront(z,13,s)-center(z+d))>=14-1e-9)});
test('road edge prevents leaving corridor in forward and reverse',()=>{for(const speed of [-10,10])for(const x of [-8,8])for(const yaw of [-.7,.7]){let p={x,z:0,yaw,speed};for(let i=0;i<1000;i++){Object.assign(p,advanceRoad(p,.05));assert.ok(Math.abs(p.x)<=lateralLimit(p.z,Math.sign(p.x)))}}});
test('navigation matches centerline and player offset',()=>{const q=roadPreview(-200,-4.5);assert.equal(q[10].x,4.5);assert.equal(q[20].x,center(-220)-center(-200)+4.5)});

import {signalPoles59,signalImpact59,signalFine59} from '../src/core/roadSafety.js';
test('V59 poles on footpath in both directions and never in the travel lanes',()=>{
 const poles=signalPoles59(-120);assert.equal(poles.length,6);for(const q of poles){assert.ok(Math.abs(q.x)-q.w/2>=9);assert.ok(Math.abs(q.z-q.junction)>7);}
 assert.equal(signalImpact59({x:-4.5,z:-100,yaw:0},{x:-4.5,z:-140,yaw:0}),null);
});
test('V59 swept pole impact blocks high-speed movement and limits fine',()=>{
 const q=signalPoles59(-120).find(q=>q.junction===-120&&q.side===-1);
 const p={x:q.x,z:q.z+5,yaw:0,width:1.3,length:2.6};
 const hit=signalImpact59(p,{...p,z:q.z-5});assert.ok(hit&&hit.t<1&&hit.z>q.z);assert.equal(hit.pole.id,q.id);
 assert.ok(signalFine59(2)>0);assert.equal(signalFine59(100),40);
});

test('V59 actual legal-lane approach turning into the footpath pole stops before the pole',()=>{
 const p={x:-7.5,z:-109.6,yaw:.5,speed:16,width:1.3,length:2.6};
 const next=advanceRoad(p,.033);
 assert.equal(next.hit,false);const hit=signalImpact59(p,{...p,...next});
 assert.ok(hit&&!hit.initial);assert.ok(hit.z>next.z);assert.ok(Math.abs(hit.x)<8.05);
});

import {yaw,steerHeading65,headingAfterMove65,wrapHeading65,localX65} from '../src/core/roadplay.js';
test('V65 steering supports full rotations and preserves world heading without input',()=>{
 let p={x:-4.5,z:-120,yaw:0,speed:0};
 for(let i=0;i<80;i++)p.yaw=steerHeading65(p,1,.1);
 assert.ok(Math.abs(wrapHeading65(p.yaw-8))<1e-9);
 p.yaw=-yaw(p.z);p.speed=2;
 const q=advanceRoad(p,.1);assert(!q.hit);assert(Math.abs(headingAfterMove65(p.z,q.z,p.yaw)+yaw(q.z))<1e-9);
});
test('V65 manual turn into a connecting road and reverse without snapping',()=>{
 const start={x:-6.5,z:-120,yaw:Math.PI/2-yaw(-120),speed:12};
 const q=advanceRoad(start,2);assert(!q.hit);assert(q.x<-29);assert(Math.abs(q.z+120)<1e-8);
 const back=advanceRoad({...start,...q,speed:-12},2);assert(!back.hit);assert(Math.abs(back.x-start.x)<1e-8);
 const edge=advanceRoad({x:localX65(-160),z:-160,yaw:Math.PI/2-yaw(-160),speed:20},1);assert(edge.hit);assert(Math.abs(edge.x-localX65(-160))<4);
});
