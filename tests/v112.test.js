import test from 'node:test';
import assert from 'node:assert/strict';
import {antialias112,initialScale112,hudInterval112,shadowDelay112} from '../src/core/performance112.js';
test('V112 desktop rendering policy unchanged',()=>{assert.equal(antialias112(true,'low'),true);assert.equal(initialScale112(true,'medium',4),1);assert.equal(hudInterval112(false,.6),.18);assert.equal(shadowDelay112(150,false,.6),150);});
test('V112 mobile rendering saves work on constrained devices',()=>{assert.equal(antialias112(false,'medium'),false);assert.equal(antialias112(false,'ultra'),true);assert.equal(initialScale112(false,'medium',4),.74);assert.equal(initialScale112(false,'medium',undefined),1);assert.equal(initialScale112(false,'ultra',4),1);assert.equal(hudInterval112(true,.7),.28);assert.equal(shadowDelay112(500,true,.7),900);});
