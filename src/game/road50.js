import {BYPASS_X} from '../core/roadDimensions161.js';
import {laneX211,laneArrowPoints211,turnZone211} from '../core/lanes211.js';
import {adoptGeometry176} from './streaming176.js';
import {MAIN_HALF,BYPASS_LEFT,BYPASS_RIGHT,GROUND_INNER,GROUND_OUTER,JUNCTION_HALF,SHORTCUT_HALF} from '../core/roadDimensions161.js';
import {portalStop141} from '../core/flyover141.js';
import {flyoverRange130,FLYOVER130,groundLanes138} from '../core/flyover130.js';
import {diagonalSites79,diagonalAt79,diagonalClear79} from '../core/diagonal79.js';
import {cornerAprons77,JUNCTION_FLARE77,SHORTCUT_FLARE77,medianOpen77} from '../core/corners77.js';
import * as THREE from 'three';
import {center,localX65,localHalf65,localJunction65} from '../core/roadplay.js';
import {junctionAt,branchOpen} from '../core/junctions.js';
import {shortcutCenters,shortcutZ} from '../core/urban46.js';
import {roundDistance,ROUND_R} from '../core/roundabout.js';
// World-space paint follows the same curved centerline as collision and traffic.
export function paintGeometry(snap,kind='white',span=360,flyover=false){
 const pts=[],ix=[];
 function quad(x1,x2,z1,z2,off=0,y=.05){
  let k=pts.length/3;pts.push(center(z1)+x1-snap.x,y,z1-snap.z,center(z1)+x2-snap.x,y,z1-snap.z,center(z2)+x2+off-snap.x,y,z2-snap.z,center(z2)+x1+off-snap.x,y,z2-snap.z);
  ix.push(k,k+2,k+1,k,k+3,k+2);
 }
 function tri(a,b,c,y=.052){const k=pts.length/3;for(const [x,z] of [a,b,c])pts.push(center(z)+x-snap.x,y,z-snap.z);ix.push(k,k+1,k+2);}
 const lo=snap.z-span/2,hi=snap.z+span/2;
 if(kind==='white'){
  for(let z=Math.ceil(lo/3)*3;z<hi;z+=3){
   if(Math.abs(z-junctionAt(z).z)>10){for(const x of [-MAIN_HALF+.13,MAIN_HALF-.13])if(!branchOpen(z,Math.sign(x),1))quad(x-.055,x+.055,z,z+3);}
   if(Math.abs(z-junctionAt(z).z)>10&&!branchOpen(z,-1,2)&&Math.floor(z/3)%3===0)for(const x of (flyover?[-(GROUND_INNER+GROUND_OUTER)/2,(GROUND_INNER+GROUND_OUTER)/2]:[-6,-3,3,6]))quad(x-.055,x+.055,z,z+3);
   if(Math.abs(z-(Math.round((z+120)/360)*360-120))>8&&Math.abs(z+1.5-shortcutZ(z+1.5))>7.8){const l=localX65(z),off=localX65(z+3)-l;for(const x of [l-localHalf65+.12,l+localHalf65-.12])if(!diagonalClear79(z+1.5,x,1))quad(x-.045,x+.045,z,z+3,off,.054);if(Math.floor(z/3)%3===0)quad(l-.045,l+.045,z,z+3,off,.054);}
   if(!branchOpen(z,-1,2)&&roundDistance(z,BYPASS_X)>ROUND_R+3){for(const x of [BYPASS_LEFT+.15,BYPASS_RIGHT-.15])if(!diagonalClear79(z+1.5,x,1))quad(x-.045,x+.045,z,z+3,0,.061);if(Math.floor(z/3)%3===0)quad(BYPASS_X-.055,BYPASS_X+.055,z,z+3,0,.061);}
  }
  // Direction arrows repeated on the actual left-hand lanes, including
  // side roads. No new meshes/materials beyond the existing painted batch.
  for(let z=Math.ceil(lo/34)*34;z<hi;z+=34)for(const road of ['main','parallel','local'])for(const dir of [-1,1]){
   const x=laneX211(road,z,dir);if(turnZone211(z,x))continue;
   const pts=laneArrowPoints211(road,z,dir);
   for(const shift of road==='main'?[0,dir*2.55]:[0]){
    quad(x+shift-.105,x+shift+.105,z-1.05,z+1.05,0,.064);
    const [a,b,c]=pts.map(([px,pz])=>[px+shift,pz]);tri(a,b,c,.066);
   }
  }
  for(const site of diagonalSites79(lo,hi))for(let z=site.start+7;z<site.end-7;z+=5){const a=diagonalAt79(z),b=diagonalAt79(z+2);if(a&&b)quad(a.x-.055,a.x+.055,z,z+2,b.x-a.x,.06);}
  for(const j of shortcutCenters(lo,hi))for(const [a,b] of [[localX65(j)+localHalf65+3,BYPASS_LEFT-2],[BYPASS_RIGHT+2,-12]]){
    for(const d of [-SHORTCUT_HALF+.3,SHORTCUT_HALF-.3])if(b>a)quad(a,b,j+d-.045,j+d+.045,0,.055);
    for(let x=a+1;x+1.6<b;x+=4.4)quad(x,x+1.6,j-.045,j+.045,0,.055);
  }
  for(let j=junctionAt(lo).z;j<=hi+10;j+=180){
   // Cross-road edge lines, broken center lane and yield lines.
   for(const [a,b] of [[BYPASS_RIGHT,-MAIN_HALF-.2],...(localJunction65(j)?[[localX65(j)+localHalf65+2,BYPASS_LEFT-2]]:[]),...(junctionAt(j).four?[[MAIN_HALF+.2,29]]:[])]){
     for(const k of [-JUNCTION_HALF+.35,JUNCTION_HALF-.35])quad(a,b,j+k-.055,j+k+.055,0,.058);
     for(let x=a+.4;x+1.6<b;x+=3.2)quad(x,x+1.6,j-.055,j+.055,0,.058);
     const stop=a<0?-MAIN_HALF-.7:MAIN_HALF+.7;quad(stop-.15,stop+.15,j+(a<0?-5.3:.3),j+(a<0?-.3:5.3),0,.058);
   }
   for(const dir of [-1,1]){
    const line=j-dir*(flyover?portalStop141(j)+.35:9.35),bridge=flyover&&flyoverRange130(line,2),inner=bridge?FLYOVER130.half+.15:.45;const left=dir<0?-MAIN_HALF+.1:inner,right=dir<0?-inner:MAIN_HALF-.1;
    quad(left,right,line-.16,line+.16);
    const cross=j-dir*(JUNCTION_HALF+.7);
    for(let x=left+.12;x<right-.25;x+=.88)if(!flyover||!flyoverRange130(cross,2)||Math.abs(x)>FLYOVER130.half+.5)quad(x,Math.min(x+.47,right-.08),cross-1.25,cross+1.25);
    for(const x of (flyover?groundLanes138(dir):dir<0?[-4.5,-1.5]:[4.5,7.5])){const z=j-dir*20;quad(x-.075,x+.075,z-1.1,z+1.1);tri([x-.42,z+dir*.65],[x+.42,z+dir*.65],[x,z+dir*1.6]);}
   }
  }
 }else if(kind==='yellow'){
  for(let z=Math.ceil(lo/3)*3;z<hi;z+=3)if(!medianOpen77(z)&&!medianOpen77(z+3)&&(!flyover||!flyoverRange130(z+1.5,1.5)))for(const x of [-.46,.46])quad(x-.045,x+.045,z,z+3);
 }else{
  for(const j of shortcutCenters(lo,hi))for(let x=localX65(j)+localHalf65+2;x<-10;x+=2.6)if(Math.abs(x-BYPASS_X)>5){const z=j+Math.sin(x)*1.65;quad(x-.45,x+.55,z-.15,z+.22,0,.034);}
  // Flush roadside drains and circular manholes, in the existing batched layer.
  for(let z=Math.ceil(lo/24)*24;z<hi;z+=24){
   if(Math.abs(z-junctionAt(z).z)<14||Math.abs(z-shortcutZ(z))<8)continue;
   for(const x of [-MAIN_HALF+.45,MAIN_HALF-.45,localX65(z)-localHalf65+.35]){
    if(diagonalClear79(z,x,1))continue;
    quad(x-.24,x+.24,z-.4,z+.4,0,.052);
    for(let k=0;k<4;k++)quad(x-.18,x+.18,z-.30+k*.18,z-.24+k*.18,0,.055);
   }
   const x=z%48===0?-4.5:4.5;for(let k=0;k<14;k++){const a=k*Math.PI/7,b=(k+1)*Math.PI/7;tri([x,z],[x+.37*Math.cos(a),z+.37*Math.sin(a)],[x+.37*Math.cos(b),z+.37*Math.sin(b)],.042);}
  }
  // Dark repaired asphalt sections, flush with surface, deterministic by world index.
  for(let z=Math.ceil(lo/17)*17;z<hi;z+=17){if(Math.abs(z-junctionAt(z).z)<13)continue;const x=[-5.1,-2.2,4.8,7.0][Math.abs(Math.round(z/17))%4];quad(x-.34,x+.42,z-.7,z+1.1,0,.039);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
export class RoadDetail50{
 constructor(scene,flyover=false){this.flyover=flyover;this.root=new THREE.Group();this.root.name='road-detail50';scene.add(this.root);this.layers=['white','yellow','patch'].map((k,i)=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:[0xe4e3d8,0xe5be46,0x424545][i],roughness:.94,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));this.root.add(m);return {k,m};});this.snap=null;}
 update(z){const s=Math.round(z/48)*48;if(s===this.snap)return;this.snap=s;const x=center(s);this.root.position.set(x,0,s);for(const {k,m} of this.layers){adoptGeometry176(m,paintGeometry({z:s,x},k,360,this.flyover));}}
 dispose(){for(const {m} of this.layers){m.geometry.dispose();m.material.dispose();}this.root.removeFromParent();}
}

// Cross-road mesh follows the same center curve used by navigation, instead of a flat
// transverse plane that drifts away from collision geometry on sharp bends.
// Add smooth entrance extensions to the existing cross-road geometry; each
// strip follows the same world-space curvature as the road and sidewalks.
function appendAprons77(pts,uv,ix,j,shortcut,y){
 const half=shortcut?SHORTCUT_HALF:JUNCTION_HALF,r=shortcut?SHORTCUT_FLARE77:JUNCTION_FLARE77;
 for(const dir of [-1,1]){
  const n=24;
  for(let i=0;i<n;i++){
   const z0=j+dir*(half+r*i/n),z1=j+dir*(half+r*(i+1)/n);
   const A=cornerAprons77(z0+dir*1e-7,j,shortcut),B=cornerAprons77(z1-dir*1e-7,j,shortcut);
   for(let k=0;k<A.length;k++){
    const a=A[k],b=B[k]??(i===n-1?(k===A.length-1&&(shortcut||localJunction65(j))?[localX65(z1)+localHalf65,localX65(z1)+localHalf65]:[a[0],a[0]]):a),v=pts.length/3;
    const [l0,r0]=a,[l1,r1]=b;
    for(const [x,z] of [[l0,z0],[r0,z0],[l1,z1],[r1,z1]]){pts.push(center(z)-center(j)+x,y,z-j);uv.push(x/8,(z-j)/12);}
    if(dir>0)ix.push(v,v+2,v+1,v+1,v+2,v+3);else ix.push(v,v+1,v+2,v+1,v+3,v+2);
   }
  }
 }
}

export function junctionSurface55(j,four){
 const pts=[],uv=[],ix=[],hi=four?29:0;
 for(let i=0;i<=24;i++){const z=j-JUNCTION_HALF+i*JUNCTION_HALF/12;const x=center(z)-center(j),lo=localJunction65(j)?localX65(z)-localHalf65:BYPASS_LEFT;pts.push(x+lo,0,z-j,x+hi,0,z-j);uv.push(0,i/24,(hi-lo)/8,i/24);if(i<24){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}}
 appendAprons77(pts,uv,ix,j,false,0);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
// Flush connector, same centerline as collision, no raised asphalt slab.
export function shortcutSurface59(j){
 const pts=[],uv=[],ix=[];
 for(let i=0;i<=16;i++){const dz=-SHORTCUT_HALF+i*SHORTCUT_HALF/8,x=center(j+dz)-center(j);pts.push(x+localX65(j+dz)-localHalf65,.027,dz,x-8,.027,dz);uv.push(0,i/16,6,i/16);if(i<16){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}}
 appendAprons77(pts,uv,ix,j,true,.027);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}

// One streamed mesh, not one draw call per alley.
export function diagonalGeometry79(snap,span=720){
 const p=[],uv=[],idx=[];
 for(const site of diagonalSites79(snap-span/2,snap+span/2)){
  let previous=-1;
  for(let z=site.start-2;z<=site.end+2;z+=.5){
   const a=diagonalAt79(z);if(!a)continue;const k=p.length/3;
   for(const side of [-1,1]){const x=center(z)+a.x+side*a.half;p.push(x-center(snap),.035,z-snap);uv.push(x/8,z/24);}
   if(previous>=0)idx.push(previous,k,previous+1,previous+1,k,k+1);previous=k;
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
