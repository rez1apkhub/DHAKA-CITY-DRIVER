import test from 'node:test';
import assert from 'node:assert/strict';
import {center,yaw,lateBrake,urgency} from '../src/core/roadplay.js';
import {byId,roadKm} from '../src/data/locations.js';
test('strong winding centerline and consistent tangent',()=>{assert.ok(Math.abs(center(60))>20);for(let z=-400;z<400;z+=10)assert.ok(Math.abs(Math.tan(yaw(z))-(center(z+.01)-center(z-.01))/.02)<.00001)});
test('late braking permits impact before stopping',()=>{let gap=15,v=8;for(let i=0;i<200&&gap>0;i++){let target=lateBrake(gap,v,8);v+=Math.max(-2.4*.02,Math.min(.05,target-v));gap-=v*.02;}assert.ok(gap<=0&&v>1.2)});
test('different origins and countdown',()=>{assert.notEqual(roadKm(byId.shyamoli,byId.farmgate),roadKm(byId.nilkhet,byId.farmgate));assert.equal(urgency(12,20),8);assert.equal(urgency(21,20),0)});
