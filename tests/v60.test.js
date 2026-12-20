import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {pedestrianPath} from '../src/core/traffic49.js';
import {ACHIEVEMENTS} from '../src/data/missions.js';
test('retired mode has no launch path or gameplay module',()=>{for(const file of ['src/main.js','src/ui/screens.js'])assert.doesNotMatch(readFileSync(file,'utf8'),/PoliceGame|startPolice|policeReport|data-go="police"/);assert.equal(existsSync('src/game/policeGame.js'),false);assert.ok(!ACHIEVEMENTS.some(a=>['officer','chief'].includes(a.id)));assert.ok(existsSync('src/game/traffic.js'));});
test('stationary pedestrian yields on horn only when safe',()=>{const e={type:'ped',x:-2,z:-10,vx:0},p={x:0,z:0,yaw:0};assert.ok(pedestrianPath(e,[],p,.05,true)<0);assert.equal(pedestrianPath(e,[],p,.05,false),0);const blockers=[{type:'veh',x:-3,z:-10,w:2,l:4},{type:'veh',x:-1,z:-10,w:2,l:4}];assert.equal(pedestrianPath(e,blockers,p,.05,true),0);});
