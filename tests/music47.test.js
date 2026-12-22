import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {MUSIC_TRACKS,nextMusicIndex,musicGain} from '../src/core/music47.js';
import {AudioSys} from '../src/core/audio.js';
test('single turbo track exists and wraps',()=>{assert.equal(MUSIC_TRACKS.length,1);assert.equal(new Set(MUSIC_TRACKS.map(t=>t.file)).size,1);for(let i=0;i<1;i++){assert.equal(nextMusicIndex(i),0);assert.ok(existsSync('public/'+MUSIC_TRACKS[i].file));}});
test('music volume and emergency speech ducking',()=>{assert.equal(musicGain(.4,{siren:true}),.1);assert.ok(Math.abs(musicGain(.4,{call:true})-.14)<.0001);assert.equal(musicGain(.4,{enabled:false}),0);assert.equal(musicGain(.4,{on:false}),0);});
test('playlist advances, original loops and playlist restart works',()=>{const old=globalThis.document;globalThis.document={baseURI:'https://example.test/dhaka/',querySelector:()=>null};try{const a=new AudioSys();a.musicTrack={src:'',loop:false,pause(){},play(){return Promise.resolve();}};a.setMusicMode('playlist');assert.equal(a.musicTrack.src,'https://example.test/dhaka/audio/dhoom-01.mp3');for(let i=0;i<4;i++)a.nextMusic();assert.ok(a.musicTrack.src.endsWith('dhoom-01.mp3'));a.nextMusic();assert.ok(a.musicTrack.src.endsWith('dhoom-01.mp3'));a.setMusicMode('original');assert.equal(a.musicTrack.loop,true);assert.ok(a.musicTrack.src.endsWith('night-drive.mp3'));a.setMusicMode('playlist');assert.equal(a.musicTrack.loop,true);}finally{globalThis.document=old;}});
