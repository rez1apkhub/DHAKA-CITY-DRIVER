import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {screens} from '../src/ui/screens.js';
import {ACHIEVEMENTS} from '../src/data/missions.js';
import * as retiredGame from '../src/game/policeGame.js';
import * as retiredDuty from '../src/core/policeDuty.js';
const d={wallet:900,stats:{rides:1,earned:900,collisions:0,perfect:0,places:[]},driverEnergy:100,settings:{language:'en'},achievements:{first:1},name:'Driver'};
test('play navigation contains only driving modes in both languages',()=>{
 for(const language of ['en','bn']){
  d.settings.language=language;
  assert.doesNotMatch(screens.modes({d}),/data-go="police"|Traffic Police|ট্রাফিক পুলিশ/);
  assert.match(screens.modes({d}),/data-v="free"/);
  assert.match(screens.modes({d}),/data-v="ride"/);
  assert.match(screens.modes({d}),/career/);
  assert.match(screens.modes({d}),/challenges/);
 }
});
test('home, profile and pause work without police state',()=>{
 assert.doesNotMatch(screens.menu({d}),/Police/);
 assert.doesNotMatch(screens.profile({d}),/Police/);
 assert.match(screens.pause({app:{data:{...d,settings:{sound:true}}}}),/Quit \(no payment\)/);
});
test('retired modules empty and no playable police routes or achievements',()=>{
 assert.deepEqual(Object.keys(retiredGame),[]);
 assert.deepEqual(Object.keys(retiredDuty),[]);
 assert.equal(screens.police,undefined);
 assert.equal(screens.policeReport,undefined);
 assert.equal(ACHIEVEMENTS.length,8);
 assert.ok(!ACHIEVEMENTS.some(a=>['officer','chief'].includes(a.id)));
 assert.doesNotMatch(readFileSync(new URL('../src/main.js',import.meta.url),'utf8'),/PoliceGame|startPolice|buyInfra|finishShift/);
});
test('driving NPC police and emergency traffic remain wired',()=>{
 const src=readFileSync(new URL('../src/game/traffic.js',import.meta.url),'utf8');
 assert.match(src, /spawnVehicle\(p.z,false,true,'ambulance'\)/);
 assert.match(src, /spawnVehicle\(p.z,false,true,'police'\)/);
 assert.match(src, /ambulanceDue92/);
 assert.match(src, /emergencyPlan/);
 const s=readFileSync(new URL('../src/core/state.js',import.meta.url),'utf8');
 assert.match(s,/redLight\(\)/);
});
