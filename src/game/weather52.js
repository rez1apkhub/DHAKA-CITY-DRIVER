import {roadLightFloor193,fogVisibility193} from '../core/stability193.js';
import {lampPool183,rainCount184} from './effects184.js';
import {MAIN_HALF} from '../core/roadDimensions161.js';
import {flyoverApproach136} from '../core/flyover130.js';
import {WetRoad151} from './wet151.js';
import {visibility94} from './visual94.js';
// Bounded visual weather effects; shared between chase, driver and mirror cameras.
import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {branchOpen} from '../core/junctions.js';
import {canvasTex} from './textures.js';

export function weatherVisual52(prev,weather,dt){
 const kind=weather?.name||'Clear',rain=weather?.rain?1:0,cloud=rain?.94:kind==='Cloudy'?.76:kind==='Fog'?.68:.17;
 const fog=fogVisibility193(weather?.visibility??240,kind),k=Math.min(1,Math.max(0,dt)*.55),a=Math.min(1,Math.max(0,dt)*(rain?.55:.075));
 const mix=(x,y,t)=>x+(y-x)*t;
 return {rain:mix(prev.rain,rain,k),wet:mix(prev.wet,rain,a),cloud:mix(prev.cloud,cloud,k),visibility:mix(prev.visibility,fog,k)};
}
export function sunVector52(t){
 const a=(t-.25)*Math.PI*2;
 return new THREE.Vector3(Math.cos(a)*.8,Math.max(.24,Math.sin(a)),.30).normalize();
}
function hash(n){const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a);}
export class Atmosphere52{
 constructor(scene,quality='medium'){
  this.scene=scene;this.state={rain:0,wet:0,cloud:.17,visibility:240};this.clock=0;this.mist99=new THREE.Color();this.mistDay99=new THREE.Color(0xa6afb3);this.mistNight99=new THREE.Color(0x233046);
  this.count={low:160,medium:320,high:560,ultra:760}[quality]??320;
  const geo=new THREE.BufferGeometry();this.positions=new Float32Array(this.count*6);
  geo.setAttribute('position',new THREE.BufferAttribute(this.positions,3).setUsage(THREE.DynamicDrawUsage));
  this.rain=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xc6deed,transparent:true,opacity:0,depthWrite:false}));
  this.rainPhase146=new Float32Array(this.count);this.rainTick146=0;
  for(let i=0;i<this.count;i++){const x=(hash(i*3+2)-.5)*64,z=(hash(i*3+4)-.76)*125,k=i*6;this.rainPhase146[i]=hash(i*3+3)*25;this.positions[k]=x;this.positions[k+2]=z;this.positions[k+3]=x+.11;this.positions[k+5]=z-.10;}
  this.rain.frustumCulled=false;this.rain.name='rain-streaks52';scene.add(this.rain);
  // Road and footpath light pools, one instanced draw. Not realtime reflections or point lights.
  const tex=canvasTex('lamp-pool183',128,128,(c,w,h)=>lampPool183(c,w,h,.53));
  this.pools=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,blending:THREE.AdditiveBlending}),24);
  this.wet151=new WetRoad151(scene);this.pools.name='streetlight-pools52';this.pools.frustumCulled=false;scene.add(this.pools);this.snap=null;this.poolDummy193=new THREE.Object3D();
 }
 update(world,z,dt,weather){
  this.state=weatherVisual52(this.state,weather,dt);this.clock+=dt;
  const s=this.state,night=world.night||0;
  // Weather softens daylight consistently with the sky, road and fog.
  world.skyU.cloud.value=s.cloud;world.skyU.clock.value=this.clock;
  world.sun.intensity=world.baseSun52*(1-s.cloud*.48);
  world.hemi.intensity=Math.max(.56+night*.10,world.baseHemi52*(1-s.rain*.14));
  world.roadMat.emissiveIntensity=roadLightFloor193(night,s.cloud);if(world.bypass)world.bypass.material.emissiveIntensity=world.roadMat.emissiveIntensity;
  const mist=this.mist99.copy(this.mistDay99).lerp(this.mistNight99,night);
  const fogBlend=Math.min(.65,(240-s.visibility)/240*.83);
  this.scene.fog.color.copy(world.skyU.bot.value).lerp(mist,fogBlend);
  const clarity=visibility94(s.visibility,night);this.scene.fog.near=clarity.near;this.scene.fog.far=clarity.far;
  world.roadMat.roughness=.93-s.wet*.53;world.roadMat.color?.setRGB(1-s.wet*.19,1-s.wet*.17,1-s.wet*.14);world.roadMat.bumpScale=.018-s.wet*.008;this.wet151.update(z,s.wet,night);world.roadMat.metalness=.02+s.wet*.09;if(world.bypass){world.bypass.material.roughness=.95-s.wet*.46;world.bypass.material.metalness=.02+s.wet*.06;}
  this.rain.material.opacity=s.rain*.64;this.rain.visible=s.rain>.015;
  if(this.rain.visible){
   const active=rainCount184(this.count,world.mobile96,world.performance173);if(active!==this.active184){this.active184=active;this.rain.geometry.setDrawRange(0,active*2);this.rainReady146=false;}
   const cx=center(z);this.rain.position.set(cx,0,z);
   this.rainTick146+=dt;
   const interval=world.mobile96?1/18:1/30;
   if(this.rainTick146>=interval||!this.rainReady146){this.rainTick146=0;this.rainReady146=true;const phase=this.clock*18;
    for(let i=0;i<active;i++){const y=((this.rainPhase146[i]-phase)%25+25)%25,k=i*6;this.positions[k+1]=y;this.positions[k+4]=y+.62;}
    this.rain.geometry.attributes.position.needsUpdate=true;
   }
  }
  const snap=Math.floor(z/30)*30,lights=world.streetLight76??night;this.pools.material.opacity=lights*(.60+s.wet*.21);this.pools.visible=lights>.08;
  if(snap!==this.snap){
   this.snap=snap;const d=this.poolDummy193;
   for(let i=0;i<24;i++){const p=snap+60-Math.floor(i/2)*30-10,side=i%2?1:-1;
    d.position.set(center(p)+side*(MAIN_HALF-.9),.065,p);d.rotation.x=-Math.PI/2;d.scale.set(branchOpen(p,side,2)||(world.flyoverEnabled130&&flyoverApproach136(p,3))?0:10,20,1);d.updateMatrix();this.pools.setMatrixAt(i,d.matrix);
   }this.pools.instanceMatrix.needsUpdate=true;
  }
 }
 dispose(){this.wet151.dispose();this.rain.geometry.dispose();this.rain.material.dispose();this.pools.geometry.dispose();this.pools.material.dispose();this.pools.dispose();this.rain.removeFromParent();this.pools.removeFromParent();}
}
