import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CrowdFlow124,crowdWalk124} from '../src/core/crowd124.js';
import {WalkCache99,clearWalk99} from '../src/core/walk99.js';
import {center} from '../src/core/roadplay.js';
test('V124 reservations prevent crossing through an occupied position, allow lateral movement',()=>{
 const flow=new CrowdFlow124(),a={},b={};
 assert.ok(flow.reserve(a,0,0));assert.ok(flow.reserve(b,0,1));
 assert.equal(flow.move(a,0,2),false);assert.equal(flow.move(a,0,.4),false);
 assert.ok(flow.move(a,1,0));assert.ok(flow.move(b,0,-1));assert.ok(flow.move(a,1,2));
 flow.release(a);assert.equal(flow.actors.size,1);assert.equal(flow.cells.size,1);
});
test('V124 approaching sidewalk pedestrians keep safe gap and remain visible across repeated frames',()=>{
 const cache=new WalkCache99();let z,x;
 for(let q=30;q<130&&!Number.isFinite(z);q++)for(let a=10;a<16;a+=.25)if([q,q+.5,q+1,q-1].every(p=>clearWalk99(p,a,[],cache))){z=q;x=a;break;}
 assert.ok(Number.isFinite(z));
 const a={walkZ:z,x99:x,dir99:1},b={walkZ:z+1,x99:x,dir99:-1};
 for(let i=0;i<150;i++){
  const flow=new CrowdFlow124();
  for(const p of [a,b])assert.ok(flow.reserve(p,center(p.walkZ)+p.x99,p.walkZ));
  for(const p of [a,b])assert.ok(crowdWalk124(p,.025,.9,()=>x,null,cache,null,flow));
  assert.ok(Math.hypot(center(a.walkZ)+a.x99-center(b.walkZ)-b.x99,a.walkZ-b.walkZ)>=.719999);
 }
 assert.ok(Math.abs(a.walkZ-z)>.15||Math.abs(a.x99-x)>.15);
});
test('V124 lifecycle releases held controls on browser backgrounding',async()=>{
 const {bindKeyboard,setControl,input,releaseAll}=await import('../src/core/controls.js');const old=globalThis.addEventListener,doc=globalThis.document,events={};
 globalThis.addEventListener=(k,f)=>events[k]=f;globalThis.document={hidden:true,addEventListener:(k,f)=>events[k]=f,querySelectorAll:()=>[]};
 try{bindKeyboard(()=>{});setControl('gas','touch',true);events.visibilitychange();assert.equal(input.gas,0);setControl('left','touch',true);events.pagehide();assert.equal(input.left,0);}finally{releaseAll();globalThis.addEventListener=old;globalThis.document=doc;}
});
test('V124 actual streamed world keeps visible sidewalk crowds separated and hidden lots detached',async()=>{
 const THREE=await import('three'),{World}=await import('../src/game/world.js'),previous=globalThis.document,grad={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(t,k)=>t[k]??(()=>{})});
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{
  const scene=new THREE.Scene(),world=new World(scene,{quality:'low'});world.mobile96=true;world.renderScale81=.75;world.setTime(.5);
  for(let i=0;i<36;i++){
   const z=-i*15;world.update(z,.033,{name:'Clear',rain:0,visibility:240});scene.updateMatrixWorld(true);
   const walkers=[...world.chunks.flatMap(c=>c.pedestrians.map(p=>p.mesh)),...world.street46.chunks.flatMap(c=>c.people.map(p=>p.a)),...world.street46.branchWalks55.filter(b=>b.g.visible).flatMap(b=>b.people.map(p=>p.a))].filter(m=>m.visible).map(m=>m.getWorldPosition(new THREE.Vector3()));
   for(let j=0;j<walkers.length;j++)for(let k=j+1;k<walkers.length;k++)assert.ok(Math.hypot(walkers[j].x-walkers[k].x,walkers[j].z-walkers[k].z)>=.71999, 'frame '+i+' positions '+walkers[j].toArray()+' / '+walkers[k].toArray());
   for(const lot of world.streetscape52.lots)if(!lot.slot.visible)assert.equal(lot.slot.children.length,0);
  }
 }finally{globalThis.document=previous;}
});
