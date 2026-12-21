// Replaces an incompatible historical test left in GitHub by upload-only releases.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as retiredGame from '../src/game/policeGame.js';
import * as retiredDuty from '../src/core/policeDuty.js';
import {screens} from '../src/ui/screens.js';
import {pedestrianPath} from '../src/core/traffic49.js';
import {Traffic} from '../src/game/traffic.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('retired mode cannot launch; upload-compatible modules are inert',()=>{
 assert.deepEqual(Object.keys(retiredGame),[]);
 assert.deepEqual(Object.keys(retiredDuty),[]);
 assert.equal(screens.police,undefined);
 assert.equal(screens.policeReport,undefined);
 assert.doesNotMatch(read('../src/main.js'),/PoliceGame|startPolice|finishShift|buyInfra/);
 assert.match(read('../src/game/traffic.js'),/emergencyPlan/);
});
test('stationary pedestrian yields on horn only when safe',()=>{
 const e={type:'ped',x:-3,z:-10,vx:0,w:.6,l:.6};
 const p={x:-4.5,z:0,yaw:0,speed:0,width:1.3,length:2.6};
 assert.equal(pedestrianPath(e,[],p,.05,false),0);
 assert.ok(pedestrianPath(e,[],p,.05,true)<0);
 assert.ok(pedestrianPath({...e,x:3},[],p,.05,true)>0);
 assert.equal(pedestrianPath({...e,x:-10},[],p,.05,true),0);
 assert.equal(pedestrianPath(e,[{type:'veh',x:-3,z:-10,w:2,l:4,dir:-1,speed:0}],p,.05,true),0);
 assert.equal(typeof Traffic.prototype.update,'function');
});
