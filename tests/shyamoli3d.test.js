import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Shyamoli3D } from '../src/game/shyamoli3d.js';
import { center } from '../src/core/roadplay.js';

test('construct actual Three.js models, batch static geometry, preserve bridge clearance and reuse district',()=>{
 // Canvas is only used for drawing labels; WebGL/real glyph rasterization is not claimed.
 const previous=globalThis.document;
 const grad={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>grad,measureText:s=>({width:s.length*22})},{get:(t,k)=>t[k]??(()=>{})});globalThis.document={createElement(){return {width:0,height:0,getContext:()=>ctx};}};
 try {
  const scene=new THREE.Scene(),world=new Shyamoli3D(scene,'low');
  assert.equal(world.setAnchor(0,-1),true);
  assert.equal(world.items.length,38);
  assert.equal(world.signs.length,39);
  assert.equal(world.setAnchor(-14,-1),false);
  scene.updateMatrixWorld(true);
  let instanced=0;
  for(const {g,p} of world.items){
   assert.ok(g.children.length>0);
   for(const child of g.children)if(child.isInstancedMesh)instanced++;
   const bounds=new THREE.Box3().setFromObject(g);
   assert.ok(!bounds.isEmpty());
   if(p.type!=='bridge'){
    // Actual modeled extent, not only nominal building footprint.
    for(let z=bounds.min.z;z<=bounds.max.z;z+=.5){
     const edge=p.side>0?bounds.min.x:bounds.max.x;
     assert.ok((edge-center(z))*p.side>9.4,p.id+' intrudes into the road');
    }
   }else{
    // Verify each batched box or label intersecting the bridge's central road has road clearance.
    const m=new THREE.Matrix4(),bb=new THREE.Box3();
    for(const child of g.children){
     if(child.isInstancedMesh){
      child.geometry.computeBoundingBox();
      for(let i=0;i<child.count;i++){
       child.getMatrixAt(i,m);m.premultiply(child.matrixWorld);
       bb.copy(child.geometry.boundingBox).applyMatrix4(m);
       const road=center((bb.min.z+bb.max.z)/2);
       if(bb.min.x<road+9&&bb.max.x>road-9)assert.ok(bb.min.y>5,'bridge road clearance');
      }
     }
    }
   }
  }
  assert.ok(instanced>37);
  world.update(1000);assert.ok(world.items.every(v=>!v.g.visible));
  world.update(0);assert.ok(world.items.some(v=>v.g.visible));
  assert.equal(world.setAnchor(-700,1),true);assert.equal(world.items.length,38);
  world.dispose();assert.equal(scene.children.length,0);
 } finally {globalThis.document=previous;}
});

test('V42 textured interiors and glass booths, day/night lighting, safe geometry and cache reuse',()=>{
 const previous=globalThis.document,grad={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>grad,measureText:s=>({width:s.length*18})},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{
  for(const direction of [-1,1]){
   const scene=new THREE.Scene(),w=new Shyamoli3D(scene,'high');w.setAnchor(0,direction);scene.updateMatrixWorld(true);
   for(const id of ['mithai','fulkoli','lazz-pharma','mirpur-pharma','shwapno','aarong','tasty-treat','getco','asa-university','ckd-hospital','shyamoli-cinema']){
    const {p,g}=w.items.find(v=>v.p.id===id);
    const display=g.children.find(m=>m.name==='shop:'+p.type);assert.ok(display&&display.material.map?.isTexture,id);
    assert.equal(display.rotation.y,-p.side*Math.PI/2);
   }
   for(const {p,g} of w.items.filter(v=>v.p.type==='atm')){assert.ok(g.getObjectByName('ATM security guard'),p.id);assert.ok(g.children.some(m=>m.material?.transparent&&m.material.opacity<.5));}
   const count=w.panels.size;assert.ok(count>=17);
   w.setNight(1);assert.ok([...w.panels.values()].filter(v=>v.nightLit).every(v=>v.mat.emissiveIntensity>.5));w.setNight(0);assert.ok([...w.panels.values()].every(v=>v.mat.emissiveIntensity===0));
   assert.ok(w.items.every(({g,p})=>{if(p.type==='bridge')return true;const b=new THREE.Box3().setFromObject(g);for(let z=b.min.z;z<=b.max.z;z+=.5){const edge=p.side>0?b.min.x:b.max.x;if((edge-center(z))*p.side<=9.4)return false;}return true;}));
   w.setAnchor(-740,direction);assert.equal(w.panels.size,count);w.dispose();assert.equal(w.panels.size,0);assert.equal(scene.children.length,0);
  }
 }finally{globalThis.document=previous;}
});
