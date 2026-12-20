import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {junctionAt,branchOpen} from '../core/junctions.js';
import {roundDistance,ROUND_R} from '../core/roundabout.js';
// World-space paint follows the same curved centerline as collision and traffic.
export function paintGeometry(snap,kind='white',span=360){
 const pts=[],ix=[];
 function quad(x1,x2,z1,z2,off=0,y=.05){
  let k=pts.length/3;pts.push(center(z1)+x1-snap.x,y,z1-snap.z,center(z1)+x2-snap.x,y,z1-snap.z,center(z2)+x2+off-snap.x,y,z2-snap.z,center(z2)+x1+off-snap.x,y,z2-snap.z);
  ix.push(k,k+2,k+1,k,k+3,k+2);
 }
 function tri(a,b,c,y=.052){const k=pts.length/3;for(const [x,z] of [a,b,c])pts.push(center(z)+x-snap.x,y,z-snap.z);ix.push(k,k+1,k+2);}
 const lo=snap.z-span/2,hi=snap.z+span/2;
 if(kind==='white'){
  for(let z=Math.ceil(lo/3)*3;z<hi;z+=3){
   if(Math.abs(z-junctionAt(z).z)>10){for(const x of [-8.87,8.87])if(!branchOpen(z,Math.sign(x),1))quad(x-.055,x+.055,z,z+3);}
   if(Math.abs(z-junctionAt(z).z)>10&&!branchOpen(z,-1,2)&&Math.floor(z/3)%3===0)for(const x of [-6,-3,3,6])quad(x-.055,x+.055,z,z+3);
   if(!branchOpen(z,-1,2)&&roundDistance(z,-29)>ROUND_R+3){for(const x of [-32.85,-25.15])quad(x-.045,x+.045,z,z+3,0,.061);if(Math.floor(z/3)%3===0)quad(-29.055,-28.945,z,z+3,0,.061);}
  }
  for(let j=junctionAt(lo).z;j<=hi+10;j+=180){
   for(const dir of [-1,1]){
    const left=dir<0?-8.9:.45,right=dir<0?-.45:8.9, line=j-dir*9.35;
    quad(left,right,line-.16,line+.16);
    const cross=j-dir*6.7;
    for(let x=left+.12;x<right-.25;x+=.88)quad(x,Math.min(x+.47,right-.08),cross-1.25,cross+1.25);
    for(const x of dir<0?[-4.5,-1.5]:[4.5,7.5]){const z=j-dir*20;quad(x-.075,x+.075,z-1.1,z+1.1);tri([x-.42,z+dir*.65],[x+.42,z+dir*.65],[x,z+dir*1.6]);}
   }
  }
 }else if(kind==='yellow'){
  for(let z=Math.ceil(lo/3)*3;z<hi;z+=3)if(Math.abs(z-junctionAt(z).z)>8)for(const x of [-.46,.46])quad(x-.045,x+.045,z,z+3);
 }else{
  // Dark repaired asphalt sections, flush with surface, deterministic by world index.
  for(let z=Math.ceil(lo/17)*17;z<hi;z+=17){if(Math.abs(z-junctionAt(z).z)<13)continue;const x=[-5.1,-2.2,4.8,7.0][Math.abs(Math.round(z/17))%4];quad(x-.34,x+.42,z-.7,z+1.1,0,.039);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
export class RoadDetail50{
 constructor(scene){this.root=new THREE.Group();this.root.name='road-detail50';scene.add(this.root);this.layers=['white','yellow','patch'].map((k,i)=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:[0xe4e3d8,0xe5be46,0x424545][i],roughness:.94,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));this.root.add(m);return {k,m};});this.snap=null;}
 update(z){const s=Math.round(z/24)*24;if(s===this.snap)return;this.snap=s;const x=center(s);this.root.position.set(x,0,s);for(const {k,m} of this.layers){m.geometry.dispose();m.geometry=paintGeometry({z:s,x},k);}}
 dispose(){for(const {m} of this.layers){m.geometry.dispose();m.material.dispose();}this.root.removeFromParent();}
}
