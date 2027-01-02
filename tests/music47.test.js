import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {MUSIC_TRACKS,NORMAL_TRACKS236,nextMusicIndex,musicGain} from '../src/core/music47.js';
import {AudioSys} from '../src/core/audio.js';
test('single supplied turbo and restored original cruise track exist',()=>{for(const tracks of [MUSIC_TRACKS,NORMAL_TRACKS236]){assert.equal(new Set(tracks.map(t=>t.file)).size,tracks.length);for(let i=0;i<tracks.length;i++){assert.equal(nextMusicIndex(i,tracks),(i+1)%tracks.length);assert.ok(existsSync('public/'+tracks[i].file));}}});
test('music volume and emergency speech ducking',()=>{assert.equal(musicGain(.4,{siren:true}),.1);assert.ok(Math.abs(musicGain(.4,{call:true})-.14)<.0001);assert.equal(musicGain(.4,{enabled:false}),0);assert.equal(musicGain(.4,{on:false}),0);});
test('Turbo loops its one supplied file; original music resumes after Turbo',()=>{const old=globalThis.document;globalThis.document={baseURI:'https://example.test/dhaka/',querySelector:()=>null};try{const a=new AudioSys();a.musicTrack={src:'',loop:false,currentTime:0,pause(){},play(){return Promise.resolve();}};a.loadMusic();assert.ok(a.musicTrack.src.endsWith('night-drive.mp3'));a.nextMusic();assert.ok(a.musicTrack.src.endsWith('night-drive.mp3'));a.musicTrack.currentTime=12;a.setTurboMusic(true);assert.ok(a.musicTrack.src.endsWith('dhoom-01.mp3'));assert.equal(a.musicTrack.loop,true);a.nextMusic();assert.ok(a.musicTrack.src.endsWith('dhoom-01.mp3'));a.musicTrack.currentTime=3;a.setTurboMusic(false);assert.ok(a.musicTrack.src.endsWith('night-drive.mp3'));assert.equal(a.musicTrack.currentTime,12);a.setTurboMusic(true);assert.ok(a.musicTrack.src.endsWith('dhoom-01.mp3'));assert.equal(a.musicTrack.currentTime,3);}finally{globalThis.document=old;}});
test('V248 only original background music is attenuated by 20%; turbo, local audio, preference and ducking remain independent',()=>{
 const old=globalThis.document;globalThis.document={baseURI:'https://example.test/dhaka/',querySelector:()=>null};
 try{
  const a=new AudioSys();a.ctx={currentTime:10};let target;
  a.musicBus={gain:{setTargetAtTime(v){target=v;}}};a.musicTrack={paused:true,currentTime:0,pause(){this.paused=true;},play(){this.paused=false;return Promise.resolve();}};
  a.musicVolume=.5;a.loadMusic();assert.equal(target,.4);assert.equal(a.musicTrack.volume,.62);
  a.setTurboMusic(true);assert.equal(target,.5);assert.equal(a.musicTrack.volume,1);
  a.setTurboMusic(false);assert.equal(target,.4);assert.equal(a.musicTrack.volume,.62);
  a.callActive=true;a.applyBuses();assert.ok(Math.abs(target-.14)<1e-9);
  a.callActive=false;a.musicDuckUntil=11;a.applyBuses();assert.equal(target,.1);
  a.musicDuckUntil=0;a.musicMode='local';a.localMusicURL='blob:local';a.loadMusic();assert.equal(target,.5);
  a.musicOn=false;a.applyBuses();assert.equal(target,0);assert.equal(a.musicVolume,.5);
 }finally{globalThis.document=old;}
});
