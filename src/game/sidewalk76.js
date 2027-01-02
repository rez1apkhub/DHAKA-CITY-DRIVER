import * as THREE from 'three';
import {sidewalkAt246,BAY_REACH246,BAY_LENGTH246} from '../core/serviceBay246.js';
import {center} from '../core/roadplay.js';
import {sidewalkBands76,sidewalkCuts76,subtractIntervals76} from '../core/sidewalk76.js';
import {brickFootpathTexture} from './footpath43.js';
const HEIGHT=.11, EDGE=.14;
// Single continuous mesh per material. Absolute coordinates keep paving consistent
// during streaming, and vertices follow the exact same centerline as the asphalt.
export function sidewalkGeometry76(snap,span=600,capStart=false,bays=[]){
 const bands=z=>bays.length?sidewalkAt246(z,bays):sidewalkBands76(z);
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
  const eps=Math.min(1e-6,(b-a)*.01),A=bands(a+eps),B=bands(b-eps),M=bands((a+b)/2);
  // Subdivide topology changes or strongly curved edges (roundabout shoulders).
  if(depth<6&&(A.length!==M.length||B.length!==M.length||A.some((v,i)=>!B[i]||!M[i]||Math.abs((v[0]+B[i][0])/2-M[i][0])>.015||Math.abs((v[1]+B[i][1])/2-M[i][1])>.015))){const mid=(a+b)/2;slice(a,mid,depth+1);slice(mid,b,depth+1);return;}
  if(A.length!==B.length||A.length!==M.length){
   // A merge/split may hit a tile seam. Preserve common sidewalk bands
   // conservatively through that tiny interval, rather than dropping all six.
   for(const [l,r] of A)for(const [u,v] of B)for(const [w,x] of M){
    const lo=Math.max(l,u,w),hi=Math.min(r,v,x);if(hi-lo>.00001)surface([lo,hi],[lo,hi],a,b);
   }return;
  }
  for(let i=0;i<A.length;i++)surface(A[i],B[i],a,b);
 }
 const cuts=[...new Set([...sidewalkCuts76(snap-span/2,snap+span/2),...bays.flatMap(b=>[-BAY_REACH246,-BAY_LENGTH246/2,BAY_LENGTH246/2,BAY_REACH246].map(d=>b.z+d)).filter(z=>z>snap-span/2&&z<snap+span/2)])].sort((a,b)=>a-b);
 for(let i=0;i<cuts.length-1;i++)slice(cuts[i],cuts[i+1]);
 // Close the exposed fascia at transverse openings; never put a curb across a road.
 for(const z of cuts.slice(capStart?0:1,-1)){
  const before=bands(z-.000001),after=bands(z+.000001);
  for(const [l,r] of [...subtractIntervals76(before,after),...subtractIntervals76(after,before)])if(r-l>.025)
   quad([[l,z,.028],[r,z,.028],[r,z,HEIGHT],[l,z,HEIGHT]],true);
 }
 const geom=(p,indices,tex)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(tex)g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;};
 return {surface:geom(top,ix,uv),curb:geom(edge,ei)};
}
// Reuse fixed 48 m tiles instead of regenerating a complete 480 m corridor
// each time the player crosses a streaming boundary. UVs remain absolute and
// each seam has exactly one start-side fascia.
export class Sidewalk76{
 constructor(scene,mobile=false){
  this.mobile=mobile;this.span126=mobile?480:600;this.root=new THREE.Group();this.root.name='connected-sidewalk76';scene.add(this.root);
  const map=brickFootpathTexture();map.repeat.set(1,1);
  this.surfaceMaterial=new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.014,roughness:.94,side:THREE.DoubleSide});
  this.curbMaterial=new THREE.MeshStandardMaterial({color:0xc3b8a3,roughness:.9,side:THREE.DoubleSide});
  this.tiles=new Map();this.bays246=[];
  if(!mobile){this.surface=new THREE.Mesh(new THREE.BufferGeometry(),this.surfaceMaterial);this.curb=new THREE.Mesh(new THREE.BufferGeometry(),this.curbMaterial);this.surface.receiveShadow=this.curb.receiveShadow=true;this.root.add(this.surface,this.curb);}
 }
 makeTile129(index){
  const z=(index+.5)*48,g=sidewalkGeometry76(z,48,true,this.bays246.filter(b=>Math.abs(b.z-z)<24+BAY_REACH246)),root=new THREE.Group();
  root.name='sidewalk-tile129';root.position.set(center(z),0,z);
  const surface=new THREE.Mesh(g.surface,this.surfaceMaterial),curb=new THREE.Mesh(g.curb,this.curbMaterial);
  surface.receiveShadow=curb.receiveShadow=true;root.add(surface,curb);this.root.add(root);
  // All geometry is immutable for the lifetime of this tile.
  root.updateMatrix();root.matrixAutoUpdate=false;
  for(const mesh of root.children){mesh.updateMatrix();mesh.matrixAutoUpdate=false;}
  return {root,surface,curb};
 }
 dropTile129(tile){tile.root.removeFromParent();tile.surface.geometry.dispose();tile.curb.geometry.dispose();}
 setBays246(bays){
  const before=this.bays246,keys=a=>a.map(b=>b.key246).sort().join("|");if(keys(before)===keys(bays))return;
  this.bays246=bays;const oldKeys=new Set(before.map(b=>b.key246)),nextKeys=new Set(bays.map(b=>b.key246)),changed=[...before.filter(b=>!nextKeys.has(b.key246)),...bays.filter(b=>!oldKeys.has(b.key246))];
  if(this.mobile)for(const [i,t] of this.tiles)if(changed.some(b=>Math.abs(b.z-(i+.5)*48)<24+BAY_REACH246)){this.dropTile129(t);this.tiles.delete(i);}
  const z=this.snap;this.snap=null;if(Number.isFinite(z))this.update(z);
 }
 update(z){
  const snap=Math.round(z/48)*48;if(this.snap===snap)return;this.snap=snap;
  if(this.mobile){
   const index=Math.round(snap/48),lo=index-5,hi=index+5;
   for(const [j,tile] of this.tiles)if(j<lo||j>=hi){this.dropTile129(tile);this.tiles.delete(j);}
   for(let j=lo;j<hi;j++)if(!this.tiles.has(j))this.tiles.set(j,this.makeTile129(j));
   const mid=this.tiles.get(index);this.surface=mid.surface;this.curb=mid.curb;return;
  }
  const g=sidewalkGeometry76(snap,this.span126,false,this.bays246);this.root.position.set(center(snap),0,snap);
  for(const [mesh,geo] of [[this.surface,g.surface],[this.curb,g.curb]]){mesh.geometry.dispose();mesh.geometry=geo;}
 }
 dispose(){
  if(this.mobile){for(const tile of this.tiles.values())this.dropTile129(tile);this.tiles.clear();}
  else for(const m of [this.surface,this.curb])m.geometry.dispose();
  this.surfaceMaterial.map.dispose();this.surfaceMaterial.dispose();this.curbMaterial.dispose();this.root.removeFromParent();
 }
}
