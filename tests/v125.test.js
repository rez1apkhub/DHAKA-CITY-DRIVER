import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installSceneMatrices125,freezeBranch125,PropCache125,share125,isShared125,disposeTrees125,normalizePropBoxes125} from '../src/game/optimization125.js';
import {batchStaticChildren} from '../src/game/batching50.js';
import {CrowdFlow124} from '../src/core/crowd124.js';

test('V125 matrix pruning refreshes hidden groups after moving and preserves explicit collision queries',()=>{
 const s=new THREE.Scene(),parent=new THREE.Group(),actor=new THREE.Group(),child=new THREE.Object3D();s.add(parent);parent.add(actor);actor.add(child);
 child.position.set(1,2,3);actor.position.x=2;installSceneMatrices125(s);s.updateMatrixWorld();assert.equal(child.getWorldPosition(new THREE.Vector3()).x,3);
 actor.visible=false;parent.position.x=10;s.updateMatrixWorld();assert.equal(child.matrixWorld.elements[12],3);
 assert.equal(child.getWorldPosition(new THREE.Vector3()).x,13);parent.position.x=30;s.updateMatrixWorld();
 actor.visible=true;s.updateMatrixWorld();assert.equal(child.matrixWorld.elements[12],33);
 actor.visible=false;actor.position.x=4;actor.updateMatrixWorld(true);assert.equal(child.matrixWorld.elements[12],35);
});
test('V125 frozen prop root respects streaming relocation and does not recompose local transforms',()=>{
 const s=new THREE.Scene(),root=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());mesh.position.set(1,2,3);root.add(mesh);freezeBranch125(root);s.add(root);installSceneMatrices125(s);s.updateMatrixWorld();
 assert.equal(mesh.matrixWorld.elements[12],1);root.position.x=40;root.updateMatrix();s.updateMatrixWorld();assert.equal(mesh.matrixWorld.elements[12],41);
 let calls=0,orig=mesh.updateMatrixWorld;mesh.updateMatrixWorld=function(f){calls++;return orig.call(this,f);};for(let i=0;i<20;i++)s.updateMatrixWorld();assert.equal(calls,0);
 root.visible=false;root.position.x=-20;root.updateMatrix();s.updateMatrixWorld();root.visible=true;s.updateMatrixWorld();assert.equal(mesh.matrixWorld.elements[12],-19);
});
test('V125 unit boxes keep the exact same transformed bounds and batch different dimensions',()=>{
 const g=new THREE.Group(),pool=new PropCache125(),m=pool.standard({color:0x325c30,roughness:.9});
 assert.equal(pool.standard({color:0x325c30,roughness:.9}),m);assert.equal(pool.box(1,2,3),pool.box(1,2,3));
 for(let i=0;i<3;i++){const b=new THREE.Mesh(pool.box(i+1,.5,2),m);b.position.set(i*4,1,2);b.rotation.y=.2*i;g.add(b);}
 g.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(g,true);
 normalizePropBoxes125(g,pool);g.updateMatrixWorld(true);const next=new THREE.Box3().setFromObject(g,true);
 assert.ok(bounds.min.distanceTo(next.min)<1e-6&&bounds.max.distanceTo(next.max)<1e-6);assert.equal(batchStaticChildren(g),2);assert.equal(g.children.length,1);
 let disposed=0;m.addEventListener('dispose',()=>disposed++);pool.dispose();assert.equal(disposed,1);
});
test('V125 private GPU resources including detached LOD free exactly once; shared caches stay alive',()=>{
 const sharedG=share125(new THREE.BoxGeometry()),sharedM=share125(new THREE.MeshBasicMaterial()),sharedTex=share125(new THREE.Texture()),privateTex=new THREE.Texture(),privateM=new THREE.MeshBasicMaterial({map:privateTex,alphaMap:sharedTex});
 const root=new THREE.Group(),detached=new THREE.InstancedMesh(sharedG,privateM,2);root.add(new THREE.Mesh(sharedG,sharedM));root.userData.proxy50=new THREE.Group();root.userData.proxy50.add(detached);root.userData.full50=[detached];
 const disposed=new Map();for(const x of [sharedG,sharedM,sharedTex,privateTex,privateM,detached])x.addEventListener('dispose',()=>disposed.set(x,(disposed.get(x)??0)+1));
 const seen=disposeTrees125([root,root.userData.proxy50]);disposeTrees125([root],seen);
 for(const x of [privateTex,privateM,detached])assert.equal(disposed.get(x),1);
 for(const x of [sharedG,sharedM,sharedTex])assert.equal(disposed.get(x),undefined);
});
test('V125 crowd reservation updates in place without allowing swept pass-through',()=>{
 const flow=new CrowdFlow124(),a={},b={};assert.ok(flow.reserve(a,0,0));assert.ok(flow.reserve(b,0,1));const old=flow.get(a);
 assert.ok(flow.move(a,.2,0));assert.equal(flow.get(a),old);assert.equal(flow.move(a,0,2),false);
 flow.reset();assert.equal(flow.actors.size,0);assert.equal(flow.cells.size,0);assert.ok(flow.reserve(b,0,0));
});
test('V125 actual retired traffic resources release per-instance assets while keeping shared bus artwork',async()=>{
 const {makeVehicle,Traffic}=await import('../src/game/traffic.js'),old=globalThis.document,grad={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(t,k)=>t[k]??(()=>{})});globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const g=makeVehicle('police'),t=new Traffic(new THREE.Scene(),{vehicles:0,obstacles:0,ped:0},'low'),shared=[],owned=[];
  g.traverse(o=>{if(o.isMesh){for(const r of [o.geometry,...[].concat(o.material)])(isShared125(r)?shared:owned).push(r);}});
  let hits=0,privateHits=0;for(const r of new Set(shared))r.addEventListener('dispose',()=>hits++);for(const r of new Set(owned))r.addEventListener('dispose',()=>privateHits++);
  t.releaseMesh50(g);assert.equal(hits,0);assert.ok(privateHits>0);assert.ok(makeVehicle('police').children.length>0);
 }finally{globalThis.document=old;}
});
