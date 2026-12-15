import test from 'node:test';import assert from 'node:assert/strict';import {networkRoute,roadAllowed,routeWorld} from '../src/core/network.js';
test('parallel road connected at junctions',()=>{assert(roadAllowed(-120,-20));assert(roadAllowed(-80,-29));assert(!roadAllowed(-80,-20));});
test('route from bypass returns through a junction',()=>{const r=networkRoute({x:-29,z:-80},-240);assert(r.path.some(p=>p.x===-29&&p.z===-120));assert.equal(r.path.at(-1).z,-240);assert(routeWorld(r.path).length>3);});
