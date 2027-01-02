import {ResumeGate237,refreshGraphics237} from './core/resume237.js';
import {fuelLabels236} from './core/charging41.js';
import {unlockedDifficulty233,difficultyAllowed233,selectDifficulty233} from './core/difficulty233.js';
import {recordTrip205} from './core/service205.js';
import {eventSession200,eventLock200,eventStart200,eventComplete200,eventAbort200} from './core/event200.js';
import {negotiation200} from './core/rating200.js';
import {deviceProfile173,gpuName173} from './core/performance173.js';
import {PerformanceGovernor222,renderResolution222,readCalibration222,writeCalibration222} from './core/stability222.js';
import {launchTour170} from './core/explorer170.js';
import {extraLock156} from './core/business160.js';
import {contractConfig142,extraReward156} from './core/career146.js';
import {startRenderer135} from './core/startRenderer135.js';
import {normalizeOrientation134,viewportOrientation134,orientationBlocked134,applyOrientation134,showroomScene134} from './core/orientation134.js';
import {sceneQuality167,frameTarget167,renderShadows167} from './core/performance167.js';
import {displayMetrics168,displayKey168,PerformanceGovernor168,readCalibration168,writeCalibration168} from './core/performance168.js';
import {antialias112,shadowDelay112} from './core/performance112.js';
import {createInstall108} from './core/install108.js';
import {frameSeconds101} from './core/mobile101.js';
import {frameRate75,FrameMeter75} from './core/render75.js';
import {roadTex,facadeTex,facadeLit,setTextureFiltering74} from './game/textures.js';
import {shadowInterval93} from './core/performance93.js';
import {graphicsProfile} from './core/driving44.js';
import {buyVehicle,vehicleTier} from './core/career41.js';
import {reputationAfter} from './core/ridePhysics.js';
import { repairCost } from './core/advanced.js';
import * as THREE from 'three';
import './style.css';
import { store,recoveryDebt84 } from './core/state.js';
import { audio } from './core/audio.js';
import { bindKeyboard, releaseAll, normalizeSteering82 } from './core/controls.js';
import { screens } from './ui/screens.js';
import { mountMap, unmountMap } from './ui/mapScreen.js';
import { GarageView } from './game/garageView.js';
import { DriveGame } from './game/driveGame.js';
import { createPassenger, counterOffer, startSatisfaction, fairFare } from './game/negotiate.js';
import { byId, roadKm, gameMeters } from './data/locations.js';
import { UPGRADES, upgradeCost } from './data/vehicleData.js';
import { MISSIONS, CHALLENGES } from './data/missions.js';
import { round5, fmtMoney } from './core/util.js';

const $ = (id) => document.getElementById(id);
const data = store.data;
let canvas = $('gl'); const uiEl = $('ui'), hudEl = $('hud');

const syncInstall108=()=>{const b=$('install108');if(b){b.hidden=!install108.visible();b.disabled=install108.isBusy();}};
const install108=createInstall108(window,syncInstall108);
/* ---------- renderer / loop ---------- */
const desktop75=navigator.userAgentData?.mobile!==true&&matchMedia("(pointer: fine)").matches && !matchMedia("(pointer: coarse)").matches;
const mobileLandscape129=!desktop75||navigator.userAgentData?.mobile===true;
const landscapePanel129=$('landscape129');
let landscapeBlocked129=false,viewportWide134=innerWidth>innerHeight;
function syncLandscape129(){
 const mode=normalizeOrientation134(data.settings.orientation134);
 const blocked=orientationBlocked134({mobile:mobileLandscape129,width:innerWidth,height:innerHeight,type:globalThis.screen?.orientation?.type,preference:mode});
 if(blocked){
  const wide=mode==='landscape';landscapePanel129.dataset.mode=mode;
  $('landscape129-title').textContent=wide?'Landscape Mode':'Portrait Mode';
  $('orientation134-bn').textContent=wide?'ফোনটি আড়াআড়ি করে ধরুন':'ফোনটি সোজা করে ধরুন';
  $('orientation134-en').textContent=wide?'Turn your phone sideways to continue.':'Hold your phone upright to continue.';
 }
 if(blocked===landscapeBlocked129)return blocked;
 landscapeBlocked129=blocked;
 releaseAll();
 if(blocked){
  if(app.game&&app.screen==='game')app.pause();
  landscapePanel129.hidden=false;$('app').inert=true;landscapePanel129.focus({preventScroll:true});
 }else{
  $('app').inert=false;landscapePanel129.hidden=true;
 }
 return blocked;
}
function lockOrientation134(){
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||!!document.fullscreenElement;
 return applyOrientation134({mobile:mobileLandscape129,installed,orientation:globalThis.screen?.orientation,native:window.DcdDisplay134,preference:data.settings.orientation134});
}
function setOrientation134(mode){
 data.settings.orientation134=normalizeOrientation134(mode);releaseAll();store.save();
 const select=uiEl.querySelector('[data-change="setOrientation134"]');if(select)select.value=data.settings.orientation134;
 lockOrientation134().finally(()=>resize());resize();
}
let nativeFullscreen134=false;
async function toggleFullscreen134(){
 try{
  if(typeof window.DcdDisplay134?.setFullscreen==='function'){nativeFullscreen134=!nativeFullscreen134;window.DcdDisplay134.setFullscreen(nativeFullscreen134);return;}
  if(document.fullscreenElement){await document.exitFullscreen();return;}
  if(typeof document.documentElement.requestFullscreen==='function'){await document.documentElement.requestFullscreen();return;}
  app.toast('Fullscreen is not supported in this browser. Install the game for a larger view.');
 }catch(_){app.toast('Fullscreen is unavailable on this device.');}
}
const hints167={mobile:!desktop75,memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency};
const initial167=deviceProfile173(hints167);
let profile167=initial167;
const quality167=()=>sceneQuality167(profile167,data.settings);
let renderer = null;
try {
 const result=startRenderer135(canvas,THREE.WebGLRenderer,antialias112(desktop75&&initial167.tier!=='compact',quality167()));
 renderer=result.renderer;canvas=result.canvas;
} catch(e) {
 console.error('DCR V168 renderer startup failed',e);
 const boot=$('boot');boot.replaceChildren();
 const message=document.createElement('p');message.textContent='Graphics startup failed. WebGL may be enabled but renderer creation failed.';boot.append(message);
 const detail=document.createElement('p');detail.style.cssText='max-width:85vw;overflow-wrap:anywhere;font-size:12px';detail.textContent=e.message;boot.append(detail);
 const retry=document.createElement('button');retry.className='btn';retry.textContent='Retry graphics startup';retry.onclick=()=>location.reload();boot.append(retry);
 throw e;
}
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.04; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
profile167=deviceProfile173({...hints167,maxTexture:renderer.capabilities.maxTextureSize,renderer:gpuName173(renderer.getContext())});
const displayOptions168=()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio||1,screenWidth:globalThis.screen?.width,screenHeight:globalThis.screen?.height,mobile:!desktop75,tier:profile167.tier});
const calibrationKey168=()=>displayKey168(displayOptions168());
let storage168=null;try{storage168=localStorage;}catch(_){}
const calibration168=()=>data.settings.autoGraphics167!==false?(profile167.mobile?readCalibration222:readCalibration168)(storage168,calibrationKey168()):null;
const governor=profile167.mobile?new PerformanceGovernor222(profile167,calibration168()):new PerformanceGovernor168(profile167,calibration168()), meter75=new FrameMeter75();
let lastCalibration168=performance.now(),currentDisplay168=calibrationKey168();
function framebufferLimits168(){
 const caps={maxTexture:renderer.capabilities.maxTextureSize};
 try{const gl=renderer.getContext(),size=gl.getParameter(gl.MAX_VIEWPORT_DIMS);Object.assign(caps,{maxRenderbuffer:gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),maxViewportWidth:size?.[0],maxViewportHeight:size?.[1]});}catch(_){}
 return caps;
}
let limits168=framebufferLimits168();
setTextureFiltering74(Math.min(renderer.capabilities.getMaxAnisotropy(),profile167.tier==='compact'?2:profile167.tier==='balanced'?4:8),desktop75&&profile167.tier!=='compact',!desktop75);
const pr=()=>renderResolution222({...displayOptions168(),...limits168,quality:engine.active?.quality167??quality167(),auto:data.settings.autoGraphics167!==false,pixelScale:governor.pixelScale,emergency:governor.emergency,mode:governor.mode??0,showroom:!engine.active?.world});
let currentRatio=0,currentWidth=0,currentHeight=0;
function sizeRenderer75(){
 const ratio=pr();if(Math.abs(currentRatio-ratio)<.005&&currentWidth===innerWidth&&currentHeight===innerHeight)return;
 currentRatio=ratio;currentWidth=innerWidth;currentHeight=innerHeight;
 // setDrawingBufferSize updates both dimensions and DPR in one operation.
 renderer.setDrawingBufferSize(currentWidth,currentHeight,currentRatio);
}
let lastRenderStats134='';
const fpsBadge=document.createElement('output');fpsBadge.className='fps75';fpsBadge.hidden=true;document.body.appendChild(fpsBadge);
function resize() {
  const wide=innerWidth>innerHeight;
  if(mobileLandscape129&&viewportWide134!==wide){viewportWide134=wide;releaseAll();if(app.game&&app.screen==='game')app.pause();}
  if(syncLandscape129())return;
  const displayKey=calibrationKey168();if(displayKey!==currentDisplay168){currentDisplay168=displayKey;governor.configure(profile167,calibration168());lastCalibration168=performance.now();}
  if(document.hidden||contextLost100||resumeGate237.pending||resumeGate237.blocked()){pendingResize98=true;return;}
  sizeRenderer75();
  const a = engine.active; if (!a) return;
  if (a.fit) a.fit(innerWidth / innerHeight,app.screen); else { const aspect=innerWidth/Math.max(1,innerHeight);if(Math.abs(a.camera.aspect-aspect)>1e-5){a.camera.aspect=aspect;a.camera.updateProjectionMatrix();a.updateCamera?.(0,true);} }
}
const engine = { active: null, idle: false };
let updateAt=performance.now(), wasInactive=true, wasPaused=false;
let pendingResize98=false,contextLost100=false;
const resumeGate237=new ResumeGate237();
let dragX=null;
function syncRecovery237(message=''){
 const status=$('resume-status237');if(status){status.textContent=message;status.hidden=!message;}
 fpsBadge.hidden=!message; if(message)fpsBadge.textContent=message;
}
function pauseForInterruption237(){
 releaseAll();dragX=null;wasInactive=true;
 if(app.game&&!app.game.done){
  app.game.flushMileage190?.();data.battery=app.game.battery;data.condition=app.game.condition;data.driverEnergy=app.game.driverEnergy;
  if(app.screen==='photo195')app.closePhoto195();
  else if(app.screen==='game')app.pause();
 }
 audio.music(false);audio.setHorn(false);audio.ambience(false);audio.engine(false);store.save();
}
function suspend237(reason){if(resumeGate237.suspend(reason,!desktop75))pauseForInterruption237();}
function wake237(reason){
 resumeGate237.wake(reason);if(!document.hidden&&!resumeGate237.blocked()){wasInactive=true;if(resumeGate237.pending)syncRecovery237('Restoring graphics…');}
}
function confirmForeground237(){if(!document.hidden)for(const reason of ['focus','visibility','native','page'])resumeGate237.wake(reason);}
function lost237(e){e.preventDefault();contextLost100=true;resumeGate237.contextLost();pauseForInterruption237();syncRecovery237('Graphics paused · restoring…');}
function restored237(){contextLost100=false;resumeGate237.contextRestored();wasInactive=true;}
function dragStart237(e){if(engine.active===app.garage)dragX=e.clientX;}
function bindCanvas237(c){c.addEventListener('webglcontextlost',lost237);c.addEventListener('webglcontextrestored',restored237);c.addEventListener('pointerdown',dragStart237);}
function unbindCanvas237(c){c.removeEventListener('webglcontextlost',lost237);c.removeEventListener('webglcontextrestored',restored237);c.removeEventListener('pointerdown',dragStart237);}
function recoverGraphics237(a,now){
 if(!resumeGate237.ready(now,document.hidden))return false;
 syncRecovery237('Restoring graphics…');
 try{
  const old=renderer,oldCanvas=canvas;
  const scenes=[...new Set([a,app.garage,app.game].filter(Boolean))];
  const roots=scenes.map(scene=>scene.scene);
  const clearLite=()=>{for(const scene of scenes){if(scene.world?.lite175){scene.world.lite175.dispose();scene.world.lite175=null;}}};
  // New context on a real mobile interruption is intentional: some Android
  // drivers leave a nominally live context with invalid/black texture storage.
  if(resumeGate237.fresh||contextLost100||old.getContext().isContextLost()){
   const fresh=startRenderer135(oldCanvas,THREE.WebGLRenderer,antialias112(desktop75&&profile167.tier!=='compact',quality167()));
   renderer=fresh.renderer;canvas=fresh.canvas;unbindCanvas237(oldCanvas);bindCanvas237(canvas);
   clearLite();refreshGraphics237(roots,{releaseMaterials:true});
   old.dispose();try{old.forceContextLoss();}catch(_){}
  }else{clearLite();renderer.resetState();renderer.renderLists.dispose();refreshGraphics237(roots);}
  contextLost100=false;resumeGate237.lost=false;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  limits168=framebufferLimits168();
  currentRatio=0;currentWidth=0;currentHeight=0;sizeRenderer75();
  if(a.fit)a.fit(innerWidth/Math.max(1,innerHeight),app.screen);else{a.camera.aspect=innerWidth/Math.max(1,innerHeight);a.camera.updateProjectionMatrix();a.updateCamera?.(0,true);}
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.enabled=renderShadows167(a.quality167??quality167(),profile167,governor.scale,a===app.garage)&&!!graphicsProfile(a.quality167??quality167()).shadow;
  renderer.shadowMap.needsUpdate=true;
  if(a.world?.withMobileRender129)a.world.withMobileRender129(a.p.z,a.camera,a.traffic,()=>renderer.render(a.scene,a.camera));else renderer.render(a.scene,a.camera);
  if(renderer.getContext().isContextLost())throw Error('Graphics context unavailable');
  const resume=resumeGate237.complete();wasInactive=true;lastRender=0;shadowT=-Infinity;pendingResize98=true;meter75.reset();governor.resetWindow();
  syncRecovery237('');audio.init();if(!app.game||resume)audio.music(true);
  if(resume&&app.screen==='pause')app.resume();
  return true;
 }catch(e){
  console.warn('DCR graphics recovery',e);resumeGate237.failed(now);wasInactive=true;
  syncRecovery237(resumeGate237.failures>=3?'Graphics recovery needs retry · use Restore Graphics':'Graphics restoring · retrying…');return false;
 }
}
let lastRender = 0, nextRender=0, shadowT=-Infinity, renderActive=null, renderInterval=0;
function applyControls(){hudEl.dataset.vibration=data.settings.vibration116===false?'off':'on';hudEl.dataset.size=data.settings.controlSize;hudEl.dataset.layout=data.settings.controlLayout;hudEl.dataset.steering='arrows';}
function loop(now) {
  requestAnimationFrame(loop);
  meter75.tick(now);
  const a=engine.active;
  if(!a||engine.idle||resumeGate237.blocked(document.hidden)||landscapeBlocked129){wasInactive=true;updateAt=now;return;}
  if(resumeGate237.pending){recoverGraphics237(a,now);wasInactive=true;updateAt=now;return;}
  if(contextLost100){wasInactive=true;updateAt=now;return;}
  // Match expensive scene updates to the selected rendering cadence.
  const interval=a.paused?200:1000/(a===app.garage?Math.min(desktop75?60:30,frameRate75(data.settings.frameLimit)):Math.min(governor.fpsCap,frameTarget167(frameRate75(data.settings.frameLimit),profile167,a.quality167??quality167(),data.settings.autoGraphics167!==false)));
  if(wasInactive||wasPaused!==!!a.paused||renderActive!==a){updateAt=now;nextRender=now;wasInactive=false;wasPaused=!!a.paused;meter75.reset();lastRender=0;governor.resetWindow();}

  if(renderActive!==a||renderInterval!==interval){if(renderActive!==a){pendingResize98=true;renderer.renderLists.dispose();}renderActive=a;renderInterval=interval;nextRender=now;lastRender=0;shadowT=-Infinity;}
  if(now-nextRender>250)nextRender=now; // retain visible stall measurements
  if(now+.7<nextRender)return;
  nextRender+=interval; if(nextRender<now-interval)nextRender=now+interval;
  const dt=frameSeconds101((now-updateAt)/1000,!desktop75&&a!==app.garage);updateAt=now;
  if(pendingResize98){pendingResize98=false;sizeRenderer75();}
  const workStart=performance.now();
  if(a.world){if(a.traffic.renderScale93!==governor.scale){a.traffic.renderScale93=governor.scale;a.traffic.trimPool167();}a.world.renderScale81=governor.scale;a.world.performance173=governor.mode??0;a.performance173=governor.mode??0;const mode=governor.mode?"lite":"normal";if(hudEl.dataset.performance173!==mode)hudEl.dataset.performance173=mode;}
  if(a.stepFrame)a.stepFrame(dt,now);else a.update(Math.min(dt,.05));
  // Finish/fail can synchronously dispose the scene and switch to the garage.
  if(engine.active!==a||a.disposed)return;
  const frameMs=now-lastRender;
  const hadFrame=lastRender!==0;lastRender=now;
  // Keep shadows cached between updates; mirror passes never redraw the shadow atlas.
  renderer.shadowMap.autoUpdate=false;
  const shadow=renderShadows167(a.quality167??quality167(),profile167,governor.scale,a===app.garage)&&!!graphicsProfile(a.quality167??quality167()).shadow;
  if(renderer.shadowMap.enabled!==shadow){renderer.shadowMap.enabled=shadow;shadowT=-Infinity;}
  if(renderer.shadowMap.enabled&&now-shadowT>=shadowDelay112(shadowInterval93(governor.scale,desktop75),!desktop75,governor.scale)){renderer.shadowMap.needsUpdate=true;shadowT=now;}
  if(a.world?.withMobileRender129)a.world.withMobileRender129(a.p.z,a.camera,a.traffic,()=>renderer.render(a.scene,a.camera));else renderer.render(a.scene,a.camera);
  if(a!==app.garage&&!a.paused&&hadFrame){
   if(governor.sample(frameMs,performance.now()-workStart,meter75.budget(interval)))pendingResize98=true;
   if(data.settings.autoGraphics167!==false&&now-lastCalibration168>=15000){lastCalibration168=now;if(profile167.mobile)writeCalibration222(storage168,calibrationKey168(),governor);else writeCalibration168(storage168,calibrationKey168(),governor);}
  }
  const updated=meter75.frame(now);
  fpsBadge.hidden=!data.settings.showFps75||a.paused;
  if(updated){const display=displayMetrics168(displayOptions168());const status=meter75.fps+' FPS · Render '+canvas.width+'×'+canvas.height+' / viewport '+display.nativeWidth+'×'+display.nativeHeight+' · '+(data.settings.autoGraphics167!==false?'Auto '+(governor.mode===2?'rescue':governor.mode===1?'efficient':'clarity'):(a.quality167??quality167()))+' · Detail '+Math.round(governor.scale*100)+'% · Render '+Math.round(governor.pixelScale*100)+'%';const ri=renderer.info;fpsBadge.textContent=status+' · '+ri.render.calls+' draws · '+Math.round(ri.render.triangles/1000)+'k tris · '+ri.memory.textures+' textures · '+ri.memory.geometries+' geometries';if(a!==app.garage&&!a.paused)lastRenderStats134=status+' · '+ri.render.calls+' draws · '+Math.round(ri.render.triangles/1000)+'k tris · '+ri.memory.textures+' textures · '+ri.memory.geometries+' geometries';const settings=document.getElementById('render-status75');if(settings)settings.textContent=lastRenderStats134;}
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 150));
globalThis.screen?.orientation?.addEventListener?.('change',resize);
document.addEventListener('fullscreenchange',()=>{lockOrientation134();resize();});

/* ---------- app controller ---------- */
const backStack116=[];let restoring116=false;
let warmIndex197=0,warmPending197=false;
const warmSteps197=[()=>roadTex(false),...Array.from({length:10},(_,i)=>()=>facadeTex(i)),...Array.from({length:10},(_,i)=>()=>facadeLit(i))];
function prewarm197(){
 if(warmPending197||warmIndex197>=warmSteps197.length)return;
 warmPending197=true;const run=()=>{
  warmPending197=false;if(app.loading197||app.screen!=='setup')return;
  try{warmSteps197[warmIndex197++]();}catch(e){console.warn('Optional texture warmup',e);}
  prewarm197();
 };
 if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:220});else setTimeout(run,35);
}
const app = {
  data, setup: { pickup: 'shyamoli', dest: 'mohammadpur', diff: unlockedDifficulty233(data), tod: 0.5, weather170:0, mode: 'ride' }, screen: 'menu', params: {}, game: null, mode: 'menu',
  garage: new GarageView(data), neg: null, brief: null, result: null, newAch: [], failReason: '', failInfo: {}, lastCfg: null,
  go(name, params = {}) {
    if (!Object.hasOwn(screens, name)) name = 'menu';
    if(name==='setup'&&name!==this.screen&&!restoring116)this.setup.diff=unlockedDifficulty233(data);
    if(!restoring116&&name!==this.screen){if(name==='menu')backStack116.length=0;else if(!this.game&&!['game','pause'].includes(this.screen))backStack116.push({name:this.screen,params:this.params});}
    unmountMap(); this.screen = name; this.params = params;
    engine.idle=name==='map'||(!this.game&&!showroomScene134(name));
    if (!this.game) { engine.active = this.garage; if(showroomScene134(name))this.garage.refresh(data); resize(); }
    this.render(); if(name==='setup')prewarm197();if (name === 'map') mountMap(this);
  },
  render() {
    const f = screens[this.screen]; uiEl.classList.remove('hidden');
    uiEl.innerHTML = f({ d: data, p: this.params, app: this }); syncInstall108(); const perf=$('render-status75');if(perf&&lastRenderStats134)perf.textContent='Last driving render: '+lastRenderStats134; const s = uiEl.querySelector('.scroll, .gpanel .scroll'); if (s) s.scrollTop = 0;
  },
  toast(msg, kind = '') {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; $('toasts').appendChild(t);
    setTimeout(() => t.remove(), 2600); while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  },
  /* --- shared launch/teardown --- */
  clearGame() { delete hudEl.dataset.photo195;if (this.game) { if (this.mode === "drive") { this.game.flushMileage190?.();if(this.game.passengerRoute&&!this.game.passengerRoute.settled)store.abandonService189();if(this.game.extraReserved160)store.endExtra156();this.game.cancelCharge?.(); if(this.game.explorer170)data.explorer170=this.game.explorer170.snapshot(); data.condition = this.game.condition; data.battery=this.game.battery;data.driverEnergy=this.game.driverEnergy; store.save(); } this.game.dispose();renderer.renderLists.dispose(); this.game = null; } },
  async launch(cfg) {
    if(landscapeBlocked129||this.loading197)return;
    if(cfg.kind==='challenge'){const lock=cfg.event144?eventLock200(data,cfg.id):eventSession200(data)?'Finish the active City Event first':extraLock156(data);if(lock){this.toast(lock,'bad');return;}}
    if (data.battery <= 10 && cfg.kind!=='free' || data.battery <= 0) { this.toast(fuelLabels236(data.career?.active).label+' too low — '+fuelLabels236(data.career?.active).action.toLowerCase()+' in the Garage', 'bad'); return this.go('garage', { tab: 'charge' }); }
    this.clearGame(); releaseAll(); this.lastCfg = cfg; this.mode = 'drive'; this.loading197=true;engine.idle=true;hudEl.inert=true;
    uiEl.classList.remove('hidden');uiEl.innerHTML='<section class="screen launch197" role="status" aria-live="polite"><div class="launch-card197"><img src="icons/logo-384.png" alt="DCR"><h2>Preparing Dhaka</h2><progress id="load197-progress" max="100" value="0"></progress><b id="load197-percent">0%</b><p id="load197-stage">Preparing your vehicle…</p></div></section>';
    const progress=(n,label)=>{const p=$('load197-progress'),t=$('load197-percent'),l=$('load197-stage');if(p)p.value=n;if(t)t.textContent=n+'%';if(l)l.textContent=label;};
    const paint=()=>new Promise(resolve=>{if(document.hidden)setTimeout(resolve,25);else requestAnimationFrame(()=>setTimeout(resolve,0));});
    const sessionSeed199=((Number(data.sessionSerial203)||0)+1)>>>0;
    const pickupId=cfg.pickup?.id??'shyamoli';
    this.spawnHistory199=data.lastSpawn199&&typeof data.lastSpawn199==="object"?data.lastSpawn199:{};
    const launchCfg={...cfg,mobile96:!desktop75,quality167:quality167(),scale167:governor.scale,performance173:governor.mode??0,sessionSeed199,previousSpawn199:this.spawnHistory199[pickupId]};
    const cb = { onExplorer170:(value,found)=>{const awards=store.passportProgress191(value,found);for(const a of awards)this.toast(a.title+" · +"+a.xp+" XP","good");}, onMileage190:meters=>store.mileage190(meters),onAbandonService189:()=>store.abandonService189(), onActivePlay160:credit=>{const statement=store.tickBusiness160(credit);if(statement)this.toast('Game Day '+statement.day+' complete · AI fleet ৳'+statement.net,'good');}, onSound83:()=>store.save(), onRepair80:(gain,start)=>store.repair80(gain,start), onDriverEnergy:v=>{data.driverEnergy=v;store.save();}, onRestPurchase:(id,kind,energy)=>store.buyRest58(id,kind,energy), onTheft: loss=>store.spend(loss,'Roadside incident'), onCharge: (cost,start)=>store.beginCharge63(cost,start), onChargeSettled: battery=>store.finishCharge63(battery), onEnergy: (battery)=>{data.battery=battery;store.save();}, onCollisionFine: (fine)=>store.collisionFine(fine), onPoliceFine201:(fine,reason)=>store.policeFine201(fine,reason), onPedestrianHit: (speed) => store.accident(speed), onUnsafeDriving: () => store.unsafe(), onRedLight: () => store.redLight(), onDamage: (condition) => {data.condition=condition;store.save();}, toast: (m, k) => this.toast(m, k), onPause: () => this.pause(), onFinish: (r) => this.finishRide(r), onFail: (reason, part) => this.failRide(reason, part), onFarePaid: (amount, destination,sat,collisions,violations,placeId,km,payment,service) => { if (amount > 0) { const breakdown=store.earn(amount, `Roadside passenger: ${destination} (fare ৳${payment?.fare??amount}, tip ৳${payment?.tip??0})`); data.stats.rides++; data.stats.km+=km; if(placeId&&!data.stats.places.includes(placeId))data.stats.places.push(placeId); if(!collisions&&!violations&&sat>=90)data.stats.perfect++; store.safeRide(collisions,violations,sat); store.localRide160(amount,!collisions&&!violations);if(store.localLeague195({amount,clean:!collisions&&!violations&&sat>=85,destination:placeId}))this.toast('Driver League medal · +60 XP','good');if(service)store.recordService189({...service,sat,collisions,violations});if(payment?.rating)store.recordRating200(payment.rating); recordTrip205(data,{from:service?.origin??"",to:destination,sat,stars:payment?.rating,fare:payment?.fare??amount,tip:payment?.tip,bonus:payment?.bonus,net:breakdown.net,seconds:service?.seconds205,safe:!collisions&&!violations}); store.checkAchievements(); data.stats.reputation=reputationAfter(data.stats.reputation,sat,collisions); store.save(); audio.coin(); this.toast(`যাত্রা সম্পন্ন! +৳${breakdown.net} নগদ`, 'good'); return breakdown; } } };
    try {
      progress(5,'Preparing graphics');await paint();
      const prepared=await DriveGame.prepare197(data,launchCfg,progress,paint);
      progress(82,'Preparing vehicle and traffic');await paint();
      const nextGame = new DriveGame(data,launchCfg,cb,hudEl,prepared);
      if(cfg.kind==='free'){const recent=Array.isArray(this.spawnHistory199[pickupId])?this.spawnHistory199[pickupId]:[this.spawnHistory199[pickupId]].filter(Number.isFinite);this.spawnHistory199[pickupId]=[nextGame.p.z,...recent].slice(0,5);data.lastSpawn199=this.spawnHistory199;data.sessionSerial203=sessionSeed199;store.save();}
      progress(94,'Preparing first driving frame');this.game=nextGame;await paint();
      // First actual GPU draw stays behind the loading screen. Let subsequent
      // frames run normally only after the world is visible and controllable.
      engine.active=nextGame;sizeRenderer75();
      if(resumeGate237.canRun(document.hidden)&&!contextLost100&&!landscapeBlocked129){
        renderer.shadowMap.autoUpdate=false;renderer.shadowMap.enabled=renderShadows167(nextGame.quality167,profile167,governor.scale,false)&&!!graphicsProfile(nextGame.quality167).shadow;
        if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true;
        nextGame.world.withMobileRender129(nextGame.p.z,nextGame.camera,nextGame.traffic,()=>renderer.render(nextGame.scene,nextGame.camera));
      }
      if(cfg.kind==='challenge'){
        if(cfg.event144){const continuing=!!eventSession200(data);if(!eventStart200(data,cfg.id))throw Error('City Event no longer available');if(!continuing&&!store.startExtra156()){eventAbort200(data);throw Error('Event eligibility changed');}store.save();}
        else store.startExtra156();
        nextGame.extraReserved160=true;
      }
      data.sessionSerial203=sessionSeed199;store.save();progress(100,"Ready");this.screen = "game"; this.game = nextGame; engine.active = nextGame; engine.idle=false;uiEl.classList.add("hidden");uiEl.innerHTML="";resize(); if(!resumeGate237.canRun(document.hidden)||landscapeBlocked129)this.pause();
    } catch (error) {
      console.error('[DCR] Game launch failed:', error);
      this.clearGame(); engine.active = this.garage; engine.idle=false;this.mode = 'menu';
      hudEl.classList.remove('on'); hudEl.innerHTML = '';
      uiEl.classList.remove('hidden');
      uiEl.innerHTML = `<section class="screen overlay"><div class="dialog"><h2>Game could not start</h2><p class="sub">A startup error occurred. Please return to the menu and try again.</p><p class="note">${String(error?.message || error).replace(/[<>&"']/g, ch => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]))}</p><button class="btn big green" data-go="menu">Return to Menu</button></div></section>`;
    } finally {this.loading197=false;hudEl.inert=false;}
  },
  pause() {
    if (!this.game || this.game.done) return;
    if(this.screen==='photo195')return this.closePhoto195();
    if (this.screen === 'pause') return this.resume();
    this.game.setPaused(true);store.save(); this.screen = 'pause'; this.render();
  },
  openPhoto195(){
    if(this.screen!=='pause'||!this.game?.enterPhoto195())return this.toast('Photo mode is available during a driving break.','bad');
    hudEl.dataset.photo195='on';this.screen='photo195';this.render();
  },
  closePhoto195(){if(this.screen!=='photo195')return;this.game?.leavePhoto195();delete hudEl.dataset.photo195;this.screen='pause';this.render();},
  capturePhoto195(){
    const g=this.game;if(this.screen!=='photo195'||!g?.photo195||contextLost100||!resumeGate237.canRun(document.hidden)||landscapeBlocked129)return;
    try{
      g.updateCamera(0,true);
      g.world.withMobileRender129(g.p.z,g.camera,g.traffic,()=>renderer.render(g.scene,g.camera));
      // Read immediately after drawing because the WebGL buffer is not preserved.
      canvas.toBlob(blob=>{if(!blob)return this.toast('Photo could not be saved.','bad');
        const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='DCR-City-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
        this.toast('City photo exported.','good');
      },'image/png');
    }catch(e){console.warn('Photo export',e);this.toast('Photo could not be exported.','bad');}
  },
  resume() { if(!this.game||landscapeBlocked129||document.hidden)return;
    confirmForeground237();if(!resumeGate237.canRun(document.hidden)){if(resumeGate237.pending){resumeGate237.requested=true;if(resumeGate237.failures>=3)resumeGate237.request(true);}syncRecovery237('Restoring graphics…');return;}
    releaseAll();this.game.setPaused(false);this.screen='game';uiEl.innerHTML='';uiEl.classList.add('hidden');audio.init();
  },
  restoreGraphics237(){if(this.screen!=='pause'||document.hidden)return;confirmForeground237();resumeGate237.request(true);resumeGate237.requested=false;syncRecovery237('Restoring graphics…');},
  settleTrip(battery, collisions, fines) {
    if (battery !== undefined) data.battery = Math.max(0, Math.min(100,battery));
    if(collisions) {data.medical.streak=0;} data.stats.collisions += collisions; const paid = 0; store.save(); return paid;
  },
  finishRide(r) {
    this.clearGame(); const c = this.lastCfg;
    if(c.quick142){
      data.battery=Math.max(0,Math.min(100,r.battery));data.stats.collisions+=r.collisions;
      if(c.event144){if(r.allOk&&r.payout>0){const e=eventComplete200(data,c.id,r.payout);r.event200=e;if(e.bonus){const bonusReceipt=store.earn(e.bonus,'City Event completion bonus');r.eventBonus200=e.bonus;r.eventBonusNet231=bonusReceipt?.net??e.bonus;}}else eventAbort200(data);store.save();}
      if(r.allOk&&r.payout>0){data.stats.km+=c.km;const q=c.dispatch150?store.finishDispatch150(r.payout,c.title,c.passenger150,r.sat):store.finishContract142(r.payout,c.title);r.deliveryNet=q.net;r.dailyBonus=q.goal;r.dispatchBonus=q.dispatchBonus??0;if(c.passenger150&&!data.stats.places.includes(c.dest.id))data.stats.places.push(c.dest.id);audio.coin();}
      store.save();this.newAch=store.checkAchievements();this.result=r;this.mode='menu';this.go('result');return;
    }
    data.battery = Math.max(0, Math.min(100,r.battery)); if(c.kind==='ride'&&r.fare+r.tip>0)data.stats.rides++; data.stats.collisions += r.collisions; data.stats.km += +(roadKm(c.pickup, c.dest)).toFixed(1);
    if(c.kind==='ride'&&r.rating200)store.recordRating200(r.rating200);
    if(c.kind==='ride') data.stats.reputation=reputationAfter(data.stats.reputation,r.sat,r.collisions);
    if (r.perfect) data.stats.perfect++; if (!data.stats.places.includes(c.dest.id)) data.stats.places.push(c.dest.id);
    if (r.allOk && c.kind === 'ride' && c.id) data.missionsDone[c.id] = true;
    if (r.allOk && c.kind === 'challenge') data.challengesDone[c.id] = true;
    if (r.payout > 0) { const payment205=store.earn(r.payout, (c.kind === 'ride' ? 'Ride: ' : 'Challenge: ') + c.title);if(c.kind==='ride')recordTrip205(data,{from:c.pickup.name,to:c.dest.name,sat:r.sat,stars:r.rating200,fare:r.fare,tip:r.tip,bonus:r.satisfactionBonus200,net:payment205.net,seconds:r.elapsed,safe:!r.collisions&&!r.violations}); audio.coin(); }
    if(c.kind==='ride'&&r.fare+r.tip>0){store.safeRide(r.collisions,r.violations,r.sat);store.localRide160(r.fare+r.tip,!r.collisions&&!r.violations);if(store.localLeague195({amount:r.fare+r.tip,clean:!r.collisions&&!r.violations&&r.sat>=85,destination:c.dest.id}))this.toast('Driver League medal · +60 XP','good');}
    this.newAch = store.checkAchievements(); store.save(); this.result = r; this.mode = 'menu'; this.go('result');
  },
  failRide(reason, part) {
    this.clearGame();if(this.lastCfg?.event144){eventAbort200(data);store.save();} const g = part; const paid = this.settleTrip(data.battery, g.collisions, g.fines);
    this.failReason = reason; this.failInfo = { collisions: g.collisions, paid:g.paidFines??0, elapsed: g.elapsed }; this.mode = 'menu'; this.go('gameover');
  },
  lastBattery(p) { return this.lastCfg.kind === 'free' ? undefined : data.battery - p.battUsed; },
  quit() {
    const g = this.game, p = g.partial(), b = g.battery; this.clearGame();if(this.lastCfg?.event144){eventAbort200(data);store.save();} this.settleTrip(b, p.collisions, p.fines); this.mode = 'menu'; this.go('menu');
  },
  /* --- ride setup --- */
  makeCfg(pickup, dest, extra) { const km = roadKm(pickup, dest); return { kind: 'ride', pickup, dest, meters: gameMeters(km), km, diff: this.setup.diff, tod: this.setup.tod, ...extra }; },
  openNegotiation(cfg, mission) {
    const p = negotiation200(createPassenger(cfg.km,data.career?.active,data.upgrades),data); this.neg = { p, cfg, mission, line: p.line, counter: round5(p.fair) }; this.go('negotiate');
  },
  startDrive(fare) {
    const { p, cfg, mission } = this.neg;
    this.launch({ ...cfg, title: mission ? mission.title : `${cfg.pickup.name} → ${cfg.dest.name}`, fare, trait: p.trait, startSat: startSatisfaction(fare, p.fair), obj: mission ? mission.obj : [], reward: mission && !data.missionsDone[mission.id] ? mission.reward : 0, id: mission ? mission.id : null, passenger: p.name });
  },
};

/* ---------- actions (buttons) ---------- */
const A = {
  openPhoto195:()=>app.openPhoto195(), closePhoto195:()=>app.closePhoto195(), photoAdjust195:el=>app.game?.adjustPhoto195(el.dataset.v), capturePhoto195:()=>app.capturePhoto195(),
  resetMusic: () => audio.setMusicMode('original'),
  nextMusic: () => audio.nextMusic(),
  originalMusic: () => audio.setMusicMode('original'),
  setDiff: (el) => { const v=Number(el.dataset.v);if(difficultyAllowed233(data,v)){app.setup.diff=v;app.render();} },
  setWeather170: el=>{const v=Number(el.dataset.v);if(Number.isInteger(v)&&v>=0&&v<=4){app.setup.weather170=v;app.render();}},
  setTod: (el) => { app.setup.tod = +el.dataset.v; app.render(); },
  openSetup: (el) => { app.setup.mode = el.dataset.v; app.go('setup', { mode: el.dataset.v }); },
  cancelEvent200:()=>{if(eventSession200(data)){eventAbort200(data);store.endExtra156();store.save();app.go('contracts142',{tab:'events'});}},
  startContract142:el=>{const id=el.dataset.v,lock=id.startsWith('event-')?eventLock200(data,id):eventSession200(data)?'Finish the active City Event first':extraLock156(data);if(lock)return app.toast(lock,'bad');const cfg=contractConfig142(el.dataset.v,data);if(cfg)app.launch(cfg);},
  startTour170: el=>{const cfg=launchTour170(el.dataset.v,data.explorer170);if(cfg)app.launch(cfg);},
  startFree: () => app.launch({ kind: 'free', title: 'Free Ride', pickup: byId[app.setup.pickup], diff: selectDifficulty233(data,app.setup.diff), tod: app.setup.tod, weather170:app.setup.weather170,obj: [] }),
  requestPassenger: () => { const s = app.setup; app.launch({kind:'free',title:'Roadside Passenger Career',pickup:byId[s.pickup],diff:selectDifficulty233(data,s.diff),tod:s.tod,weather170:s.weather170,obj:[]}); },
  startMission: (el) => {
    const m = MISSIONS.find((x) => x.id === el.dataset.v); app.setup.tod = m.tod;
    app.openNegotiation(app.makeCfg(byId[m.from], byId[m.to], { diff: m.diff, tod: m.tod }), m);
  },
  openChallenge: (el) => {
    const c = CHALLENGES.find((x) => x.id === el.dataset.v), km = roadKm(byId[c.from], byId[c.to]);
    app.brief = { ...c,reward:extraReward156(c.reward,data.career.active,data.upgrades), kind: 'challenge', pickup: byId[c.from], dest: byId[c.to], km, meters: gameMeters(km) }; app.go('brief');
  },
  startChallenge: () => app.launch({ ...app.brief, fare: 0 }),
  acceptOffer: () => app.startDrive(app.neg.p.offer),
  cstep: (el) => { app.neg.counter = Math.max(5, app.neg.counter + +el.dataset.v); app.render(); },
  sendCounter: () => {
    const n = app.neg, res = counterOffer(n.p, n.counter); n.line = res.line;
    if (res.result === 'accept') app.startDrive(res.fare);
    else if (res.result === 'counter') { n.counter = Math.max(n.p.offer, Math.min(n.counter, n.p.offer + 20)); app.render(); }
    else { app.toast('The passenger walked away.', 'bad'); app.go('modes'); }
  },
  rejectRide: () => { app.toast('Ride rejected.'); app.go('modes'); },
  repayMedical: () => {const paid=store.repayMedical();app.toast(`Medical debt paid: ৳${paid}`);app.render();},
  buyUp: (el) => {
    if(data.medical.debt>0||recoveryDebt84(data)>0){app.toast("Repay outstanding debt before performance upgrades", "bad");return;}
    const k = el.dataset.v, l = data.upgrades[k]; if (l >= UPGRADES[k].max) return;
    if (store.spend(upgradeCost(k, l), 'Upgrade: ' + UPGRADES[k].name)) { data.upgrades[k]++; store.save(); app.garage.refresh(data); audio.coin(); store.checkAchievements().forEach((a) => app.toast('🎖 ' + a, 'good')); } else app.toast('Not enough money', 'bad');
    app.render();
  },
  fleetBuy160:()=>{if(app.game)return;const c=store.buyCar160();app.toast(c?'Car #'+c.id+' purchased':'Purchase requirements not met',c?'good':'bad');app.garage.refresh(data);app.render();},
  fleetDrive160:el=>{if(app.game)return;if(store.selectCar160(+el.dataset.v)){app.garage.refresh(data);app.toast('Personal car selected','good');}app.render();},
  fleetHire160:el=>{if(app.game)return;const ok=store.hireCar160(+el.dataset.v,el.dataset.hire==='yes');app.toast(ok?'Fleet assignment updated':'Car unavailable',ok?'good':'bad');app.render();},
  fleetService160:el=>{if(app.game)return;const cost=store.serviceCar160(+el.dataset.v);app.toast(cost?'Maintenance complete · ৳'+cost:'Maintenance unavailable',cost?'good':'bad');app.render();},
  fleetSell160:el=>{if(app.game)return;if(!confirm('Sell this parked car? Its unpaid work for this Game Day will be lost.'))return;const cash=store.sellCar160(+el.dataset.v);app.toast(cash?'Car sold · ৳'+cash:'Park the car before selling',cash?'good':'bad');app.render();},
  buyVehicle: (el)=>{const old=data.wallet;if(buyVehicle(data,el.dataset.v)){if(data.wallet<old)store.logTx(data.wallet-old,"Bought "+vehicleTier(el.dataset.v).name);store.save();app.garage.refresh(data);audio.coin();}else app.toast("More cash or XP required","bad");app.render();},
  buyCustom: (el) => { if (store.buyCustom(el.dataset.cat, el.dataset.v)) { audio.click(); app.garage.refresh(data); } else app.toast('Not enough money', 'bad'); app.render(); },
  repair: () => { if(store.repairGarage190())audio.coin();app.render(); },
  recharge: () => { const cost=Math.ceil((100-data.battery)*.6-1e-8);if(cost>0&&data.wallet>=cost&&store.rechargeGarage84())audio.coin();app.render(); },
  partialCharge84:()=>{if(store.rechargeGarage84(25))audio.coin();app.render();},
  emergency84:el=>{if(app.game)return;const q=store.emergency84(el.dataset.v);app.toast(q?q.label+' complete · '+q.target+'%':'Recovery unavailable',q?'good':'bad');app.render();},
  recoveryWork84:el=>{if(app.game)return;if(store.startRecoveryWork84(el.dataset.v))app.go('garage',{tab:'recovery'});else app.toast('Assistance unavailable','bad');},
  finishRecovery84:()=>{if(app.game)return;const q=store.finishRecoveryWork84();app.toast(q?q.label+' complete · '+q.target+'%':'Assistance not ready or no longer needed',q?'good':'bad');app.render();},
  cancelRecovery84:()=>{store.cancelRecoveryWork84();app.render();},
  repayRecovery84:()=>{const paid=store.repayRecovery84();app.toast('Emergency debt paid: ৳'+paid);app.render();},
  garageMeal84:()=>{if(!app.game&&store.garageMeal84())app.toast('Driver energy restored','good');app.render();},
  quitRecovery84:()=>{if(app.game)app.quit();app.go('garage',{tab:'recovery'});},
  resume: () => app.resume(),
  restoreGraphics237: () => app.restoreGraphics237(),
  quit: () => app.quit(),
  again: () => { const c = app.lastCfg; if(c.quick142)app.go('contracts142',{tab:c.dispatch150?'dispatch':c.event144?'events':'quick'});else if (c.kind === 'challenge') app.go('missions', { tab: 'challenges' }); else if (c.id) app.go('missions', { tab: 'career' }); else app.go('setup', { mode: 'ride' }); },
  retry: () => { const c = app.lastCfg;if(c.event144)return app.go('contracts142',{tab:'events'}); if (c.kind === 'ride') app.openNegotiation(c, c.id ? MISSIONS.find((m) => m.id === c.id) : null); else app.launch(c); },
  fullscreen134:()=>toggleFullscreen134(),
  resetAll: () => { if (confirm('Delete all progress?')) { store.reset(); location.reload(); } },
};
const C = {
  setPickup: (el) => { app.setup.pickup = el.value; app.render(); }, setDest: (el) => { app.setup.dest = el.value; app.render(); },
  setName: (el) => { data.name = el.value.trim().slice(0, 16) || 'Driver'; store.save(); },
  setLocalMusic: (el) => {if(el.files?.[0])audio.setLocalMusic(el.files[0]);},
  setMusic: (el) => {data.settings.music=el.checked;audio.setMusicEnabled(el.checked);store.save();},
  setMusicVolume: (el) => {data.settings.musicVolume=+el.value;audio.setMusicVolume(+el.value);store.save();},
  setSound: (el) => { data.settings.sound = el.checked; audio.setEnabled(el.checked); store.save(); },
  setVolume: (el) => { data.settings.volume = +el.value; audio.setVolume(+el.value); store.save(); },
  setCityVolume: (el) => { data.settings.cityVolume = +el.value; audio.setCityVolume(+el.value); store.save(); },
  setMotorVolume: (el) => { data.settings.motorVolume = +el.value; audio.setMotorVolume(+el.value); store.save(); },
  setControlSize: el=>{data.settings.controlSize=el.value;applyControls();store.save();},
  setSteeringMode82: el=>{releaseAll();data.settings.steeringMode='arrows';applyControls();store.save();},
  setControlLayout: el=>{data.settings.controlLayout=el.value;applyControls();store.save();},
  setOrientation134:el=>setOrientation134(el.value),
  setFrameLimit: el=>{data.settings.frameLimit=String(frameRate75(el.value));governor.resetWindow();sizeRenderer75();store.save();},
  setVibration116: el=>{data.settings.vibration116=el.checked;applyControls();store.save();},
  setShowFps75: el=>{data.settings.showFps75=el.checked;store.save();},
  setQuality: (el) => { data.settings.autoGraphics167=el.value==='auto';if(el.value!=='auto')data.settings.quality=el.value;governor.configure(profile167,calibration168());store.save(); resize(); }, setCam: (el) => { data.settings.cam = el.value==='driver'?'driver':'chase'; app.game?.updateCamera?.(0,true); store.save(); },
  setLanguage: (el) => { data.settings.language = el.value; store.save(); app.render(); },
};
uiEl.addEventListener('click', (e) => {
  if(e.target.closest('#install108')){
    install108.install().then(result=>{if(result==='help'){
      const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
      const hint=$('install-help108');if(hint){hint.hidden=false;hint.textContent=ios?'Safari: Share → Add to Home Screen → Add.':'Browser menu (⋮) → Install app / Add to Home screen. If unavailable, open this link in Chrome or Edge.';}
    }});return;
  }
  audio.init(); const go = e.target.closest('[data-go]'), act = e.target.closest('[data-act]');
  if (act && !act.disabled) { audio.click(); A[act.dataset.act] && A[act.dataset.act](act); }
  else if (go && !go.disabled) { audio.click(); app.go(go.dataset.go, go.dataset.p ? JSON.parse(go.dataset.p) : {}); audio.updateMusicLabel(); }
});
uiEl.addEventListener('change', (e) => { const c = e.target.closest('[data-change]'); if (c && C[c.dataset.change]) C[c.dataset.change](c); });
addEventListener('pointerdown', () => audio.init(), { once: true });
addEventListener('keydown', () => audio.init(), { once: true });
// Canvas bindings follow renderer recreation. Window-level handlers are installed once.
bindCanvas237(canvas);
addEventListener('pointermove',(e)=>{if(dragX!==null&&engine.active===app.garage){app.garage.drag(e.clientX-dragX);dragX=e.clientX;}});
addEventListener('pointerup',()=>{dragX=null;});addEventListener('pointercancel',()=>{dragX=null;});
bindKeyboard(()=>app.pause(),()=>!landscapeBlocked129&&!contextLost100&&resumeGate237.canRun(document.hidden)&&!!app.game&&!app.game.done&&(app.screen==='pause'||app.screen==='game'),()=>resumeGate237.canRun(document.hidden)&&app.screen==='game'&&!app.game.paused&&!app.game.dialogOpen&&app.game.phase==='drive'&&!app.game.policeStop201);
audio.setEnabled(data.settings.sound); audio.setVolume(data.settings.volume); audio.setCityVolume(data.settings.cityVolume ?? 0.72); audio.setMotorVolume(data.settings.motorVolume ?? 0.22);

applyControls();
document.addEventListener('nativepause',()=>suspend237('native'));
document.addEventListener('nativeresume',()=>{wake237('native');wake237('focus');if(!document.hidden)wake237('visibility');});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspend237('visibility');else{wake237('visibility');wake237('focus');wake237('native');if(!resumeGate237.pending){resize();audio.init();}}
});
addEventListener('pagehide',()=>suspend237('page'));
addEventListener('pageshow',()=>{wake237('page');wake237('focus');if(!document.hidden)wake237('visibility');});
addEventListener('blur',()=>{if(!desktop75&&app.game&&!app.game.done)suspend237('focus');});
addEventListener('focus',()=>{wake237('focus');if(!document.hidden){wake237('visibility');wake237('native');}});
$('orientation134-use').addEventListener('click',()=>setOrientation134(viewportOrientation134(innerWidth,innerHeight)));
$('orientation134-auto').addEventListener('click',()=>setOrientation134('auto'));
app.go('menu'); resize(); lockOrientation134(); requestAnimationFrame(loop);
// Keep browser back within the app until the user confirms exit.
if(history.pushState){
 history.replaceState({dcdBase116:true},'');history.pushState({dcdGuard116:true},'');
 let exiting116=false;
 addEventListener('popstate',()=>{
  if(exiting116)return;
  if(app.loading197){history.pushState({dcdGuard116:true},'');return;}
  if(landscapeBlocked129){history.pushState({dcdGuard116:true},'');return;}
  if(app.game&&app.screen==='game'){app.pause();}
  else if(app.game&&app.screen==='photo195'){app.closePhoto195();}
  else if(app.game&&app.screen==='pause'){app.quit();}
  else if(app.screen!=='menu'){const prev=backStack116.pop()||{name:'menu',params:{}};restoring116=true;try{app.go(prev.name,prev.params);}finally{restoring116=false;}}
  else if(window.confirm('Exit DHAKA CITY RIDER?')){exiting116=true;history.back();return;}
  history.pushState({dcdGuard116:true},'');
 });
}
// V158: only the active Game Day local-ride bonus is paid.
// Update only the visible timer; no scene or menu rebuild every second.
setInterval(()=>{const s=data.recovery84.shift,t=document.getElementById('recovery-count84'),b=document.getElementById('recovery-claim84');if(s&&t&&b){const n=Math.max(0,Math.ceil((s.readyAt-Date.now())/1000));t.textContent=n?n+'s remaining':'Ready to collect';b.disabled=n>0;}},500);
$('boot').remove();
if (import.meta.env.PROD && location.hostname!=='appassets.androidplatform.net' && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
window.__dhaka = app; // handy for debugging in the browser console

audio.setMusicEnabled(data.settings.music);audio.setMusicVolume(data.settings.musicVolume);audio.music(true);audio.init();


