import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {sidewalkBands76,sidewalkCuts76,subtractIntervals76} from '../core/sidewalk76.js';
import {brickFootpathTexture} from './footpath43.js';
const HEIGHT=.11, EDGE=.14;
// Single continuous mesh per material. Absolute coordinates keep paving consistent
// during streaming, and vertices follow the exact same centerline as the asphalt.
export function sidewalkGeometry76(snap,span=600){
 const top=[],uv=[],ix=[],edge=[],ei=[];
 function vertex(x,z,y){return [center(z)+x-center(snap),y,z-snap];}
 function quad(points,curb=false){
  const p=curb?edge:top,i=curb?ei:ix,k=p.length/3;
  for(const [x,z,y] of points){p.push(...vertex(x,z,y));if(!curb)uv.push((center(z)+x)/1.25,z/1.25);}
  i.push(k,k+2,k+1,k,k+3,k+2);
 }
 function surface(a,b,z0,z1){
  const [l,r]=a,[L,R]=b;if(Math.min(r-l,R-L)<=1e-6)return;
  quad([[l,z0,HEIGHT],[r,z0,HEIGHT],[R,z1,HEIGHT],[L,z1,HEIGHT]]);
  for(const side of [0,1]){
   const x=a[side],X=b[side],d=side===0?1:-1,w=Math.min(EDGE,(r-l)/2,(R-L)/2);
   // Top border inset into pavement; fascia ends at road level, not over the lane.
   quad([[x,z0,HEIGHT+.015],[x+d*w,z0,HEIGHT+.015],[X+d*w,z1,HEIGHT+.015],[X,z1,HEIGHT+.015]],true);
   quad([[x,z0,.028],[x,z0,HEIGHT+.015],[X,z1,HEIGHT+.015],[X,z1,.028]],true);
  }
 }
 function slice(a,b,depth=0){
  const eps=Math.min(1e-6,(b-a)*.01),A=sidewalkBands76(a+eps),B=sidewalkBands76(b-eps),M=sidewalkBands76((a+b)/2);
  // Subdivide topology changes or strongly curved edges (roundabout shoulders).
  if(depth<6&&(A.length!==M.length||B.length!==M.length||A.some((v,i)=>!B[i]||!M[i]||Math.abs((v[0]+B[i][0])/2-M[i][0])>.015||Math.abs((v[1]+B[i][1])/2-M[i][1])>.015))){const mid=(a+b)/2;slice(a,mid,depth+1);slice(mid,b,depth+1);return;}
  if(A.length!==B.length||A.length!==M.length)return; // sub-centimetre transition, leave it clear
  for(let i=0;i<A.length;i++)surface(A[i],B[i],a,b);
 }
 const cuts=sidewalkCuts76(snap-span/2,snap+span/2);
 for(let i=0;i<cuts.length-1;i++)slice(cuts[i],cuts[i+1]);
 // Close the exposed fascia at transverse openings; never put a curb across a road.
 for(const z of cuts.slice(1,-1)){
  const before=sidewalkBands76(z-.000001),after=sidewalkBands76(z+.000001);
  for(const [l,r] of [...subtractIntervals76(before,after),...subtractIntervals76(after,before)])if(r-l>.025)
   quad([[l,z,.028],[r,z,.028],[r,z,HEIGHT],[l,z,HEIGHT]],true);
 }
 const geom=(p,indices,tex)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(tex)g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;};
 return {surface:geom(top,ix,uv),curb:geom(edge,ei)};
}
export class Sidewalk76{
 constructor(scene,mobile=false){
  this.span126=mobile?480:600;this.root=new THREE.Group();this.root.name='connected-sidewalk76';scene.add(this.root);
  const map=brickFootpathTexture();map.repeat.set(1,1);
  this.surface=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.014,roughness:.94,side:THREE.DoubleSide}));
  this.curb=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0xc3b8a3,roughness:.9,side:THREE.DoubleSide}));
  this.surface.receiveShadow=this.curb.receiveShadow=true;this.root.add(this.surface,this.curb);
 }
 update(z){const snap=Math.round(z/48)*48;if(this.snap===snap)return;this.snap=snap;const g=sidewalkGeometry76(snap,this.span126);this.root.position.set(center(snap),0,snap);
  for(const [mesh,geo] of [[this.surface,g.surface],[this.curb,g.curb]]){mesh.geometry.dispose();mesh.geometry=geo;}
 }
 dispose(){this.surface.material.map.dispose();for(const m of [this.surface,this.curb]){m.geometry.dispose();m.material.dispose();}this.root.removeFromParent();}
}
