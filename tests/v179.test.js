import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {stripSnap176,adoptGeometry176,StaticBounds176} from '../src/game/streaming176.js';
import {CrowdFlow124} from '../src/core/crowd124.js';
import {clearSegment136,addObstacle136} from '../src/core/walk136.js';
import {center} from '../src/core/roadplay.js';
import {prepareRoute178,routeProgress68,prepareGuidance178,guidance71} from '../src/core/smartNav.js';
import {LiteMaterials175} from '../src/game/liteMaterials175.js';

test('V176 mobile strip streaming halves rebuild frequency, preserves 252m minimum coverage',()=>{
 let mobile=0,desktop=0,prev,prevDesktop;
 for(let z=-1000;z<=1000;z++){
  const a=stripSnap176(z,true,'medium'),b=stripSnap176(z,false,'high');
  assert(Math.abs(a-z)<=48);assert(Math.abs(b-z)<=24);
  assert.equal(stripSnap176(z,true,'ultra'),b);
  if(a!==prev)mobile++;if(b!==prevDesktop)desktop++;
  prev=a;prevDesktop=b;
 }
 assert(mobile<=desktop*.55);
});
test('V176 compatible geometry updates same buffer and falls back safely for new topology',()=>{
 const old=new THREE.BoxGeometry(1,1,1),mesh=new THREE.Mesh(old),a=old.attributes.position,idx=old.index;
 let disposed=0;old.addEventListener('dispose',()=>disposed++);
 const next=new THREE.BoxGeometry(3,2,1);let temp=0;next.addEventListener('dispose',()=>temp++);
 old.computeBoundingBox();const expected=Array.from(next.attributes.position.array);
 assert.equal(adoptGeometry176(mesh,next),old);assert.equal(mesh.geometry.attributes.position,a);
 assert.equal(mesh.geometry.index,idx);assert.deepEqual(Array.from(a.array),expected);
 assert.equal(old.boundingBox,null);assert.equal(temp,1);assert.equal(disposed,0);
 old.computeBoundingBox();assert.equal(old.boundingBox.max.x,1.5);
 const changed=new THREE.SphereGeometry();assert.equal(adoptGeometry176(mesh,changed),changed);assert.equal(disposed,1);
});
test('V176 immutable bounds match exact translated and rotated scene extents',()=>{
 const parent=new THREE.Group(),root=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(2,3,4));
 parent.add(root);root.add(mesh);mesh.position.set(2,1,3);
 const cache=new StaticBounds176();
 const check=()=>{const actual=cache.get(root).clone();root.updateWorldMatrix(true,true);const expected=new THREE.Box3().setFromObject(root);assert(actual.min.distanceTo(expected.min)<1e-8);assert(actual.max.distanceTo(expected.max)<1e-8);};
 check();parent.position.set(33,9,-25);check();assert.equal(cache.hits,1);
 root.rotation.y=.6;check();assert.equal(cache.misses,2);
 cache.invalidate(root);check();assert.equal(cache.misses,3);
});
test('V177 recycled crowd reservations retain crossing protection and bound pool size',()=>{
 const f=new CrowdFlow124(.75);const a={},b={};
 assert(f.reserve(a,0,0));const record=f.get(a);assert(f.move(a,.25,.25));assert.equal(f.get(a),record);
 assert(f.reserve(b,2,0));assert(!f.move(b,-2,0));f.reset();
 assert.equal(f.actors.size,0);assert.equal(f.cells.size,0);assert.equal(record.id,null);
 assert(f.reserve(a,0,0));assert(f.reserve(b,2,0));assert(!f.move(b,-2,0));
 for(let i=0;i<700;i++)f.place125(i,i*5,50);f.reset();
 assert(f.bucketPool177.length<=512);assert(f.recordPool177.length<=512);
});
test('V177 scalar obstacle sweep agrees with original slab algorithm',()=>{
 const grid=new Map();for(let i=-30;i<=30;i+=3)addObstacle136(grid,center(i)+(i%7),i,.6,.7);
 const reference=(z0,x0,z1,x1,margin=.37)=>{
  const x=center(z0)+x0,dx=center(z1)+x1-x,dz=z1-z0,seen=new Set();
  for(let k=Math.floor((Math.min(z0,z1)-margin)/5);k<=Math.floor((Math.max(z0,z1)+margin)/5);k++)
   for(const o of grid.get(k)??[]){if(seen.has(o))continue;seen.add(o);let lo=0,hi=1,hit=true;
    for(const [a,d,min,max] of [[x,dx,o.wx-o.hx-margin,o.wx+o.hx+margin],[z0,dz,o.z-o.hz-margin,o.z+o.hz+margin]]){
      if(Math.abs(d)<1e-9){if(a<min||a>max){hit=false;break;}}
      else{const u=(min-a)/d,v=(max-a)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(lo>hi){hit=false;break;}}
    }if(hit)return false;
   }return true;
 };
 let seed=5;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
 for(let i=0;i<2000;i++){const z=rnd()*60-30,x=rnd()*12-6,z1=z+(rnd()-.5)*14,x1=x+(rnd()-.5)*12;assert.equal(clearSegment136(grid,z,x,z1,x1),reference(z,x,z1,x1));}
});
test('V178 prepared map progress and guidance preserve route and distance',()=>{
 const world=[{x:0,z:0},{x:1,z:10,y:2,flyover130:true},{x:2,z:20,y:5,flyover130:true},{x:10,z:40},{x:20,z:50}];
 const prepared=prepareRoute178(world);
 for(let z=-10;z<=60;z+=2){const p={z,x:1-center(z)},a=routeProgress68(world,p),b=routeProgress68(world,p,prepared);assert(Math.abs(a.distance-b.distance)<1e-8);assert.deepEqual(a.remaining,b.remaining);assert.equal(a.error,b.error);}
 const path=[{x:0,z:0},{x:0,z:180},{x:30,z:180},{x:30,z:360}],guidance=prepareGuidance178(path);
 for(let d=10;d<400;d+=8){const p={x:0,z:d,yaw:0},progress={distance:d,error:0};assert.deepEqual(guidance71(path,p,progress,400,guidance),guidance71(path,p,progress,400));}
});
test('V179 light material derivatives follow source lifecycle and array reuse restores originals',()=>{
 const lite=new LiteMaterials175(),a=new THREE.MeshStandardMaterial(),b=new THREE.MeshStandardMaterial(),tex=new THREE.Texture();
 a.map=tex;const originals=[a,b],mesh=new THREE.Mesh(new THREE.BoxGeometry(),originals);let first,dispose=0,texDisposals=0;
 tex.addEventListener('dispose',()=>texDisposals++);
 lite.render([mesh],()=>{first=mesh.material;first[0].addEventListener('dispose',()=>dispose++);assert.equal(first[0].map,tex);});
 assert.equal(mesh.material,originals);
 lite.render([mesh],()=>assert.equal(mesh.material,first));assert.equal(mesh.material,originals);
 a.dispose();assert.equal(dispose,1);assert.equal(lite.cache.has(a),false);assert.equal(texDisposals,0);
 lite.dispose();assert.equal(lite.cache.size,0);
});
