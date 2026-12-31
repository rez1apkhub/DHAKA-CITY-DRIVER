import test from 'node:test';
import assert from 'node:assert/strict';
import {steeringState203,steeringStep203,steeringYaw203} from '../src/core/steering203.js';

const tiers=['rickshaw','premium','cng','car'];
function oldTap(v,tier,dt){
 const oldAttack=({rickshaw:.23,premium:.24,cng:.26,car:.28}[tier])+.12*Math.min(v/12,1);
 const u=1-oldAttack*(-Math.expm1(-dt/oldAttack))/dt;
 const r=({rickshaw:1.65,premium:1.85,cng:2.05,car:2.8}[tier]);
 return Math.min(v/r,1.43/(1+(v/4.9)**1.8))*u*(.60+.40*u);
}
test('V204 short steering taps have modest extra authority across all vehicle classes',()=>{
 for(const tier of tiers)for(const v of [1,3,6,10]){
  const dt=.10,s=steeringState203();
  const tap=steeringYaw203(v,steeringStep203(s,1,dt,v,tier),tier);
  const prev=oldTap(v,tier,dt);
  assert(tap>prev*1.10 && tap<prev*1.30,JSON.stringify({v,tier,tap,prev}));
  assert(Math.abs(steeringYaw203(v,1,tier))<1.51);
  assert.equal(steeringYaw203(v,-1,tier),-steeringYaw203(v,1,tier));
 }
});
test('V204 long holds at speed keep original maximum yaw, and reverse driving remains symmetric',()=>{
 for(const tier of tiers)for(const v of [10,14,19]){
  const expected=1.43/(1+(v/4.9)**1.8);
  assert(Math.abs(steeringYaw203(v,1,tier)-expected)<1e-12);
  assert.equal(steeringYaw203(-v,1,tier),-steeringYaw203(v,1,tier));
 }
});
test('V204 left-to-right change passes through neutral and ramps progressively, regardless of frame rate',()=>{
 for(const tier of tiers){
  const s={effort:1};
  assert(steeringStep203(s,-1,.016,5,tier)>0);
  steeringStep203(s,-1,.034,5,tier);
  assert(s.effort<0&&s.effort>-.15);
  const run=n=>{const a={effort:.94};let sum=0;
   for(let i=0;i<n;i++)sum+=steeringStep203(a,-1,.2/n,5,tier)*.2/n;
   return {end:a.effort,sum};
  };
  const a=run(6),b=run(24);
  assert(Math.abs(a.end-b.end)<1e-12);assert(Math.abs(a.sum-b.sum)<1e-12);
  for(let i=0;i<120;i++)steeringStep203(s,-1,1/60,5,tier);
  assert(s.effort<-.99);
  for(let i=0;i<20;i++)steeringStep203(s,0,.016,5,tier);
  assert.equal(s.effort,0);
 }
});
