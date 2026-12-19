import { districtContains } from '../core/shyamoliDistrict.js';
import { trackPose } from '../core/livingCity.js';
import * as THREE from 'three';
// Original procedural scenery; no external models or network requests.
export class City3D {
  constructor(scene, center, quality) {
    this.center = center; this.root = new THREE.Group(); scene.add(this.root);
    this.geo = new THREE.BoxGeometry(1,1,1); this.mats = new Map();
    this.sections = []; this.time = 0;
    for(let i=0;i<22;i++) {
      const g = new THREE.Group(); this.root.add(g); this.sections.push(g);
      this.box(g,0,8.5,0,4.8,0.85,12,0x9a9b95);
      this.box(g,0,4.1,0,.58,8.2,1.1,0xa5a39b);
      this.box(g,0,7.8,0,2.8,.6,1.8,0x777d7d);
      for(const x of [-2.1,2.1]) this.box(g,x,9.1,0,.22,.65,12,0x777e80);
      for(const x of [-.85,.85]) this.box(g,x,9,0,.09,.1,12,0x353d42);
      if(i%3===0) for(const s of [-1,1]) {
        this.box(g,s*19,.14,0,.35,.12,29,0x555d60);
        for(let j=0;j<3;j++) this.box(g,s*19,.21,-10+j*10,.38,.04,.65,0x252d31);
        this.box(g,s*19,4.2,0,.13,8.4,.13,0x666b69);
        this.box(g,s*19,7.9,0,1.6,.13,.13,0x666b69);
        for(const dx of [-.55,.55]) this.box(g,s*19+dx,7.8,0,.035,.035,30,0x252b2e);
      }
    }
    this.cars=[]; this.train = new THREE.Group(); this.root.add(this.train);
    for(let i=0;i<3;i++) {
      const car=new THREE.Group();this.train.add(car);this.cars.push(car);const z=0;
      this.box(car,0,10.35,z,2.8,2.5,11.6,0xe5e9e6);
      this.box(car,0,9.65,z,2.84,.42,11.65,0x167b55);
      this.box(car,0,10.05,z,2.85,.15,11.65,0xc9363e);
      for(const s of [-1,1]) for(let j=0;j<5;j++) this.box(car,s*1.41,10.7,z-4.4+j*2.2,.035,.72,1.65,0x263f50);
      this.box(car,0,10.75,z-5.82,2.25,.8,.035,0x263f50);
    }
    this.puddles=[];
    const count=quality==='low'?8:18;
    const pg=new THREE.CircleGeometry(1,20); const pm=new THREE.MeshStandardMaterial({color:0x627d8c,roughness:.19,metalness:.25,transparent:true,opacity:.55,depthWrite:false});
    for(let i=0;i<count;i++){const m=new THREE.Mesh(pg,pm);m.rotation.x=-Math.PI/2;m.scale.set(.55+(i%3)*.3,1.1+(i%4)*.45,1);this.root.add(m);this.puddles.push(m);}
  }
  box(g,x,y,z,w,h,d,color){if(!this.mats.has(color))this.mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.78}));const m=new THREE.Mesh(this.geo,this.mats.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
  update(z,dt,rain,district=null){
    this.time+=dt;const snap=Math.round(z/12)*12;
    this.sections.forEach((g,i)=>{const p=snap+84-i*12;const pose=trackPose(this.center,p,12);g.position.set(pose.x,0,p);g.rotation.y=pose.yaw;g.scale.z=pose.length/12+.025;g.visible=!districtContains(district,p,7);});
    // Absolute world motion; recycle only outside the visible corridor.
    if(this.trainZ===undefined)this.trainZ=z+105;
    this.trainZ-=dt*13;
    if(this.trainZ<z-240)this.trainZ=z+105;
    if(this.trainZ>z+250)this.trainZ=z+105;
    this.cars.forEach((car,i)=>{const p=this.trainZ+i*12;const pose=trackPose(this.center,p,12);car.position.set(pose.x,0,p);car.rotation.y=pose.yaw;});
    this.train.visible=this.trainZ>snap-150&&this.trainZ+24<snap+78&&!this.cars.some((_,i)=>districtContains(district,this.trainZ+i*12,14));
    this.puddles.forEach((m,i)=>{const p=snap+25-i*9;m.position.set(this.center(p)+(i%2?1:-1)*(7.2+(i%3)*.25),.035,p);m.visible=!!rain;});
  }
  dispose(){const geometries=new Set(),materials=new Set();this.root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());this.root.removeFromParent();}
}
