import test from 'node:test';
import assert from 'node:assert/strict';
import {driveBoost} from '../src/core/turbo48.js';
import {speedForLevel} from '../src/core/driving44.js';
import {readFileSync} from 'node:fs';
test('V111 standard rickshaw normal and turbo targets',()=>{const o={battery:80,normalMax:speedForLevel(0),normalAccel:5,turboRatio:35/32};assert.equal(Math.round(driveBoost(o).max*3.6),32);assert.equal(Math.round(driveBoost({...o,requested:true}).max*3.6),35);assert.equal(driveBoost({...o,requested:true,battery:10}).active,false);});
test('V111 location gantries use single centered name',()=>{const game=readFileSync(new URL('../src/game/driveGame.js',import.meta.url),'utf8');const tex=readFileSync(new URL('../src/game/textures.js',import.meta.url),'utf8');assert.ok(!game.includes("'NEAR'"));assert.ok(game.includes("'',v.l.name"));assert.ok(tex.includes('if (!title)'));});
