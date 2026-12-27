import * as THREE from 'three';
import {flyoverApproach136} from '../core/flyover130.js';
import {center} from '../core/roadplay.js';
import {sideLampSites76} from '../core/lighting76.js';
import {canvasTex} from './textures.js';
const CAP=256;
export class SideLights76{
 constructor(scene,flyover=false){
  this.flyover=flyover;
  this.root=new THREE.Group();this.root.name='side-road-lights76';scene.add(this.root);
  const metal=new THREE.MeshStandardMaterial({color:0x687477,metalness:.45,roughness:.58});
  this.bulbMat=new THREE.MeshStandardMaterial({color:0xffe9b8,emissive:0xffd28a,emissiveIntensity:0});
  const tex=canvasTex('side-pool76',128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,224,172,.74)');g.addColorStop(.42,'rgba(255,211,142,.35)');g.addColorStop(1,'rgba(255,211,142,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});
  this.poolMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  const batch=(g,m)=>{const b=new THREE.InstancedMesh(g,m,CAP);b.count=0;b.frustumCulled=false;this.root.add(b);return b;};
  this.poles=batch(new THREE.CylinderGeometry(.055,.11,1,7),metal);
  this.arms=batch(new THREE.BoxGeometry(1,.11,.11),metal);
  this.heads=batch(new THREE.BoxGeometry(.55,.14,.32),this.bulbMat);
  this.pools=batch(new THREE.PlaneGeometry(1,1),this.poolMat);
  this.points=Array.from({length:2},()=>{const l=new THREE.PointLight(0xffdfaf,0,20,2);this.root.add(l);return l;});
  this.sites=[];
 }
 update(z,x=0,level=0){
  const snap=Math.round(z/48)*48;
  if(snap!==this.snap){
   this.snap=snap;this.sites=sideLampSites76(snap).filter(s=>!this.flyover||Math.abs(s.x)>14||!flyoverApproach136(s.z,3)).slice(0,CAP);
   const d=new THREE.Object3D(),set=(b,i,x,y,z,sx,sy,sz,rx=0,ry=0)=>{d.position.set(x,y,z);d.scale.set(sx,sy,sz);d.rotation.set(rx,ry,0);d.updateMatrix();b.setMatrixAt(i,d.matrix);};
   this.sites.forEach((s,i)=>{
    const dx=s.tw-s.wx,dz=s.tz-s.z,len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
    set(this.poles,i,s.wx,2.68,s.z,1,5.2,1);
    set(this.arms,i,(s.wx+s.tw)/2,5.28,(s.z+s.tz)/2,len,1,1,0,angle);
    set(this.heads,i,s.tw,5.19,s.tz,1,1,1,0,angle);
    set(this.pools,i,s.tw,.048,s.tz,8,15,1,-Math.PI/2);
   });
   for(const m of [this.poles,this.arms,this.heads,this.pools]){m.count=this.sites.length;m.instanceMatrix.needsUpdate=true;}
  }
  this.bulbMat.emissiveIntensity=level*2.2;this.poolMat.opacity=level*.75;this.pools.visible=level>.025;
  // Only two local real lights; every other lamp uses an inexpensive instanced light pool.
  const wx=center(z)+x;let a=null,b=null,da=1024,db=1024;
  if(level>.025)for(const s of this.sites){const d=(s.tw-wx)**2+(s.tz-z)**2;if(d<da){b=a;db=da;a=s;da=d;}else if(d<db){b=s;db=d;}}
  this.points.forEach((light,i)=>{const s=i?b:a,d=Math.sqrt(i?db:da);light.visible=level>.025;light.intensity=s?level*90*Math.min(1,(32-d)/10):0;if(s)light.position.set(s.tw,5.05,s.tz);});
 }
 dispose(){const materials=new Set();for(const b of [this.poles,this.arms,this.heads,this.pools]){b.geometry.dispose();materials.add(b.material);b.dispose();}for(const m of materials)m.dispose();this.root.removeFromParent();}
}
