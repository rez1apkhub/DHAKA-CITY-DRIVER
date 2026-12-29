import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {simulationSteps126,walkStep126,streamPositions126,compactCrowd126} from '../src/core/performance126.js';
import {simulationSteps101} from '../src/core/mobile101.js';
import {buildPerson45,crowdDetail61,poseWalk} from '../src/game/human45.js';
import {MetroBatch126,batchColored126,mergePropMeshes126} from '../src/game/optimization126.js';
import {World} from '../src/game/world.js';

test('V126 30 FPS timing jitter avoids redundant physics passes while preserving time and bounded steps',()=>{
 let time=0,old=0,now=0;
 for(let i=0;i<300;i++){
  const dt=1/30+(i%2===0?.00085:-.00085);
  old+=simulationSteps101(dt,true).n;
  const a=simulationSteps126(dt,true,'medium');now+=a.n;time+=a.dt*a.n;
  assert.ok(a.dt<=1/30+.00175+1e-10);
 }
 assert.equal(old,450);assert.equal(now,300);assert.ok(Math.abs(time-10)<1e-8);
 for(const dt of [.05,.1,.2,.25]){const a=simulationSteps126(dt,true,'medium');assert.ok(a.dt<=1/30+.00175);assert.ok(Math.abs(a.n*a.dt-dt)<1e-10);}
 assert.deepEqual(simulationSteps126(.0337,false,'medium'),simulationSteps101(.0337,false));
 assert.deepEqual(simulationSteps126(.0337,true,'ultra'),simulationSteps101(.0337,true));
});
test('V126 far walk steps retain elapsed time and close walkers always advance; phase offsets stagger distant work',()=>{
 const a={x99:12,phase:.04},b={x99:12,phase:.5};
 let sum=0,n=0,different=false;
 for(let i=0;i<120;i++){const q=walkStep126(a,1/30,70,true),r=walkStep126(b,1/30,70,true);if(q)n++;sum+=q;if(!!q!==!!r)different=true;}
 sum+=walkStep126(a,1/30,10,true);
 assert.ok(different&&n<60);assert.ok(Math.abs(sum-121/30)<1e-8);
 assert.equal(walkStep126(a,1/30,10,true),1/30);
 assert.equal(compactCrowd126(false,'medium',.5),true); // V166: weak desktop also uses compact distant crowds
 assert.equal(compactCrowd126(true,'ultra',.58),true); // V166: manual Ultra adapts under pressure
});
test('V126 streaming work phases preserve absolute road/sidewalk position inputs within safe overlap',()=>{
 assert.deepEqual(streamPositions126(123,false),{roadDetail:123,sidewalk:123,paving:123});
 const v=streamPositions126(123,true);assert.deepEqual(v,{roadDetail:111,sidewalk:135,paving:129});
 for(let z=-240;z<=240;z++)assert.ok(Math.abs(Math.round(streamPositions126(z,true).sidewalk/48)*48-z)<=36);
});
test('V126 compact pedestrian proxy uses three meshes, shared geometry, separate swinging legs and exact near restoration',()=>{
 const a=buildPerson45(0x345678,true,{seed:33}),b=buildPerson45(0x345678,true,{seed:33}),head=a.userData.walkParts.head,full=a.children.slice();
 assert.equal(crowdDetail61(a,50,'medium',true),true);crowdDetail61(b,50,'medium',true);
 const meshes=p=>{const result=[];p.traverse(o=>{if(o.isMesh)result.push(o);});return result;};
 const am=meshes(a),bm=meshes(b);assert.equal(am.length,3);assert.equal(bm.length,3);assert.ok(am.every((o,i)=>o.geometry===bm[i].geometry&&o.geometry.attributes.color&&o.material.vertexColors));
 poseWalk(a,Math.PI/2,1);assert.ok(a.userData.crowd61.legs[0].rotation.x>0);assert.equal(a.userData.crowd61.legs[1].rotation.x,-a.userData.crowd61.legs[0].rotation.x);
 crowdDetail61(a,0,'medium',true);assert.equal(head.parent,a);assert.deepEqual(a.children,full);
});
test('V126 metro instancing preserves exact transforms, colors, shadow groups and excluded pillars',()=>{
 const root=new THREE.Group(),geo=new THREE.BoxGeometry(),g=new THREE.Group(),support=new THREE.Group();root.add(g,support);
 const red=new THREE.MeshStandardMaterial({color:0x865535,roughness:.78}),blue=new THREE.MeshStandardMaterial({color:0x456789,roughness:.78});
 const a=new THREE.Mesh(geo,red),b=new THREE.Mesh(geo,blue),p=new THREE.Mesh(geo,red);a.position.set(1,2,3);b.scale.set(3,.4,7);p.castShadow=true;g.add(a,b);support.add(p);
 g.position.set(7,1.4,-40);g.rotation.y=.25;g.scale.z=1.03;g.updateMatrix();support.position.set(7,0,-40);support.updateMatrix();support.visible=false;
 const batch=new MetroBatch126(root,[g,support],geo);batch.sync();
 assert.equal(root.children.length,2);const boxes=batch.batches.find(v=>!v.m.castShadow).m,shadow=batch.batches.find(v=>v.m.castShadow).m;
 assert.equal(boxes.count,2);assert.equal(shadow.count,0);assert.equal(shadow.visible,false);
 const matrix=new THREE.Matrix4();boxes.getMatrixAt(0,matrix);const expected=g.matrix.clone().multiply(a.matrix);assert.ok(matrix.elements.every((x,i)=>Math.abs(x-expected.elements[i])<1e-5));
 const color=new THREE.Color();boxes.getColorAt(1,color);assert.ok(Math.abs(color.r-blue.color.r)<1e-6&&Math.abs(color.g-blue.color.g)<1e-6);
 support.visible=true;support.position.z=-80;support.updateMatrix();batch.sync();assert.equal(shadow.count,1);shadow.getMatrixAt(0,matrix);assert.equal(matrix.elements[14],-80);
});
test('V126 static color instancing and same-material merging preserve transformed bounds and untouchable objects',()=>{
 const g=new THREE.Group(),geo=new THREE.BoxGeometry(),red=new THREE.MeshStandardMaterial({color:0x883322,roughness:.8}),green=new THREE.MeshStandardMaterial({color:0x446622,roughness:.8}),transparent=new THREE.MeshStandardMaterial({transparent:true,opacity:.4});
 for(let i=0;i<4;i++){const m=new THREE.Mesh(geo,i%2?green:red);m.position.set(i*2,1,-i);m.scale.set(1,.5+i*.2,2);m.rotation.y=i*.1;g.add(m);}
 const window=new THREE.Mesh(geo,transparent);g.add(window);g.updateMatrixWorld(true);const before=new THREE.Box3().setFromObject(g,true);
 const pool=new Map();assert.equal(batchColored126(g,new Set([red,green,transparent]),pool),3);
 assert.equal(window.parent,g);const batch=g.children.find(o=>o.isInstancedMesh);assert.equal(batch.count,4);assert.equal(batch.material.roughness,.8);
 const col=new THREE.Color();batch.getColorAt(1,col);assert.ok(Math.abs(col.g-green.color.g)<1e-6);
 g.updateMatrixWorld(true);const after=new THREE.Box3().setFromObject(g);assert.ok(before.min.distanceTo(after.min)<1e-5&&before.max.distanceTo(after.max)<1e-5);
 const props=new THREE.Group(),a=new THREE.Mesh(new THREE.BoxGeometry(),red),b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,2,8),red);b.position.x=2;props.add(a,b);
 props.updateMatrixWorld(true);const old=new THREE.Box3().setFromObject(props,true);assert.equal(mergePropMeshes126(props),1);props.updateMatrixWorld(true);const next=new THREE.Box3().setFromObject(props,true);assert.ok(old.min.distanceTo(next.min)<1e-6&&old.max.distanceTo(next.max)<1e-6);
});
test('V126 render-only distance culling restores logical visibility including after exceptions',()=>{
 const near=new THREE.Group(),far=new THREE.Group(),alreadyHidden=new THREE.Group();near.position.z=35;far.position.z=170;alreadyHidden.position.z=190;alreadyHidden.visible=false;
 const stub={mobile96:true,quality:'medium',renderScale81:.74,chunks:[{z:0,smallDecor126:[near,far,alreadyHidden],waiters:[]}]};
 const render=World.prototype.withMobileRender126;
 assert.throws(()=>render.call(stub,0,()=>{assert.equal(near.visible,true);assert.equal(far.visible,false);throw Error('render failed');}),/render failed/);
 assert.equal(far.visible,true);assert.equal(alreadyHidden.visible,false);
 assert.equal(render.call(stub,150,()=>far.visible),true);
});
