import test from 'node:test';
import assert from 'node:assert/strict';
import {steeringState223,steeringStep223,steeringYaw223,steeringRate223,steeringMove223,steeringEnvelope223,steeringRisk223,steeringProfile223,wheelAngle223,CNG_CONTACT_LENGTH223,CNG_CONTACT_WIDTH223} from '../src/core/steering223.js';
import {steeringState203,steeringStep203,steeringYaw203} from '../src/core/steering203.js';
import {turboYaw219} from '../src/core/turboHandling219.js';
import {steerScale97} from '../src/core/roadContact97.js';
import {steeringDemand223,setControl,releaseAll} from '../src/core/controls.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {headingAfterMove65} from '../src/core/roadplay.js';
import {KINDS} from '../src/game/traffic.js';
import {worldPose,sweptImpact} from '../src/core/physics50.js';
const tiers=['rickshaw','premium','cng','car'];
test('V223 sensitive first tap and exact elapsed-time steering response at 20, 30, 60 and 120 Hz',()=>{
 for(const tier of tiers)for(const v of [3,8,12,20,30]){
  const step=(n,dir)=>{const s=steeringState223();let sum=0;for(let i=0;i<n;i++)sum+=steeringStep223(s,dir,.1/n,v,tier)*.1/n;return [sum,s.effort];};
  const [base,end]=step(12,1);assert(base>.02&&base<.075);assert(end>.48&&end<.75);
  for(const n of [2,3,6,12]){assert(Math.abs(step(n,1)[0]-base)<1e-9);assert(Math.abs(step(n,-1)[0]+base)<1e-9);}
  const s=steeringState223();for(let i=0;i<90;i++)steeringStep223(s,1,1/60,v,tier);
  assert(s.effort>.999&&s.effort<=1);
  steeringStep223(s,-1,.05,v,tier);assert(s.effort<0&&s.effort>-.55);
  for(let i=0;i<24;i++)steeringStep223(s,0,1/60,v,tier);assert.equal(s.effort,0);
 }
});
test('V223 independent vehicle geometry, responsive CNG high-speed corrections and continuous steering limit',()=>{
 assert.equal(new Set(tiers.map(t=>steeringProfile223(t).attack)).size,4);
 assert.equal(steeringYaw223(0,1,'cng'),0);
 assert.equal(steeringYaw223(-8,1,'cng'),-steeringYaw223(8,1,'cng'));
 for(const tier of tiers){
  let prev=0;
  for(let i=1;i<=350;i++){
   const v=i/10,rate=steeringYaw223(v,1,tier);
   assert(rate>0&&rate<1.7);assert(Math.abs(rate-prev)<.08);prev=rate;
   assert(v*rate<=steeringProfile223(tier).lateral+.001);
  }
  assert(wheelAngle223(3,1,tier)>wheelAngle223(20,1,tier));
 }
 for(const v of [8,12,16,22,28]){
  const a=steeringState203(),b=steeringState223();let old=0,now=0;
  for(let i=0;i<10;i++){const dt=.01;old+=turboYaw219({speed:v,yaw:0},steeringYaw203(v,steeringStep203(a,1,dt,v,'cng'),'cng')*steerScale97({speed:v}),true)*dt;now+=steeringYaw223(v,steeringStep223(b,1,dt,v,'cng'),'cng')*dt;}
  assert(now>old*3);assert(now<.04);
 }
 assert.equal(KINDS.cng.l,CNG_CONTACT_LENGTH223);assert.equal(KINDS.cng.w,CNG_CONTACT_WIDTH223);assert(CNG_CONTACT_LENGTH223>=2.169&&CNG_CONTACT_LENGTH223<2.6);
});
test('V223 CNG at 72 km/h counter-steers before curb contact at two previously failing road bends',()=>{
 for(const z of [-80,330]){
  const make=()=>({speed:20,z,x:-8.2,yaw:.15,width:1.35,length:2.35,flyoverEnabled130:true,flyover130:false});
  const old=make(),p=make(),a=steeringState203(),b=steeringState223();let oldHit=false,newHit=false;
  for(let i=0;i<20;i++){
   const dt=.025,u=steeringStep203(a,-1,dt,old.speed,'cng');
   old.yaw+=turboYaw219(old,steeringYaw203(old.speed,u,'cng')*steerScale97(old),true)*dt;
   const n=advanceRoad(old,dt);oldHit||=n.hit;Object.assign(old,{yaw:headingAfterMove65(old.z,n.z,old.yaw),x:n.x,z:n.z});
   const v=steeringStep223(b,-1,dt,p.speed,'cng'),r=steeringRate223(p,v,-1,dt,'cng');
   const q=steeringMove223(p,r,dt,advanceRoad);newHit||=q.hit;Object.assign(p,q);
  }
  assert(oldHit);assert(!newHit);assert(p.x>old.x+.2);
 }
});
test('V223 steering predictive arc preserves speed on clear turns, eases imminent contact and distinguishes separated traffic levels',()=>{
 const p={x:-6.5,z:40,yaw:0,speed:12,width:1.35,length:2.35,flyoverEnabled130:false,flyover130:false};
 const base={cap:24,decel:4},s={effort:.1},car={type:'veh',x:p.x,z:34,w:1.8,l:4.2,dir:-1,speed:0};
 assert.equal(steeringEnvelope223(p,s,.1,'cng',1,1,base,[]),base);
 const risk=steeringRisk223(p,s,.1,'cng',1,1,[car]);assert.equal(risk?.kind,'traffic');
 const e=steeringEnvelope223(p,s,.1,'cng',1,1,base,[car]);assert(e.cap<base.cap&&e.cap>=5.8);
 assert(!steeringRisk223(p,s,.1,'cng',1,1,[{...car,x:5.5}]));
 const edge={...p,x:-9.5,yaw:.28};assert.equal(steeringRisk223(edge,{effort:.5},1,'cng',1,1,[])?.kind,'edge');
 const stopped=steeringMove223(edge,-.2,.05,()=>({x:edge.x,z:edge.z,hit:true}));assert(stopped.yaw<edge.yaw);assert.equal(stopped.x,edge.x);
});
test('V223 steering-only road assist is bounded, neutral and does not override a player turn at junctions or across lanes',()=>{
 for(const dir of [-1,1]){
  const p={x:dir*6.5,z:40,yaw:dir===-1?0:Math.PI,speed:12};
  const r=steeringRate223(p,0,0,.03,'cng');assert(Math.abs(r)<=.30);
  const full=steeringRate223(p,1,1,.03,'cng');assert(Math.abs(full-r-steeringYaw223(12,1,'cng'))<1e-9);
  const crossing={...p,z:-120};assert.equal(steeringRate223(crossing,0,0,.03,'cng'),0);
  assert.equal(steeringRate223({...p,speed:-4},0,0,.03,'cng'),0);
 }
});
test('V223 brief taps between physics frames register once, multi-touch remains independent, no ghost steering after cancellation',()=>{
 try{
  setControl('left','short',true);setControl('left','short',false);
  assert(steeringDemand223(.05)>.65);assert.equal(steeringDemand223(.05),0);
  setControl('right','held',true);setControl('turbo','boost',true);assert.equal(steeringDemand223(.05),-1);
  setControl('right','held',false);assert.equal(steeringDemand223(.05),0);
  setControl('left','one',true);setControl('right','two',true);setControl('left','one',false);setControl('right','two',false);assert.equal(steeringDemand223(.05),0);
  setControl('left','last',true);setControl('left','last',false);releaseAll();assert.equal(steeringDemand223(.05),0);
 }finally{releaseAll();}
});

test('V223 manual tap-hold and counter-steer clear moving traffic at normal and boosted CNG speed',()=>{
 for(const speed of [12,16,20]){
  const old={x:-6.15,z:215,yaw:0,speed,width:1.35,length:2.35,flyoverEnabled130:false},p={...old};
  const a=steeringState203(),b=steeringState223(),actor={x:-6.15,z:215-(speed-4)*1.6-3.5,dir:-1,type:'veh',w:1.8,l:4.2,speed:4};
  let oldHit=false,newHit=false,edge=false;
  for(let i=0;i<100;i++){
   const dt=.02,t=i*dt,demand=t<.64?1:t<1.28?-1:0,ab=worldPose(actor,true);
   actor.z-=actor.speed*dt;
   const aa=worldPose(actor,true),ob=worldPose(old),pb=worldPose(p);
   const u=steeringStep203(a,demand,dt,speed,'cng');
   old.yaw+=turboYaw219(old,steeringYaw203(speed,u,'cng')*steerScale97(old),true)*dt;
   const n=advanceRoad(old,dt);Object.assign(old,{yaw:headingAfterMove65(old.z,n.z,old.yaw),x:n.x,z:n.z});
   const us=steeringStep223(b,demand,dt,speed,'cng'),r=steeringRate223(p,us,demand,dt,'cng'),q=steeringMove223(p,r,dt,advanceRoad);
   edge||=q.hit;Object.assign(p,q);
   oldHit||=!!sweptImpact(ob,worldPose(old),ab,aa);newHit||=!!sweptImpact(pb,worldPose(p),ab,aa);
  }
  assert(oldHit);assert(!newHit&&!edge);assert(p.x<-7.5&&p.x>-10.05);
 }
});
test('V223 live CNG DriveGame responds during boost, preserves actual collision dimensions, clears steering on pause',async()=>{
 const prev={document:globalThis.document,window:globalThis.window,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,localStorage:globalThis.localStorage};
 const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(o,k)=>o[k]??(()=>{})});
 function el(){const kids=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!kids.has(k))kids.set(k,el());return kids.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 let g;
 try{
  const {Store}=await import('../src/core/state.js'),{launchTour170}=await import('../src/core/explorer170.js'),{DriveGame}=await import('../src/game/driveGame.js');
  const store=new Store();store.data.career.active='cng';store.data.career.owned.push('cng');
  const cfg=launchTour170('market',store.data.explorer170);
  g=new DriveGame(store.data,{...cfg,mobile96:true,quality167:'low',scale167:.48},{toast(){},onCollisionFine(){return 0},onDamage(){}},el());
  g.traffic.clear();g.traffic.update=()=>{};g.world.nearbyPedestrians97=()=>[];
  Object.assign(g.p,{x:-8.2,z:-80,yaw:.15,speed:20,flyover130:false});g.condition=100;g.battery=100;g.driverEnergy=100;
  assert.equal(g.p.length,CNG_CONTACT_LENGTH223);assert.equal(g.p.width,CNG_CONTACT_WIDTH223);
  setControl('turbo','boost',true);setControl('right','counter',true);
  for(let i=0;i<20;i++)g.update(.025,false);
  g.updateVisual(.025);assert.equal(g.signalOfficers227.length,3);assert(g.signalOfficers227.filter(o=>o.visible).length>=2);
  assert(g.turboActive);assert(g.p.x>-10.05&&g.p.x< -6);assert(g.p.speed>6);assert(g.steering171.effort<-.95);
  setControl('right','counter',false);g.setPaused(true);assert.equal(g.steering171.effort,0);assert.equal(g.steer,0);
 }finally{releaseAll();g?.dispose();Object.assign(globalThis,prev);}
});
