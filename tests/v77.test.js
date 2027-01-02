import {shortcutCenters} from '../src/core/urban46.js';
import {BYPASS_X} from '../src/core/roadDimensions161.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {center,yaw,localX65,localHalf65} from '../src/core/roadplay.js';
import {roadAllowed} from '../src/core/network.js';
import {roadBands76,onSidewalk76} from '../src/core/sidewalk76.js';
import {advanceRoad,signalImpact59,signalPoles59} from '../src/core/roadSafety.js';
import {turnSpeed77,medianOpen77,activeAprons77} from '../src/core/corners77.js';
import {junctionSurface55,shortcutSurface59} from '../src/game/road50.js';

// Run actual swept player physics over a curved approach, not a teleport.
function drivePath(points,reverse=false){
 const path=reverse?[...points].reverse():points;
 let p={...path[0],yaw:0,speed:0,width:1.3,length:2.6};
 for(const next of path.slice(1)){
  const dx=center(next.z)+next.x-center(p.z)-p.x,dz=next.z-p.z;
  p.yaw=Math.atan2(-dx,-dz)-yaw(p.z)+(reverse?Math.PI:0);
  p.speed=Math.hypot(dx,dz)/.03*(reverse?-1:1);
  const q=advanceRoad(p,.03);
  assert.equal(q.hit,false,`stuck at x=${p.x.toFixed(2)}, z=${p.z.toFixed(2)} -> ${next.x.toFixed(2)}, ${next.z.toFixed(2)}`);
  assert.equal(signalImpact59(p,{...p,...q}),null);
  assert.ok(Math.hypot(q.x-next.x,q.z-next.z)<1e-7);
  Object.assign(p,q);
 }
}
function arc(j,startX,side,direction,startZ,r){
 return Array.from({length:100},(_,i)=>{const a=Math.PI/2*i/99;return {x:startX+side*r*(1-Math.cos(a)),z:j+direction*(startZ-r*Math.sin(a))};});
}
test('main road to left and right connectors: both approaches, both travel directions',()=>{
 for(const j of [-480,-120,240,600])for(const side of [-1,1])for(const direction of [-1,1]){
  const points=arc(j,side*4.5,side,direction,14.2,8.8);
  drivePath(points);drivePath(points,true);
 }
});
test('shortcut mouths and bypass exits support curved entry and backing out',()=>{
 for(const j of shortcutCenters(-1250,1250))for(const direction of [-1,1]){
  const path=arc(j,-4.5,-1,direction,10.1,7.5);drivePath(path);drivePath(path,true);
 }
 for(const j of [-480,-120,240])for(const direction of [-1,1]){
  const path=arc(j,BYPASS_X+1.5,1,direction,11,6);drivePath(path);drivePath(path,true);
  const p=arc(j,BYPASS_X-1.5,-1,direction,11,6);drivePath(p);drivePath(p,true);
 }
});
test('the added road space is asphalt rather than a pavement or unbounded off-road path',()=>{
 for(let j=-480;j<=480;j+=180)for(let z=j-12;z<j+12;z+=.08){
  for(const [l,r] of activeAprons77(z)){
   const x=(l+r)/2;
   assert.ok(roadBands76(z).some(([a,b])=>x>=a&&x<=b));
   assert.ok(!onSidewalk76(z,x));
  }
  assert.equal(roadAllowed(z,40),false);
 }
 for(const j of [-120,60,240]){
  const geom=junctionSurface55(j,j!==60);assert.ok(geom.attributes.position.count>50);
  const p=geom.attributes.position;for(let i=50;i<p.count;i++){
   const z=j+p.getZ(i),x=p.getX(i)+center(j)-center(z);
   assert.ok(roadBands76(z).some(([l,r])=>x>=l-.015&&x<=r+.015));
  }geom.dispose();
 }
 const g=shortcutSurface59(-75);assert.ok(g.attributes.position.count>34);g.dispose();
});
test('relocated signal bases are on sidewalks; actual pole collision retained',()=>{
 for(const z of [-480,-120,60,240])for(const p of signalPoles59(z)){
  assert.ok(onSidewalk76(p.z,p.x,.3));assert.ok(!roadAllowed(p.z,p.x));
 }
 const q=signalPoles59(-120).find(p=>p.junction===-120&&p.side===-1);
 assert.ok(signalImpact59({x:q.x,z:q.z+4,yaw:0},{x:q.x,z:q.z-4,yaw:0}));
});
test('turn speed assist only reduces high speed with intentional steering at junctions',()=>{
 assert.equal(turnSpeed77({z:-120,speed:20},0,.03),20);
 assert.equal(turnSpeed77({z:-150,speed:20},1,.03),20);
 assert.equal(turnSpeed77({z:-120,speed:5},1,.03),5);
 let p={z:-120,speed:22};for(let i=0;i<60;i++)p.speed=turnSpeed77(p,1,.03);
 assert.equal(p.speed,7.5);assert.equal(medianOpen77(-110),true);assert.equal(medianOpen77(-75),true);assert.equal(medianOpen77(-150),false);
});
