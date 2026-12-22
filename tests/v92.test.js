import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clearWeather92} from '../src/core/advanced.js';
import {ambulanceDelay92,ambulanceDue92,ambulanceNext92} from '../src/core/service92.js';
import {icon92} from '../src/ui/controlIcons92.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('V92 gameplay always selects clear weather and does not cycle rain',()=>{
 for(let t=0;t<=7200;t+=45){assert.equal(clearWeather92(t).name,'Clear');assert.equal(clearWeather92(t).rain,0);assert.equal(clearWeather92(t).grip,1);}
 const game=read('src/game/driveGame.js');assert.match(game,/this.weather = clearWeather92\(\)/);assert.doesNotMatch(game,/weatherAt\(/);
});
test('V92 ambulance waits 3–5 minutes and retries only after blocked spawn',()=>{
 assert.equal(ambulanceDelay92(0),180);assert.equal(ambulanceDelay92(.5),240);assert.equal(ambulanceDelay92(1),300);
 assert.equal(ambulanceDue92(179,180,false),false);assert.equal(ambulanceDue92(180,180,false),true);
 assert.equal(ambulanceDue92(180,180,true),false);assert.equal(ambulanceDue92(180,180,false,false),false);
 assert.equal(ambulanceNext92(200,false),205);assert.equal(ambulanceNext92(200,true,.5),440);
 const traffic=read('src/game/traffic.js');assert.doesNotMatch(traffic,/\?\s*'ambulance'\s*:/);assert.match(traffic,/ambulanceDue92\(this.signalClock/);
});
test('V92 control order and all original input actions remain',()=>{
 const game=read('src/game/driveGame.js'),css=read('src/style.css');
 const top=game.match(/<div class="hud-actions83">([^\n]+)<\/div>/)[1];
 assert(top.indexOf('h-cam')<top.indexOf('h-pause'));assert(!top.includes('h-sound'));assert(!top.includes('h-light'));
 assert.match(game,/<div class="utility92"><button[^>]+id="h-light"[^]+?id="h-sound"[^]+?id="h-turbo"/);
 for(const k of ['horn','left','right','rev','brake','turbo','gas'])assert(game.includes('data-ctl="'+k+'"'));
 assert.match(game,/LEFT IND\./);assert.match(game,/RIGHT IND\./);
 assert.match(css,/\.ctl\[data-ctl=horn\][^\n]+width:100%/);
 for(const name of ['camera','pause','play','horn','left','right','light','sound','hazard','reverse','brake','accel','turbo'])assert(icon92(name).includes('<svg')&&!icon92(name).includes('undefined'));
});
test('V92 PWA uses transparent squircle any-purpose PNG and retains install id',()=>{
 const m=JSON.parse(read('public/manifest.webmanifest'));assert.equal(m.id,'./');assert(m.icons.every(i=>i.purpose==='any'));
 for(const i of m.icons){const p=readFileSync(new URL('../public/'+i.src,import.meta.url));assert.equal(p[25],6);}
 assert.match(read('android/app/src/main/AndroidManifest.xml'),/android:icon="@drawable\/dcd_squircle"/);
});
