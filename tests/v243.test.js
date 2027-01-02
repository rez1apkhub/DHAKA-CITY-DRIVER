import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {curbSite243,arrivalReady243,bayClear243,findBay243,parkingPose243,manoeuvreClear243,serviceSite243} from '../src/core/parking243.js';
import {center,localX65} from '../src/core/roadplay.js';
import {roadAllowed} from '../src/core/network.js';
import {roadBands76} from '../src/core/sidewalk76.js';
import {laneMotion211} from '../src/core/lanes211.js';
import {addObstacle136} from '../src/core/walk136.js';
import {rearTraffic243} from '../src/game/mirrors243.js';
import {fatigue58} from '../src/core/streetLife.js';
import {hornLane} from '../src/core/traffic49.js';
import {KINDS} from '../src/game/traffic.js';
import {lotVariant139} from '../src/game/neighborhood139.js';
import {STREET_TYPES52} from '../src/game/city52.js';
import {MUSIC_TRACKS,NORMAL_TRACKS236} from '../src/core/music47.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('V243 three road types and both directions: safe edge approach, real off-road parking, same-direction merge',()=>{
 for(const road of ['main','parallel','local'])for(const side of [-1,1]){
  let count=0;
  for(let z=-420;z<420;z+=5){const x=road==='main'?side*8:road==='parallel'?-82+side*3:localX65(z)+side*3;
   const site=curbSite243(z,x,side),p={x:site.bayX,z:z-side*2,yaw:site.yaw,speed:0,width:1.8,length:4.3};
   const bay=findBay243(p,site,null);if(!bay)continue;
   assert(roadAllowed(z,site.bayX));assert(roadAllowed(bay.z,bay.laneX));
   assert(!roadBands76(bay.z).some(([a,b])=>bay.parkX>=a&&bay.parkX<=b));
   assert(arrivalReady243(p,site));assert(!arrivalReady243({...p,speed:5},site));assert(!arrivalReady243({...p,flyover130:true},site));
   const parked=parkingPose243(p,{x:bay.parkX,z:bay.z,yaw:bay.yaw,parkHeight243:.19},1);
   assert.equal(parked.x,bay.parkX);assert.equal(parked.speed,0);assert.equal(parked.parkHeight243,.19);
   const next={x:bay.laneX,z:bay.z+side*.1,yaw:bay.yaw,speed:4},prior={...next,z:bay.z};
   assert.notEqual(laneMotion211(prior,next)?.wrong,true);count++;
  }
  assert(count>=20,road+' '+side+' '+count);
 }
});
test('V243 parking waits for vehicles or pedestrians, blocks fixed obstructions and allows safe gaps',()=>{
 const site=curbSite243(-30,-9,-1),p={x:site.bayX,z:-26,yaw:0,speed:0,width:1.35,length:2.5},bay=findBay243(p,site,null);assert(bay);
 const grid=new Map();addObstacle136(grid,center(bay.z)+bay.parkX,bay.z,1.1,2.5);assert(!bayClear243(p,bay,grid));
 const park={x:bay.parkX,z:bay.z,yaw:bay.yaw};
 assert(!manoeuvreClear243(p,park,[{type:'veh',x:site.laneX,z:-28,w:1.8,l:4,speed:0,dir:-1}]));
 const ped={x:center(bay.z)+bay.parkX,z:bay.z,id:1};
 assert(!manoeuvreClear243(p,park,[],[ped]));
 assert(manoeuvreClear243(p,park,[],[]));
 const into={x:bay.laneX,z:bay.z-3.6,yaw:0};
 assert(!manoeuvreClear243({...p,...park},into,[{type:'veh',x:bay.laneX,z:bay.z+13,speed:9,w:1.8,l:4.2,dir:-1}],[],true));
 assert(manoeuvreClear243({...p,...park},into,[{type:'veh',x:bay.laneX,z:bay.z+55,speed:9,w:1.8,l:4.2,dir:-1}],[],true));
});
test('V243 mechanics and food lots have distinct edge and parking centers; more mixed-use workshops without losing homes',()=>{
 for(const side of [-1,1]){
 const a=Array.from({length:360},(_,n)=>STREET_TYPES52[lotVariant139(n-180,side,false,STREET_TYPES52)]);
 assert(a.filter(t=>t.kind==='workshop').length>=4);assert(a.filter(t=>t.residential).length>=80);
 for(const kind of ['tea','hotel','paan','restaurant'])assert(a.some(t=>t.kind===kind));
 }
 const lot=serviceSite243({z:-30,side:-1,kind:'workshop',name:'Repair',bayX:-7.75});
 assert(lot.parkX<lot.bayX);assert.equal(lot.kind,'workshop');
});
test('V243 rear indicators show same-layer vehicles behind, not traffic in front; bounded and side specific',()=>{
 const p={x:-9,z:0,yaw:0},actors=[{type:'veh',x:-9,z:9,kind:'cng'},{type:'veh',x:-8,z:-15,kind:'bus'},{type:'veh',x:-9,z:9,flyover130:true,kind:'police'},{type:'veh',x:-15,z:6,kind:'bike'}];
 const left=rearTraffic243(p,actors,-1),right=rearTraffic243(p,actors,1);
 assert(left.some(a=>a.kind==='cng'));assert(left.some(a=>a.kind==='bike'));assert(!right.some(a=>a.kind==='bike'));assert(left.every(a=>a.kind!=='police'&&a.kind!=='bus'));
});
test('V243 traffic cruise raised; horn remains same-direction; fatigue drains 2% per 100 moving seconds, 5% per ride',()=>{
 assert(KINDS.cng.v[0]>=5.5);assert(KINDS.car.v[0]>=7);assert(KINDS.bus.v[0]>=5);
 const p={x:-9.05,z:0,speed:9,yaw:0,width:1.35,length:2.5},v={type:'veh',kind:'car',x:-9.05,z:-15,dir:-1,speed:5,w:1.8,l:4.2,flyoverEnabled130:true};
 assert.equal(hornLane(v,[],p,40),-6.15);assert.equal(hornLane({...v,dir:1},[],p,40),null);
 assert.equal(fatigue58(100,100,6),98);assert.equal(fatigue58(100,0,0,true),95);assert.equal(fatigue58(50,120,0),50);
});
test('V243 one supplied Turbo file only, five original normal tracks, fixed map toolbar and pause layer',()=>{
 assert.deepEqual(MUSIC_TRACKS.map(t=>t.file),['audio/dhoom-01.mp3']);assert.equal(NORMAL_TRACKS236.length,5);
 assert(NORMAL_TRACKS236.every(t=>t.title.endsWith('Original')));
 const drive=read('src/game/driveGame.js'),css=read('src/style.css'),ui=read('src/ui/screens.js');
 assert(drive.includes('h-service243'));assert(drive.includes('this.driverEnergy>=30'));assert(css.includes('repeat(4,minmax(0,1fr))'));
 assert(css.includes('#hud.paused243 .ctl-left'));assert(ui.includes('class="screen overlay pause243"'));
});
