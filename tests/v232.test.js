import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {InputTimeline232} from '../src/core/input232.js';
import {step232,yaw232,rate232,profile232,envelope232} from '../src/core/steering232.js';
import {steeringState223,steeringMove223} from '../src/core/steering223.js';
import {center,localX65,yaw} from '../src/core/roadplay.js';
import {BYPASS_X,LOCAL_X} from '../src/core/roadDimensions161.js';
import {shortcutCenters,shortcutZ} from '../src/core/urban46.js';
import {diagonalSites79,diagonalAt79} from '../src/core/diagonal79.js';
import {roadAllowed,routeWorld} from '../src/core/network.js';
import {laneRoute211} from '../src/core/laneRoute211.js';
import {advanceRoad} from '../src/core/roadSafety.js';
import {clearParcel212,infillPlan198} from '../src/core/density198.js';
import {urbanBlocks232} from '../src/core/urbanBlocks232.js';
import {crossContext232,crossCrowd232,crossShop232,frontageSegments232,crossStreets232} from '../src/core/crossFrontage232.js';
import {onSidewalk76} from '../src/core/sidewalk76.js';
import {fitShop169,shopClear169,lifeBudget169} from '../src/core/streetLife169.js';
import {addObstacle136} from '../src/core/walk136.js';
import {localTurn66,turnEntry55} from '../src/core/trafficNetwork.js';
const tiers=['rickshaw','premium','cng','car'];
test('V232 actual press timestamps, taps and reversals integrate identically at 20–120 FPS including irregular frames',()=>{
 const run=steps=>{
  const t=new InputTimeline232();t.clear(0);const events=[{value:1,at:53},{value:0,at:141},{value:-1,at:220},{value:0,at:280},{value:1,at:373},{value:0,at:381}],s={effort:0};
  let total=0,a=0,i=0;
  while(a<600-1e-6){
   const b=Math.min(600,a+steps[i++%steps.length]);while(events.length&&events[0].at<=b){const e=events.shift();t.change(e.value,e.at);}
   t.frame((b-a)/1000,b);let elapsed=0;
   for(const p of t.take((b-a)/1000)){elapsed+=p.dt;total+=yaw232(10,step232(s,p.value,p.dt,10,'cng'),'cng')*p.dt;}
   assert(Math.abs(elapsed-(b-a)/1000)<1e-9);a=b;
  }
  return total;
 };
 const base=run([1000/60]);for(const dt of [[50],[1000/30],[1000/120],[14,48,19,8,33,80]])assert(Math.abs(run(dt)-base)<.0001);
 const s=new InputTimeline232();s.clear(0);s.change(1,10);s.change(0,14);s.frame(.02,20);assert(s.take(.02).some(x=>x.value===1));s.frame(.02,40);const tail=s.take(.02);assert(Math.abs(tail.filter(x=>x.value===1).reduce((n,q)=>n+q.dt,0)-.010)<1e-9);
 s.clear(40);s.frame(.04,80);assert(s.take(.04).every(p=>!p.value));
});
test('V232 four vehicle profiles, stronger immediate taps, speed-adaptive manual yaw exactly independent of road location and turn direction',()=>{
 for(const tier of tiers){
  const s=steeringState223();const tap=step232(s,1,.05,10,tier);assert(tap>.22&&tap<.45);
  step232(s,1,.35,10,tier);assert(s.effort>.99);
  step232(s,-1,.12,10,tier);assert(s.effort<-.65);
  step232(s,0,.4,10,tier);assert.equal(s.effort,0);
  let prev=0;for(let v=.1;v<=28;v+=.1){
   const r=yaw232(v,1,tier);assert(r>0&&r<1.15);assert(Math.abs(r-prev)<.07);assert(v*r<=profile232(tier).lateral+.01);prev=r;
   for(const p of [{x:-6.5,z:-480,yaw:0},{x:-43,z:-480,yaw:1.5},{x:BYPASS_X+2,z:30,yaw:0},{x:localX65(122)+2,z:122,yaw:.4},{x:0,z:-190,yaw:0,flyover130:true}]){
    assert.equal(rate232({...p,speed:v},.4,1,.03,tier),yaw232(v,.4,tier));
    assert.equal(rate232({...p,speed:v},-.4,-1,.03,tier),-yaw232(v,.4,tier));
   }
  }
 }
 assert(yaw232(20,1,'cng')>.44);assert(yaw232(20,1,'car')!==yaw232(20,1,'cng'));assert.equal(yaw232(0,1,'cng'),0);
});
test('V232 CNG low and turbo counter steer starts immediately, clean trajectory retains speed, near-traffic cap is progressive',()=>{
 for(const speed of [6,12,20]){
  const s=steeringState223(),p={x:-6.5,z:40,yaw:0,speed,width:1.35,length:2.35},base={cap:26,decel:4};
  const a=envelope232(p,s,0,'cng',1,1,base,[],.03);assert.equal(a,base);
  const u=step232(s,1,.05,speed,'cng'),r=rate232(p,u,1,.05,'cng'),q=steeringMove223(p,r,.05,advanceRoad);assert(r>0&&!q.hit);
 }
 const p={x:-6.5,z:40,yaw:0,speed:14,width:1.35,length:2.35},s=steeringState223(),base={cap:26,decel:4},actor={type:'veh',x:p.x,z:34,w:1.8,l:4.2,dir:-1,speed:0};
 let last=p.speed;for(let i=0;i<6;i++){const e=envelope232(p,s,.12,'cng',1,1,base,[actor],.025);assert(e.cap<=base.cap&&e.cap>=5.8);assert(last-e.cap<1.5);last=e.cap;}
});
test('V232 irregular sparse connectors and widened curves are actually drivable and shared by map path / AI',()=>{
 assert.equal(BYPASS_X,-82);assert.equal(LOCAL_X,-222);const sites=shortcutCenters(-2600,2600);
 assert(sites.length>=7&&sites.length<=12);assert(new Set(sites.slice(1).map((z,i)=>z-sites[i])).size>2);
 for(const j of sites){assert.equal(shortcutZ(j),j);
  for(let x=localX65(j);x<=-6;x+=1)assert(roadAllowed(j,x));
  assert(!onSidewalk76(j,-39));
  for(const direction of [-1,1]){
   const ai=localTurn66({dir:direction,local65:false},j);assert(ai&&ai.points.every(p=>roadAllowed(p.z,p.x)));
   const r=laneRoute211({x:localX65(j),z:j},j,()=>0,-6.5);assert(Number.isFinite(r.distance)&&r.world.every(p=>roadAllowed(p.z,p.x-center(p.z))));
  }
 }
 const diags=diagonalSites79(-2600,2600);assert(diags.length>=6);
 for(const d of diags){const a={x:d.x0,z:d.start},b={x:d.x1,z:d.end};assert(routeWorld([a,b]).every(p=>roadAllowed(p.z,p.x-center(p.z))));assert(Math.abs(diagonalAt79(d.start+24).x-(d.x0+(d.x1-d.x0)*.25))>5);}
});
test('V232 all 25 districts have extra stable non-overlapping residential frontages and infill clear of roads',()=>{
 const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.depth+b.depth)/2-1e-6&&Math.abs(a.z-b.z)<(a.width+b.width)/2-1e-6;
 for(let z=-2160;z<=2160;z+=180){
  const old=infillPlan198(z),a=urbanBlocks232(z),b=urbanBlocks232(z+60),map=new Map(a.map(v=>[v.key,v]));assert(a.length>=85&&a.length<210);assert(a.filter(p=>p.frontSide).length>=35);
  for(const p of a){assert(clearParcel212(p.z,p.x,p.depth/2,p.width/2,1.3));assert(!old.some(q=>overlap(p,q)));assert(!a.some(q=>q!==p&&overlap(p,q)));}
  for(const p of b)if(map.has(p.key))assert.deepEqual(p,map.get(p.key));
 }
});
test('V232 both sides of cross streets have independent pedestrians, fitted shops, and no carriageway occupancy',()=>{
 for(const z of [-660,-480,-75,469,1091])for(const x of [-44,-125]){
  if(!crossContext232(z,x))continue;
  const crowd=crossCrowd232(z,x,62),shops=crossShop232(z,x,62),grid=new Map();
  for(const side of [-1,1])assert(crowd.filter(p=>p.side===side&&Math.abs(p.x-x)<25).length>=4);
  for(const p of crowd)assert(onSidewalk76(p.z,p.x,.30));
  const fit=shops.map(s=>{const f=fitShop169(s,grid);if(f){assert(shopClear169(f.wx,f.z,f.hx,f.hz,grid));addObstacle136(grid,f.wx,f.z,f.hx,f.hz);}return f;}).filter(Boolean);
  assert(fit.length>=8);assert(fit.every(s=>s.hx>s.hz));
 }
});
test('V232 actual mobile World cross-street actors stay visible, reserve space, walk along x and use existing shared stall batches',async()=>{
 const old=globalThis.document,grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(o,k)=>o[k]??(()=>{})});
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 const {World}=await import('../src/game/world.js'),scene=new THREE.Scene();let world;
 try{
  world=new World(scene,{quality:'low',mobile:true,flyover130:true,scale167:.38});world.setTime(.5);
  for(const [z,x] of [[-480,-45],[-480,-135],[-660,-45],[-75,-45],[469,-135]]){
   world.reset(z);for(let i=0;i<8;i++)world.update(z,.05,{name:'Clear',rain:0,visibility:240},x);
   const l=world.streetLife169,b=lifeBudget169(true,.38),crowd=[...l.actors.values()].filter(a=>a.cross&&a.visible&&Math.abs(a.walkZ-z)<20&&Math.abs(a.x99-x)<40),shops=l.shops.filter(s=>s.cross&&Math.abs(s.x-x)<40&&Math.abs(s.z-z)<20);
   assert(crowd.length>=18,JSON.stringify({z,x,crowd:crowd.length}));assert(shops.length>=7);assert(l.visibleCount<=b.people&&l.shops.length<=b.shops);
   for(const a of crowd){assert(onSidewalk76(a.walkZ,a.x99,.28));assert(world.crowd125.get(a));}
   const previous=new Map(crowd.map(a=>[a.key,a.x99]));
   for(let i=0;i<20;i++)world.update(z,.05,{name:'Clear',rain:0,visibility:240},x);
   assert([...l.actors.values()].some(a=>a.visible&&a.cross&&previous.has(a.key)&&Math.abs(a.x99-previous.get(a.key))>.05));
   assert(l.stalls.wall.count===l.shops.length);
  }
 }finally{world?.disposeRemaining125();globalThis.document=old;}
});
