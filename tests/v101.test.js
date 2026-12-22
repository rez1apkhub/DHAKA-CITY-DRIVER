import test from 'node:test';
import assert from 'node:assert/strict';
import {resolution101,frameSeconds101,simulationSteps101,cockpitFit101,rotate101} from '../src/core/mobile101.js';
import {resolution89} from '../src/core/render75.js';
import {conditionFactor} from '../src/core/advanced.js';
test('V101 mobile render clarity increases without exceeding bounded buffer; PC unchanged',()=>{
 for(const [width,height] of [[360,800],[800,360],[1080,2400]]){
 const o={width,height,dpr:2,quality:'medium',desktop:false,scale:.58};
 const r=resolution101(o);assert.ok(r>=resolution89(o)-.000001);assert.ok(r*r*width*height<=3000000.01);
 assert.equal(resolution101({...o,desktop:true}),resolution89({...o,desktop:true}));
 }
});
test('V101 low FPS foreground catch-up preserves elapsed seconds through 5 FPS without large physics steps',()=>{
 for(const fps of [5,10,15,24,30,60,90]){
 let time=0;for(let i=0;i<fps*10;i++){const s=simulationSteps101(1/fps,true);assert.ok(s.dt<=1/30+1e-12);time+=s.n*s.dt;}
 assert.ok(Math.abs(time-10)<1e-8);
 }
 assert.equal(frameSeconds101(9,true),.25);assert.equal(frameSeconds101(9,false),.12);
 assert.equal(simulationSteps101(.2,false).total,.12);
 assert.ok(conditionFactor(15)<.54); // vehicle wear intentionally still matters on both platforms
});
test('V101 portrait cockpit preserves text aspect; legacy desktop fit retained',()=>{
 const f=cockpitFit101(.45,true);assert.equal(f.x,f.y);assert.ok(f.x<1);assert.equal(cockpitFit101(1.9,true).x,1);assert.equal(cockpitFit101(.45,false).y,1);
});
test('V101 rotate switches direction and handles blocked / unavailable browser API',async()=>{
 let request=[],notes=[];const orientation={lock:async v=>request.push(v)},notify=m=>notes.push(m);
 assert.equal(await rotate101({landscape:false,orientation,fullscreen:true,notify}),true);
 assert.equal(await rotate101({landscape:true,orientation,fullscreen:false,root:{requestFullscreen:async()=>request.push('fullscreen')},notify}),true);
 assert.deepEqual(request,['landscape-primary','fullscreen','portrait-primary']);
 assert.equal(await rotate101({landscape:false,orientation:{lock:async()=>{throw Error('blocked')}},notify}),false);
 assert.equal(await rotate101({landscape:false,notify}),false);assert.equal(notes.length,2);
});
