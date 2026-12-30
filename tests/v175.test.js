import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {deviceProfile173,PerformanceGovernor173,renderResolution173,readCalibration173,writeCalibration173,legacyPeople175} from '../src/core/performance173.js';
import {renderResolution168} from '../src/core/performance168.js';
import {simulationSteps175} from '../src/core/performance126.js';
import {trafficCap167} from '../src/core/performance167.js';
import {lifeBudget169,crowdCandidates169,shopCandidates169} from '../src/core/streetLife169.js';
import {DISTRICTS163,spawn163} from '../src/core/district163.js';
import {Skyline174} from '../src/game/skyline174.js';
import {skylineGeometry102,detailBatch102,syncDetail102} from '../src/game/optimization102.js';
import {LiteMaterials175} from '../src/game/liteMaterials175.js';
import {World} from '../src/game/world.js';
const p=deviceProfile173({mobile:true,memory:6,cores:8,maxTexture:8192});
test('V173 GPU hint overrides RAM, unknown GPU uses measured frame times, isolated stall ignored',()=>{
 const weak=deviceProfile173({mobile:true,memory:6,cores:8,maxTexture:8192,renderer:'Mali-G52 MC2'});
 assert.equal(weak.mode,1);assert.equal(weak.quality,'low');assert.equal(p.mode,0);
 const g=new PerformanceGovernor173(p);
 g.sample(320,100,33.33);for(let i=0;i<9;i++)g.sample(33,5,33.33);assert.equal(g.mode,0);
 for(let i=0;i<4;i++)g.sample(120,80,33.33);assert.equal(g.mode,1);assert.equal(g.pixelScale,1);
 for(let i=0;i<4;i++)g.sample(120,80,33.33);assert.equal(g.mode,2);assert.equal(g.scale,.28);assert.equal(g.pixelScale,1);
 for(let i=0;i<4;i++)g.sample(120,80,33.33);assert.equal(g.fpsCap,20);
 for(let i=0;i<4;i++)g.sample(120,80,50);assert(g.pixelScale<1);
 for(let i=0;i<1800;i++)g.sample(g.fpsCap===20?50:33.33,5,g.fpsCap===20?50:33.33);assert.equal(g.mode,0);assert.equal(g.pixelScale,1);
});
test('V173 resolution remains unchanged for normal devices; rescue has a real framebuffer cap',()=>{
 const o={mobile:true,width:390,height:840,dpr:2.75,tier:'balanced',quality:'medium',auto:true,maxTexture:4096,pixelScale:1};
 assert.equal(renderResolution173({...o,mode:0}),renderResolution168(o));
 const efficient=renderResolution173({...o,mode:1}),rescue=renderResolution173({...o,mode:2,emergency:true});
 assert(efficient>=1.45&&efficient<=1.65);assert(rescue<efficient);assert(o.width*o.height*rescue*rescue<=380000);assert(renderResolution173({...o,mode:2,emergency:true,pixelScale:.60})<rescue);
});
test('V173 stable learned budget persists, not emergency blur; corrupt storage fails safely',()=>{
 const g=new PerformanceGovernor173(p),storage={getItem(){return this.s;},setItem(k,v){this.s=v;}};
 assert(!writeCalibration173(storage,'a',g,1));for(let i=0;i<125;i++)g.sample(33,5,33.33);
 assert(writeCalibration173(storage,'a',g,2));assert(readCalibration173(storage,'a',3));
 assert.equal(readCalibration173(storage,'b',3),null);storage.s='junk';assert.equal(readCalibration173(storage,'a',3),null);
});
test('V174 source and batch matrices match, counts stay bounded as chunks recycle, buffers dispose',()=>{
 const scene=new THREE.Scene(),geom=skylineGeometry102(),box=new THREE.BoxGeometry(),facade=new THREE.MeshStandardMaterial(),roof=new THREE.MeshStandardMaterial(),trim=new THREE.MeshStandardMaterial();
 const faces=[facade,roof],world={chunks:[],skylineGeo102:geom,bgeo:box,roofMat:roof,glassTrim:trim,wallFaces58:[faces]};
 for(let i=0;i<8;i++){const group=new THREE.Group(),blds=[];group.position.set(i,0,i*60);scene.add(group);
  for(let j=0;j<8;j++){const m=new THREE.Mesh(geom,faces),b=detailBatch102(box,roof,trim);m.position.set(j,5,-j*7);m.scale.set(4,10,7);b.root.position.copy(m.position);syncDetail102(b);group.add(m,b.root);blds.push({m,details:b.root,...b});}
  world.chunks.push({group,blds});}
 const batch=new Skyline174(scene,world),m=new THREE.Matrix4(),want=new THREE.Matrix4();
 assert.equal(batch.shells[0].count,64);assert.equal(batch.root.children.length,3);
 const c=world.chunks[2],b=c.blds[3];want.multiplyMatrices(c.group.matrix,b.m.matrix);batch.shells[0].getMatrixAt(19,m);assert.deepEqual(m.elements,want.elements);
 c.group.position.z+=500;b.m.visible=false;batch.dirty=true;batch.sync();assert.equal(batch.shells[0].count,63);
 b.m.visible=true;batch.dirty=true;batch.sync();assert.equal(batch.shells[0].count,64);batch.shells[0].getMatrixAt(19,m);assert.equal(m.elements[14],c.group.position.z+b.m.position.z);
 let disposed=0;for(const o of batch.root.children)o.addEventListener('dispose',()=>disposed++);
 batch.dispose();assert.equal(disposed,3);assert.equal(batch.root.parent,null);
});
test('V175 shader preserves texture and color, restores original material after render or error',()=>{
 const cache=new LiteMaterials175(),g=new THREE.Group(),texture=new THREE.Texture(),source=new THREE.MeshStandardMaterial({color:0x91ab72,map:texture,emissive:0x334455}),mesh=new THREE.Mesh(new THREE.BoxGeometry(),source);
 g.add(mesh);let cheap;cache.render([g],()=>{cheap=mesh.material;assert(cheap.isMeshLambertMaterial);assert.equal(cheap.map,texture);assert(cheap.color.equals(source.color));});
 assert.equal(mesh.material,source);source.color.set(0x112233);
 assert.throws(()=>cache.render([g],()=>{assert.equal(mesh.material,cheap);assert(cheap.color.equals(source.color));throw Error('render test');}));
 assert.equal(mesh.material,source);let n=0;cheap.addEventListener('dispose',()=>n++);cache.dispose();assert.equal(n,1);
});
test('V175 reduced duplicate crowd leaves all districts occupied; time and traffic safety bounds retained',()=>{
 assert.equal(legacyPeople175(true,'medium',.36),3);assert.equal(legacyPeople175(false,'medium',.36),14);assert.equal(trafficCap167(true,.28),12);
 for(const d of DISTRICTS163){const pos=spawn163(d.id,true),budget=lifeBudget169(true,.28),people=crowdCandidates169(pos.z,pos.x,true,.28).slice(0,budget.people);
  for(const side of [-1,1])assert(people.filter(c=>c.road===pos.road&&c.side===side).length>=5,d.id);
  assert(shopCandidates169(pos.z,pos.x,true,.28).length>=budget.shops);}
 for(const mode of [0,1,2])for(const t of [.033,.05,.1,.19,.25]){const s=simulationSteps175(t,true,'low',mode);assert(Math.abs(s.dt*s.n-t)<1e-9);assert(s.dt<=.051);}
 assert(simulationSteps175(.25,true,'low',2).n<simulationSteps175(.25,true,'low',0).n);
});
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(t,k)=>t[k]??(()=>{})});
test('V175 mobile World integration: batches recycle and lightweight render restores scenery on long travel',()=>{
 const old=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 const scene=new THREE.Scene();let w;const camera=new THREE.PerspectiveCamera(65,1.8,.1,400),weather={name:'Clear',rain:0,visibility:240};
 try{w=new World(scene,{mobile:true,quality:'low',scale167:.28,performance173:2,flyover130:true});
 const material=w.road.material,root=w.skyline174.root;let calls=0;
 for(let i=0;i<12;i++){const z=12000-i*65;w.update(z,.05,weather,-4);camera.position.set(0,5,z+8);camera.lookAt(0,0,z-40);camera.updateMatrixWorld();
  w.withMobileRender129(z,camera,null,()=>{calls++;assert(w.road.material.isMeshLambertMaterial);});
  assert.equal(w.road.material,material);assert.equal(root.parent,scene);
  const expected=w.chunks.flatMap(c=>c.blds).filter(b=>b.m.visible).length;assert.equal(w.skyline174.shells.reduce((n,m)=>n+m.count,0),expected);
  assert(w.streetLife169.visibleCount>=12);assert(w.streetLife169.shops.length>=12);
 }
 assert.equal(calls,12);w.disposeRemaining125();assert.equal(root.parent,null);
 }finally{w?.disposeRemaining125();globalThis.document=old;}
});
