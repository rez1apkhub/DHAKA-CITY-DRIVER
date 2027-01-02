import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {driverFov249,mirrorLayout249,mirrorInterval249} from '../src/core/driverView249.js';
import {drivingFov134} from '../src/core/performance134.js';
import {cockpitPose120} from '../src/core/clarity120.js';
import {buildCabin218,fitCabin218,disposeCabin218} from '../src/game/cabin218.js';
import {attachMirrors243,updateMirrors243} from '../src/game/mirrors243.js';
import {buildRickshaw,makePerson} from '../src/game/rickshawModel.js';
import {buildThree154} from '../src/game/threeWheeler154.js';
import {THREE_FLEET154} from '../src/core/threeFleet154.js';
const grad={addColorStop(){}},context=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:t=>({width:String(t).length*11}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const hFov=(a,v)=>2*Math.atan(a*Math.tan(v*Math.PI/360))*180/Math.PI;
test('V249 driver has substantially wider horizontal visibility in portrait and landscape, without quality-dependent zoom',()=>{
 for(const a of [.36,.45,.56,.75,1,1.78,2.4]){
  const fov=driverFov249(a),h=hFov(a,fov),old=hFov(a,drivingFov134(80,a,true,'high',true));
  assert(h>old+8,`aspect=${a}, old=${old}, new=${h}`);assert(fov<=108);
  if(a===.56)assert(h>=69);if(a===1.78)assert(h>=125);
  for(const tier of ['cng','rickshaw','car']){
   const pose=cockpitPose120(a,fov,tier),tan=Math.tan(fov*Math.PI/360);
   const project=(x,y,z)=>[x*pose.scale/(-(z*pose.scale+pose.z)*tan*a),(y*pose.scale+pose.y)/(-(z*pose.scale+pose.z)*tan)];
   const dash=project(0,-.48,-1.02),left=project(-.58,-.46,-1.065),right=project(.58,-.46,-1.065);
   assert(dash[1]<-.44&&dash[1]>-.91);assert(left[0]>-1&&right[0]<1);
  }
 }
});
test('V249 both actual textured mirror quads are fully in frame, proportionate and outside the center road',()=>{
 for(const tier of ['cng','rickshaw']){
  const root=buildCabin218(tier),mirrors=attachMirrors243(root),camera=new THREE.PerspectiveCamera(80,1,.05,100);
  camera.add(root);root.visible=true;
  for(const a of [.36,.45,.56,.85,1.78,2.4,3]){
   const f=driverFov249(a);camera.aspect=a;camera.fov=f;camera.updateProjectionMatrix();fitCabin218(root,a,f);
   updateMirrors243(root,{z:0,x:-4.5,yaw:0},[],0,a,0);camera.updateMatrixWorld(true);
   for(const m of mirrors){
    const layout=mirrorLayout249(a,m.side),pts=[];
    for(const x of [-.5,.5])for(const y of [-.5,.5])pts.push(new THREE.Vector3(x,y,0).applyMatrix4(m.group.matrixWorld).project(camera));
    for(const p of pts){assert(Math.abs(p.x)<.995);assert(p.y<.16&&p.y>-.38);assert(Math.sign(p.x)===m.side);assert(Math.abs(p.x)>.50);}
    assert(Math.abs((pts[2].x-pts[0].x)-layout.width)<1e-6);
    assert(Math.abs((pts[1].y-pts[0].y)-layout.height)<1e-6);
    assert(m.group.children.length===1&&m.texture.isCanvasTexture);
    assert(!m.group.children[0].material.depthTest);
   }
  }
  disposeCabin218(root);
 }
});
test('V249 mirror texture updates alternate, skip still traffic and respect mobile pressure',()=>{
 const root=buildCabin218('cng'),[l,r]=attachMirrors243(root),p={z:0,x:-5,yaw:0},actors=[{type:'veh',z:10,x:-5,kind:'car'}];
 const v=()=>[l.texture.version,r.texture.version],opts={mobile:true,scale:.7};
 updateMirrors243(root,p,actors,0,.56,0,opts);let first=v();assert(first.every(x=>x>=2));
 actors[0].z+=4;updateMirrors243(root,p,actors,.1,.56,0,opts);assert.deepEqual(v(),first);
 updateMirrors243(root,p,actors,.23,.56,0,opts);assert.deepEqual(v(),[first[0]+1,first[1]]);
 updateMirrors243(root,p,actors,.46,.56,0,opts);assert.deepEqual(v(),[first[0]+1,first[1]+1]);first=v();
 for(let t=.7;t<3;t+=.24)updateMirrors243(root,p,actors,t,.56,0,opts);
 assert.deepEqual(v(),first);assert(mirrorInterval249(opts)>mirrorInterval249({mobile:true}));disposeCabin218(root);
});
test('V249 CNG and electric auto model both have two exterior mirrors extending outside body',()=>{
 const auto=buildRickshaw().group,cng=new THREE.Group(),d=THREE_FLEET154.find(d=>d.kind==='cng');
 buildThree154(cng,()=>{},makePerson,d,true);
 for(const g of [auto,cng]){
  const mirrors=[],glass=[];g.traverse(o=>{if(o.name==='side mirror')mirrors.push(o);if(o.name==='mirror glass')glass.push(o);});
  assert.equal(mirrors.length,2);assert.equal(glass.length,2);
  assert(mirrors.some(m=>m.position.x<-.75)&&mirrors.some(m=>m.position.x>.75));
 }
});
