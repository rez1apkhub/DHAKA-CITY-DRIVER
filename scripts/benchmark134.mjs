// Same-process CPU-only estimate: V133 render policy vs V134. Both variants
// see the same seeded scene and camera locations, so no traffic-density bias.
import * as THREE from 'three';
import {World} from '../src/game/world.js';
import {Traffic} from '../src/game/traffic.js';
import {City3D} from '../src/game/city3d.js';
import {center} from '../src/core/roadplay.js';
import {drivingFov134,mobileResolution134} from '../src/core/performance134.js';
import {mobileResolution120} from '../src/core/clarity120.js';
let seed=134;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const grad={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const quality='medium',scene=new THREE.Scene(),world=new World(scene,{quality,mobile:true,flyover130:true}),metro=new City3D(scene,center,quality);
world.renderScale81=.74;world.setTime(.5);world.setShyamoli(0,-1);
const traffic=new Traffic(scene,{vehicles:18,obstacles:1,ped:.7,speedMul:1},quality);traffic.mobile96=true;traffic.flyoverEnabled130=true;traffic.renderScale93=.74;traffic.prime(0);
const weather={name:'Clear',rain:0,visibility:240},p={x:-4.5,z:0,yaw:0,speed:8.3,width:1.3,length:2.6};
const cam=new THREE.PerspectiveCamera(66,844/390,.1,500),frustum=new THREE.Frustum(),mat=new THREE.Matrix4();
const metrics={portrait:{before:[],after:[]},landscape:{before:[],after:[]}};
function measure(aspect,newPolicy){
 cam.aspect=aspect;cam.fov=newPolicy?drivingFov134(66,aspect,true,quality):66;cam.updateProjectionMatrix();
 cam.position.set(center(p.z)+p.x,4.4,p.z+9.5);cam.lookAt(center(p.z)+p.x,1.25,p.z-7.5);cam.updateMatrixWorld();frustum.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 world.staticCull134=newPolicy;
 return world.withMobileRender129(p.z,cam,traffic,()=>{
  scene.updateMatrixWorld();let nodes=0,draws=0,triangles=0;
  scene.traverseVisible(o=>{nodes++;if(!(o.isMesh||o.isLine)||o.frustumCulled!==false&&!frustum.intersectsObject(o))return;const g=o.geometry;if(!g)return;
   draws+=Array.isArray(o.material)?g.groups.length:1;
   if(o.isMesh)triangles+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
  });return {nodes,draws,triangles};
 });
}
for(let i=0;i<120;i++){
 // Sample the initial district and flyover area, rather than claim runtime FPS.
 p.z=-i*2.4;
 world.update(p.z,1/30,weather,p.x,p);metro.update(p.z,1/30,0,world.shyamoli.layout);traffic.update(1/30,p);
 if(i<12||i%4)continue;
 for(const [mode,aspect] of [['portrait',390/844],['landscape',844/390]]){
  metrics[mode].before.push(measure(aspect,false));metrics[mode].after.push(measure(aspect,true));
 }
}
const result={};
for(const [mode,variants] of Object.entries(metrics)){
 const wide=mode==='landscape',opts={width:wide?844:390,height:wide?390:844,dpr:2.5,quality};
 const old=mobileResolution120({...opts,pixelScale:.9}),fresh=mobileResolution134({...opts,landscape:wide});
 const average=arr=>Object.fromEntries(['nodes','draws','triangles'].map(k=>[k,+(arr.reduce((n,row)=>n+row[k],0)/arr.length).toFixed(2)]));
 result[mode]={samples:variants.before.length,before:average(variants.before),after:average(variants.after),initialPixelsBefore:Math.round(opts.width*opts.height*old**2),initialPixelsAfter:Math.round(opts.width*opts.height*fresh**2)};
}
console.log(JSON.stringify(result,null,2));
traffic.clear();metro.dispose();world.disposeRemaining125();
