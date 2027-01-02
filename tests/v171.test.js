import test from 'node:test';
import assert from 'node:assert/strict';
import {steeringState171,steeringStep171,resetSteering171,limitSteeringYaw171} from '../src/core/steering171.js';
import {steerResponse136,rickshawYaw136} from '../src/core/driving136.js';
import {Store} from '../src/core/state.js';
import {launchTour170} from '../src/core/explorer170.js';
import {setControl,releaseAll} from '../src/core/controls.js';

const run=(s,target,seconds,n,speed=3,tier='rickshaw')=>{
 const dt=seconds/n;let area=0;
 for(let i=0;i<n;i++)area+=steeringStep171(s,target,dt,speed,tier)*dt;
 return area;
};
test('V171 steering integral is frame-rate independent and left/right symmetric',()=>{
 for(const tier of ['rickshaw','premium','cng','car']){
  const runSequence=n=>{
   const s=steeringState171();
   return run(s,1,.14,n,6,tier)+run(s,-1,.21,n,6,tier)+run(s,0,.10,n,6,tier);
  };
  assert(Math.abs(runSequence(4)-runSequence(40))<1e-9,tier);
  const a=steeringState171(),b=steeringState171();
  assert(Math.abs(run(a,1,.25,10,8,tier)+run(b,-1,.25,10,8,tier))<1e-10,tier);
 }
});
test('V171 short taps give gentle corrections instead of abrupt yaw at both city and top speed',()=>{
 for(const speed of [3,8.33]){
  const state=steeringState171();let old=0,oldAngle=0,angle=0;
  for(let i=0;i<36;i++){
   const t=i<12?1:0,dt=1/120;
   old=steerResponse136(old,t,dt);
   oldAngle+=rickshawYaw136(speed,old)*dt;
   angle+=limitSteeringYaw171(rickshawYaw136(speed,steeringStep171(state,t,dt,speed)),speed)*dt;
  }
  assert(angle>0&&angle<oldAngle*.20);
  assert(angle*180/Math.PI<2);
  assert.equal(state.effort,0);
 }
});
test('V171 long hold reaches full authority for all four vehicle tiers, including slow tight turns',()=>{
 for(const tier of ['rickshaw','premium','cng','car']){
  const state=steeringState171();
  run(state,1,.6,36,3,tier);
  assert.equal(state.effort,1);
  assert.equal(steeringStep171(state,1,1/30,3,tier),1);
  assert.equal(steeringStep171(state,0,.085,3,tier)<=.40,true);
  assert.equal(state.effort,0);
  assert.equal(steeringStep171(state,0,1/30,3,tier),0);
 }
 assert.equal(limitSteeringYaw171(rickshawYaw136(3,1),3),rickshawYaw136(3,1));
});
test('V171 reversing steering passes through neutral; analog demand does not overshoot',()=>{
 const state=steeringState171();
 run(state,1,.6,20);
 const avg=steeringStep171(state,-1,.04,3);
 assert(avg>0&&state.effort>0&&state.effort<1);
 steeringStep171(state,-1,.045,3);
 assert(Math.abs(state.effort)<1e-9);
 steeringStep171(state,-1,.04,3);
 assert(state.effort<0&&state.effort>-.2);
 run(state,.35,.4,20);
 assert(Math.abs(state.effort-.35)<1e-9);
 assert(Math.abs(steeringStep171(state,.35,.075,3)-(.35*.35+.65*.35*.35))<1e-9);
 assert.equal(resetSteering171(state),0);
 assert.equal(state.effort,0);
});
test('V171 speed-aware cap preserves reverse symmetry, parking and low-speed steering',()=>{
 assert.equal(limitSteeringYaw171(2.5,3),2.5);
 const cap=limitSteeringYaw171(2.5,8.33);
 assert(cap>0&&cap<1);
 assert.equal(limitSteeringYaw171(-2.5,-8.33),-cap);
 assert.equal(limitSteeringYaw171(.05,8.33),.05);
 assert.equal(rickshawYaw136(0,1),0);
 assert.equal(rickshawYaw136(-3,1),-rickshawYaw136(3,1));
 assert.equal(limitSteeringYaw171(NaN,3),0);
});
test('V171 live DriveGame uses progressive input for touch controls and clears it on pause',async(t)=>{
 const prev={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,window:globalThis.window,localStorage:globalThis.localStorage};
 t.after(()=>Object.assign(globalThis,prev));
 const grad={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(o,k)=>o[k]??(()=>{})});
 function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 const {DriveGame}=await import('../src/game/driveGame.js');
 const store=new Store(),cfg=launchTour170('market',store.data.explorer170);
 const g=new DriveGame(store.data,{...cfg,mobile96:true,quality167:'low',scale167:.48},{toast(){},onCollisionFine(){return 0},onDamage(){}},el());
 try{
  g.p.speed=3;g.traffic.update=()=>{};g.traffic.collide=()=>[];g.traffic.nearMiss=()=>[];
  g.world.nearbyPedestrians97=()=>[];
  setControl('left','test',true);
  for(let i=0;i<4;i++){g.update(.025,false);assert(g.steer>0&&g.steer<.76);}
  // V233: a 100ms touch should travel only about one third of full lock.
  assert(g.steering171.effort>.30&&g.steering171.effort<.42);
  setControl('left','test',false);
  for(let i=0;i<12;i++)g.update(.025,false);
  assert.equal(g.steering171.effort,0);assert.equal(g.steer,0);
  setControl('right','test',true);
  for(let i=0;i<60;i++)g.update(.025,false);
  assert(g.steering171.effort<-.95);assert(g.steer<-.95);
  g.setPaused(true);assert.equal(g.steering171.effort,0);assert.equal(g.steer,0);
  g.setPaused(false);g.update(.025,false);assert.equal(g.steer,0);
  assert(Number.isFinite(g.p.yaw));
 }finally{releaseAll();g.dispose();}
});
