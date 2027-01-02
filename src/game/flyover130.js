import * as THREE from 'three';
import {center} from '../core/roadplay.js';
import {FLYOVER130,flyoverHeight130,FLYOVERS136} from '../core/flyover130.js';
import {asphaltUV94} from './visual94.js';
import {roadTex,canvasTex} from './textures.js';
import {freezeBranch125} from './optimization125.js';

// One immutable, spatially bounded structure. Geometry follows the same
// analytic height profile and centerline as wheel/collision placement.
function builder(){
 const positions=[],indices=[];
 return {quad(points){const i=positions.length/3;for(const p of points)positions.push(...p);indices.push(i,i+1,i+2,i,i+2,i+3);},
 finish(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;}};
}
import {DECK_BASE245} from './surfacePose245.js';
const baseY=DECK_BASE245;
const vertex=(x,z,h=0)=>[center(z)+x,baseY+flyoverHeight130(z)+h,z];
function top(b,z0,z1,l,r,h=0){
 b.quad([vertex(l,z0,h),vertex(l,z1,h),vertex(r,z1,h),vertex(r,z0,h)]);
}
function vertical(b,z0,z1,x,low,high,reverse=false){
 const a=[vertex(x,z0,low),vertex(x,z0,high),vertex(x,z1,high),vertex(x,z1,low)];b.quad(reverse?a.reverse():a);
}
export function flyoverGeometry130(F=FLYOVER130){
 const surface=builder(),structure=builder(),rail=builder(),white=builder(),yellow=builder();
 for(let a=F.lo;a<F.hi;a+=1){
  const b=a+1;top(surface,a,b,-F.half,F.half);
  if(Math.min(flyoverHeight130(a),flyoverHeight130(b))>.05){
   // Concrete soffit and side webs; at the very bottom the ramp meets
   // the ground plane without a deep downward protrusion.
   const low=z=>flyoverHeight130(z)<4.95?-flyoverHeight130(z):-F.depth;const l=low(a),r=low(b);
   structure.quad([vertex(-F.half,a,l),vertex(F.half,a,l),vertex(F.half,b,r),vertex(-F.half,b,r)]);
   structure.quad([vertex(-F.half,a,l),vertex(-F.half,b,r),vertex(-F.half,b,0),vertex(-F.half,a,0)]);
   structure.quad([vertex(F.half,a,l),vertex(F.half,a,0),vertex(F.half,b,0),vertex(F.half,b,r)]);
  }
  if(Math.min(flyoverHeight130(a),flyoverHeight130(b))>=4.95){
   for(const side of [-1,1]){
    const inner=side*(F.half-.25),outer=side*F.half;
    const v=(x,z,y)=>[center(z)+x,y,z];
    structure.quad([v(inner,a,.23),v(inner,b,.23),v(outer,b,.23),v(outer,a,.23)]);
    structure.quad([v(outer,a,0),v(outer,b,0),v(outer,b,.23),v(outer,a,.23)]);
   }
  }
  if((a-F.lo<5||F.hi-b<5)&&Math.floor(a-F.lo)%2===0)for(const side of [-1,1])top(white,a,b,side>0?F.half-.4:-F.half+.2,side>0?F.half-.2:-F.half+.4,.023);
  if(a>=F.lo+F.flat&&b<=F.hi-F.flat){
   for(const side of [-1,1]){
    const x=side*F.half,inner=x-side*.20;
    vertical(rail,a,b,x,0,.74,side<0);vertical(rail,a,b,inner,0,.74,side>0);
    top(rail,a,b,Math.min(x,inner),Math.max(x,inner),.74);
    top(white,a,b,inner-side*.20-.055,inner-side*.20+.055,.012);
   }
   if(Math.floor((a-F.lo)/3)%2===0)top(yellow,a,b,-.055,.055,.012);
  }
 }
 return {surface:asphaltUV94(surface.finish()),structure:structure.finish(),rail:rail.finish(),white:white.finish(),yellow:yellow.finish()};
}
// Columns use only the central reserved strip. The original side lanes stay open.
export function flyoverPiers130(F=FLYOVER130){
 const result=[];
 for(let z=F.lo+18;z<F.hi-16;z+=12){
  const h=flyoverHeight130(z)-F.depth;
  if(h<4.7)continue;
  const free=[z-1.25,z,z+1.25].every(q=>flyoverHeight130(q)>5.1);
  if(free)result.push({x:F.x,z,height:h});
 }
 return result;
}
export class Flyover130{
 constructor(scene,F=FLYOVER130){
  this.spec=F;
  this.root=new THREE.Group();this.root.name=F.id+'-flyover136';scene.add(this.root);
  const gs=flyoverGeometry130(F),concrete=new THREE.MeshStandardMaterial({color:0x9ca3a0,roughness:.87,side:THREE.DoubleSide}),rails=new THREE.MeshStandardMaterial({color:0xc2c7c1,roughness:.83,side:THREE.DoubleSide});
  const road=new THREE.MeshStandardMaterial({map:roadTex(false),color:0xa5aaa6,roughness:.95,emissive:0x5e6669,emissiveIntensity:.24,side:THREE.DoubleSide});
  const white=new THREE.MeshBasicMaterial({color:0xf2eee2,side:THREE.DoubleSide}),yellow=new THREE.MeshBasicMaterial({color:0xe0b550,side:THREE.DoubleSide});
  this.geometries=new Set(Object.values(gs));this.materials=new Set([road,concrete,rails,white,yellow]);
  for(const [name,material] of Object.entries({surface:road,structure:concrete,rail:rails,white,yellow})){
   const mesh=new THREE.Mesh(gs[name],material);mesh.name='flyover-'+name;mesh.receiveShadow=name==='surface';mesh.castShadow=name==='structure';this.root.add(mesh);
  }
  const sites=flyoverPiers130(F),geo=new THREE.BoxGeometry(1,1,1);this.geometries.add(geo);
  // Two pieces per column, a single static draw.
  const batch=new THREE.InstancedMesh(geo,concrete,sites.length*2),o=new THREE.Object3D();batch.name='flyover-piers130';
  sites.forEach(({x,z,height},i)=>{
   o.position.set(center(z)+x,height/2,z);o.scale.set(.95,height,1.30);o.updateMatrix();batch.setMatrixAt(i*2,o.matrix);
   o.position.y=height-.18;o.scale.set(3.2,.36,1.65);o.updateMatrix();batch.setMatrixAt(i*2+1,o.matrix);
  });batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.castShadow=true;this.root.add(batch);this.batch=batch;
  // Two instanced batches, not dozens of separate lights/meshes. Poles sit
  // outside the deck rail; reflectors stay above the parapet, away from wheels.
  const fixtures=[],glow=[];
  for(let z=F.lo+17;z<F.hi-16;z+=9){
   const side=Math.round((z-F.lo)/9)%2===0?-1:1,h=flyoverHeight130(z)+baseY;
   const wx=center(z)+side*(F.half+.09);
   glow.push([center(z)-F.half+.10,h+.45,z,.08,.14,.39,0xeee6bd],[center(z)+F.half-.10,h+.45,z,.08,.14,.39,0xe3b64f]);
   if(z<F.lo+30||z>F.hi-30||Math.round((z-F.lo-17)/9)%3!==1)continue;
   fixtures.push([wx,h+2.05,z,.10,3.9,.10,0x687c83],[wx-side*.31,h+3.94,z,.74,.10,.13,0x687c83]);
   glow.push([wx-side*.57,h+3.87,z,.38,.105,.24,0xffedca]);
  }
  // Sign support posts share the pole batch, keeping the full bridge at ten draws.
  for(const [z,dir] of [[F.hi+11,-1],[F.lo-11,1]])fixtures.push([center(z)+dir*14.7,1.825,z,.12,3.65,.12,0x9ca3a0]);
  const fixtureMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:false,roughness:.72,metalness:.17});
  const glowMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});this.materials.add(fixtureMat);this.materials.add(glowMat);
  const createBatch=(list,material,name)=>{
   const m=new THREE.InstancedMesh(geo,material,list.length);m.name=name;
   list.forEach(([x,y,z,w,h,d,c],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new THREE.Color(c));});
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();this.root.add(m);return m;
  };
  this.fixtures145=createBatch(fixtures,fixtureMat,'flyover-slim-poles145');
  this.reflectors145=createBatch(glow,glowMat,'flyover-reflectors145');
  // Readable original signs, two small cached textures, no dynamic lights.
  const signGeo=new THREE.PlaneGeometry(3.8,1.35);
  this.geometries.add(signGeo);
  for(const [z,dir,arrow] of [[F.hi+11,-1,'↑'],[F.lo-11,1,'↑']]){
   const texture=canvasTex('sign-flyover136-'+F.id+'-'+dir,512,192,(g,w,h)=>{
    g.fillStyle='#125b78';g.fillRect(0,0,w,h);g.strokeStyle='#f2f5f6';g.lineWidth=8;g.strokeRect(7,7,w-14,h-14);
    g.fillStyle='#fff';g.textAlign='center';g.font='bold 44px sans-serif';g.fillText('ফ্লাইওভার '+arrow,w/2,69);
    g.font='bold 35px sans-serif';g.fillText(F.name.replace(' Flyover','').toUpperCase(),w/2,117);g.font='bold 24px sans-serif';g.fillText('FLYOVER ENTRANCE',w/2,155);
   });
   const mat=new THREE.MeshBasicMaterial({map:texture,side:THREE.FrontSide,toneMapped:false});this.materials.add(mat);
   const group=new THREE.Group();group.name='flyover-entry-sign133';group.position.set(center(z)+dir*14.7,0,z);group.rotation.y=dir<0?0:Math.PI;this.root.add(group);
   const face=new THREE.Mesh(signGeo,mat);face.position.set(0,3.55,.075);group.add(face);
  }
  freezeBranch125(this.root);
 }
 update(z){this.root.visible=z>=this.spec.lo-165&&z<=this.spec.hi+165;}
 dispose(){this.batch.dispose();this.fixtures145.dispose();this.reflectors145.dispose();for(const g of this.geometries)g.dispose();for(const m of this.materials)m.dispose();this.root.removeFromParent();}
}

// Only nearby bridges enter the scene. Each object has bounded static meshes.
export class Flyovers136{
 constructor(scene){this.scene=scene;this.active=new Map();}
 update(z){
  for(const f of FLYOVERS136){let bridge=this.active.get(f.id);const margin=bridge?245:205,near=z>=f.lo-margin&&z<=f.hi+margin;
   if(near&&!bridge){bridge=new Flyover130(this.scene,f);this.active.set(f.id,bridge);}
   if(!near&&bridge){bridge.dispose();this.active.delete(f.id);continue;}
   bridge?.update(z);
  }
 }
 dispose(){for(const b of this.active.values())b.dispose();this.active.clear();}
}
