import {BYPASS_X} from '../src/core/roadDimensions161.js';
import test from 'node:test';import assert from 'node:assert/strict';import {networkRoute,roadAllowed,routeWorld} from '../src/core/network.js';
test('parallel road connected at junctions',()=>{assert(roadAllowed(-120,-20));assert(roadAllowed(-80,BYPASS_X));assert(!roadAllowed(-80,-20));});
test('route from bypass returns through a junction',()=>{const r=networkRoute({x:BYPASS_X,z:-80},-240);assert(r.path.some(p=>p.x===BYPASS_X&&p.z===-120));assert.equal(r.path.at(-1).z,-240);assert(routeWorld(r.path).length>3);});

import {center,localX65,localJunction65,localHalf65} from '../src/core/roadplay.js';
import {destination54,districtRoadMode65} from '../src/core/routes54.js';
test('V65 outer road has alternating connected junctions and route follows its curve',()=>{
 for(const z of [-480,-120,240]){assert(localJunction65(z));assert(roadAllowed(z,-40));assert(!roadAllowed(z+30,-40));}
 const z=-200,end=-510,r=networkRoute({x:localX65(z)-1.6,z},end,()=>0,localX65(end)-1.6);
 assert(r.path.some(v=>Math.abs(v.x-localX65(v.z))<.001));assert(r.distance>310);
 for(const v of routeWorld(r.path))assert(roadAllowed(v.z,v.x-center(v.z)));
 const cross=networkRoute({x:localX65(-180),z:-180},-50);assert(cross.path.some(v=>v.z===-120&&Math.abs(v.x-localX65(v.z))<.001));
 assert.equal(districtRoadMode65({id:'farmgate'},{id:'shyamoli'}),'local');const target=destination54({id:'shyamoli'},-230,'local');assert(roadAllowed(target.z,target.x));assert.equal(target.type,'local');
});
test('V65 opposite main carriageway routes through junction rather than cutting median',()=>{
 const r=networkRoute({x:5,z:-90},-170);
 assert(r.path.some(v=>v.x===6.5&&v.z===-120));const pts=routeWorld(r.path);
 for(const v of pts){const x=v.x-center(v.z);if(Math.abs(x)<.9)assert(Math.abs(v.z+120)<6);}
});
test('V65 route from either side of roundabout avoids raised island',()=>{
 for(const x of [BYPASS_X+6,BYPASS_X-5.7]){const r=networkRoute({x,z:-30},-260,()=>0,BYPASS_X-1.5);for(const v of routeWorld(r.path))assert(roadAllowed(v.z,v.x-center(v.z)));}
});
