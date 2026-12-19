import test from 'node:test';
import assert from 'node:assert/strict';
import {SHYAMOLI_PLACES} from '../src/data/shyamoli.js';
import {makeShyamoliLayout,districtSelection,districtContains,districtOccupies,nearestDistrictPlace} from '../src/core/shyamoliDistrict.js';
import {branchOpen} from '../src/core/junctions.js';
import {roundZ} from '../src/core/roundabout.js';
import {center} from '../src/core/roadplay.js';
test('38 individually named Shyamoli places (34 commercial, four additional landmarks)',()=>{
 assert.equal(SHYAMOLI_PLACES.length,38);
 assert.equal(new Set(SHYAMOLI_PLACES.map(p=>p.id)).size,38);
 assert.ok(SHYAMOLI_PLACES.every(p=>p.bn&&p.en&&p.color));
 for(const id of ['shyamoli-cinema','shyamoli-square','shyamoli-tower','footbridge','shyamoli-park','asa-university','ckd-hospital'])assert.ok(SHYAMOLI_PLACES.find(p=>p.id===id));
});
test('district only selected on Shyamoli routes or projected intermediate stops',()=>{
 const a={id:'shyamoli'},b={id:'farmgate'};
 assert.deepEqual(districtSelection(a,b,0,450),{anchor:0,direction:-1});
 assert.deepEqual(districtSelection(b,a,10,450),{anchor:-440,direction:1});
 assert.equal(districtSelection(b,{id:'mirpur-10'},0,450),null);
 assert.deepEqual(districtSelection(b,{id:'mirpur-10'},0,1000,[{l:a,t:.4}]),{anchor:-400,direction:-1});
});
test('stable layout, all names exactly once, travel interval within 400 m for both directions',()=>{
 for(const anchor of [0,6,-50,-120,-450,-1500,-2999,180]){
  for(const dir of [-1,1]){
   const l=makeShyamoliLayout(anchor,dir);
   assert.deepEqual(l,makeShyamoliLayout(anchor,dir));
   assert.equal(new Set(l.places.map(p=>p.id)).size,38);
   assert.ok(l.max-l.min<400);
   assert.ok(l.places.every(p=>districtContains(l,p.z)));
   assert.ok(l.places.every(p=>(p.z-anchor)*dir>0));
  }
 }
});
test('road clearance, junctions and bypass roundabouts remain clear',()=>{
 for(let anchor=-450;anchor<=100;anchor+=7){
  for(const direction of [-1,1]){
   const l=makeShyamoliLayout(anchor,direction);
   for(const p of l.places){
    assert.ok(!branchOpen(p.z,p.side||1,p.length/2+2));
    if(!p.side){assert.ok(!branchOpen(p.z,-1,p.length/2+2));continue;}
    if(p.side<0)assert.ok(Math.abs(p.z-roundZ(p.z))>p.length/2+10);
    for(let z=p.z-p.length/2;z<=p.z+p.length/2;z+=.25){
     const road=center(z);
     const frontEdge=p.x-p.side*p.depth/2;
     const backEdge=p.x+p.side*p.depth/2;
     assert.ok((frontEdge-road)*p.side>=13,'clear sidewalk');
     if(p.side<0)assert.ok((backEdge-road)*p.side<25,'clear bypass');
    }
   }
   for(const side of [-1,1]){
    const lots=l.places.filter(p=>p.side===side).sort((a,b)=>a.z-b.z);
    for(let i=1;i<lots.length;i++)assert.ok(lots[i].z-lots[i-1].z>=(lots[i].length+lots[i-1].length)/2+2);
   }
  }
 }
});
test('chunk exclusion and contextual labels track actual fixed layout',()=>{
 const l=makeShyamoliLayout(0);
 const park=l.places.find(p=>p.type==='park');
 assert.ok(districtOccupies(l,park.z,park.side));
 assert.equal(districtOccupies(l,900,park.side),false);
 assert.equal(nearestDistrictPlace(l,park.z,park.x-center(park.z)).id,park.id);
 assert.equal(nearestDistrictPlace(l,600,0),null);
});
