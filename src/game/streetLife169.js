import {crossWalk232,lifeKey232,crossContext232} from '../core/crossFrontage232.js';
import {personProfile213,initActivity213,activityStep213,blockedActivity213} from '../core/activity213.js';
import {shopIndex207,streetActivity207} from '../core/activity207.js';
import {canvasTex} from './textures.js';
import {drawAwning186,drawShirt186} from './detail186.js';
import {peopleGeometry181,detailBudget181} from './people181.js';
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
// Reuse art across drives. Only sign strip emits at night, not shelves or fruit.
function signTexture(type){return canvasTex('market-front192-'+type,512,384,c=>marketFacade170(c,type,SHOPS[type]));}
function signEmission192(type,tex){return canvasTex('market-emission192-'+type,128,96,c=>{c.fillStyle='#000';c.fillRect(0,0,128,96);c.drawImage(tex.image,0,0,512,100,0,0,128,25);});}
export class StreetLife169{
 constructor(scene,mobile=false){
  this.mobile=mobile;this.root=new THREE.Group();this.root.name='all-district-street-life169';scene.add(this.root);
  this.actorRoot=new THREE.Group();this.shopRoot=new THREE.Group();this.root.add(this.actorRoot,this.shopRoot);
  const box=new THREE.BoxGeometry(1,1,1),plane=new THREE.PlaneGeometry(1,1),person=peopleGeometry181();
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88});const faceMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,vertexColors:true});const bodyMat=new THREE.MeshStandardMaterial({map:canvasTex('shirt186',128,128,drawShirt186),color:0xffffff,roughness:.88});const roofMat=new THREE.MeshStandardMaterial({map:canvasTex('awning186',128,128,drawAwning186),color:0xffffff,roughness:.90});this.resources=[box,plane,...Object.values(person),m,faceMat,bodyMat,roofMat];this.actors=new Map();this.shops=[];
  this.models={body:batch(this.actorRoot,person.torso,bodyMat,CROWD_CAP169,'crowd-torso169',true),head:batch(this.actorRoot,person.head,faceMat,CROWD_CAP169,'crowd-head169',true),hair:batch(this.actorRoot,person.hair,m,CROWD_CAP169,'crowd-hair169',true),arms:batch(this.actorRoot,person.arm,m,CROWD_CAP169*2,'crowd-arms169',true),legs:batch(this.actorRoot,person.thigh,m,CROWD_CAP169*2,'crowd-legs169',true),
   sleeves:batch(this.actorRoot,person.sleeve,m,120,'crowd-sleeves181',true),calves:batch(this.actorRoot,person.calf,m,120,'crowd-calves181',true),shoes:batch(this.actorRoot,person.shoe,m,120,'crowd-shoes181',true),carry:batch(this.actorRoot,box,m,60,'crowd-personal-items213',true)};
  const produce=new THREE.SphereGeometry(.5,7,4),wheel=new THREE.CylinderGeometry(.5,.5,1,10).rotateZ(Math.PI/2);this.resources.push(produce,wheel);
  this.stalls={produce:batch(this.shopRoot,produce,m,SHOP_CAP169*9,'fresh-produce182'),wall:batch(this.shopRoot,box,m,SHOP_CAP169,'shop-wall169'),roof:batch(this.shopRoot,box,roofMat,SHOP_CAP169*2,'shop-roof169'),front:batch(this.shopRoot,box,m,SHOP_CAP169,'shop-window169'),counter:batch(this.shopRoot,box,m,SHOP_CAP169,'shop-counter169'),goods:batch(this.shopRoot,box,m,SHOP_CAP169*3,'shop-goods169'),frame:batch(this.shopRoot,box,m,SHOP_CAP169*4,'shop-frame213'),wheels:batch(this.shopRoot,wheel,m,SHOP_CAP169*2,'cart-wheels213')};
  const uv=plane.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,.74+uv.getY(i)*.26);uv.needsUpdate=true;this.signs=new Map();for(const type of SHOP_TYPES169){const tex=signTexture(type),emission=signEmission192(type,tex),mat=new THREE.MeshStandardMaterial({map:tex,emissiveMap:emission,emissive:0xffffff,emissiveIntensity:0,roughness:.82});this.resources.push(mat);this.signs.set(type,batch(this.shopRoot,plane,mat,SHOP_CAP169,'shop-sign-'+type));}
 }
 setNight170(n){for(const mesh of this.signs.values())mesh.material.emissiveIntensity=n*.67;}
 sync(pz,px,scale){
  const b=lifeBudget169(this.mobile,scale),key=Math.floor(pz/12)+':'+nearestRoad169(pz,px)+':'+lifeKey232(pz,px)+':'+b.people;
  if(key===this.key)return;this.key=key;
  const candidates=crowdCandidates169(pz,px,this.mobile,scale),wanted=new Map(candidates.slice(0,b.people).map(c=>[c.key,c]));
  // Preserve close actors as their spawn cells leave the rolling window.
  for(const [id,a] of this.actors)if(!wanted.has(id)&&a.visible&&Math.abs(a.walkZ-pz)<18&&Math.abs(a.x99-px)<8){const last=[...wanted.keys()].reverse().find(k=>!this.actors.has(k));if(last){wanted.delete(last);wanted.set(id,a);}}
  for(const [id] of this.actors)if(!wanted.has(id))this.actors.delete(id);
  for(const [id,c] of wanted)if(!this.actors.has(id)){
   const h=hash169(c.seed,6),style=personProfile213(c.seed);
   this.actors.set(id,{...c,walkZ:c.z,x99:null,dir99:hash169(c.seed,7)<.5?-1:1,pace:style.pace,phase:h*6.28,phase136:h*6.28,height:style.height,style213:style,shirt:SHIRTS[Math.floor(hash169(c.seed,2)*SHIRTS.length)],skin:SKIN[Math.floor(hash169(c.seed,3)*SKIN.length)],hairColor186:hash169(c.seed,14)<.8?0x201c1b:0x3d3328,pants:PANTS[Math.floor(hash169(c.seed,4)*PANTS.length)],visible:false,acc:hash169(c.seed,8)*.15,activityClock203:hash169(c.seed,15)*22,bodyWidth203:style.width});
  }
 }
 reserve(pz,px,scale,flow){
  this.detail181=detailBudget181(this.mobile,scale);this.sync(pz,px,scale);
  for(const a of this.actors.values())if(a.visible&&Number.isFinite(a.x99)&&!flow.reserve(a,center(a.walkZ)+a.x99,a.walkZ)){a.visible=false;a.x99=null;}
 }
 update(pz,px,dt,grid,cache,player,flow){
  let n=0,near=0;const m=this.models,budget=this.detail181??detailBudget181(this.mobile,1);
  for(const a of this.actors.values()){
   const dist=Math.hypot(a.walkZ-pz,(a.x99??a.x)-px),interval=!a.visible?.18:dist<15?0:dist<38?.10:.22;
   a.acc=Math.min(.30,(a.acc??0)+dt);
   if(a.acc>=interval||!a.attempted||(a.visible&&!flow.get(a))){
    a.attempted=true;
    const step=a.acc;a.acc=0;const oldZ=a.walkZ,oldX=a.x99;
    a.activityClock203=(a.activityClock203+step)%27;
    // Short, staggered shopping/phone/conversation breaks. Remain on the
    // same reserved sidewalk position rather than despawning or crossing props.
    const visiting=a.cross?0:streetActivity207(a,step,this.shopIndex207);const role=a.cross?0:activityStep213(a,step,visiting),pause=!!role;const priorDir=a.dir99;
    const stationary=pause&&a.visible&&Number.isFinite(a.x99)&&!!flow.get(a);
    if(!a.cross)a.activity203=stationary?role:0;
    const desired=z=>curb169(a.road,a.side,z,a.lane);
    // Existing walkers and dynamic vehicles share the same collision grid.
    a.visible=(a.cross?crossWalk232(a,step,grid,cache,player,flow):crowdWalk124(a,stationary?0:step,a.pace,desired,grid,cache,player,flow))&&Number.isFinite(a.x99);
    if(a.visible){
     if(!a.cross)blockedActivity213(a,priorDir);
     a.poseVersion170=(a.poseVersion170??0)+1;
     const dx=Number.isFinite(oldX)?center(a.walkZ)+a.x99-center(oldZ)-oldX:0;
     const gait=walkerMotion136(a,step,dx,a.walkZ-oldZ);a.gait=stationary?0:gait.gait;a.heading=a.cross&&a.activity203?(a.side>0?0:Math.PI):stationary?((visiting||role===1)?-a.side*Math.PI/2:gait.heading??a.heading??0):(gait.heading??(a.dir99>0?Math.PI:0));
    }
   }
   if(!a.visible||n>=CROWD_CAP169)continue;
   const detailed=dist<budget.range+(a.detail181?2:0)&&near<budget.cap,slot=detailed?near++:-1;
   // Preserve already submitted transforms, including the compact near slot.
   if(this.drawActors170?.[n]===a&&a.drawVersion170===a.poseVersion170&&a.detailSlot181===slot){n++;continue;}
   this.drawActors170??=[];this.drawActors170[n]=a;a.drawVersion170=a.poseVersion170;a.detail181=detailed;a.detailSlot181=slot;
   const z=a.walkZ,x=center(z)+a.x99,s=a.height,yaw=a.heading??(a.dir99>0?Math.PI:0),cs=Math.cos(yaw),sn=Math.sin(yaw),phase=a.phase136??a.phase,gait=a.gait??0;
   const y=.14+(1-Math.cos(phase*2))*.009*gait,style=a.style213??personProfile213(a.seed),long=style.longTop?1.20:1;
   put(m.body,n,x,y+(1.10-(long-1)*.15)*s,z,s*a.bodyWidth203,s*long,s*style.depth,yaw,0,a.shirt);
   put(m.head,n,x,y+1.57*s,z,s*style.head,s,s*style.head,yaw,0,a.skin);
   put(m.hair,n,x,y+1.57*s,z,s*style.head,s,s*style.head,yaw,0,a.hairColor186);
   for(const side of [-1,1]){
    const i=n*2+(side===1?1:0),j=slot*2+(side===1?1:0),wave=phase+(side===1?Math.PI:0),step=Math.sin(wave)*gait;
    const hip=side*.107*s,shoulder=side*.202*s*a.bodyWidth203,legPitch=step*.49,armPitch=a.activity203&&side===1?(a.activity203===3?-1.05:a.activity203===2?-.95:-.53)-.10*Math.sin(a.activityClock203*2):a.activity203===4?-.45:-step*.38;
    const lx=x+cs*hip,lz=z-sn*hip,ax=x+cs*shoulder,az=z-sn*shoulder;
    if(detailed){
     const u=.39*s,v=.36*s,knee=legPitch-Math.max(0,-Math.sin(wave))*.59*gait;
     const ky=y+.82*s-u*Math.cos(legPitch),kz=-u*Math.sin(legPitch),ankleY=ky-v*Math.cos(knee),ankleZ=kz-v*Math.sin(knee);
     put(m.legs,i,lx+sn*kz*.5,y+.82*s-u*Math.cos(legPitch)/2,lz+cs*kz*.5,s,u,s,yaw,legPitch,a.pants);
     put(m.calves,j,lx+sn*(kz-v*Math.sin(knee)/2),ky-v*Math.cos(knee)/2,lz+cs*(kz-v*Math.sin(knee)/2),s,v,s,yaw,knee,a.pants);
     put(m.shoes,j,lx+sn*ankleZ,Math.max(y+.055*s,ankleY),lz+cs*ankleZ,s,s,s,yaw,0,0x292e30);
     const len=.255*s,fore=.285*s,elbow=armPitch+.17+Math.max(0,step)*.22,ey=y+1.30*s-len*Math.cos(armPitch),ez=-len*Math.sin(armPitch);
     put(m.sleeves,j,ax+sn*ez*.5,y+1.30*s-len*Math.cos(armPitch)/2,az+cs*ez*.5,s,len,s,yaw,armPitch,a.shirt);
     put(m.arms,i,ax+sn*(ez-fore*Math.sin(elbow)/2),ey-fore*Math.cos(elbow)/2,az+cs*(ez-fore*Math.sin(elbow)/2),s,fore,s,yaw,elbow,a.skin);
     if(side===1){const item=a.activity203===3?'phone':a.activity203===2?'tea':style.carry?'bag':null;
      const off=ez-fore*Math.sin(elbow),iy=ey-fore*Math.cos(elbow),bag=item==='bag';
      put(m.carry,slot,ax+sn*off,iy-(bag?.10:0),az+cs*off,item?(bag?.17:.058)*s:0,item?(bag?.21:.10)*s:0,item?(bag?.12:.045)*s:0,yaw,0,bag?0xc5a375:item==='tea'?0xece0c8:0x28353a);
     }
    }else{
     const len=.75*s,al=.51*s,off=-len*Math.sin(legPitch)/2,ao=-al*Math.sin(armPitch)/2;
     put(m.legs,i,lx+sn*off,y+.82*s-len*Math.cos(legPitch)/2,lz+cs*off,.79*s,len,.91*s,yaw,legPitch,a.pants);
     put(m.arms,i,ax+sn*ao,y+1.29*s-al*Math.cos(armPitch)/2,az+cs*ao,.92*s,al,.92*s,yaw,armPitch,a.skin);
    }
   }n++;
  }
  for(const k of ['body','head','hair'])done(m[k],n);done(m.arms,n*2);done(m.legs,n*2);
  for(const k of ['sleeves','calves','shoes'])done(m[k],near*2);
  done(m.carry,near);this.detailedCount181=near;
  if(this.drawActors170)this.drawActors170.length=n;this.visibleCount=n;
 }
 planShops(pz,px,scale,grid){
  const b=lifeBudget169(this.mobile,scale),out=[],previous=new Map(this.shops.map(s=>[s.key,s]));
  for(const s of shopCandidates169(pz,px,this.mobile,scale)){
   if(out.length>=b.shops)break;
   const old=previous.get(s.key),fit=old&&shopClear169(old.wx,old.z,old.hx,old.hz,grid)?old:fitShop169(s,grid);if(!fit)continue;
   out.push(fit);addObstacle136(grid,fit.wx,fit.z,fit.hx,fit.hz);
  }
  this.shops=out;this.shopIndex207=shopIndex207(out);const m=this.stalls,counts=new Map();let fruits=0,frames=0,wheels=0;
  for(const [i,s] of out.entries()){
   const {wx:x,z,type}=s,side=s.cross?1:s.side,hx=s.cross?s.hz:s.hx,hz=s.cross?s.hx:s.hz,trim=SHOPS[type][2],front=x-side*(hx-.12),depth=hx*2,length=hz*2,hawker203=["fruit","vegetables","tea"].includes(type)&&hash169(s.seed,28)<.72,open=!['pharmacy','bakery'].includes(type),roofY=hawker203?1.75:2.35;
   const stallPut=(mesh,i,xx,yy,zz,sx,sy,sz,angle=0,pitch=0,c=null)=>{
    if(!s.cross)return put(mesh,i,xx,yy,zz,sx,sy,sz,angle,pitch,c);
    const rot=-s.side*Math.PI/2,dx=xx-x,dz=zz-z;
    return put(mesh,i,x+Math.sin(rot)*dz,yy,z-Math.sin(rot)*dx,sx,sy,sz,angle+rot,pitch,c);
   };
   stallPut(m.wall,i,x+side*depth*.10,open?.42:1.14,z,depth*.78,open?.74:2.18,length*.96,0,0,hawker203?0x75513e:0xd2bd9e);
   stallPut(m.roof,i*2,x,hawker203?1.75:2.35,z,depth,.18,length,0,0,trim);
   stallPut(m.roof,i*2+1,x-side*(hx-.045),roofY-.13,z,.08,.13,length*.98,0,0,type==='fruit'||type==='vegetables'?0xe6d09b:trim);
   stallPut(m.front,i,front+side*.055,open?.46:1.25,z,.035,open?.6:1.42,length*.88,0,0,0x303d37);
   stallPut(m.counter,i,x-side*(hx-.165),.64,z,.32,.54,length*.89,0,0,0xa67e50);
   if(open){for(const sign of [-1,1])for(const d of [-1,1])stallPut(m.frame,frames++,x+sign*(hx-.10),roofY*.52,z+d*(hz-.11),.055,roofY*.91,.055,0,0,0x47534b);}
   if(hawker203){for(const sign of [-1,1])stallPut(m.wheels,wheels++,x+sign*(hx-.13),.20,z,.10,.40,.40,0,0,0x2b302f);}

   for(let j=0;j<3;j++){
    const fresh=type==='fruit'||type==='vegetables',zz=z+(.26*(j-1))*length,c=marketGoods170[type][(j+Math.abs(s.seed))%3];
    stallPut(m.goods,i*3+j,x-side*(hx-.17),fresh?.94:1.0,zz,.25,fresh?.10:.24,length*.19,0,0,fresh?0x9a7448:c);
    if(fresh&&Math.abs(z-pz)<(scale<.32?22:42))for(let k=0;k<3;k++){
     const v=.11+hash169(s.seed,j*3+k)*.035;
     stallPut(m.produce,fruits++,x-side*(hx-.17)+(k===1?.05:-.035),1.04+(k===1?.04:0),zz+(k-1)*.14,v,v,v,0,0,c);
    }
   }
   const k=counts.get(type)??0;counts.set(type,k+1);stallPut(this.signs.get(type),k,x-side*(hx-.10),roofY-.16,z,length*.96,hawker203?.30:.39,1,-side*Math.PI/2);
  }
  for(const k of ['wall','front','counter'])done(m[k],out.length);done(m.roof,out.length*2);done(m.goods,out.length*3);done(m.produce,fruits);done(m.frame,frames);done(m.wheels,wheels);
  for(const [type,meshes] of this.signs)done(meshes,counts.get(type)??0);
 }
 peopleNear(p,range=8){const wx=center(p.z)+p.x,out=[];for(const a of this.actors.values())if(a.visible&&Math.abs(a.walkZ-p.z)<range&&Number.isFinite(a.x99)){const x=center(a.walkZ)+a.x99;if(Math.abs(x-wx)<range)out.push({id:a,x,z:a.walkZ});}return out;}
 dispose(){this.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const r of this.resources)r.dispose();this.actors.clear();this.root.removeFromParent();}
}
