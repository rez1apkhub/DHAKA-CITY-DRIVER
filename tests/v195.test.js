import test from 'node:test';
import assert from 'node:assert/strict';
import {initialPhoto195,adjustPhoto195,photoOffset195,liveWeather195,WEATHER_CYCLE195} from '../src/core/experience195.js';
import {recordLeague195,normalizeLeague195,leagueProgress195} from '../src/core/league195.js';
import {byId} from '../src/data/locations.js';
import {skyFragment170} from '../src/game/cinematic170.js';
const ids=Object.keys(byId).slice(0,4);
const data=()=>({career:{xp:0},business160:{day:1}});
test('V195 league rewards only four local fares with three clean and distinct destinations, once per Game Day',()=>{
 const d=data(),p=(destination,clean=true,amount=50)=>recordLeague195(d,{destination,clean,amount});
 assert(!p(ids[0],true,0));assert.equal(d.league195.rides,0);
 assert(!p(ids[0]));assert(!p(ids[0]));assert(!p(ids[1],false));
 assert(!p(ids[1]));assert.equal(d.career.xp,0);
 assert(p(ids[2]));assert.equal(d.career.xp,60);assert.equal(d.league195.medals,1);
 assert(!p(ids[3]));assert.equal(d.career.xp,60);
 d.business160.day++;assert.equal(leagueProgress195(d).rides,0);assert.equal(leagueProgress195(d).medals,1);
 for(const id of ids) p(id);assert.equal(d.career.xp,120);assert.equal(d.league195.medals,2);
});
test('V195 progression normalizes IDs, malformed counts and old game day',()=>{
 const n=normalizeLeague195({day:1,rides:2,clean:10,districts:['invalid',ids[0],ids[0],ids[1]],medals:2},1);
 assert.equal(n.clean,2);assert.equal(n.districts.length,2);assert.equal(n.xp,120);
 assert.equal(normalizeLeague195({...n,claimed:true},2).claimed,false);
});
test('V195 changing weather cycles through rain, clear and fog with gradual grip',()=>{
 assert.equal(liveWeather195(0).name,'Clear');assert.equal(liveWeather195(90).name,'Cloudy');
 assert.equal(liveWeather195(135).name,'Monsoon rain');assert.equal(liveWeather195(135).grip,.95);
 assert(liveWeather195(142).grip<.95&&liveWeather195(142).grip>.62);
 assert.equal(liveWeather195(150).grip,.62);assert.equal(liveWeather195(360).name,'Fog');
 assert.deepEqual(liveWeather195(WEATHER_CYCLE195),liveWeather195(0));
 for(let t=0;t<WEATHER_CYCLE195;t+=.75){const w=liveWeather195(t);assert(w.grip>=.62&&w.grip<=1);}
});
test('V195 camera framing has bounded orbit zoom and vertical movement',()=>{
 let p=initialPhoto195();for(let i=0;i<30;i++){p=adjustPhoto195(p,'near');p=adjustPhoto195(p,'down');p=adjustPhoto195(p,'right');}
 assert.equal(p.distance,4.5);assert.equal(p.height,1.8);assert(p.yaw>=0&&p.yaw<2*Math.PI);
 const a=photoOffset195(p,0,1.8),b=photoOffset195(p,0,.5);
 assert(Math.hypot(b.x,b.z)>Math.hypot(a.x,a.z));assert.equal(b.y,p.height);
 for(let i=0;i<30;i++){p=adjustPhoto195(p,'far');p=adjustPhoto195(p,'up');}
 assert.equal(p.distance,12.5);assert.equal(p.height,7.5);
});
test('V195 sky keeps single economy lookup and no additional scene pass',()=>{
 assert.equal((skyFragment170.match(/texture2D\(/g)||[]).length,2);
 assert.match(skyFragment170,/if\(economy<\.5\)/);assert.match(skyFragment170,/cirrus/);
});
const values=new Map();
globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*11}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>o[k]??(()=>{})});
function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;
const {Store}=await import('../src/core/state.js');
const {screens}=await import('../src/ui/screens.js');
test('V195 league persists earned medal and XP, screen shows actual progress',()=>{
 values.clear();const s=new Store(),xp=s.data.career.xp;
 for(const id of ids)s.localLeague195({amount:50,clean:true,destination:id});
 const r=new Store();assert.equal(r.data.league195.medals,1);assert.equal(r.data.career.xp,xp+60);
 const html=screens.league195({d:r.data});assert.match(html,/Medal earned/);assert.match(html,/4 \/ 4/);
 assert.match(screens.photo195(),/Save photo/);
});
test('V195 real DriveGame photo freezes simulation, restores chase and driver modes and supports changing weather',async()=>{
 const {DriveGame}=await import('../src/game/driveGame.js');values.clear();
 const s=new Store();s.data.settings.cam='driver';
 const cfg={kind:'free',title:'Free Ride',pickup:byId.shyamoli,diff:0,tod:.3,weather170:4,obj:[],mobile96:true,quality167:'low',scale167:.48};
 const g=new DriveGame(s.data,cfg,{toast(){}},el());
 try{
   assert.equal(g.enterPhoto195(),false);g.paused=true;assert(g.enterPhoto195());
   assert.equal(g.cockpit.visible,false);assert.equal(g.model.group.visible,true);
   const t=g.elapsed,z=g.p.z,pos=g.camera.position.clone();g.adjustPhoto195('right');
   assert(!g.camera.position.equals(pos));g.stepFrame(.05);assert.equal(g.elapsed,t);assert.equal(g.p.z,z);
   g.leavePhoto195();assert.equal(g.cockpit.visible,true);assert.equal(g.model.group.visible,false);
   s.data.settings.cam='chase';g.updateCamera(0,true);assert(g.enterPhoto195());g.leavePhoto195();assert.equal(g.model.group.visible,true);
   g.paused=false;g.elapsed=135;g.traffic.update=()=>{};g.traffic.collide=()=>[];g.traffic.nearMiss=()=>[];g.world.nearbyPedestrians97=()=>[];
   g.update(.025,false);assert.equal(g.weather.name,'Monsoon rain');assert(g.weather.grip>.9);
 }finally{g.dispose();}
});
