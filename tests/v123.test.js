import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Streetscape52} from '../src/game/city52.js';
import {drawAsphalt94} from '../src/game/visual94.js';
import {drawUpper} from '../src/game/storefront42.js';
test('V123 asphalt baking deterministic and bounded, no external textures',()=>{
 const draw=()=>{let n=0,first=[];const ctx={fillStyle:'',fillRect(...r){n++;if(first.length<30)first.push([this.fillStyle,...r]);}};drawAsphalt94(ctx,1024,1024);return {n,first};};
 const a=draw();assert.deepEqual(a,draw());assert.ok(a.n>23000&&a.n<25000);
});
test('V123 signage has stable contrast, facade still uses lit standard material',()=>{
 const scene=new THREE.Scene(),city=Object.create(Streetscape52.prototype);city.panels=new Map();city.plane=new THREE.PlaneGeometry(1,1);
 const group=new THREE.Group(),texture=new THREE.Texture();scene.add(group);
 const sign=city.panel(group,'label52-test',texture,1,1,1,2,1,true),facade=city.panel(group,'shop52-test',texture,1,1,1,2,1,true);
 assert.ok(sign.material.isMeshBasicMaterial);assert.equal(sign.material.toneMapped,false);assert.ok(facade.material.isMeshStandardMaterial);
 city.setNight(1);assert.equal(sign.material.color.r,.72);assert.equal(facade.material.emissiveIntensity,.58);city.setNight(0);assert.equal(sign.material.color.r,1);
});
test('V123 all facade styles bake reflection geometry onto canvas',()=>{
 let fills=0;const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),fill(){fills++;}},{get:(o,k)=>o[k]??(()=>{})});for(const style of ['glass','brick','cream','render'])drawUpper(ctx,style);assert.ok(fills>=12);
});
