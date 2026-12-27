// CPU-only reproducible driving scene comparison. No browser/WebGL/GPU.
// Estimate camera-frustum mesh submissions and triangles, not actual GPU calls.
import * as THREE from 'three';
import {World} from '../src/game/world.js';
import {City3D} from '../src/game/city3d.js';
import {Traffic} from '../src/game/traffic.js';
import {center} from '../src/core/roadplay.js';
import {performance} from 'node:perf_hooks';
let seed=126;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const grad={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const quality=process.argv[2]??'medium',scene=new THREE.Scene(),world=new World(scene,{quality,mobile:true}),metro=new City3D(scene,center,quality);
world.mobile96=true;world.streetscape52.mobile96=true;world.renderScale81=.74;world.setTime(.5);world.setShyamoli(0,-1);
const traffic=new Traffic(scene,{vehicles:18,obstacles:1,ped:.7},quality);traffic.mobile96=true;traffic.renderScale93=.74;traffic.prime(0);
const weather={name:'Clear',rain:0,visibility:240},p={x:-4.5,z:0,yaw:0,speed:9.2,width:1.3,length:2.6};
const cam=new THREE.PerspectiveCamera(66,16/9,.1,500),frustum=new THREE.Frustum(),mat=new THREE.Matrix4();
const cpu=[],matTime=[],draws=[],triangles=[];
const visit=()=>{let calls=0,tris=0;
 scene.traverseVisible(o=>{if(!(o.isMesh||o.isLine)||o.frustumCulled!==false&&!frustum.intersectsObject(o))return;const g=o.geometry;if(!g)return;
  calls+=Array.isArray(o.material)?g.groups.length:1;
  if(o.isMesh)tris+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
 });draws.push(calls);triangles.push(tris);
};
for(let i=0;i<240;i++){
 p.z=-i*p.speed/30;
 const start=performance.now();world.update(p.z,1/30,weather,p.x,p);metro.update(p.z,1/30,0,world.shyamoli.layout);traffic.update(1/30,p);
 if(i>=45)cpu.push(performance.now()-start);
 cam.position.set(center(p.z)+p.x,4.4,p.z+9.5);cam.lookAt(center(p.z)+p.x,1.25,p.z-7.5);cam.updateMatrixWorld();frustum.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const render=()=>{const start=performance.now();scene.updateMatrixWorld();if(i>=45){matTime.push(performance.now()-start);if(i%3===0)visit();}};
 if(world.withMobileRender126)world.withMobileRender126(p.z,render);else render();
}
const average=a=>a.reduce((x,y)=>x+y,0)/a.length,percentile=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*p)],f=x=>+x.toFixed(2);
console.log(JSON.stringify({quality,frames:cpu.length,frustumSamples:draws.length,worldTrafficMeanMs:f(average(cpu)),worldTrafficP50Ms:f(percentile(cpu,.5)),worldTrafficP95Ms:f(percentile(cpu,.95)),matrixMeanMs:f(average(matTime)),estimatedDrawSubmissions:f(average(draws)),estimatedTriangles:f(average(triangles))},null,2));
