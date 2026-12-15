import {lateralLimit} from '../src/core/junctions.js';
import test from 'node:test';import assert from 'node:assert/strict';import {advanceRoad,safeFront,roadPreview,ROAD_LIMIT} from '../src/core/roadSafety.js';import {center} from '../src/core/roadplay.js';
test('building fronts remain outside corridor across bends',()=>{for(let z=-3000;z<3000;z+=3)for(const s of [-1,1])for(let d=-6.5;d<=6.5;d+=.5)assert.ok(s*(safeFront(z,13,s)-center(z+d))>=14-1e-9)});
test('road edge prevents leaving corridor in forward and reverse',()=>{for(const speed of [-10,10])for(const x of [-8,8])for(const yaw of [-.7,.7]){let p={x,z:0,yaw,speed};for(let i=0;i<1000;i++){Object.assign(p,advanceRoad(p,.05));assert.ok(Math.abs(p.x)<=lateralLimit(p.z,Math.sign(p.x)))}}});
test('navigation matches centerline and player offset',()=>{const q=roadPreview(-200,-4.5);assert.equal(q[10].x,4.5);assert.equal(q[20].x,center(-220)-center(-200)+4.5)});
