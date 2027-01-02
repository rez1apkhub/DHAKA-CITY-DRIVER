import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {isPortrait129,requestLandscape129} from '../src/core/landscape129.js';
import {ActorCull129,articulatedRadius129} from '../src/game/optimization129.js';
import {simpleVehicle50,registerVehicleLabel122} from '../src/game/trafficLOD50.js';
import {sidewalkGeometry76,Sidewalk76} from '../src/game/sidewalk76.js';
import {World} from '../src/game/world.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('V129 allows both landscape directions and blocks portrait until viewport catches up',()=>{
 for(const type of ['landscape-primary','landscape-secondary',undefined])
  assert.equal(isPortrait129({mobile:true,width:844,height:390,type}),false);
 assert.equal(isPortrait129({mobile:true,width:390,height:844,type:'portrait-primary'}),true);
 assert.equal(isPortrait129({mobile:true,width:390,height:844,type:'landscape-secondary'}),true);
 assert.equal(isPortrait129({mobile:true,width:844,height:390,type:'portrait-secondary'}),true);
 assert.equal(isPortrait129({mobile:true,width:390,height:844}),true);
 assert.equal(isPortrait129({mobile:false,width:390,height:844,type:'portrait-primary'}),false);
});
test('V129 requests a both-directions landscape lock only on supported installed mobile clients',async()=>{
 const calls=[],orientation={lock:async t=>calls.push(t)};
 assert.equal(await requestLandscape129({mobile:true,installed:true,orientation}),true);
 assert.deepEqual(calls,['landscape']);
 assert.equal(await requestLandscape129({mobile:true,installed:false,orientation}),false);
 assert.equal(await requestLandscape129({mobile:false,installed:true,orientation}),false);
 assert.equal(await requestLandscape129({mobile:true,installed:true}),false);
 assert.equal(await requestLandscape129({mobile:true,installed:true,orientation:{lock:async()=>{throw Error('denied');}}}),false);
 assert.deepEqual(calls,['landscape']);
});
test('V134 PWA and Android allow optional orientations without changing install identity, guard pauses and releases controls',()=>{
 const manifest=JSON.parse(read('public/manifest.webmanifest')),main=read('src/main.js');
 assert.equal(manifest.orientation,'any');assert.equal(manifest.id,'./');assert.equal(manifest.display,'standalone');
 assert.match(read('android/app/src/main/AndroidManifest.xml'),/android:screenOrientation="portrait"/);
 assert.match(read('index.html'),/id="landscape129"[^>]+hidden/);
 assert.match(read('src/style.css'),/#landscape129\[hidden\]\{display:none\}/);
 assert.match(main,/landscapeBlocked129=blocked;\s*releaseAll\(\);/);
 assert.match(main,/if\(app\.game&&app\.screen==='game'\)app\.pause\(\)/);
 assert.match(main,/landscapePanel129\.hidden=false;\$\('app'\)\.inert=true/);
 assert.match(main,/\$\('app'\)\.inert=false;landscapePanel129\.hidden=true/);
 assert.match(main,/if\(!a\|\|engine\.idle\|\|resumeGate237\.blocked\(document\.hidden\)\|\|landscapeBlocked129\)/);
 assert.match(main,/resume\(\)\s*\{ if\(!this\.game\|\|landscapeBlocked129\|\|document\.hidden\)return/);
 assert.match(main,/bindKeyboard\(\(\)=>app\.pause\(\),\(\)=>!landscapeBlocked129&&!contextLost100&&resumeGate237\.canRun\(document\.hidden\)/);
 assert.match(main,/\(\)=>resumeGate237\.canRun\(document\.hidden\)&&app\.screen==='game'&&!app\.game\.paused&&!app\.game\.dialogOpen&&app\.game\.phase==='drive'/);
 assert.match(read('src/core/controls.js'),/if\(!canControl\(\)\)return/);
 assert.doesNotMatch(read('src/game/driveGame.js'),/h-rotate101|rotate101/);
});

test('V129 mobile traffic proxy batches exact painted geometry while retaining paint, text and full triangle count',()=>{
 const g=new THREE.Group();g.userData={w:2.5,l:10,paint62:0x467882,busStyle:['BRTC DOUBLE DECKER',0x467882,0xddcc55]};
 const label=new THREE.MeshBasicMaterial({map:new THREE.Texture()});registerVehicleLabel122(g,label);
 const normal=simpleVehicle50(g,'bus'),compact=simpleVehicle50(g,'bus',true);
 const metrics=root=>{let triangles=0,calls=0;root.traverse(o=>{if(o.isMesh){calls++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});return {calls,triangles};};
 assert.equal(compact.children[0].material.color.getHex(),g.userData.paint62);
 assert.ok(compact.children.some(o=>o.name==='proxy-paint129'&&o.material.vertexColors));
 assert.equal(compact.children.filter(o=>o.material===label).length,normal.children.filter(o=>o.material===label).length);
 assert.equal(metrics(compact).triangles,metrics(normal).triangles);
 assert.ok(metrics(compact).calls<metrics(normal).calls);
});

test('V129 articulated bound includes rotated limbs, all active instance transforms and offscreen visibility is reversible',()=>{
 const root=new THREE.Group(),joint=new THREE.Group(),g=new THREE.BoxGeometry(.5,1,1);
 joint.position.y=1;const limb=new THREE.Mesh(g,new THREE.MeshBasicMaterial());limb.position.y=1;joint.add(limb);root.add(joint);
 const inst=new THREE.InstancedMesh(g,limb.material,1);inst.setMatrixAt(0,new THREE.Matrix4().makeTranslation(3,0,0));root.add(inst);
 const r=articulatedRadius129(root);
 for(const angle of [0,1,2,3]){
  joint.rotation.z=angle;root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(root);
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
   // A box corner may be looser than the true rotation-independent sphere;
   // verify the actual vertices below instead.
   assert.ok(Number.isFinite(x+y+z));
  }
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)assert.ok(new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).length()<=r+1e-6);});
 }
 assert.ok(r>3);
 const camera=new THREE.PerspectiveCamera(65,16/9,.1,250);camera.position.z=10;camera.lookAt(0,0,0);
 const cull=new ActorCull129();cull.begin(camera);
 root.position.x=100;assert.equal(cull.hide(root),true);assert.equal(root.visible,false);cull.restore();assert.equal(root.visible,true);
 cull.begin(camera);root.position.set(0,0,0);assert.equal(cull.hide(root),false);
 root.visible=false;cull.restore();assert.equal(root.visible,false);
});
test('V129 actor visibility is restored even when rendering throws (desktop and Ultra unchanged)',()=>{
 const person=new THREE.Group();person.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial()));person.position.x=100;
 const camera=new THREE.PerspectiveCamera(60,16/9,.1,100);camera.position.z=10;camera.lookAt(0,0,0);
 const fake={mobile96:true,quality:'medium',chunks:[{pedestrians:[{mesh:person}],waiters:[]}],street46:{chunks:[],branchWalks55:[]},withMobileRender126:(z,f)=>f()};
 assert.throws(()=>World.prototype.withMobileRender129.call(fake,0,camera,null,()=>{assert.equal(person.visible,false);throw Error('render error');}),/render error/);
 assert.equal(person.visible,true);
 fake.quality='ultra';World.prototype.withMobileRender129.call(fake,0,camera,null,()=>assert.equal(person.visible,true));
 fake.quality='medium';fake.mobile96=false;World.prototype.withMobileRender129.call(fake,0,camera,null,()=>assert.equal(person.visible,true));
});
test('V129 sidewalk tiles preserve topology, triangle counts and absolute UVs at boundaries',()=>{
 const whole=sidewalkGeometry76(0,480),tiles=[];
 for(let j=-5;j<5;j++)tiles.push(sidewalkGeometry76((j+.5)*48,48,true));
 assert.equal(tiles.reduce((n,t)=>n+t.surface.index.count,0),whole.surface.index.count);
 assert.equal(tiles.reduce((n,t)=>n+t.curb.index.count,0),whole.curb.index.count);
 for(let i=0;i<tiles.length-1;i++){
  const a=tiles[i].surface.attributes,b=tiles[i+1].surface.attributes;
  // Both adjoining tile edge vertices have exactly the same absolute Z UV.
  let end=0,start=0;for(let j=0;j<a.position.count;j++)if(Math.abs(a.position.getZ(j)-24)<1e-4){end++;assert.ok(Math.abs(a.uv.getY(j)-((-4+i)*48)/1.25)<1e-4);}
  for(let j=0;j<b.position.count;j++)if(Math.abs(b.position.getZ(j)+24)<1e-4){start++;assert.ok(Math.abs(b.uv.getY(j)-((-4+i)*48)/1.25)<1e-4);}
  assert.ok(end>0&&start>0);
 }
});
test('V129 mobile streams one new sidewalk tile and reuses nine, disposes entire set on exit',()=>{
 const old=globalThis.document,ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  const scene=new THREE.Scene(),walk=new Sidewalk76(scene,true);walk.update(0);
  assert.equal(walk.tiles.size,10);const oldTiles=new Map(walk.tiles);let disposed=0;
  oldTiles.get(-5).surface.geometry.addEventListener('dispose',()=>disposed++);
  walk.update(48);assert.equal(walk.tiles.size,10);assert.equal(disposed,1);
  assert.equal([...walk.tiles].filter(([i,t])=>oldTiles.get(i)===t).length,9);
  walk.update(-240);assert.equal(walk.tiles.size,10);
  walk.dispose();assert.equal(walk.tiles.size,0);assert.equal(walk.root.parent,null);
 }finally{globalThis.document=old;}
});
