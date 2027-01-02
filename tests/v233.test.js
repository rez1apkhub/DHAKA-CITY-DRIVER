import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {InputTimeline232} from '../src/core/input232.js';
import {step233,yaw233,rate233,profile233,envelope233} from '../src/core/steering233.js';
import {step232,yaw232} from '../src/core/steering232.js';
import {steeringState223,resetSteering223,steeringMove223} from '../src/core/steering223.js';
import {inputTimeline232,setControl,releaseAll,eventTime233} from '../src/core/controls.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {yaw,wrapHeading65} from '../src/core/roadplay.js';
import {unlockedDifficulty233,difficultyAllowed233,selectDifficulty233} from '../src/core/difficulty233.js';
import {DIFFICULTIES} from '../src/data/missions.js';
import {screens} from '../src/ui/screens.js';
const tiers=['rickshaw','premium','cng','car'],deg=r=>r*180/Math.PI;
function tap(tier,speed,hold,d=1,step=step233,turn=yaw233){
 const s=steeringState223();let theta=0,maxDelta=0,total=0;
 for(const [demand,length] of [[d,hold],[0,.42]]){
  for(let t=0;t<length-1e-10;){const dt=Math.min(.005,length-t),previous=s.effort;
   const u=step(s,demand,dt,speed,tier),r=turn(speed,u,tier);
   theta+=r*dt;total+=dt;maxDelta=Math.max(maxDelta,Math.abs(s.effort-previous));t+=dt;
  }
 }
 return {theta:deg(theta),end:s.effort,maxDelta,total};
}
test('V233 quick tap is small, 100–200ms is graduated and a sustained hold still makes a useful turn across vehicles and speeds',()=>{
 for(const tier of tiers)for(const v of [3,5,8,12,20,26]){
  const a=[.05,.10,.15,.20,.5,1].map(h=>tap(tier,v,h));
  assert(a[0].theta>0&&a[0].theta<.55);
  assert(a[1].theta>.25&&a[1].theta<1.65);
  assert(a[3].theta>a[1].theta*3.6&&a[3].theta<6.5);
  assert(a[4].theta>a[3].theta*2.7&&a[5].theta>a[4].theta*1.8);
  for(const [i,h] of [.05,.10,.15,.20,.5,1].entries()){
   assert(Math.abs(a[i].theta+tap(tier,v,h,-1).theta)<1e-9);
   assert.equal(a[i].end,0);
  }
 }
 for(const v of [5,8,12,20]){
  const a=tap('cng',v,.1),old=tap('cng',v,.1,1,step232,yaw232);
  assert(a.theta<old.theta*.35&&a.theta>.5);
 }
 const p=profile233('cng');assert(p.attack>.25&&p.attack<.3);
 const s=steeringState223();step233(s,1,.05,8,'cng');assert(s.effort>.16&&s.effort<.21);
 step233(s,1,p.attack-.05,8,'cng');assert(Math.abs(s.effort-1)<1e-9);
 step233(s,-1,p.reverse,8,'cng');assert(Math.abs(s.effort)<1e-9);
 step233(s,-1,.10,8,'cng');assert(s.effort<-.36&&s.effort>-.40);
 step233(s,0,p.release,8,'cng');assert.equal(s.effort,0);
});
test('V233 integrated physical heading remains frame-rate independent for taps, hold, rapid reversals and release',()=>{
 function run(dts){
  const e=new InputTimeline232(),s=steeringState223();e.clear(0);
  const events=[[23,1],[123,0],[206,-1],[402,0],[427,1],[465,-1],[590,0],[655,1],[1080,0]],speed=10;
  let sum=0,t=0,i=0;
  while(t<1500-1e-8){
   const next=Math.min(t+dts[i++%dts.length],1500);
   while(events.length&&events[0][0]<=next){const [time,value]=events.shift();e.change(value,time);}
   e.frame((next-t)/1000,next);
   for(const {value,dt} of e.take((next-t)/1000))sum+=yaw233(speed,step233(s,value,dt,speed,'cng'),'cng')*dt;
   t=next;
  }
  return [sum,s.effort];
 }
 const base=run([1000/60]);
 for(const d of [[50],[1000/30],[1000/120],[11,38,15,75,22,8]]){const [v,effort]=run(d);assert(Math.abs(v-base[0])<1e-7);assert.equal(effort,0);}
});
test('V233 actual event timestamps, delayed dispatch and stale event protection',()=>{
 const origin=1700000000000;
 assert.equal(eventTime233({timeStamp:100},200,origin),100);
 assert.equal(eventTime233({timeStamp:origin+100},200,origin),100);
 assert.equal(eventTime233({timeStamp:99999},200,origin),200);
 assert.equal(eventTime233({},200,origin),200);
 try{
  releaseAll();inputTimeline232.clear(0);
  // Callback delivery may be late but actual event times remain 100ms apart.
  setControl('left','delayed233',true,false,eventTime233({timeStamp:30},150,origin));
  setControl('left','delayed233',false,false,eventTime233({timeStamp:130},150,origin));
  inputTimeline232.frame(.15,150);const parts=inputTimeline232.take(.15);
  assert(Math.abs(parts.filter(p=>p.value===1).reduce((n,p)=>n+p.dt,0)-.1)<1e-9);
  // An event older than the last simulated frame must not replay a long turn.
  setControl('right','stale233',true,false,20);setControl('right','stale233',false,false,40);
  inputTimeline232.frame(.05,200);
  assert(inputTimeline232.take(.05).filter(p=>p.value===-1).reduce((n,p)=>n+p.dt,0)<=.020001);
 }finally{releaseAll();}
});
test('V233 manual control remains independent of location, high speed remains steerable, and release cannot snap to road heading',()=>{
 for(const tier of tiers)for(const speed of [3,8,12,20,26]){
  for(const p of [{z:-480,x:-45,yaw:1.5},{z:40,x:-6.5,yaw:0},{z:60,x:-82,yaw:.2},{z:469,x:-125,yaw:1.2},{z:-80,x:-9,yaw:.2,flyover130:true}]){
   assert.equal(rate233({...p,speed},.2,1,.03,tier),yaw233(speed,.2,tier));
   assert.equal(rate233({...p,speed},-.2,-1,.03,tier),yaw233(speed,-.2,tier));
   assert.equal(rate233({...p,speed},.02,0,.03,tier,1,1,{neutral233:.07}),yaw233(speed,.02,tier));
  }
  assert.equal(yaw233(-speed,.5,tier),-yaw233(speed,.5,tier));
  assert(yaw233(speed,1,tier,1,1.5)<1.10);
 }
 assert(yaw233(20,1,'cng')>.43);
 // Actual swept movement with sustained CNG counter-steering at 72 km/h,
 // including the same two starting bends used by the V223 regression suite.
 for(const z of [-80,330]){
  const p={speed:20,z,x:-8.2,yaw:.15,width:1.35,length:2.35,flyoverEnabled130:true,flyover130:false},s=steeringState223();
  let hit=false;
  for(let i=0;i<20;i++){const dt=.025,u=step233(s,-1,dt,p.speed,'cng'),r=rate233(p,u,-1,dt,'cng',1,1,s),q=steeringMove223(p,r,dt,advanceRoad);hit||=q.hit;Object.assign(p,q);}
  assert(!hit,JSON.stringify(p));assert(p.x>-10.05);assert(s.effort<-.99);
 }
});
test('V233 clean curves keep throttle envelope, predicted obstacle still triggers progressive braking',()=>{
 const p={speed:14,z:40,x:-6.5,yaw:0,width:1.35,length:2.35},base={cap:26,decel:4},s=steeringState223();
 assert.equal(envelope233(p,s,0,'cng',1,1,base,[],.03),base);
 const actor={type:'veh',x:p.x,z:34,w:1.8,l:4.2,dir:-1,speed:0};
 let last=p.speed;
 for(let i=0;i<9;i++){
  const s2=envelope233(p,s,.12,'cng',1,1,base,[actor],.025);assert(s2.cap>=5.8&&s2.cap<=base.cap);assert(last-s2.cap<=2);last=s2.cap;
 }
 assert(last<base.cap);
});
test('V233 difficulty recommendation follows the existing ride unlocks; lower manual selection is allowed, locked levels rejected',()=>{
 for(const [rides,id] of [[0,0],[2,0],[3,1],[9,1],[10,2],[24,2],[25,3],[1000,3]]){
  const d={stats:{rides}};
  assert.equal(unlockedDifficulty233(d),id);
  for(let i=0;i<4;i++){assert.equal(difficultyAllowed233(d,i),i<=id);assert.equal(selectDifficulty233(d,i),i<=id?i:id);}
 }
 assert.equal(unlockedDifficulty233({}),0);
 assert.equal(unlockedDifficulty233({stats:{rides:-4}}),0);
 assert.equal(selectDifficulty233({stats:{rides:25}},99),3);
 // Render the actual setup screen from a saved-progress player. Lower
 // manual selection is visibly selected, but recommendation stays at Expert.
 const d={stats:{rides:26},settings:{language:'en'},wallet:200};
 const markup=screens.setup({d,p:{mode:'free'},app:{setup:{pickup:'shyamoli',dest:'mohammadpur',diff:1,tod:.5,weather170:0}}});
 assert.match(markup,/Recommended: Expert/);assert.match(markup,/class="chip-btn sel" data-act="setDiff" data-v="1"/);assert.match(markup,/data-v="3">Expert/);
 const main=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert(main.includes("if(name==='setup'&&name!==this.screen&&!restoring116)this.setup.diff=unlockedDifficulty233(data)"));
 assert(main.includes('diff:selectDifficulty233(data,s.diff)'));
 assert.deepEqual(DIFFICULTIES.map(d=>d.unlockRides),[0,3,10,25]);
});
test('V233 live DriveGame.stepFrame: short tap at normal and boosted speed produces a gradual world-heading change, not a full-lock turn',async()=>{
 const prev={document:globalThis.document,window:globalThis.window,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,localStorage:globalThis.localStorage};
 const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(o,k)=>o[k]??(()=>{})});
 function el(){const kids=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:360,height:800}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!kids.has(k))kids.set(k,el());return kids.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
 globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 let g;
 try{
  const {Store}=await import('../src/core/state.js'),{launchTour170}=await import('../src/core/explorer170.js'),{DriveGame}=await import('../src/game/driveGame.js');
  const store=new Store();store.data.career.active='cng';store.data.career.owned.push('cng');
  g=new DriveGame(store.data,{...launchTour170('market',store.data.explorer170),mobile96:true,quality167:'low',scale167:.48},{toast(){},onCollisionFine(){return 0},onDamage(){}},el());
  g.traffic.clear();g.traffic.update=()=>{};g.world.nearbyPedestrians97=()=>[];
  // Real live stepFrame + update paths with the rendering work omitted;
  // explicit rAF time and the actual shared input timeline are used.
  const realVisual=g.updateVisual.bind(g);g.updateVisual=()=>{};
  function drive(speed,hold,frameMs,boost,demand){
   releaseAll();resetSteering223(g.steering171);g.steer=0;g.torque50=0;g.condition=100;g.battery=100;g.driverEnergy=100;
   // Junction's transverse road is wide enough to isolate manual turn physics.
   Object.assign(g.p,{x:-45,z:-480,yaw:Math.PI/2-yaw(-480),speed,flyover130:false});
   inputTimeline232.clear(0);if(boost)setControl('turbo','boost233',true);else setControl('gas','gas233',true);
   const initial=g.p.yaw+yaw(g.p.z),angles=[];
   let t=0,pending=demand!==0?[[5,demand],[5+hold,0]]:[];
   while(t<hold+125-1e-6){
    const end=Math.min(t+frameMs,hold+125);
    while(pending.length&&pending[0][0]<=end){const [at,v]=pending.shift();inputTimeline232.change(v,at);}
    g.stepFrame((end-t)/1000,end);
    angles.push(deg(wrapHeading65((g.p.yaw+yaw(g.p.z))-initial)));t=end;
   }
   assert.equal(g.steering171.effort,0);
   return {angle:angles.at(-1),angles,speed:g.p.speed,boost:g.turboActive};
  }
  for(const [speed,boost] of [[8,false],[20,true]]){
   const a=drive(speed,100,1000/60,boost,1),b=drive(speed,100,1000/25,boost,1),c=drive(speed,100,1000/30,boost,-1);
   assert(a.angle>.40&&a.angle<2.0,JSON.stringify(a));
   assert(Math.abs(a.angle-b.angle)<.22,JSON.stringify({a,b}));
   assert(c.angle<-.35&&Math.abs(a.angle+c.angle)<.35,JSON.stringify({a,c}));
   assert(Math.abs(a.angles[0])<.13);
   assert(Math.max(...a.angles.slice(1).map((v,i)=>Math.abs(v-a.angles[i])))<.52);
   assert(a.speed>speed-1.2);
   if(boost)assert(a.boost);
  }
  g.updateVisual=realVisual;g.updateVisual(.016);g.setPaused(true);
  assert.equal(g.steering171.effort,0);assert.equal(g.steer,0);
 }finally{releaseAll();g?.dispose();Object.assign(globalThis,prev);}
});
