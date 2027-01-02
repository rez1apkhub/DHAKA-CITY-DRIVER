// Replaces stale radio-independent-of-Turbo assertions: Turbo-only audio is the current design.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AudioSys} from '../src/core/audio.js';
test('Turbo alone switches playlist and restores both playback positions',()=>{
 const old=globalThis.document;
 globalThis.document={baseURI:'https://example.test/game/',querySelector:()=>null};
 try{
  const a=new AudioSys();let writes=0,src='';
  a.musicTrack={currentTime:0,pause(){},play(){return Promise.resolve();},get src(){return src},set src(v){src=v;writes++;}};
  a.loadMusic();assert.ok(src.endsWith('night-drive.mp3'));a.musicTrack.currentTime=17;
  a.setTurboMusic(true);assert.ok(src.endsWith('dhaka-rush236.mp3'));assert.equal(a.turboMusic,true);a.musicTrack.currentTime=9;
  const n=writes;a.setTurboMusic(true);assert.equal(writes,n);
  a.setTurboMusic(false);assert.ok(src.endsWith('night-drive.mp3'));assert.equal(a.musicTrack.currentTime,17);assert.equal(a.turboMusic,false);
  a.setTurboMusic(true);assert.equal(a.musicTrack.currentTime,9);
  a.nextMusic();assert.ok(src.endsWith('dhaka-motion236.mp3'));a.setTurboMusic(false);assert.ok(src.endsWith('night-drive.mp3'));
  for(const p of ['../src/main.js','../src/game/driveGame.js','../src/ui/screens.js']){
   const code=readFileSync(new URL(p,import.meta.url),'utf8');
   assert.doesNotMatch(code,/toggleRadio|stopRadio|data-act="radio|id="h-radio/);
  }
 }finally{globalThis.document=old;}
});
