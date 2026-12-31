import test from 'node:test';
import assert from 'node:assert/strict';
import {laneRoute211} from '../src/core/laneRoute211.js';
import {lane211,laneMotion211,laneX211,laneHint211,turnZone211,laneArrowPoints211} from '../src/core/lanes211.js';
import {roadAllowed,routeWorld} from '../src/core/network.js';
import {center,localX65} from '../src/core/roadplay.js';
import {FLYOVERS136,flyoverGroundBlocked136,flyoverLane130} from '../src/core/flyover130.js';
import {policeState201,policeStep201,signalCross201,safePoliceStop211} from '../src/core/police201.js';
import {signalHUD89,coordinatedPhase} from '../src/core/trafficNetwork.js';
import {steeringStep203,steeringState203,steeringYaw203} from '../src/core/steering203.js';
import {routeArrows211} from '../src/game/map180.js';
import {nearestCharger68,reroute87} from '../src/core/smartNav.js';
const roads=['main','parallel','local'],dirs=[-1,1];
const checkRoute=(r,mustBeGround=true)=>{
 assert(Number.isFinite(r.cost));assert(r.distance>=0);
 const pts=routeWorld(r.path);assert(pts.length);
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],x=b.x-center(b.z),dz=b.z-a.z;
  assert(roadAllowed(b.z,x,!!b.flyover130),JSON.stringify({z:b.z,x}));
  if(mustBeGround&&!b.flyover130)assert(!flyoverGroundBlocked136(b.z,x,.55),JSON.stringify({z:b.z,x}));
  const lane=lane211({x,z:b.z,flyover130:b.flyover130});if(lane&&Math.abs(dz)>.05)assert(lane.offset*dz>0,JSON.stringify({lane,dz}));
 }
};
test('V211 route keeps all three two-way roads legal in both directions across 216 origin/target combinations',()=>{
 for(const z of [-1010,-465,-178,20,166,511])for(const from of roads)for(const dir of dirs)for(const to of roads)for(const dir2 of dirs){
  const target=z+(dir2===1?1:-1)*347;
  const p={x:laneX211(from,z,dir),z,yaw:dir===1?Math.PI:0,flyoverEnabled130:true};
  const r=laneRoute211(p,target,()=>0,laneX211(to,target,dir2));checkRoute(r);
  assert.equal(r.path.at(-1).z,target);
 }
});
test('V211 legal route to opposite side or behind uses actual junction; bridge route exits forward on its own lane',()=>{
 const r=laneRoute211({x:-6.5,z:20,yaw:0,flyoverEnabled130:true},178,()=>0,6.5);checkRoute(r);
 assert(r.path.some((p,i)=>i&&p.lane211==='main'&&p.dir211===1&&r.path[i-1].dir211===-1));
 for(const f of FLYOVERS136)for(const dir of dirs){
  const p={x:flyoverLane130(dir,f),z:(f.lo+f.hi)/2,yaw:dir===1?Math.PI:0,flyover130:true,flyoverEnabled130:true};
  const target=p.z+dir*360,q=laneRoute211(p,target,()=>0,dir*6.5);checkRoute(q);
  assert.equal(q.path[1].z,dir===1?f.hi:f.lo);
 }
 const q=nearestCharger68({x:6.5,z:-40,yaw:Math.PI,flyoverEnabled130:true});assert(q);checkRoute(q.route);
});
test('V211 police never punishes legal driving, reversing, junction turning, or transient deviations',()=>{
 for(const road of roads)for(const dir of dirs){
  const p={z:20,x:laneX211(road,20,dir),yaw:dir===1?Math.PI:0,speed:5},s=policeState201();
  for(let i=0;i<600;i++){const before={...p};p.z+=dir*.5;p.x=laneX211(road,p.z,dir);assert.equal(policeStep201(s,before,p,.1,()=>0),null);}
  assert.equal(s.caught,0);
 }
 for(const p of [{x:6.5,z:20,yaw:0,speed:-4},{x:6.5,z:60,yaw:Math.PI/2,speed:5},{x:-23,z:-30,yaw:0,speed:4},{x:-2.15,z:-200,yaw:Math.PI,speed:5,flyover130:true}]){
  const s=policeState201();for(let i=0;i<10;i++){const before={...p};p.z-=.1;assert.equal(policeStep201(s,before,p,.1,()=>0,true),null);}assert.equal(s.caught,0);
 }
 const s=policeState201(),p={x:6.5,z:20,yaw:0,speed:5};
 for(let i=0;i<11;i++){const before={...p};p.z-=.5;assert.equal(policeStep201(s,before,p,.1,()=>0,true),null);}
 assert(s.distance<6);assert(!s.warning);
});
test('V211 sustained wrong-way warning comes first, risk-based stop requires gap and valid distance/time',()=>{
 const p={x:6.5,z:20,yaw:0,speed:5},s=policeState201();let warned=false,caught=null;
 for(let i=0;i<80&&!caught;i++){const b={...p};p.z-=.5;caught=policeStep201(s,b,p,.1,()=>0,false,()=>i>38);if(s.warning)warned=true;if(caught)assert(warned&&i>38);}
 assert(caught);assert.equal(caught.fine,25);
 const a={x:6.5,z:20,yaw:0,speed:5},b={type:'veh',x:6.5,z:18,w:1.8,l:4};assert(!safePoliceStop211(a,[b]));assert(safePoliceStop211(a,[{...b,x:-6.5}]));
 const lucky=policeState201(),k={...a};for(let i=0;i<500;i++){const prev={...k};k.z-=.4;assert.equal(policeStep201(lucky,prev,k,.1,()=>.99),null);}
});
test('V211 route arrows and roadside markings align with lane direction; real red stop line and map distance agree',()=>{
 for(const road of roads)for(const dir of dirs){const z=15,pts=laneArrowPoints211(road,z,dir);assert(Math.sign(pts[2][1]-z)===dir);assert(Math.abs(pts[2][0]-laneX211(road,z,dir))<1e-9);}
 const p={x:-6.5,z:-102,yaw:0,speed:5,flyoverEnabled130:true},s=signalHUD89(p,0);assert.equal(s.junction,-120);assert(Math.abs(s.stopDistance-2.65)<1e-7);
 const line=-120+15.35;let clock=0;while(coordinatedPhase(clock,-120)!=='red')clock++;
 assert(signalCross201({...p,z:line+.1},{...p,z:line-.1},clock));assert.equal(signalCross201({...p,z:line+.1},{...p,z:line-.1,speed:-5},clock),null);
 let count=0;const g=new Proxy({fill(){count++;}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 routeArrows211(g,[{x:50,z:120},{x:50,z:20}],(x,y)=>({x,y}));assert(count>=4&&count<=18);
});
test('V211 short tap slightly stronger for all tiers without raising final full-lock or introducing reversal jumps',()=>{
 const oldAttack={rickshaw:.205,premium:.215,cng:.235,car:.255},radius={rickshaw:1.58,premium:1.78,cng:1.96,car:2.68};
 for(const tier of Object.keys(oldAttack))for(const v of [1,3,6,10,16]){
  const dt=.1,tau=oldAttack[tier]+.12*Math.min(v/12,1),u=1-tau*(-Math.expm1(-dt/tau))/dt,full=Math.min(v/radius[tier],1.43*(1+.05*(1-Math.min(1,Math.max(0,(v-3)/7))))/(1+(v/4.9)**1.8));
  const old=full*u*(.66+.34*u),now=steeringYaw203(v,steeringStep203(steeringState203(),1,dt,v,tier),tier);
  assert(now>old*1.015&&now<old*1.09,JSON.stringify({tier,v,old,now}));assert(Math.abs(steeringYaw203(v,1,tier)-full)<1e-12);
 }
});

test('V211 leaving a junction in the opposite confirmed lane invalidates cached guidance immediately',()=>{
 const cache={target:-200,targetX:-6.5,t:10,z:20,x:-6.5,laneKey211:'main:-1',route:{cost:220}};
 const p={z:20,x:6.5,yaw:Math.PI,speed:5};assert(reroute87(cache,p,-200,-6.5,10.05,{error:1}));
 assert(!reroute87(cache,{...p,x:-6.5,yaw:0},-200,-6.5,10.05,{error:1}));
});
