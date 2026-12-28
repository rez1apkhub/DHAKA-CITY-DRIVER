import {browse148} from '../core/street148.js';
import {center} from '../core/roadplay.js';
import {clearSegment136} from '../core/walk136.js';
import {compactCrowd126} from '../core/performance126.js';
import {disposeTrees125} from './optimization125.js';
import * as THREE from 'three';
import {makePerson} from './rickshawModel.js';
import {poseWalk,crowdDetail61} from './human45.js';
import {poseDue93,effectiveQuality93} from '../core/performance93.js';
import {assignActivities99} from '../core/activity99.js';
import {streetRole98} from '../core/pedestrian98.js';
// Market and recreation lots stay within the original 8m frontage allocation.
export const NEW_LOTS98=[['market','স্থানীয় বাজার','LOCAL BAZAAR'],['pitha','পিঠার ভ্যান','PITHA & SNACKS'],['fruit','ফলের দোকান','FRESH FRUIT'],['flower','ফুলের দোকান','FLOWER SHOP'],['playground','শিশুদের খেলার মাঠ','PLAYGROUND'],['stadium','পাড়া ক্রীড়া মাঠ','COMMUNITY STADIUM'],['school','নগর স্কুল','SCHOOL']].map(([kind,bn,en],i)=>({kind,bn,en,wall:0xbba892,trim:[0x33774f,0xb35c2d,0x729a38,0xa44570,0x26704c,0x345476,0x987850][i],style:'render',height:i===6?9:3.5}));
export const specialLot98=k=>NEW_LOTS98.some(t=>t.kind===k&&k!=='school');
const globe98=new THREE.SphereGeometry(.5,8,6),disc98=new THREE.CylinderGeometry(.5,.5,1,12);
const materials98=new Map();
function shape98(g,geo,x,y,z,w,h,d,c,roll=0){if(!materials98.has(c))materials98.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.88}));const mesh=new THREE.Mesh(geo,materials98.get(c));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.z=roll;g.add(mesh);return mesh;}
export function buildLivingLot98(g,t,box,label){
 const k=t.kind,play=k==='playground'||k==='stadium';
 const floor=box(0,.08,0,4.2,.16,7.8,play?0x65914c:0xb8a68b);floor.name='building-shell58';
 if(play){
  // Protected miniature recreation ground: painted lines, football goals, bench / seating.
  for(const z of [-3.4,3.4]){box(0,.175,z,3.8,.03,.06,0xf3f1dd);for(const x of [-.65,.65])box(x,.55,z,.065,.9,.07,0xfff2e2);box(0,1,z,1.36,.065,.07,0xfff2e2);}
  for(const x of [-1.85,1.85])box(x,.175,0,.06,.03,6.8,0xf3f1dd);
  box(0,.175,0,3.7,.03,.05,0xf3f1dd);
  for(const x of [-2.04,2.04])for(let j=0;j<8;j++)box(x,.53,-3.6+j,.06,.94,.06,0x334b47);
  for(const x of [-2.04,2.04])box(x,.95,0,.07,.07,7.5,0x334b47);
  if(k==='stadium')for(let j=0;j<3;j++)box(-1.55+j*.25,.25+j*.22,0,.30,.28,5.7,0xb7c4c7);
  else{box(-1.2,.8,2.2,.10,1.5,.10,0xeab63d);box(-1.2,.8,3.1,.10,1.5,.10,0xeab63d);box(-1.2,1.54,2.65,.10,.10,1.0,0xeab63d);box(-1.2,.57,2.65,.42,.09,.43,0xd0483c);}
 }else{
  for(const z of [-2,2]){box(-.55,.65,z,1.65,1.1,2.8,0x886044);box(-.55,1.24,z,1.85,.12,2.9,0xcba777);box(-.5,2.5,z,2.5,.13,3.0,t.trim);box(.78,2.43,z,.13,.24,3.0,t.trim);for(let stripe=0;stripe<6;stripe++)box(.86,2.42,z-1.25+stripe*.5,.035,.22,.24,0xf1d9ad);for(const zz of [-1.3,1.3])box(-1.5,1.85,z+zz,.07,1.3,.07,0x575248);
   if(k==='pitha'){for(let j=0;j<3;j++)box(-.3,1.37,z-.75+j*.76,.65,.16,.55,0xabaeac);for(let j=0;j<5;j++)shape98(g,disc98,.18,1.43,z-.9+j*.4,.32,.08,.29,0xf1d6a1);for(const zz of [-.9,.9])shape98(g,disc98,-.62,.32,z+zz,.58,.16,.58,0x313638,Math.PI/2);}
   else for(let j=0;j<12;j++){const f=k==='flower';shape98(g,globe98,-.8+(j%3)*.35,f?1.66:1.37,z-.97+Math.floor(j/3)*.52,.28,f?.18:.22,.30,[0xf4b23c,0x6fa44d,0xd74c4d,0xeedcca][j%4]);if(f)box(-.8+(j%3)*.35,1.56,z-.97+Math.floor(j/3)*.52,.06,.23,.06,0x41834d);}
  }
 }
 label();return floor;
}
// Fixed-size reusable activity pool, independent of streamed lot clones.
export class LivingActors98{
 constructor(root,quality){this.root=new THREE.Group();root.add(this.root);this.pool=[];this.clock=0;this.quality=quality;const n=quality==='low'?9:15;for(let i=0;i<n;i++){const kid=i<Math.floor(n/3),a=makePerson([0xb6c6d3,0x8c405f,0x375b4f,0xf1ca66,0x608baa][i%5],true,{seed:93+i,child100:kid,style:kid?'polo':i%3===0?'office':i%3===1?'polo':'shirt',accessory:kid?'none':i%4===0?'backpack':i%3===0?'shopping':'none'});a.scale.setScalar(kid?.82:1.35);a.visible=false;this.root.add(a);this.pool.push({a,kid});}
  this.diners=Array.from({length:2},(_,i)=>{const a=makePerson(i?0xa65c41:0x6a8b68,false,{seed:125+i,accessory:'none'});a.scale.setScalar(1.25);a.visible=false;this.root.add(a);return a;});
  this.ball=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshStandardMaterial({color:0xffe6b5}));this.ball.visible=false;this.root.add(this.ball);
 }
 update(lots,types,pz,dt,scale=1,mobile=false,flow=null,grid=null){this.clock+=dt;this.assignT99=(this.assignT99??1)+dt;
  if(this.assignT99>=.25||!this.near99){this.assignT99=0;this.near99=lots.filter(l=>l.slot.visible&&Math.abs(l.slot.position.z-pz)<65&&!l.local).sort((a,b)=>Math.abs(a.slot.position.z-pz)-Math.abs(b.slot.position.z-pz));assignActivities99(this.pool,this.near99,types,pz); }
  const near=this.near99.filter(l=>l.slot.visible&&Math.abs(l.slot.position.z-pz)<65),play=near.filter(l=>streetRole98(types[l.variant]?.kind)==='play');
  for(const [i,o] of this.pool.entries()){const lot=o.lot99;o.a.visible=!!lot&&lot.slot.visible&&o.key99===lot.slot.position.z+':'+lot.s+':'+lot.variant;if(!o.a.visible)continue;const role=streetRole98(types[lot.variant].kind),s=lot.s,phase=this.clock*(o.kid?3.5:1.8)+i*2.1;let x=lot.slot.position.x-s*3.2,z=lot.slot.position.z+(i%2?1.5:-1.5),walk=0;
   if(o.kid){x=lot.slot.position.x+Math.sin(phase*.45)*(.60+(i%3)*.13);z=lot.slot.position.z+Math.cos(phase*.45)*(1.0+(i%3)*.28);walk=1;o.a.rotation.y=Math.atan2(-Math.cos(phase*.45),Math.sin(phase*.45));}
   else if(role==='student'||role==='office'){z+=Math.sin(phase*.25)*.8;walk=Math.abs(Math.cos(phase*.25));o.a.rotation.y=Math.cos(phase*.25)>0?Math.PI:0;}
   else{const motion=browse148(role,this.clock,i);z+=motion.z;walk=motion.walk;o.gesture148=motion.gesture;o.a.rotation.y=s<0?Math.PI/2:-Math.PI/2;}
   if(flow){
    const old=flow.get(o),same=o.lastKey136===o.key99;
    if(!same)flow.release(o);
    if((!o.kid&&!clearSegment136(grid,z,x-center(z),z,x-center(z)))||!flow.move(o,x,z)){
      if(same&&old){x=old.x;z=old.z;walk=0;}else{o.a.visible=false;continue;}
    }
    o.lastKey136=o.key99;
   }
   o.a.position.set(x,.16,z);o.a.userData.activity98=role;const distance=Math.abs(z-pz);if(poseDue93(o,dt,distance,scale)){crowdDetail61(o.a,distance,effectiveQuality93(this.quality,scale),compactCrowd126(mobile,this.quality,scale));poseWalk(o.a,phase,walk);if(!walk){const arms=o.a.userData.walkParts.arms;arms[1].rotation.x=-.26-(o.gesture148??.15)+Math.sin(phase)*.10;}}
  }
  const food=near.filter(l=>['hotel','restaurant'].includes(types[l.variant]?.kind)&&l.near);
  this.diners.forEach((a,i)=>{const l=food[i];a.visible=!!l;if(!l)return;a.position.set(l.slot.position.x+l.s*1.35,.29,l.slot.position.z-l.s*2.1);a.rotation.y=l.s<0?-Math.PI/2:Math.PI/2;a.userData.activity98='eating';const p=a.userData.walkParts;p.arms[1].rotation.x=-.75;p.elbows[1].rotation.x=-.8+Math.sin(this.clock*2)*.25;});
  this.ball.visible=!!play[0];if(play[0])this.ball.position.set(play[0].slot.position.x+Math.sin(this.clock*1.4)*.7,.24,play[0].slot.position.z+Math.cos(this.clock*1.4)*1.2);
 }
 dispose(){disposeTrees125([this.root]);this.root.removeFromParent();}
}
