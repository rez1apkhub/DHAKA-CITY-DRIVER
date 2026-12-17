import test from 'node:test';import assert from 'node:assert/strict';import {callProfile,callProfiles,musicStep} from '../src/core/driveAudio.js';
test('calls vary rate and pitch',()=>{assert.equal(callProfiles.length,5);assert.ok(new Set(callProfiles.map(p=>p.rate)).size>3);});
test('distance attenuates call',()=>assert.ok(callProfile(0,18).volume<callProfile(0,0).volume));
test('original groove repeats after four bars',()=>{assert.deepEqual(musicStep(0),musicStep(64));assert.ok(musicStep(0).kick);assert.ok(musicStep(4).snare);});
