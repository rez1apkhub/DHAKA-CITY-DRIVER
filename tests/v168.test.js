import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deviceProfile167,renderResolution167} from '../src/core/performance167.js';
import {deviceProfile168,displayMetrics168,displayKey168,resolutionPlan168,renderResolution168,PerformanceGovernor168,readCalibration168,writeCalibration168} from '../src/core/performance168.js';
const phone={width:360,height:800,dpr:2,mobile:true,screenWidth:360,screenHeight:800,maxTexture:4096};
const balanced=deviceProfile168({mobile:true,memory:4,cores:8,maxTexture:4096});
const compact=deviceProfile168({mobile:true,memory:2,cores:4,maxTexture:4096});
const run=(g,n,w,c,b=1000/30)=>{for(let i=0;i<n;i++)g.sample(w,c,b);};
test('4GB no longer forces blurry low profile; a compact device also starts at high clarity independent of low scene quality',()=>{
 assert.equal(balanced.quality,'medium');assert.equal(balanced.tier,'balanced');assert.equal(compact.quality,'low');
 const old=deviceProfile167({mobile:true,memory:4,cores:8,maxTexture:4096});
 const oldRatio=renderResolution167({...phone,quality:old.quality,pixelScale:old.pixelScale});
 const next=renderResolution168({...phone,tier:balanced.tier,quality:balanced.quality,pixelScale:balanced.pixelScale});
 assert(next>=1.65&&next>oldRatio*1.8);
 assert(renderResolution168({...phone,tier:'compact',quality:'low'})>=1.6);
 assert.equal(renderResolution168({...phone,tier:'compact',quality:'low'}),renderResolution168({...phone,tier:'compact',quality:'high'}));
});
test('display metrics and initial render buffer account for real CSS size and pixel density in either orientation',()=>{
 const d=displayMetrics168(phone);assert.equal(d.nativeWidth,720);assert.equal(d.nativeHeight,1600);
 const landscape={...phone,width:800,height:360,screenWidth:800,screenHeight:360,tier:'balanced'};
 assert.equal(displayKey168({...phone,tier:'balanced'}),displayKey168(landscape));
 assert.equal(renderResolution168({...phone,tier:'balanced'}),renderResolution168(landscape));
 assert.equal(renderResolution168({width:1280,height:720,dpr:1,mobile:false}),1);
 assert(renderResolution168({...phone,dpr:1})<=1);
});
test('every render mode respects actual framebuffer, viewport, native DPR and area limits',()=>{
 for(const [width,height,dpr] of [[320,568,1],[393,851,3],[846,393,2.75],[1440,3200,3],[6000,8000,4],[100000,100000,8]]){
  for(const mobile of [true,false])for(const tier of ['compact','balanced','fast'])for(const auto of [true,false]){
   const o={width,height,dpr,mobile,tier,auto,quality:'high',maxTexture:4096,maxRenderbuffer:2048,maxViewportWidth:1500,maxViewportHeight:1600};
   for(const emergency of [true,false]){
    const p=resolutionPlan168({...o,emergency,pixelScale:.55});
    assert(p.ratio>0&&p.ratio<=dpr);assert(p.ratio*width<=1500.01&&p.ratio*height<=1600.01);assert(p.ratio*p.ratio*width*height<=p.area+.01);
   }
  }
 }
});
test('normal adaptation protects display clarity, emergency limit is lower only if required',()=>{
 const normal=resolutionPlan168({...phone,tier:'balanced',pixelScale:.55});
 const emergency=resolutionPlan168({...phone,tier:'balanced',pixelScale:.55,emergency:true});
 assert(normal.ratio>=1.40);assert(emergency.ratio<normal.ratio);assert(emergency.ratio>=1);
 assert(renderResolution168({...phone,auto:false,quality:'high'})>=1.65);
});
test('isolated startup hitches and CPU constrained frames do not blur the image',()=>{
 const g=new PerformanceGovernor168(balanced);
 run(g,1,1200,20);run(g,12,33.33,10);assert.equal(g.pixelScale,1);
 run(g,360,45,41);assert.equal(g.scale,.38);assert.equal(g.pixelScale,1);assert(!g.emergency);
});
test('persistent 60 FPS pressure selects 30 FPS before resolution drops',()=>{
 const profile=deviceProfile168({mobile:true,memory:8,cores:8,maxTexture:8192}),g=new PerformanceGovernor168(profile);
 run(g,30,40,9,1000/60);assert.equal(g.fpsCap,30);assert.equal(g.pixelScale,1);
 g.resetWindow();assert.equal(g.fpsCap,30);
});
test('GPU pressure reduces distant detail first and moderate pressure never crosses normal clarity floor',()=>{
 const g=new PerformanceGovernor168(balanced);
 run(g,12,48,8);assert.equal(g.pixelScale,1);
 run(g,500,50,8);assert.equal(g.scale,.38);assert.equal(g.pixelScale,.78);assert(!g.emergency);
 run(g,2400,50,8);assert.equal(g.pixelScale,.78);assert(!g.emergency);
});
test('extremely slow phones can enter emergency clarity only after sustained severe overload, then recover',()=>{
 const g=new PerformanceGovernor168(compact);
 run(g,800,85,15);assert.equal(g.scale,.38);assert(g.emergency);assert.equal(g.pixelScale,.55);
 run(g,1000,33.33,10);assert.equal(g.pixelScale,1);assert(!g.emergency);
 const stall=new PerformanceGovernor168(compact);run(stall,70,290,200);assert(stall.emergency&&stall.pixelScale<.78);
});
test('stable per-display calibration is reusable, but obsolete, invalid and emergency values cannot seed blurry startup',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const key=displayKey168({...phone,tier:'balanced'});
 const g=new PerformanceGovernor168(balanced);
 assert(!writeCalibration168(storage,key,g,100));
 run(g,250,33.33,9);assert(g.calibrated);assert(writeCalibration168(storage,key,g,1000));
 const result=readCalibration168(storage,key,1001);assert(result&&result.pixelScale===1);
 const next=new PerformanceGovernor168(balanced,result);assert.equal(next.pixelScale,1);
 assert.equal(readCalibration168(storage,key+'new',1001),null);assert.equal(readCalibration168(storage,key,1000+8*86400000),null);
 g.emergency=true;assert(!writeCalibration168(storage,key,g,1001));
});
test('V168 display-aware system remains wired into active renderer, display changes, automatic startup and settings',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const main=read('src/main.js');assert.match(main,/new PerformanceGovernor168/);assert.match(main,/renderResolution173\(\{\.\.\.displayOptions168\(\)/);
 assert.match(main,/MAX_RENDERBUFFER_SIZE/);assert.match(main,/devicePixelRatio\|\|1/);
 assert.match(main,/writeCalibration168\(storage168,calibrationKey168\(\),governor\)/);
 assert.match(main,/displayKey!==currentDisplay168/);assert.match(main,/governor\.configure\(profile167,calibration168\(\)\)/);
 assert.match(read('index.html'),/V184/);assert.match(read('public/sw.js'),/v184/);
});
