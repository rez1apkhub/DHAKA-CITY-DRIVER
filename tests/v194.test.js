import test from 'node:test';
import assert from 'node:assert/strict';
import {makeVehicle} from '../src/game/traffic.js';
import {buildRickshaw} from '../src/game/rickshawModel.js';
import {applyPersonal194} from '../src/game/customVisual194.js';
import {equippedCustom194,customKey194,customItems194} from '../src/core/customization194.js';
import {artMaterial154} from '../src/game/threeWheeler154.js';
import {threeDesign154} from '../src/core/threeFleet154.js';
import {disposeTrees125} from '../src/game/optimization125.js';
const values=new Map();
globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*11}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>o[k]??(()=>{})});
function el(){const children=new Map();return {dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(){},removeEventListener(){},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{toggle(){}}},querySelector(k){if(!children.has(k))children.set(k,el());return children.get(k);},querySelectorAll:()=>[],getContext:()=>ctx,appendChild(){},remove(){}};}
globalThis.document={createElement:el,querySelectorAll:()=>[]};globalThis.window={};globalThis.innerWidth=360;globalThis.innerHeight=800;
const {Store}=await import('../src/core/state.js');
const {GarageView}=await import('../src/game/garageView.js');
const {screens}=await import('../src/ui/screens.js');
const KEY='dhaka-traffic-save-v1';
function fresh(){values.clear();const s=new Store();s.data.wallet=10000;return s;}
function cng(s){s.data.career.owned.push('cng');s.data.career.active='cng';}
test('V194 legacy active CNG colour migrates once and blue/orange survives subsequent reload',()=>{
 const s=fresh();cng(s);s.data.custom.body='blue';s.data.custom.seat='orange';s.data.owned.push('body:blue','seat:orange');
 const raw=structuredClone(s.data);delete raw.vehicleCustom194;values.set(KEY,JSON.stringify(raw));
 const loaded=new Store();assert.equal(equippedCustom194(loaded.data).body,'blue');
 assert.equal(loaded.data.custom.body,'blue');assert.equal(loaded.data.custom.seat,'orange');
 loaded.buyCustom('body','red');assert.equal(equippedCustom194(loaded.data).body,'red');assert.equal(loaded.data.custom.body,'blue');
 assert.equal(equippedCustom194(new Store().data).body,'red');
});
test('V194 CNG purchase modifies actual player meshes and not shared traffic assets, including fixed artwork',()=>{
 const s=fresh();cng(s);const ai=makeVehicle('cng','cng-classic'),a=makeVehicle('cng','cng-classic',true),b=makeVehicle('cng','cng-classic',true);
 try{const before=ai.userData.paint62;assert(s.buyCustom('body','red'));assert(s.buyCustom('seat','cream'));assert(s.buyCustom('roof','blue194'));assert(s.buyCustom('finish','matte194'));assert(s.buyCustom('wheels','gold194'));
  applyPersonal194(a,s.data,'cng');assert.equal(a.userData.paint62,0xb3162a);assert.equal(a.customSlots194.body[0].mat.roughness,.91);
  assert.equal(a.customSlots194.seat[0].mat.color.getHex(),0xe8d9b0);assert.equal(a.customSlots194.roof[0].mat.color.getHex(),0x303f75);
  assert.equal(a.customSlots194.wheels[0].mat.color.getHex(),0xcfa743);
  let used=0;a.traverse(o=>{if(o.material===a.customSlots194.body[0].mat)used++;});assert(used>=3);
  assert.equal(ai.userData.paint62,before);assert.equal(b.customSlots194.body[0].mat.color.getHex(),before);
  const d=threeDesign154('cng','cng-classic');assert(!artMaterial154(d).transparent);assert(artMaterial154(d,true).transparent);
  assert(s.buyCustom('body','stock194'));applyPersonal194(a,s.data,'cng');assert.equal(a.userData.paint62,before);
 }finally{disposeTrees125([a,b,ai]);}
});
test('V194 showroom updates without reconstruction, accessories toggle and reuse bounded groups',()=>{
 const s=fresh();cng(s);const g=new GarageView(s.data);
 try{const root=g.model.group;s.buyCustom('body','sky194');s.buyCustom('acc','stepGlow194');s.buyCustom('decal','heritage194');g.refresh(s.data);
  assert.equal(g.model.group,root);assert.equal(root.userData.paint62,0x18a3c8);const led=root.customDecor194.get('stepGlow194');assert(led.visible);
  const cash=s.data.wallet;s.buyCustom('acc','stepGlow194');g.refresh(s.data);assert.equal(led.visible,false);s.buyCustom('acc','stepGlow194');g.refresh(s.data);
  assert.equal(root.customDecor194.get('stepGlow194'),led);assert.equal(s.data.wallet,cash);
 }finally{disposeTrees125([g.scene]);}
});
test('V194 electric rickshaw paint, rims and decorations apply, car profiles separate',()=>{
 const s=fresh(),m=buildRickshaw();s.buyCustom('body','pearl194');s.buyCustom('wheels','black194');s.buyCustom('acc','roofMarker194');m.apply(s.data);
 assert.equal(m.mats.body.color.getHex(),0xf1eee8);assert.equal(m.mats.rim.color.getHex(),0x303740);assert(m.group.customDecor194.get('roofMarker194').visible);disposeTrees125([m.group]);
 s.data.career.active='car';s.data.career.owned.push('car');s.data.business160.cars=[{id:1,paint:0xe5e8e9,suv:false},{id:2,paint:0x2d4054,suv:false}];
 s.data.business160.activeId=1;assert.equal(customKey194(s.data),'car:1');assert(s.buyCustom('body','red'));assert(!s.buyCustom('roof','blue194'));
 const a=makeVehicle('car',s.data.business160.cars[0],true);applyPersonal194(a,s.data,'car');assert.equal(a.userData.paint62,0xb3162a);disposeTrees125([a]);
 s.data.business160.activeId=2;assert.equal(equippedCustom194(s.data).body,'stock194');assert(s.buyCustom('body','blue'));s.data.business160.activeId=1;assert.equal(equippedCustom194(s.data).body,'red');assert.equal(s.data.custom.body,'pearl194');
 assert(!customItems194('car:1','acc').some(i=>i.id==='flowers'));
});
test('V194 garage categories reflect active vehicle and purchased state',()=>{
 const s=fresh();cng(s);s.buyCustom('body','red');let html=screens.garage({d:s.data,p:{tab:'custom',customCat:'body'}});
 assert.match(html,/CNG auto-rickshaw/);assert.match(html,/data-v="red"/);assert.match(html,/Equipped/);assert.match(html,/Rims/);
 html=screens.garage({d:s.data,p:{tab:'custom',customCat:'acc'}});assert.match(html,/LED Side Skirt/);assert.match(html,/Decorative Bumper Guard/);
});
test('V194 actual CNG DriveGame receives saved showroom body colour, new decorations and remains drivable',async()=>{
 const s=fresh();cng(s);s.buyCustom('body','purple194');s.buyCustom('acc','roofMarker194');s.buyCustom('trim','silver194');const persisted=new Store();
 const {DriveGame}=await import('../src/game/driveGame.js'),{byId}=await import('../src/data/locations.js');
 const cfg={kind:'free',title:'Free Ride',pickup:byId.shyamoli,diff:0,tod:.3,obj:[],mobile96:true,quality167:'low',scale167:.48};
 const g=new DriveGame(persisted.data,cfg,{toast(){}},el());
 try{assert.equal(g.tier.id,'cng');assert.equal(g.model.group.userData.paint62,0x8646ad);
  assert(g.model.group.customDecor194.get('roofMarker194').visible);
  g.traffic.update=()=>{};g.traffic.collide=()=>[];g.traffic.nearMiss=()=>[];g.world.nearbyPedestrians97=()=>[];
  const oldZ=g.p.z;g.p.speed=3;g.update(.025,false);assert.notEqual(g.p.z,oldZ);
  assert.equal(g.model.group.userData.paint62,0x8646ad);
 }finally{g.dispose();}
});
