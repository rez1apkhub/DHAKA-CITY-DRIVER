import test from 'node:test';import assert from 'node:assert/strict';import {pickupReady,faceToward,BUS_STYLES} from '../src/core/pickup.js';
test('pickup activates when touching the expanded green zone',()=>{assert.ok(pickupReady({x:-7.85,z:100,speed:0},100));assert.ok(!pickupReady({x:-4.5,z:100,speed:0},100));assert.ok(pickupReady({x:-7.85,z:100,speed:12},100));assert.ok(pickupReady({x:-7.85,z:103,speed:0},100));assert.ok(!pickupReady({x:-7.85,z:105,speed:0},100));});
test('negative Z face turns toward road',()=>assert.equal(faceToward(-10,0,-7,0),-Math.PI/2));
test('eighteen distinct bus names and office liveries',()=>assert.equal(new Set(BUS_STYLES.map(x=>x[0])).size,18));

import {pickupBay67,waiterOffset67} from '../src/core/pickup.js';
import {pickupContact} from '../src/core/release53.js';
import {roadAllowed} from '../src/core/network.js';
import {parkedAtCurb} from '../src/core/driveExperience.js';
test('V67 pickup supports both main and local curb sides without touching wrong marker',()=>{
 for(const side of [-1,1])for(const local of [true,false]){
 const z=-168,x=pickupBay67(z,side,local);assert(roadAllowed(z,x));assert(parkedAtCurb({x,z,speed:0}));
 assert(pickupContact({x,z:z+2},{x,z:z-6},z,x));assert(!pickupContact({x:0,z:z+2},{x:0,z:z-6},z,x));
 assert(Math.abs(waiterOffset67(z,side,local)-x)>1);
 }
});

import {selectPickup70} from '../src/core/pickup.js';
test('V70 touched curb wins over nearer passenger body and opposite-side heading',()=>{
 const mk=(bayX,worldZ,distance,side)=>({bayX,worldZ,distance,ref:{side,used:false,mesh:{visible:true}}});
 const touched=mk(7.85,0,8,1),other=mk(-7.85,0,2,-1),p={x:7.8,z:0};
 assert.equal(selectPickup70([other,touched],p,p,false),touched);
 touched.ref.used=true;assert.equal(selectPickup70([other,touched],p,p,false),null);
 const local=mk(-53,0,6,-1);assert.equal(selectPickup70([local],{x:-7,z:0},null,false),null);
 const behind=mk(-7.85,10,10,-1);assert.equal(selectPickup70([behind],{x:-4,z:0},null,false),null);
});
