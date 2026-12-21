import test from 'node:test';import assert from 'node:assert/strict';import {callProfile,callProfiles,musicStep} from '../src/core/driveAudio.js';
test('calls vary rate and pitch',()=>{assert.equal(callProfiles.length,5);assert.ok(new Set(callProfiles.map(p=>p.rate)).size>3);});
test('distance attenuates call',()=>assert.ok(callProfile(0,18).volume<callProfile(0,0).volume));
test('original groove repeats after four bars',()=>{assert.deepEqual(musicStep(0),musicStep(64));assert.ok(musicStep(0).kick);assert.ok(musicStep(4).snare);});
import {bengaliVoice69} from '../src/core/driveAudio.js';
import {AudioSys} from '../src/core/audio.js';
test('V69 direct short calls and native Bengali voice selection',()=>{
 for(const p of callProfiles){assert.match(p.line,/^(এই )?মামা[,!] (যাবা|যাবেন)\?$/u);assert(!p.line.includes('খালি'));}
 const bd={lang:'bn-BD'},inVoice={lang:'bn-IN'},en={lang:'en-US'};
 assert.equal(bengaliVoice69([en,inVoice,bd]),bd);assert.equal(bengaliVoice69([en,inVoice]),inVoice);assert.equal(bengaliVoice69([en]),null);
});
test('V69 call lifecycle rejects overlap and stale completion after cancellation',()=>{
 const old=globalThis.window;let u,cancel=0;globalThis.window={SpeechSynthesisUtterance:class{constructor(line){this.line=line;}},speechSynthesis:{getVoices:()=>[{lang:'bn-BD'}],speak:x=>{u=x;},cancel:()=>cancel++}};
 const a=new AudioSys();a.ambOn=true;
 try{assert(a.passengerCall(callProfile(0,10),10));const first=u;assert.equal(u.line,'এই মামা, যাবা?');assert(!a.passengerCall(callProfile(1,2),2));a.stopCall();assert.equal(cancel,1);assert(a.passengerCall(callProfile(1,2),2));first.onend();assert(a.callActive);u.onend();assert(!a.callActive);a.setEnabled(false);assert(!a.passengerCall(callProfile(0,10),10));}finally{a.stopCall();globalThis.window=old;}
});
