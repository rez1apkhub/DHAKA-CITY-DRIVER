import test from 'node:test';import assert from 'node:assert/strict';import {rideLoad,energyUsed,turnGrip,reputationAfter,atDropoff} from '../src/core/ridePhysics.js';
test('load increases energy and reduces acceleration and braking',()=>{let a=rideLoad(false),b=rideLoad(true);assert.ok(b.accel<a.accel&&b.brake<a.brake&&b.energy>a.energy);assert.ok(energyUsed(5,1,1,10,b,true)>energyUsed(5,1,1,10,a,false));});
test('wet sharp turn reduces grip',()=>assert.ok(turnGrip(10,1,.5)<turnGrip(10,1,1)));
test('reputation bounded and responds to ride quality',()=>{assert.equal(reputationAfter(99,100,0),100);assert.equal(reputationAfter(2,10,5),0);assert.equal(reputationAfter(75,95,0),78);});
test('bypass cannot trigger main road arrival',()=>{assert.equal(atDropoff(-29,100,100),false);assert.equal(atDropoff(-6.5,100,100),true);});
