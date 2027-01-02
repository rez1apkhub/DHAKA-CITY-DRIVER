import {METRO_HALF_SECTIONS222,METRO_STEP222,metroSnap222,metroCovered222} from '../core/stability222.js';
import {flyoverRange130,flyoverApproach136} from '../core/flyover130.js';
import {MetroBatch126} from './optimization126.js';
import {freezeBranch125} from './optimization125.js';
import {batchStaticChildren} from './batching50.js';
import {reflectiveGlass} from './visual44.js';
import {junctionAt} from '../core/junctions.js';
import { trackPose, metroSupportAllowed56 } from '../core/livingCity.js';
import * as THREE from 'three';
// Original procedural scenery; no external models or network requests.
export class City3D {
  constructor(scene, center, quality,flyover=false) {
    this.flyover136=flyover;this.metroLift136=flyover?6.5:0;
    this.center = center; this.root = new THREE.Group(); scene.add(this.root);this.root.updateMatrix();this.root.matrixAutoUpdate=false;
    this.geo = new THREE.BoxGeometry(1,1,1); this.mats = new Map();
    this.sections = []; this.supports=[];this.portals136=[]; this.time = 0;
    for(let i=0;i<=METRO_HALF_SECTIONS222*2;i++) {
      const g = new THREE.Group(); this.root.add(g); this.sections.push(g);
      const support=new THREE.Group();this.root.add(support);this.supports.push(support);
      if(flyover){
        const frame=new THREE.Group();this.root.add(frame);this.portals136.push(frame);
        for(const side of [-1,1])this.box(frame,side*13.1,7.725,0,.76,15.45,1.1,0xa5a39b).castShadow=true;
        this.box(frame,0,15.72,0,25,.62,1.25,0x9da4a5).castShadow=true;
      }
      this.box(g,0,8.5,0,4.8,0.85,12,0x9a9b95);
      const pillar=this.box(support,0,4.8,0,.85,9.6,1.3,0xa5a39b);pillar.castShadow=true;
      this.box(support,0,.48,0,.67,.96,1.24,0x777b78);
      this.box(support,0,8.85,0,1.55,.55,1.55,0x9da4a5).castShadow=true;
      for(const side of [-1,1]){this.box(g,side*2.22,8.35,0,.15,.37,12,0x828783);this.box(g,side*1.65,8.93,0,.11,.12,12,0x31383a);}
      this.box(g,0,8.12,0,4.6,.18,12,0x777c7b).castShadow=true;
      this.box(support,0,9.2,0,2.8,.6,1.8,0x777d7d);
      for(const x of [-2.1,2.1]) this.box(g,x,9.1,0,.22,.65,12,0x777e80);
      for(const x of [-.85,.85]) this.box(g,x,9,0,.09,.1,12,0x353d42);
    }
    // All station faces share one texture, plane and material.
    const label=document.createElement('canvas');label.width=384;label.height=80;const c=label.getContext('2d',{willReadFrequently:true});c.fillStyle='#145b50';c.fillRect(0,0,384,80);c.fillStyle='#fff';c.font='bold 27px sans-serif';c.textAlign='center';c.fillText('ঢাকা মেট্রো · STATION',192,50);
    this.stationTexture121=new THREE.CanvasTexture(label);this.stationTexture121.colorSpace=THREE.SRGBColorSpace;
    this.stationMaterial121=new THREE.MeshBasicMaterial({map:this.stationTexture121,toneMapped:false});this.stationPlane121=new THREE.PlaneGeometry(4.8,.8);
    this.stations=[];
    for(let i=0;i<3;i++){
      const station=new THREE.Group();this.root.add(station);this.stations.push(station);station.name='metro-station44';
      this.box(station,0,8.72,0,6.4,.36,23,0xb3b7b5);
      for(const side of [-1,1]){
        this.box(station,side*2.98,10.6,0,.14,3.1,22,0x768891).material=reflectiveGlass();
        for(let z=-10;z<=10;z+=5){this.box(station,side*2.97,10.65,z,.18,3.4,.22,0x54666d);}
        this.box(station,side*2.48,9.05,0,.34,.2,22,0xb9a144);
        this.box(station,side*2.65,12.35,0,.25,.18,23.5,0x5c696c);
      }
      const roof=this.box(station,0,12.55,0,6.6,.36,23.7,0x87989e);roof.castShadow=true;
      for(const z of [-11.8,11.8]){const s=new THREE.Mesh(this.stationPlane121,this.stationMaterial121);s.position.set(0,11.7,z);s.rotation.y=z<0?Math.PI:0;station.add(s);}
    }
    this.cars=[]; this.train = new THREE.Group(); this.root.add(this.train);
    for(let i=0;i<3;i++) {
      const car=new THREE.Group();this.train.add(car);this.cars.push(car);const z=0;
      this.box(car,0,10.35,z,2.8,2.5,11.6,0xe5e9e6);
      this.box(car,0,9.65,z,2.84,.42,11.65,0x167b55);
      this.box(car,0,10.05,z,2.85,.15,11.65,0xc9363e);
      for(const s of [-1,1]) for(let j=0;j<5;j++) this.box(car,s*1.41,10.7,z-4.4+j*2.2,.035,.72,1.65,0x263f50).material=reflectiveGlass();
      this.box(car,0,10.75,z-5.82,2.25,.8,.035,0x263f50).material=reflectiveGlass();
      this.box(car,0,11.64,z,2.45,.12,10.9,0xa8b1b3);
      for(const side of [-1,1]){this.box(car,side*.93,9.7,z-5.85,.25,.17,.055,0xffe6b5);for(const dz of [-3.5,3.1]){this.box(car,side*1.43,10.4,dz,.035,1.65,.08,0x8d9da1);this.box(car,side*1.43,10.4,dz+.85,.035,1.65,.06,0x8d9da1);}}
      for(const dz of [-3.5,3.5])this.box(car,0,9.17,dz,2.25,.25,1.2,0x323b40);
    }
    this.metroBatch126=new MetroBatch126(this.root,[...this.sections,...this.supports,...this.portals136],this.geo);
    for(const g of [...this.stations,...this.cars]){batchStaticChildren(g);freezeBranch125(g);}
    this.puddles=[];
    const count=quality==='low'?8:18;
    const pg=new THREE.CircleGeometry(1,20); const pm=new THREE.MeshStandardMaterial({color:0x627d8c,roughness:.19,metalness:.25,transparent:true,opacity:.55,depthWrite:false});
    for(let i=0;i<count;i++){const m=new THREE.Mesh(pg,pm);m.rotation.x=-Math.PI/2;m.scale.set(.55+(i%3)*.3,1.1+(i%4)*.45,1);this.root.add(m);this.puddles.push(m);}
  }
  box(g,x,y,z,w,h,d,color){if(!this.mats.has(color))this.mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.78}));const m=new THREE.Mesh(this.geo,this.mats.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
  update(z,dt,rain,district=null){
    this.time+=dt;const snap=metroSnap222(z);
    if(this.sectionSnap!==snap||this.lastDistrict!==district){this.sectionSnap=snap;this.lastDistrict=district;this.sections.forEach((g,i)=>{const p=snap+(METRO_HALF_SECTIONS222-i)*METRO_STEP222;const pose=trackPose(this.center,p,12);g.position.set(pose.x,1.4+this.metroLift136,p);g.rotation.y=pose.yaw;g.scale.z=pose.length/12+.025;g.visible=true;g.updateMatrix();const support=this.supports[i];support.position.set(pose.x,0,p);support.rotation.y=pose.yaw;const over=this.flyover136&&flyoverRange130(p,2),clear=metroSupportAllowed56(p,district);
      support.visible=clear&&!over&&!(this.flyover136&&flyoverApproach136(p,2));
      support.scale.y=(9.6+this.metroLift136)/9.6;support.updateMatrix();
      if(this.flyover136){const frame=this.portals136[i];frame.position.set(this.center(p),0,p);frame.visible=over&&clear&&!flyoverApproach136(p,4);frame.updateMatrix();}});this.metroBatch126.sync();}
    // Absolute world motion; recycle only outside the visible corridor.
    if(this.trainZ===undefined)this.trainZ=z+310;
    this.trainZ-=dt*13;
    if(this.trainZ+30<z-360||this.trainZ>z+360)this.trainZ=z+310;
    this.train.visible=metroCovered222(snap,this.trainZ-6,this.trainZ+30);
    if(this.train.visible)this.cars.forEach((car,i)=>{const p=this.trainZ+i*12;const pose=trackPose(this.center,p,12);car.position.set(pose.x,1.4+this.metroLift136,p);car.rotation.y=pose.yaw;car.updateMatrix();});
    this.stations.forEach((g,i)=>{const p=Math.round((z+30)/240)*240-30+(i-1)*240;if(g.userData.stationZ93!==p){g.userData.stationZ93=p;const pose=trackPose(this.center,p,24);g.position.set(pose.x,1.4+this.metroLift136,p);g.rotation.y=pose.yaw;g.updateMatrix();}g.visible=Math.abs(p-z)<315&&metroCovered222(snap,p-12,p+12)&&!(district?.places??[]).some(q=>q.type==='bridge'&&Math.abs(p-q.z)<25)&&Math.abs(p-junctionAt(p).z)>25;});
    const wet=Number(rain)||0,base=Math.floor(z/9)-Math.floor(this.puddles.length*.7);
    if(wet<=.12){if(this.puddlesWet61!==false)for(const m of this.puddles)m.visible=false;this.puddlesWet61=false;return;}
    this.puddlesWet61=true;
    this.puddles.forEach((m,i)=>{const n=base+((i-base%this.puddles.length+this.puddles.length)%this.puddles.length),p=n*9;const v=((n%6)+6)%6;m.position.set(this.center(p)+(n%2===0?1:-1)*(7.2+(v%3)*.25),.035,p);m.visible=wet>.12&&Math.abs(p-junctionAt(p).z)>10;m.material.opacity=wet*.48;});
  }
  dispose(){const geometries=new Set(),materials=new Set();this.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});geometries.forEach(g=>g.dispose());for(const m of this.mats.values())materials.add(m);materials.forEach(m=>{if(m!==reflectiveGlass()&&!m.map)m.dispose();});this.stationTexture121.dispose();this.stationMaterial121.dispose();this.root.removeFromParent();}
}
