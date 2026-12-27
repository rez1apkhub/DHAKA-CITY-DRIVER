// Deterministic CPU-only Three.js scene benchmark. Mock Canvas, no WebGL/GPU.
// Run in V124 and V125 with the same node and flags for comparison.
import * as THREE from 'three';
import {World} from '../src/game/world.js';
import {City3D} from '../src/game/city3d.js';
import {center} from '../src/core/roadplay.js';
import {performance} from 'node:perf_hooks';
let seed=125;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const grad={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:String(s).length*22})},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
let matrixCalls=0,localComposes=0;
const origWorld=THREE.Object3D.prototype.updateMatrixWorld,origLocal=THREE.Object3D.prototype.updateMatrix;
THREE.Object3D.prototype.updateMatrixWorld=function(force){matrixCalls++;return origWorld.call(this,force);};
THREE.Object3D.prototype.updateMatrix=function(){localComposes++;return origLocal.call(this);};
const scene=new THREE.Scene(),quality=process.argv[2]??'medium';
const world=new World(scene,{quality}),metro=new City3D(scene,center,quality);
world.mobile96=true;world.streetscape52.mobile96=true;world.renderScale81=.74;world.setTime(.5);
const weather={name:'Clear',rain:0,visibility:240},player={x:-4.5,z:0,yaw:0,speed:8,width:1.3,length:2.6};
const updateMs=[],matrixMs=[];let visits=0,composes=0,draws=0,geometries=0,materials=0;
for(let i=0;i<90;i++){
 // Simulate repeated chunks rather than one static view; warm up first 20 frames.
 player.z=-i*1.5;
 let t=performance.now();world.update(player.z,1/30,weather,player.x,player);metro.update(player.z,1/30,0,world.shyamoli.layout);let u=performance.now()-t;
 matrixCalls=localComposes=0;t=performance.now();scene.updateMatrixWorld();const m=performance.now()-t;
 if(i<20)continue;
 updateMs.push(u);matrixMs.push(m);visits+=matrixCalls;composes+=localComposes;
 let visible=0;const gs=new Set(),ms=new Set();scene.traverseVisible(o=>{if(o.isMesh||o.isLine){visible+=Array.isArray(o.material)?o.geometry.groups.length:1;gs.add(o.geometry);for(const mat of [].concat(o.material))ms.add(mat);}});
 draws+=visible;geometries+=gs.size;materials+=ms.size;
}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,percentile=(a,p)=>a.slice().sort((a,b)=>a-b)[Math.floor((a.length-1)*p)];
const f=n=>+n.toFixed(3),n=updateMs.length;
console.log(JSON.stringify({quality,frames:n,worldUpdateMeanMs:f(avg(updateMs)),worldUpdateP50Ms:f(percentile(updateMs,.5)),worldUpdateP95Ms:f(percentile(updateMs,.95)),matrixMeanMs:f(avg(matrixMs)),matrixVisits:f(visits/n),localMatrixComposes:f(composes/n),visibleMeshSubmissions:f(draws/n),visibleGeometries:f(geometries/n),visibleMaterials:f(materials/n)},null,2));
