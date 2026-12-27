import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {Streetscape52,lotPose52,lotVisible52,STREET_TYPES52} from '../src/game/city52.js';
import {Atmosphere52,weatherVisual52,sunVector52} from '../src/game/weather52.js';
import {Paving52} from '../src/game/paving52.js';
import {center} from '../src/core/roadplay.js';
import {makeShyamoliLayout,districtOccupies} from '../src/core/shyamoliDistrict.js';
import {branchOpen} from '../src/core/junctions.js';
import {World} from '../src/game/world.js';
import {deodarTree} from '../src/game/footpath43.js';
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
test('twelve storefront designs, safe lots outside both roads and reserved landmarks / branches',()=>{
 assert.equal(STREET_TYPES52.length,30);const layout=makeShyamoliLayout(0);
 for(let z=-500;z<=500;z+=7.5)for(const s of [-1,1]){
  const lot=lotPose52(z,s);
  for(const dz of [-4,0,4])for(const x of [lot.x-2.5,lot.x+2.5]){
   const off=x-center(z+dz);assert.ok(Math.abs(off)>=13);if(s<0)assert.ok(off>-25);
  }
  if(branchOpen(z,s,7)||districtOccupies(layout,z,s,6))assert.equal(lotVisible52(z,s,layout,null),false);
 }
 assert.equal(lotVisible52(0,1,null,0),false);
});
test('streamed streetscape anchored to fixed world lots, quality LOD, no allocation growth and night lighting',()=>{
 const scene=new THREE.Scene(),city=new Streetscape52(scene,'low');city.update(0,null,null);
 const map=()=>new Map(city.lots.filter(l=>l.slot.visible).map(l=>[l.s+':'+l.slot.position.z,[l.variant,l.slot.position.x]]));
 const a=map();city.update(-60,null,null);const b=map();let shared=0;for(const [k,v] of a)if(b.has(k)){shared++;assert.deepEqual(b.get(k),v);}assert.ok(shared>12);
 for(let z=0;z>-5000;z-=113)city.update(z,null,null);
 assert.equal(city.root.children.length,72);assert.ok(city.lots.every(l=>l.slot.children.length<=1));
 city.setNight(1);assert.ok([...city.panels.values()].some(m=>m.emissiveIntensity>.5));
 city.setNight(0);assert.ok([...city.panels.values()].every(m=>m.isMeshBasicMaterial?m.color.r===1:m.emissiveIntensity===0));
 city.dispose();assert.equal(scene.children.length,0);
});
test('smooth weather transitions preserve wetness after rain and directional sun changes',()=>{
 let a={rain:0,wet:0,cloud:.25,visibility:240};
 for(let i=0;i<200;i++)a=weatherVisual52(a,{rain:1,name:'Monsoon rain',visibility:105},.05);
 assert.ok(a.rain>.99&&a.wet>.99&&a.visibility<106);
 for(let i=0;i<40;i++)a=weatherVisual52(a,{rain:0,name:'Clear',visibility:240},.05);
 assert.ok(a.rain<.35&&a.wet>.8&&a.visibility>185);
 assert.ok(sunVector52(.3).x>0&&sunVector52(.7).x<0);assert.ok(Math.abs(sunVector52(.5).length()-1)<1e-8);
});
test('real World integrates bounded rain, wet road, lamp pools, paving and landmark masking',()=>{
 const scene=new THREE.Scene(),w=new World(scene,{quality:'low'});
 w.setTime(.9);w.setShyamoli(0,-1);w.setParliament(-300);
 for(let i=0;i<80;i++)w.update(-i*.5,.05,{name:'Monsoon rain',rain:1,visibility:105});
 assert.ok(w.rain.visible&&w.rain.isLineSegments);assert.ok(w.roadMat.roughness<.65&&w.bypass.material.roughness<.75);
 assert.ok(w.atmosphere52.pools.visible&&w.atmosphere52.pools.material.opacity>.3);
 assert.equal(w.rain.geometry.attributes.position.count,320);assert.ok(scene.fog.far<125);
 assert.ok(w.paving52.tactile.count>0&&w.paving52.tactile.count<=600);
 assert.ok(w.streetscape52.lots.filter(l=>l.slot.visible).every(l=>l.local||!districtOccupies(w.shyamoli.layout,l.slot.position.z,l.s,6)));
 w.streetscape52.dispose();w.atmosphere52.dispose();w.paving52.dispose();assert.equal(scene.getObjectByName('streetlight-pools52'),undefined);
});
test('deodar keeps recognizable tree form with instanced branch geometry and extra foliage at high',()=>{
 const low=deodarTree('low'),high=deodarTree('high');assert.equal(low.name,'debdaru-tree');assert.ok(high.children.length>low.children.length);
 assert.ok(high.children.some(o=>o.isInstancedMesh&&o.material.alphaTest>.3));
});

test('V58 food lots and fictional billboards have stable physical signage and far building shells',()=>{
 const city=new Streetscape52(new THREE.Scene(),'low');city.update(0,null,null);
 const kinds=city.restLots58().map(p=>p.kind);for(const kind of ['tea','hotel','paan','restaurant'])assert.ok(kinds.includes(kind),kind);
 assert.ok(city.templates.some(g=>{let ad=false;g.traverse(o=>{if(o.name==='billboard58'||o.material?.map===city.panels.get('ad58-0')?.map)ad=true});return ad;}));
 for(const g of city.farTemplates){assert.ok(g.getObjectByName('building-shell58'));assert.ok(g.children.some(o=>o.geometry===city.plane));}
 for(const lot of city.lots.filter(l=>l.slot.visible)){assert.equal(lot.slot.rotation.x,0);assert.equal(lot.slot.rotation.z,0);assert.ok(lot.slot.rotation.y===0||lot.slot.rotation.y===Math.PI);}
 city.dispose();
});

test('V62 facade window layouts are bounded and emission masks use the same coordinates',async()=>{
 const {facadeWindows62,facadeTex,facadeLit}=await import('../src/game/textures.js');
 const counts=new Set();
 for(let i=0;i<10;i++){
  const windows=facadeWindows62(i);counts.add(windows.length);
  assert.ok(windows.some(w=>w.lit)&&windows.some(w=>!w.lit));
  for(const w of windows)assert.ok(w.x>0&&w.y>0&&w.x+w.ww<512&&w.y+w.wh<512);
  assert.equal(facadeTex(i).image.width,facadeLit(i).image.width);
  assert.equal(facadeTex(i).image.height,facadeLit(i).image.height);
 }
 assert.ok(counts.size>=3);
});
test('V62 distant commercial upper detail stays bounded to two additional planes',()=>{
 const city=new Streetscape52(new THREE.Scene(),'low');
 for(let i=0;i<city.farTemplates.length;i++){
  const g=city.farTemplates[i],upper=g.children.filter(o=>o.name==='distant-upper62');
  assert.equal(upper.length,STREET_TYPES52[i].height>=6.7&&!STREET_TYPES52[i].residential?2:0);
  for(const m of upper){assert.ok(m.position.y>3.8&&m.material.map);assert.ok(Math.abs(m.rotation.y)===Math.PI/2);}
 }
 city.dispose();
});
