import {BYPASS_X} from '../src/core/roadDimensions161.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {roadBands76,sidewalkBands76,onSidewalk76} from '../src/core/sidewalk76.js';
import {sidewalkGeometry76} from '../src/game/sidewalk76.js';
import {streetLightLevel76,initialWeather76,sideLampSites76} from '../src/core/lighting76.js';
import {center} from '../src/core/roadplay.js';
import {sunVector52} from '../src/game/weather52.js';
test('pavement follows all side roads and does not fill their junctions',()=>{
 for(let z=-620;z<620;z+=.31)for(const [l,r] of sidewalkBands76(z)){
  assert.ok(r>l);
  for(const [a,b] of roadBands76(z))assert.ok(Math.min(r,b)-Math.max(l,a)<1e-6);
 }
 assert.ok(onSidewalk76(-100,BYPASS_X-6));
 assert.ok(!onSidewalk76(-120,BYPASS_X-6));
 assert.ok(!onSidewalk76(-75,-18));
 assert.ok(onSidewalk76(-70,-18));
 assert.ok(!onSidewalk76(-30,BYPASS_X-7));
 assert.ok(onSidewalk76(-30,BYPASS_X-13.5));
});
test('batched pavement triangles stay clear of actual road and use consistent UVs',()=>{
 for(const snap of [0,-900,480]){
  const {surface,curb}=sidewalkGeometry76(snap,150),p=surface.attributes.position,i=surface.index;
  assert.ok(p.count>0&&p.count<30000);assert.equal(surface.attributes.uv.count,p.count);
  for(let k=0;k<i.count;k+=3){
   const a=i.getX(k),b=i.getX(k+1),c=i.getX(k+2);
   const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3+snap;
   const x=(p.getX(a)+p.getX(b)+p.getX(c))/3+center(snap)-center(z);
   assert.ok(!roadBands76(z).some(([l,r])=>x>l+.03&&x<r-.03),`road intrusion: ${x}, ${z}`);
  }
  surface.dispose();curb.dispose();
 }
});
test('noon starts clear with high sun; streetlights start before evening and fade near dawn',()=>{
 assert.equal(initialWeather76(.5,.99),0);assert.equal(initialWeather76(.5,.24),0);
 assert.equal(streetLightLevel76(.5),0);assert.ok(streetLightLevel76(.72)>.85);assert.equal(streetLightLevel76(.9),1);assert.equal(streetLightLevel76(.35),0);
 assert.ok(sunVector52(.5).y>.9);
});
test('side road lamps stay on pavement and illuminate road, with bounded count and stable spacing',()=>{
 for(const snap of [0,-960,720]){
  const sites=sideLampSites76(snap);assert.ok(sites.length>65&&sites.length<256);
  assert.ok(sites.some(s=>s.x<-48));assert.ok(sites.some(s=>s.x>10));assert.ok(sites.some(s=>Math.abs(s.x+19)<.1));
  for(const s of sites){assert.ok(onSidewalk76(s.z,s.x,.25));assert.ok(roadBands76(s.tz).some(([l,r])=>s.tx>l+.25&&s.tx<r-.25));}
 }
});
