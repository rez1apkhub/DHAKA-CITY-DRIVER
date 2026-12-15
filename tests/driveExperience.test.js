import test from 'node:test';import assert from 'node:assert/strict';import {parkedAtCurb,trafficLane,dialogueLine} from '../src/core/driveExperience.js';
test('curb parking differs from active lane',()=>{assert.equal(parkedAtCurb({x:-8,speed:0}),true);assert.equal(parkedAtCurb({x:-4.5,speed:0}),false);assert.equal(parkedAtCurb({x:-8,speed:2}),false);assert.equal(trafficLane(-7.5),-4.5);});
test('dialogue varies and preserves price',()=>{assert.notEqual(dialogueLine('quote',250,0),dialogueLine('quote',250,1));assert.match(dialogueLine('counter',220,2),/220/);});
