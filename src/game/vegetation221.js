import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canvasTex} from './textures.js';
const shapes=[
 [0,.15,0,.73,.86,.70],[-.49,-.08,.12,.55,.65,.60],[.53,-.07,-.12,.58,.63,.57],
 [.06,-.32,.50,.59,.54,.58],[-.12,-.19,-.49,.60,.62,.56],[.24,.50,-.06,.49,.52,.49],
 [-.36,.37,.33,.43,.43,.45],[-.67,.13,-.30,.35,.38,.34],[.38,.29,.42,.38,.34,.40]
];
// Organic, asymmetric connected canopy clusters, not a single angular ball.
export function canopyGeometry221(low=false,distant=false){
 const pieces=[];
 for(const [i,[x,y,z,sx,sy,sz]] of shapes.entries()){
  if(low&&i>=(distant===2?2:distant?3:4))break;
  const geo=new THREE.SphereGeometry(1,distant===2?5:low?6:10,distant?3:low?4:7),p=geo.attributes.position,colors=new Float32Array(p.count*3);
  for(let j=0;j<p.count;j++){
   const a=p.getX(j),b=p.getY(j),c=p.getZ(j),seed=Math.sin(a*7.71+b*11.82+c*13.19+i*1.8),r=1+seed*.10+Math.sin(a*19+b*7-c*11+i)*.035;
   p.setXYZ(j,x+a*sx*r,y+b*sy*r,z+c*sz*r);
   const tone=.63+.30*((y+b*sy+1)/2)+.05*seed+(i%3)*.025;colors.set([tone*.94,tone, tone*.85],j*3);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(colors,3));geo.computeVertexNormals();pieces.push(geo);
 }
 const merged=mergeGeometries(pieces);pieces.forEach(p=>p.dispose());merged.computeBoundingSphere();return merged;
}
export function branchGeometry221(){
 const parts=[],limb=(a,b,r0,r1)=>{
  const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),d=v.clone().sub(u);
  const g=new THREE.CylinderGeometry(r1,r0,d.length(),7);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(...u.add(v).multiplyScalar(.5).toArray());parts.push(g);
 };
 limb([0,0,0],[.025,.72,0],.095,.045);
 for(const [x,z,k] of [[-.48,.10,.58],[.45,-.27,.63],[.08,.42,.67]])limb([0,.40,0],[x,k,z],.045,.012);
 const geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());geo.computeBoundingSphere();return geo;
}
export function foliageTexture221(){
 return canvasTex('urban-foliage227',256,256,(c,w,h)=>{
  c.fillStyle='#c4c9b6';c.fillRect(0,0,w,h);
  for(let i=0;i<1200;i++){
   const x=(i*53.71)%w,y=(i*71.31)%h;
   c.fillStyle=['#738765','#bbc8a6','#9eab84','#d5dab9','#849771','#536c47'][i%5];c.beginPath();c.ellipse(x,y,2.0+i%4,1.0+i%3*.41,i*2.39996,0,Math.PI*2);c.fill();
  }
 });
}
