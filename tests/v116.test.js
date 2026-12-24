import test from 'node:test';import assert from 'node:assert/strict';
import {speedForLevel} from '../src/core/driving44.js';
import {driveBoost} from '../src/core/turbo48.js';
import {handling80,cappedYaw80} from '../src/core/handling80.js';
import {readFileSync} from 'node:fs';
test('base normal and turbo speed targets',()=>{const o={battery:100,normalMax:speedForLevel(0),turboRatio:35/30};assert.equal(Math.round(driveBoost(o).max*3.6),30);assert.equal(Math.round(driveBoost({...o,requested:true}).max*3.6),35);});
test('rickshaw tighter steering radius',()=>{assert.equal(handling80('rickshaw').radius,1.15);assert.ok(cappedYaw80(10,3,'rickshaw')>2);});
test('battery range multiplier and vibration wired',()=>{assert.match(readFileSync('src/game/driveGame.js','utf8'),/boost\.drain\/1\.4/);assert.match(readFileSync('src/core/controls.js','utf8'),/vibrate\?\.\(18\)/);});
