import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mapPin180,mapFooter180,MAP_FOOTER180} from '../src/game/map180.js';
import {peopleGeometry181,detailBudget181} from '../src/game/people181.js';
import {sideBox182,sideShell182} from '../src/game/facades182.js';
import {rainCount184,lampPool183} from '../src/game/effects184.js';
import {LiteMaterials175} from '../src/game/liteMaterials175.js';
import {StreetLife169} from '../src/game/streetLife169.js';
import {CrowdFlow124} from '../src/core/crowd124.js';
import {WalkCache99} from '../src/core/walk99.js';
import {makeVehicle} from '../src/game/traffic.js';
import {bindThreePlayerLights183} from '../src/game/threeWheeler154.js';

const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*16})},{get:(t,k)=>t[k]??(()=>{})});
const fakeDocument={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
test('V180 footer draws three independent labels in separate positions; pins stay clear',()=>{
 const labels=[],g={save(){},restore(){},fillRect(){},fillText(t,x,y,max){labels.push({t,x,y,max});}};
 mapFooter180(g,130,18,{kind:'reverse',text:'↶ TURN BACK'},false);
 assert.deepEqual(labels.map(l=>l.t),['130m · 18s','ROUTE','↶ TURN BACK']);assert(labels[0].x<labels[1].x);assert(labels[0].y<labels[2].y);
 for(let x=-300;x<=300;x+=12)for(let y=-300;y<=300;y+=12){const q=mapPin180(x,y);assert(q.y+7<MAP_FOOTER180);assert(q.x>=11&&q.x<=139);}
});
test('V181 anatomy has bounded geometry, skin features, and a smaller rescue near-joint budget',()=>{
 const geo=peopleGeometry181();assert(geo.head.attributes.color);assert(geo.head.index.count/3<300);
 for(const g of Object.values(geo)){assert(g.index.count/3<300);const a=g.attributes.position.array;assert(a.every(Number.isFinite));g.dispose();}
 assert(detailBudget181(true,.28).cap<detailBudget181(true,.8).cap);assert(detailBudget181(false,1).cap<=60);
});
test('V181 and V182 actual instanced street actors keep capacity and finite transforms during walking',()=>{
 const old=globalThis.document;globalThis.document=fakeDocument;let life;
 try{const scene=new THREE.Scene();life=new StreetLife169(scene,true);const flow=new CrowdFlow124(.78),grid=new Map(),cache=new WalkCache99();
 for(let i=0;i<6;i++){flow.reset();life.reserve(12000,-7,.28,flow);life.update(12000,-7,.08,grid,cache,null,flow);}
 assert(life.visibleCount>0);assert(life.models.legs.count===life.visibleCount*2);assert(life.detailedCount181<=16);assert(life.models.calves.count===life.detailedCount181*2);assert(life.models.shoes.count===life.models.calves.count);
 const mat=new THREE.Matrix4();for(const m of Object.values(life.models))for(let i=0;i<m.count;i++){m.getMatrixAt(i,mat);assert(mat.elements.every(Number.isFinite));}
 life.planShops(12000,-7,.28,grid);assert(life.shops.length>0);assert(life.stalls.produce.count<=life.shops.length*9);assert(life.stalls.produce.count<=life.stalls.produce.instanceMatrix.count);
 }finally{life?.dispose();globalThis.document=old;}
});
test('V182 side facade uses one box and shared materials, only two end faces are textured with windows',()=>{
 const old=globalThis.document;globalThis.document=fakeDocument;
 try{
 const g=sideBox182(),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)assert.equal(uv.getX(i)>.5,Math.floor(i/4)>=4);
 const a=new THREE.Mesh(),b=new THREE.Mesh();sideShell182(a,0xadacac);sideShell182(b,0xadacac);assert.equal(a.geometry,b.geometry);assert.equal(a.material,b.material);assert(a.material.map);assert(!Array.isArray(a.material));
 g.dispose();
 }finally{globalThis.document=old;}
});
test('V183 street diffuse per-pixel material preserves maps and shares source lifecycle; ordinary scenery stays Lambert',()=>{
 const m=new THREE.MeshStandardMaterial({map:new THREE.Texture()}),g=new THREE.BoxGeometry(),a=new THREE.Mesh(g,m),b=new THREE.Mesh(g,m),lite=new LiteMaterials175();
 let p,l,disposed=0;
 lite.render([a],()=>{l=a.material;p=b.material;assert(l.isMeshLambertMaterial);assert(p.isMeshPhongMaterial);assert.equal(p.map,m.map);p.addEventListener('dispose',()=>disposed++);},[b]);
 assert.equal(a.material,m);assert.equal(b.material,m);m.dispose();assert.equal(disposed,1);assert.equal(lite.pixel183.size,0);assert.equal(lite.cache.size,0);lite.dispose();
});
test('V183 CNG headlamp is independently controlled, both bodies share visual textures',()=>{
 const old=globalThis.document;globalThis.document=fakeDocument;
 try{const a=makeVehicle('cng','cng-classic'),b=makeVehicle('cng','cng-classic'),h0=a.getObjectByName('headlamp-lens183'),h1=b.getObjectByName('headlamp-lens183');assert(h0&&h1);assert.equal(h0.material,h1.material);
 const set=bindThreePlayerLights183(a);set(true);assert.equal(h0.material.emissiveIntensity,1.22);assert.equal(h1.material.emissiveIntensity,.08);set(false);assert.equal(h0.material.emissiveIntensity,.08);assert(a.getObjectByName('rear window').material.map);
 }finally{globalThis.document=old;}
});
test('V184 rescue rain draw count drops, desktop and normal mobile retain original count',()=>{
 assert.equal(rainCount184(320,false,2),320);assert.equal(rainCount184(320,true,0),320);assert(rainCount184(320,true,2)<rainCount184(320,true,1));
 const stops=[];lampPool183({createRadialGradient:()=>({addColorStop:(a,b)=>stops.push([a,b])}),fillRect(){}},128,128);
 assert.equal(stops.length,5);assert.equal(stops.at(-1)[0],1);assert(stops.at(-1)[1].endsWith(',0)'));
});
