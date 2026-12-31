import test from 'node:test';
import assert from 'node:assert/strict';
import {steeringState203,steeringStep203,steeringYaw203,resetSteering203} from '../src/core/steering203.js';
import {spawn199,waiterSite199} from '../src/core/spawn199.js';
import {district163,DISTRICTS163} from '../src/core/district163.js';
import {roadAllowed} from '../src/core/network.js';
import {flyoverGroundBlocked136} from '../src/core/flyover130.js';
import {pickupBay67,waiterOffset67} from '../src/core/pickup.js';
import {onSidewalk76} from '../src/core/sidewalk76.js';
import {policeState201,policeStep201} from '../src/core/police201.js';
import {Store} from '../src/core/state.js';
import {DriveGame} from '../src/game/driveGame.js';
import {screens} from '../src/ui/screens.js';
import {readFileSync} from 'node:fs';

test('V203 steering immediate but progressive tap, bounded high-speed full-lock, fast release and reversal',()=>{
 for(const tier of ['rickshaw','premium','cng','car']){
  const a=steeringState203();let first=steeringStep203(a,1,.1,6,tier);
  assert(first>.08&&first<.25);assert(Math.abs(steeringYaw203(6,first,tier))<.18);
  for(let i=0;i<120;i++)steeringStep203(a,1,1/60,3,tier);
  assert(a.effort>.99);
  assert(Math.abs(steeringYaw203(12,1,tier))<Math.abs(steeringYaw203(3,1,tier)));
  assert(Math.abs(steeringYaw203(6,.15,tier))<Math.abs(steeringYaw203(6,.4,tier))*.5);
  const reverse=steeringStep203(a,-1,.016,3,tier);assert(reverse>0&&reverse<1);
  for(let i=0;i<20;i++)steeringStep203(a,0,.016,3,tier);
  assert.equal(a.effort,0);assert.equal(resetSteering203(a),0);
 }
 const advance=n=>{const s=steeringState203();let area=0;for(let i=0;i<n;i++)area+=steeringStep203(s,1,1/n,6)/n;return area;};
 assert(Math.abs(advance(30)-advance(120))<1e-8);
});
test('V203 every district rotates among three roads, avoids recent starting spots and flyover barriers',()=>{
 for(const d of DISTRICTS163){
  let recent=[],roads=new Set();
  for(let i=1;i<=20;i++){
   const s=spawn199(d.id,true,i,recent);roads.add(s.road);
   assert(Math.abs(s.z-district163(d.id).z)<=78);assert(roadAllowed(s.z,s.x));assert(!flyoverGroundBlocked136(s.z,s.x,1.1));
   if(recent.length)assert(Math.abs(s.z-recent[0])>=15);
   recent=[s.z,...recent].slice(0,5);
  }assert.equal(roads.size,3,d.id);
 }
 assert.deepEqual(spawn199('shyamoli',false,1),spawn199('shyamoli',false,9));
});
test('V203 varying waiting passenger slots on main, local and bypass roads',()=>{
 for(const [idx,road] of [[0,false],[1,true],[2,'parallel']]){
  const found=new Set();
  for(let seed=1;seed<=20;seed++){
   const z=waiterSite199(60,idx,seed,-1,road);
   if(z==null)continue;
   assert(roadAllowed(z,pickupBay67(z,-1,road)));assert(onSidewalk76(z,waiterOffset67(z,-1,road)));
   found.add(z);
  }assert(found.size>=2,String(road));
 }
});
test('V203 long wrong-way episode can be caught after first lucky roll; stopped car cannot reset it',()=>{
 const state=policeState201(),p={x:6.8,z:20,yaw:0,speed:5};let rolls=0,hit;
 const random=()=>++rolls===1?.99:.03;
 for(let i=0;i<200&&!hit;i++){
  const before={...p};p.z-=.5;hit=policeStep201(state,before,p,.1,random);
  if(i===12)for(let j=0;j<60;j++)policeStep201(state,{...p,speed:0},{...p,speed:0},.1,random);
 }
 assert(rolls>=2);assert(hit&&hit.fine===25);
});
test('V203 unhappy boarded passenger remains until destination drop-off, even at a red light',()=>{
 const game={phase:'drive',p:{x:-6.15,z:0,speed:0,yaw:0},passengerRoute:{destination:{name:'Test'},target:{z:-200,x:-7.85,type:'main',direction:-1},startZ:0,meters:200,elapsed:150,expected:40,sat:0,trait:'gentle',startCollisions:0,startFines:0},collisions:0,fines:0,model:{passenger:{visible:true}},reverseHeading:false,msg(){},beginDropoff(){throw Error('wrong drop-off')}};
 const rider=game.passengerRoute;for(let i=0;i<60;i++)DriveGame.prototype.updatePassengerTrip.call(game,.05,true,{...game.p});
 assert.equal(game.passengerRoute,rider);assert.equal(game.model.passenger.visible,true);assert.equal(rider.warned203,true);
});
test('V203 rebrand retains save key and PWA identity; no selectable steering presets',()=>{
 const d=new Store().data;
 assert.doesNotMatch(screens.settings({d}),/setSteering197|Steering response/);
 assert.match(screens.menu({d}),/DHAKA CITY RIDER/);
 assert.equal(JSON.parse(readFileSync('public/manifest.webmanifest')).id,'./');
 assert.match(readFileSync('src/core/state.js','utf8'),/dhaka-traffic-save-v1/);
});
