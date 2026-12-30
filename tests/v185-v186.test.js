import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {steeringState185,steeringStep185,resetSteering185,steeringGain185,limitSteeringYaw185} from '../src/core/steering185.js';
import {limitSteeringYaw171} from '../src/core/steering171.js';
import {rickshawYaw136} from '../src/core/driving136.js';
import {StreetLife169} from '../src/game/streetLife169.js';
import {marketFacade170,marketGoods170} from '../src/game/market170.js';
import {drawAwning186,drawShirt186} from '../src/game/detail186.js';
const tiers=['rickshaw','premium','cng','car'];
function step(s,t,seconds,n,v,tier){
 let area=0;for(let i=0;i<n;i++)area+=steeringStep185(s,t,seconds/n,v,tier)*seconds/n;return area;
}
test('V185 easing is consistent across frame rates, supports all tiers and mirrors reverse input',()=>{
 for(const tier of tiers){
  const seq=(n,sign)=>{const s=steeringState185();return step(s,sign,.1,n,3,tier)+step(s,-sign,.28,n,3,tier)+step(s,0,.15,n,3,tier);};
  assert(Math.abs(seq(1,1)-seq(30,1))<1e-9);assert(Math.abs(seq(4,1)+seq(4,-1))<1e-9);
 }
});
test('V185 short taps remain precise, long holds preserve full steering and release settles',()=>{
 for(const tier of tiers){
  const s=steeringState185(),early=step(s,1,.05,6,3,tier);
  assert(early>.00001&&s.effort<.05);
  step(s,1,.55,32,3,tier);assert.equal(s.effort,1);
  assert.equal(steeringStep185(s,1,.025,3,tier),1);
  const a=steeringStep185(s,0,.04,3,tier);assert(a>0&&s.effort>0&&s.effort<1);
  step(s,0,.12,4,3,tier);assert.equal(s.effort,0);
  resetSteering185(s);assert.equal(s.effort,0);
 }
 for(const speed of [3,8.33]){
  const s=steeringState185();let angle=0;
  for(let i=0;i<36;i++)angle+=limitSteeringYaw185(rickshawYaw136(speed,steeringStep185(s,i<12?1:0,1/120,speed)),speed)/120;
  assert(angle>0&&angle*180/Math.PI<2);
 }
});
test('V185 opposite-input transition crosses neutral and gain/cap remain continuous and symmetric',()=>{
 const s=steeringState185();step(s,1,.6,30,3,'cng');step(s,-1,.125,5,3,'cng');assert(Math.abs(s.effort)<1e-10);
 step(s,-1,.05,6,3,'cng');assert(s.effort<0&&s.effort>-.05);
 for(const tier of tiers){
  assert(Math.abs(steeringGain185(5.001,tier)-steeringGain185(4.999,tier))<.002);
  assert.equal(steeringGain185(5,tier),steeringGain185(-5,tier));
 }
 for(const v of [0,3,4.3,6,9,15])for(const r of [.05,1,3]){
  assert(Math.abs(limitSteeringYaw185(r,v))<=limitSteeringYaw171(100,v)+1e-12);
  assert.equal(limitSteeringYaw185(r,v),-limitSteeringYaw185(-r,-v));
 }
});
test('V186 eight unique market families retain clear two-line labels and all textures stay compact',()=>{
 const labels=[],ops=[],grad={addColorStop(){}};
 const ctx=new Proxy({fillText:t=>labels.push(t),createLinearGradient:()=>grad,fillRect:(...a)=>ops.push(a)},{get:(o,k)=>o[k]??(()=>{})});
 for(const type of Object.keys(marketGoods170))marketFacade170(ctx,type,['বাংলা',type,0x448844]);
 assert.equal(labels.length,16);assert(ops.length>700);
 drawAwning186(ctx,128,128);drawShirt186(ctx,128,128);
 const prev=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 const scene=new THREE.Scene(),life=new StreetLife169(scene,true);
 try{
  assert.equal(life.models.body.material.map.image.width,128);
  assert.equal(life.stalls.roof.material.map.image.height,128);
  let batches=0;life.root.traverse(o=>{if(o.isInstancedMesh)batches++;});assert.equal(batches,22);
  for(const m of life.signs.values()){assert.equal(m.material.map.image.width,512);assert.equal(m.material.map.image.height,384);}
 }finally{life.dispose();globalThis.document=prev;}
});
