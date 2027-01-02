import test from 'node:test';
import assert from 'node:assert/strict';
import {rulesPage73} from '../src/ui/rules73.js';
import {roadAllowed} from '../src/core/network.js';
import {sidewalkBands76} from '../src/core/sidewalk76.js';
import {ROAD_LIMIT} from '../src/core/roadSafety.js';
import {DHAKA54} from '../src/data/dhaka54.js';
import {readFileSync} from 'node:fs';
test('V83 opens Bengali rules by default and preserves English switch',()=>{
 assert.match(rulesPage73(),/lang="bn"/);assert.doesNotMatch(rulesPage73(),/lang="en"/);
 assert.match(rulesPage73('en'),/lang="en"/);
 assert.match(readFileSync(new URL('../src/ui/screens.js',import.meta.url),'utf8'),/p.lang\?\?'bn'/);
});
test('V83 widened road has matching legal shoulder and sidewalk',()=>{
 assert.equal(ROAD_LIMIT,10.05);assert.ok(roadAllowed(0,9.8));assert.ok(!roadAllowed(0,11.2));
 assert.ok(sidewalkBands76(0).some(([a,b])=>a===11&&b===14));
});
test('V83 traffic no longer creates random road hazards, HUD sound and energy are grouped',()=>{
 const traffic=readFileSync(new URL('../src/game/traffic.js',import.meta.url),'utf8');
 assert.doesNotMatch(traffic,/const kind = 'pothole'/);assert.match(traffic,/spawnObstacle\(\)\{return false;\}/);
 const hud=readFileSync(new URL('../src/game/driveGame.js',import.meta.url),'utf8');
 assert.match(hud,/hud-column83[\s\S]*id="h-driver-energy"[\s\S]*class="hud-mid"/);
 assert.match(hud,/h-sound'\)\.onclick/);
 assert.equal(DHAKA54.shahbag.some(p=>p.type==='curzon'),true);
 assert.equal(DHAKA54.gulistan.some(p=>p.type==='mosque'),true);
});
