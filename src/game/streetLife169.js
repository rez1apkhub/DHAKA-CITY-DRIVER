import {marketFacade170,marketGoods170} from './market170.js';
import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {crowdWalk124} from '../core/crowd124.js';
import {addObstacle136,walkerMotion136} from '../core/walk136.js';
import {CROWD_CAP169,SHOP_CAP169,SHOP_TYPES169,hash169,curb169,nearestRoad169,lifeBudget169,crowdCandidates169,shopCandidates169,fitShop169,shopClear169} from '../core/streetLife169.js';
const SKIN=[0xb47d53,0x926342,0xc79670,0x795139,0xd5a67a];
const SHIRTS=[0x287f68,0xb84264,0x3769a2,0xdba432,0xe3e4d7,0x654579,0x308ca5,0x99482d,0x75a552,0x39445a,0xc65f32];
const PANTS=[0x263447,0x49413b,0x36473d,0x4d5682,0x725948];
const SHOPS={
 tea:['চায়ের দোকান','TEA & SNACKS',0x277b52],grocery:['মুদি দোকান','GROCERY',0xa77c32],fruit:['ফলের দোকান','FRESH FRUIT',0x629f38],
 food:['ভাতের হোটেল','RICE & CURRY',0xb24c30],pharmacy:['ফার্মেসি','PHARMACY',0x17836c],clothes:['কাপড়ের দোকান','CLOTHES',0x70529a],vegetables:['সবজি বাজার','VEGETABLES',0x428b36],bakery:['মিষ্টি ও বেকারি','BAKERY',0xc2854a]
};
const color=new THREE.Color(),object=new THREE.Object3D();
function batch(root,geo,mat,cap,name,dynamic=false){const m=new THREE.InstancedMesh(geo,mat,cap);m.name=name;m.count=0;m.frustumCulled=false;if(dynamic)m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(m);return m;}
function put(m,i,x,y,z,sx,sy,sz,yaw=0,pitch=0,c=null){
 object.position.set(x,y,z);object.scale.set(sx,sy,sz);object.rotation.set(pitch,yaw,0,'YXZ');object.updateMatrix();m.setMatrixAt(i,object.matrix);m.userData.matrixDirty170=true;if(c!==null){const colors=m.userData.colors169??=new Map();if(colors.get(i)!==c){colors.set(i,c);m.setColorAt(i,color.set(c));m.userData.colorDirty169=true;}}
}
function done(m,n){m.count=n;if(m.userData.matrixDirty170){m.instanceMatrix.needsUpdate=true;m.userData.matrixDirty170=false;}if(m.instanceColor&&m.userData.colorDirty169){m.instanceColor.needsUpdate=true;m.userData.colorDirty169=false;}}
function signTexture(type,mobile){const c=document.createElement('canvas');c.width=mobile?384:512;c.height=mobile?288:384;const ctx=c.getContext('2d');ctx.scale(c.width/512,c.height/384);marketFacade170(ctx,type,SHOPS[type]);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
export class StreetLife169{
 constructor(scene,mobile=false){
  this.mobile=mobile;this.root=new THREE.Group();this.root.name='all-district-street-life169';scene.add(this.root);
  this.actorRoot=new THREE.Group();this.shopRoot=new THREE.Group();this.root.add(this.actorRoot,this.shopRoot);
  const box=new THREE.BoxGeometry(1,1,1),head=new THREE.SphereGeometry(.15,8,6),body=new THREE.CylinderGeometry(.20,.25,.61,7),limb=new THREE.CylinderGeometry(.075,.06,1,6),hair=new THREE.SphereGeometry(.155,8,4,0,Math.PI*2,0,Math.PI*.52),plane=new THREE.PlaneGeometry(1,1);
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88});this.resources=[box,head,body,limb,hair,plane,m];this.actors=new Map();this.shops=[];
  this.models={body:batch(this.actorRoot,body,m,CROWD_CAP169,'crowd-torso169',true),head:batch(this.actorRoot,head,m,CROWD_CAP169,'crowd-head169',true),hair:batch(this.actorRoot,hair,m,CROWD_CAP169,'crowd-hair169',true),arms:batch(this.actorRoot,limb,m,CROWD_CAP169*2,'crowd-arms169',true),legs:batch(this.actorRoot,limb,m,CROWD_CAP169*2,'crowd-legs169',true)};
  this.stalls={wall:batch(this.shopRoot,box,m,SHOP_CAP169,'shop-wall169'),roof:batch(this.shopRoot,box,m,SHOP_CAP169*2,'shop-roof169'),front:batch(this.shopRoot,box,m,SHOP_CAP169,'shop-window169'),counter:batch(this.shopRoot,box,m,SHOP_CAP169,'shop-counter169'),goods:batch(this.shopRoot,box,m,SHOP_CAP169*3,'shop-goods169')};
  this.signs=new Map();for(const type of SHOP_TYPES169){const tex=signTexture(type,mobile),mat=new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:0,roughness:.82});this.resources.push(tex,mat);this.signs.set(type,batch(this.shopRoot,plane,mat,SHOP_CAP169,'shop-sign-'+type));}
 }
 setNight170(n){for(const mesh of this.signs.values())mesh.material.emissiveIntensity=n*.67;}
 sync(pz,px,scale){
  const b=lifeBudget169(this.mobile,scale),key=Math.floor(pz/12)+':'+nearestRoad169(pz,px)+':'+b.people;
  if(key===this.key)return;this.key=key;
  const candidates=crowdCandidates169(pz,px,this.mobile,scale),wanted=new Map(candidates.slice(0,b.people).map(c=>[c.key,c]));
  // Preserve close actors as their spawn cells leave the rolling window.
  for(const [id,a] of this.actors)if(!wanted.has(id)&&a.visible&&Math.abs(a.walkZ-pz)<18&&Math.abs(a.x99-px)<8){const last=[...wanted.keys()].reverse().find(k=>!this.actors.has(k));if(last){wanted.delete(last);wanted.set(id,a);}}
  for(const [id] of this.actors)if(!wanted.has(id))this.actors.delete(id);
  for(const [id,c] of wanted)if(!this.actors.has(id)){
   const h=hash169(c.seed,6);
   this.actors.set(id,{...c,walkZ:c.z,x99:null,dir99:hash169(c.seed,7)<.5?-1:1,pace:.65+h*.70,phase:h*6.28,phase136:h*6.28,height:.90+h*.16,shirt:SHIRTS[Math.floor(hash169(c.seed,2)*SHIRTS.length)],skin:SKIN[Math.floor(hash169(c.seed,3)*SKIN.length)],pants:PANTS[Math.floor(hash169(c.seed,4)*PANTS.length)],visible:false,acc:hash169(c.seed,8)*.15});
  }
 }
 reserve(pz,px,scale,flow){
  this.sync(pz,px,scale);
  for(const a of this.actors.values())if(a.visible&&Number.isFinite(a.x99)&&!flow.reserve(a,center(a.walkZ)+a.x99,a.walkZ)){a.visible=false;a.x99=null;}
 }
 update(pz,px,dt,grid,cache,player,flow){
  let n=0;const m=this.models;
  for(const a of this.actors.values()){
   const dist=Math.hypot(a.walkZ-pz,(a.x99??a.x)-px),interval=!a.visible?.18:dist<15?0:dist<38?.10:.22;
   a.acc=Math.min(.30,(a.acc??0)+dt);
   if(a.acc>=interval||!a.attempted||(a.visible&&!flow.get(a))){
    a.attempted=true;
    const step=a.acc;a.acc=0;const oldZ=a.walkZ,oldX=a.x99;
    const desired=z=>curb169(a.road,a.side,z,a.lane);
    // Existing walkers and dynamic vehicles share the same collision grid.
    a.visible=crowdWalk124(a,step,a.pace,desired,grid,cache,player,flow)&&Number.isFinite(a.x99);
    if(a.visible){
     a.poseVersion170=(a.poseVersion170??0)+1;
     const dx=Number.isFinite(oldX)?center(a.walkZ)+a.x99-center(oldZ)-oldX:0;
     const gait=walkerMotion136(a,step,dx,a.walkZ-oldZ);a.gait=gait.gait;a.heading=gait.heading??(a.dir99>0?Math.PI:0);
    }
   }
   if(!a.visible||n>=CROWD_CAP169)continue;
   // Preserve the previous instance transforms until this walker actually updates;
   // a changed slot must be rewritten even if the actor has not moved.
   if(this.drawActors170?.[n]===a&&a.drawVersion170===a.poseVersion170){n++;continue;}
   this.drawActors170??=[];this.drawActors170[n]=a;a.drawVersion170=a.poseVersion170;
   // Visibility and contact remain valid even between staggered updates.
   const z=a.walkZ,x=center(z)+a.x99,s=a.height,yaw=a.heading??(a.dir99>0?Math.PI:0),cs=Math.cos(yaw),sn=Math.sin(yaw),swing=Math.sin(a.phase136??a.phase)*(a.gait??0)*.46;
   const y=.13+(1-Math.cos((a.phase136??0)*2))*.009*(a.gait??0);
   put(m.body,n,x,y+1.04*s,z,1.02*s,s,.69*s,yaw,0,a.shirt);
   put(m.head,n,x,y+1.55*s,z,s,s,s,yaw,0,a.skin);
   put(m.hair,n,x,y+1.57*s,z,s,s,s,yaw,0,0x201c1b);
   for(const side of [-1,1]){
    const i=n*2+(side===1?1:0),leg=side*.12*s,arm=side*.27*s,off=side*swing*.15*s;
    put(m.legs,i,x+cs*leg+sn*off,y+.39*s,z-sn*leg+cs*off,1.22*s,.65*s,1.15*s,yaw,side*swing,a.pants);
    put(m.arms,i,x+cs*arm-sn*off,y+1.00*s,z-sn*arm-cs*off,.91*s,.54*s,.91*s,yaw,-side*swing,a.skin);
   }n++;
  }
  for(const k of ['body','head','hair'])done(m[k],n);done(m.arms,n*2);done(m.legs,n*2);
  if(this.drawActors170)this.drawActors170.length=n;this.visibleCount=n;
 }
 planShops(pz,px,scale,grid){
  const b=lifeBudget169(this.mobile,scale),out=[],previous=new Map(this.shops.map(s=>[s.key,s]));
  for(const s of shopCandidates169(pz,px,this.mobile,scale)){
   if(out.length>=b.shops)break;
   const old=previous.get(s.key),fit=old&&shopClear169(old.wx,old.z,old.hx,old.hz,grid)?old:fitShop169(s,grid);if(!fit)continue;
   out.push(fit);addObstacle136(grid,fit.wx,fit.z,fit.hx,fit.hz);
  }
  this.shops=out;const m=this.stalls,counts=new Map();
  for(const [i,s] of out.entries()){
   const {wx:x,z,side,type,hx,hz}=s,trim=SHOPS[type][2],front=x-side*(hx-.12),depth=hx*2,length=hz*2;
   put(m.wall,i,x+side*depth*.10,1.14,z,depth*.78,2.18,length*.96,0,0,0xd2bd9e);
   put(m.roof,i*2,x,2.35,z,depth,.18,length,0,0,trim);
   put(m.roof,i*2+1,x-side*(hx-.045),1.87,z,.08,.13,length*.98,0,0,type==='fruit'||type==='vegetables'?0xe6d09b:trim);
   put(m.front,i,front+side*.055,1.25,z,.035,1.42,length*.88,0,0,0x303d37);
   put(m.counter,i,x-side*(hx-.045),.64,z,.08,.54,length*.89,0,0,0xa67e50);
   for(let j=0;j<3;j++)put(m.goods,i*3+j,x-side*(hx-.045),1.0,z+(.26*(j-1))*length,.07,.27,length*.16,0,0,marketGoods170[type][(j+Math.abs(s.seed))%3]);
   const k=counts.get(type)??0;counts.set(type,k+1);put(this.signs.get(type),k,x-side*(hx-.10),1.20,z,length*.96,2.20,1,-side*Math.PI/2);
  }
  for(const k of ['wall','front','counter'])done(m[k],out.length);done(m.roof,out.length*2);done(m.goods,out.length*3);
  for(const [type,meshes] of this.signs)done(meshes,counts.get(type)??0);
 }
 peopleNear(p){const wx=center(p.z)+p.x,out=[];for(const a of this.actors.values())if(a.visible&&Math.abs(a.walkZ-p.z)<8&&Number.isFinite(a.x99)){const x=center(a.walkZ)+a.x99;if(Math.abs(x-wx)<8)out.push({id:a,x,z:a.walkZ});}return out;}
 dispose(){this.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const r of this.resources)r.dispose();this.actors.clear();this.root.removeFromParent();}
}
