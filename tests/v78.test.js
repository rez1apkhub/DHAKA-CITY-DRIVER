import {shortcutCenters} from '../src/core/urban46.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {collisionCost78,poleCost78} from '../src/core/economy78.js';
import {VEHICLES} from '../src/core/career41.js';
import {REST_MENU58,restReady58} from '../src/core/streetLife.js';
import {MUSIC_TRACKS} from '../src/core/music47.js';
import {STATION_SPACING,stationsNear} from '../src/core/charging41.js';
import {roadAllowed,networkRoute,routeWorld} from '../src/core/network.js';
import {localX65,center,yaw} from '../src/core/roadplay.js';
import {onSidewalk76} from '../src/core/sidewalk76.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {nextFreeDistrict78,areaRoute56} from '../src/core/livingCity.js';
import {byId} from '../src/data/locations.js';
import {nearbyFood78,FoodStops78} from '../src/game/foodStops78.js';
import {Scene} from 'three';

test('V78 economy: small impacts damage the vehicle only, severe impacts still capped',()=>{
 for(const speed of [.8,2,4,7.99]){const impact=collisionCost78(speed);assert.equal(impact.fine,0);assert.ok(impact.damage>0);}
 assert.ok(collisionCost78(12).fine>0);assert.equal(collisionCost78(100).fine,30);assert.equal(poleCost78(4.9),0);
 assert.deepEqual(VEHICLES.map(v=>v.cost),[0,3500,9500,23000]);
 assert.deepEqual(REST_MENU58.map(v=>v.cost),[10,18,30,55,85]);assert.equal(VEHICLES[0].speed,28);
});
test('V78 station spacing and single supplied turbo track',()=>{
 const s=stationsNear(0,1000);assert.equal(STATION_SPACING,240);assert.ok(s.every((v,i)=>!i||v-s[i-1]===240));assert.equal(MUSIC_TRACKS.length,1);
});
test('V78 shortcut extends across the bypass to the local road and can be physically driven',()=>{
 for(const z of shortcutCenters(-1250,1250)){
  const dest=localX65(z);for(let x=dest;x<=-6;x+=.25){assert.ok(roadAllowed(z,x));assert.equal(onSidewalk76(z,x),false);}
  let p={x:-6.5,z,yaw:Math.PI/2-yaw(z),speed:5};
  const steps=Math.ceil(Math.abs(dest-p.x)/.5)+4;
  for(let i=0;i<steps;i++){const q=advanceRoad(p,.1);assert.equal(q.hit,false);p={...p,...q};if(p.x<=dest+.5)break;}
  assert.ok(Math.abs(p.x-dest)<.6);
 }
 const r=networkRoute({x:localX65(-75),z:-75},-170,()=>0,-6.5);
 assert.ok(r.path.length>=3&&Number.isFinite(r.cost));
 for(const q of routeWorld(r.path))assert.ok(roadAllowed(q.z,q.x-center(q.z)));
});
test('V78 districts from side-road exits follow adjacent districts',()=>{
 const a=byId.shyamoli;const b=nextFreeDistrict78(a,-1,true);assert.notEqual(b.id,a.id);assert.equal(areaRoute56(a,b).length,2);
 const c=nextFreeDistrict78(b,-1,true,a);assert.notEqual(c.id,a.id);assert.equal(areaRoute56(b,c).length,2);
});
test('V78 local food pad selects correct road and only stopped vehicle can order',()=>{
 const z=-45,l={z,side:-1,bayX:localX65(z)-3,kind:'tea'},main={z,side:-1,bayX:-7.75,kind:'hotel'};
 const p={z,x:l.bayX,speed:0};assert.equal(nearbyFood78(p,[main,l])[0],l);assert.ok(restReady58(p,l));assert.equal(restReady58({...p,speed:2},l),false);assert.equal(restReady58({...p,x:-7.75},l),false);
 const old=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 try{const scene=new Scene(),m=new FoodStops78(scene);m.update(p,[main,l],true);assert.ok(m.slots[0].visible);assert.equal(m.slots[0].position.x,center(z)+l.bayX);m.update(p,[main,l],false);assert.ok(m.slots.every(g=>!g.visible));m.dispose();assert.equal(scene.children.length,0);}finally{globalThis.document=old;}
});
