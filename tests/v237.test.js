import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {ResumeGate237,refreshGraphics237} from '../src/core/resume237.js';

test('V237 coalesces call, Android and browser events; no rendering until foreground and recovery',()=>{
 const g=new ResumeGate237();assert(g.canRun());
 assert(g.suspend('focus',true));assert(!g.suspend('native',true));assert(!g.suspend('visibility',true));
 assert(!g.canRun());assert(!g.ready(10,true));g.wake('visibility');g.wake('focus');assert(!g.ready(20));g.wake('native');
 assert(g.ready(20));assert(g.fresh);assert(!g.canRun());assert(!g.complete());assert(g.canRun());assert(!g.fresh);
});
test('V237 context loss recoverable even if restored event never arrives; bounded retries preserve explicit intent',()=>{
 const g=new ResumeGate237();g.contextLost();assert(!g.canRun());assert(g.ready(0));
 g.requested=true;g.failed(100);assert(!g.ready(599));assert(g.ready(600));
 g.failed(600);g.failed(1600);assert(!g.ready(100000));g.request(true);assert(g.ready(100000));assert(g.complete());assert(g.canRun());
 g.contextLost();g.contextRestored();assert(g.pending);assert(g.ready(100));assert(!g.complete());
});
test('V237 texture reupload deduplicates shared maps and hidden LODs and clears stale shadow targets without moving actors',()=>{
 const scene=new THREE.Scene(),t=new THREE.DataTexture(new Uint8Array([52,77,91,255]),1,1),m=new THREE.MeshStandardMaterial({map:t}),n=new THREE.Mesh(new THREE.BoxGeometry(),m),n2=new THREE.Mesh(n.geometry,m);
 n.position.set(7,2,-13);n2.visible=false;n.userData.proxy50=n2;scene.add(n);scene.add(n2);const l=new THREE.DirectionalLight();scene.add(l);
 const shadow=l.shadow;let disposed=0;shadow.map={dispose:()=>disposed++};shadow.mapPass={dispose:()=>disposed++};const before=t.version,matVersion=m.version;
 const r=refreshGraphics237([scene,scene]);assert.deepEqual(r,{materials:1,textures:1,shadows:1});assert.equal(t.version,before+1);assert.equal(m.version,matVersion+1);assert.equal(disposed,2);assert.equal(shadow.map,null);assert.equal(shadow.mapPass,null);assert.deepEqual(n.position.toArray(),[7,2,-13]);assert.equal(n.material,m);assert.equal(n.geometry,n2.geometry);assert.equal(n2.visible,false);assert.equal(t.image.data[1],77);
});
test('V237 both Android lifecycle and browser events use recovery before simulation and provide manual recovery',()=>{
 const main=fs.readFileSync('src/main.js','utf8'),native=fs.readFileSync('android/app/src/main/java/com/dhakatraffic/game/MainActivity.java','utf8'),ui=fs.readFileSync('src/ui/screens.js','utf8');
 for(const ev of ['nativepause','nativeresume','visibilitychange','pagehide','pageshow','webglcontextlost','webglcontextrestored'])assert(main.includes(ev));
 assert(native.includes('nativeresume'));
 assert(main.indexOf('if(resumeGate237.pending){recoverGraphics237(a,now)')<main.indexOf('a.stepFrame(dt,now)'));
 assert(main.includes('old.forceContextLoss()'));assert(main.includes('unbindCanvas237(oldCanvas);bindCanvas237(canvas)'));
 assert(ui.includes('data-act="restoreGraphics237"'));assert(main.includes('audio.setHorn(false)'));
 for(const f of ['textures.js','storefront42.js','pbr.js','footpath43.js','world.js'])assert(fs.readFileSync('src/game/'+f,'utf8').includes('willReadFrequently:true'));
});
