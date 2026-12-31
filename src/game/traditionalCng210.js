import * as THREE from 'three';
import {share125} from './optimization125.js';
import {roundedBody45} from './vehicle45.js';
import {canvasTex} from './textures.js';

// Original low-poly traditional Dhaka CNG shell, shared by the detailed and
// distance models. Actual wheelbase, physics bounds and seat anchors stay intact.
const cache=new Map();
const box=share125(new THREE.BoxGeometry(1,1,1));
const plane=share125(new THREE.PlaneGeometry(1,1));
function shared(key,make){if(!cache.has(key))cache.set(key,share125(make()));return cache.get(key);}
function surface(key,rows,cols,point,reverse=true){
 return shared(key,()=>{
  const p=[],uv=[],idx=[];
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   p.push(...point(i,j/(cols-1)));uv.push(j/(cols-1),i/(rows-1));
  }
  for(let i=0;i<rows-1;i++)for(let j=0;j<cols-1;j++){
   const a=i*cols+j,b=a+1,c=a+cols,d=c+1;
   if(reverse)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
 });
}
function place(g,geo,mat,x=0,y=0,z=0,w=1,h=1,l=1,name=''){
 const o=new THREE.Mesh(geo,mat);o.name=name;o.position.set(x,y,z);o.scale.set(w,h,l);g.add(o);return o;
}
const block=(g,m,x,y,z,w,h,l,name)=>place(g,box,m,x,y,z,w,h,l,name);
const round=(g,m,x,y,z,w,h,l,r,name)=>place(g,roundedBody45(w,h,l,r),m,x,y,z,1,1,1,name);
function beam(g,m,a,b,t,name){
 const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),d=v.clone().sub(u),o=block(g,m,...u.add(v).multiplyScalar(.5).toArray(),t,d.length(),t,name);
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;
}
// Front apron wraps around the front wheel and sweeps back along the lower cab.
// The centre is cut well above the tyre: this is not a squared battery box.
const COWL=[
 [.43,.47,-.93,-.40,.21],
 [.54,.55,-1.10,-.39,.12],
 [.73,.59,-1.185,-.43,.014],
 [.92,.60,-1.175,-.46,0],
 [1.08,.57,-1.105,-.49,0],
 [1.15,.54,-1.045,-.53,0]
];
function cowlPoint([y,hw,front,back,cut],u){
 const a=(u-.5)*Math.PI,cs=Math.cos(a);
 return [hw*Math.sin(a),y+cut*Math.pow(cs,8),front+(back-front)*(1-cs)];
}
export const cngCowl210=compact=>surface('cowl'+compact,COWL.length,compact?9:17,(i,u)=>cowlPoint(COWL[i],u));
// Black twin-headlamp fascia follows the actual curved green nose.
const FASCIA_Y=[.83,.92,1.03];
const fascia210=compact=>surface('fascia'+compact,FASCIA_Y.length,compact?13:25,(i,u)=>{
 const y=FASCIA_Y[i],j=COWL.findIndex(row=>row[0]>=y),a=COWL[j-1],b=COWL[j],t=(y-a[0])/(b[0]-a[0]),q=a.map((v,k)=>v+(b[k]-v)*t);
 const p=cowlPoint(q,.09+u*.82);p[0]+=(u-.5)*.025;p[2]-=.025;return p;
});
const CANOPY=[
 [-.78,.50,1.80,.10],
 [-.66,.55,1.66,.30],
 [-.38,.62,1.60,.39],
 [.18,.64,1.57,.42],
 [.70,.64,1.52,.43],
 [1.03,.61,1.40,.43],
 [1.14,.56,1.25,.44],
];
function canopyPoint(i,u){const [z,hw,base,rise]=CANOPY[i],theta=u*Math.PI;return [-Math.cos(theta)*hw,base+Math.sin(theta)*rise,z];}
export const cngCanopy210=compact=>surface('canopy'+compact,CANOPY.length,compact?9:17,canopyPoint);
// Rounded back cap extends to the soft top. Rear window lies within it.
function frontCap210(compact){
 return surface('front-cap'+compact,2,compact?9:17,(i,u)=>{
  const p=canopyPoint(0,u);return i?p:[(u-.5)*.94,1.79,-.69];
 });
}
function rearCap210(compact){
 return surface('rear-cap'+compact,2,compact?9:17,(i,u)=>{
  const p=canopyPoint(CANOPY.length-1,u);return [p[0],i?p[1]:1.23,1.14];
 },false);
}
// Fenders are curved sheet metal over the tyre with the outer sides slightly
// lowered. Both LODs keep exposed round wheels and the same recognizable shape.
export function cngFender210(compact=false){
 return surface('wheel-arch'+compact,compact?7:13,5,(i,u)=>{
  const count=compact?7:13,a=.32+(Math.PI-.64)*i/(count-1),r=.354-.022*Math.pow(Math.abs(u-.5)*2,2);
  return [(u-.5)*2,r*Math.sin(a),r*Math.cos(a)];
 },false);
}
// Windshield outline: a broad rounded trapezoid, not the former rectangular
// rickshaw windshield. ShapeGeometry with a hole preserves a real glass opening.
function outline210(top,bot,h,inset=0){
 const p=[[-bot+inset,-h/2+inset],[bot-inset,-h/2+inset],[top-inset,h/2-inset],[-top+inset,h/2-inset]];
 const out=[];
 for(let i=0;i<4;i++){
  const a=p[(i+3)%4],b=p[i],c=p[(i+1)%4];
  const approach=t=>[b[0]+(t[0]-b[0])*.11,b[1]+(t[1]-b[1])*.11];
  const q=approach(a),r=approach(c);
  for(let j=0;j<=4;j++){const t=j/4,k=1-t;out.push(new THREE.Vector2(k*k*q[0]+2*k*t*b[0]+t*t*r[0],k*k*q[1]+2*k*t*b[1]+t*t*r[1]));}
 }
 return out;
}
const GLASS_HEIGHT=Math.hypot(.67,.38),GLASS_ANGLE=Math.atan2(.38,.67),GLASS_Y=1.465,GLASS_Z=-.87;
function glassGeo210(kind){
 return shared('windscreen'+kind,()=>{
  const outline=outline210(.47,.57,GLASS_HEIGHT,kind==='glass'?.045:kind==='rubber'?.018:0);
  const shape=new THREE.Shape(outline);
  if(kind!=='glass')shape.holes.push(new THREE.Path(outline210(.47,.57,GLASS_HEIGHT,kind==='rubber'?.055:.026).reverse()));
  return new THREE.ShapeGeometry(shape,3);
 });
}
function windscreen210(g,m,compact){
 // Shape faces -Z. Rotation about local horizontal axis is applied separately
 // using a parent so the same geometry works from both front and cabin.
 const surround=new THREE.Group();surround.name='CNG curved windshield mount210';surround.position.set(0,GLASS_Y,GLASS_Z);surround.rotation.x=GLASS_ANGLE;g.add(surround);
 const add=(geo,material,z,name)=>{const o=place(surround,geo,material,0,0,z,1,1,1,name);o.rotation.y=Math.PI;return o;};
 add(glassGeo210('paint'),m.paint,-.009,'painted windshield rim210');
 add(glassGeo210('rubber'),m.black,-.014,'rubber windshield gasket210');
 add(glassGeo210('glass'),m.glass,-.005,'windscreen');
 if(!compact){
  const blade=block(surround,m.black,0,-.12,-.030,.027,.40,.025,'windscreen wiper');blade.rotation.z=-.94;
  const arm=block(surround,m.darkMetal,-.14,-.215,-.033,.018,.31,.023,'wiper arm210');arm.rotation.z=-1.05;
 }
}
let badgeMat;
function badge210(){
 if(!badgeMat){
  const t=canvasTex('cng-diamond210',128,128,(c,w,h)=>{
   c.clearRect(0,0,w,h);c.fillStyle='#154830';c.strokeStyle='#f4e8c7';c.lineWidth=6;c.beginPath();
   c.moveTo(w/2,8);c.lineTo(w-8,h/2);c.lineTo(w/2,h-8);c.lineTo(8,h/2);c.closePath();c.fill();c.stroke();
   c.fillStyle='#ffffff';c.font='bold 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CNG',w/2,h/2);
  });badgeMat=share125(new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,roughness:.53,metalness:0}));
 }
 return badgeMat;
}
function headlamps210(g,m,compact){
 const lamps=[],rounded=compact?(g,m,x,y,z,w,h,l,_r,name)=>block(g,m,x,y,z,w,h,l,name):round;
 for(const side of [-1,1]){
  const x=side*.365,z=-1.068,y=.933,angle=Math.PI-side*.36;
  const housing=rounded(g,m.darkMetal,x,y,z,.34,.195,.10,.043,'twin headlamp bezel210');housing.rotation.y=-side*.36;
  const inner=rounded(g,m.cream,x,y,z-.040,.28,.152,.065,.032,'twin headlamp reflector210');inner.rotation.y=-side*.36;
  const lens=place(g,plane,m.lens,x,y,z-.077,.265,.137,1,side<0?'headlamp-lens183':'headlamp-lens210-right');lens.rotation.y=angle;lamps.push(lens);
  if(!compact){const lamp=round(g,m.amber,side*.48,.79,-1.02,.105,.078,.052,.025,'front amber210');lamp.rotation.y=-side*.45;}
 }
 g.userData.headlamps210=lamps;
 const badge=place(g,plane,badge210(),0,.945,-1.212,.22,.22,1,'CNG diamond badge210');badge.rotation.y=Math.PI;
}
export function traditionalCng210(g,m,compact=false){
 g.userData.traditionalCng210=true;
 const rounded=compact?(g,m,x,y,z,w,h,l,_r,name)=>block(g,m,x,y,z,w,h,l,name):round;
 // Rounded rear floor pan, front footwell, contoured nose and dark fascia.
 rounded(g,m.paint,0,.46,.29,1.26,.27,1.62,.12,'lower body');
 block(g,m.rubber,0,.605,-.26,1.04,.048,1.15,'rubber floor');
 place(g,cngCowl210(compact),m.paint,0,0,0,1,1,1,'sculpted traditional CNG apron210');
 place(g,fascia210(compact),m.black,0,0,0,1,1,1,'twin-light black fascia210');
 headlamps210(g,m,compact);
 place(g,cngFender210(compact),m.paint,0,.31,-1.03,.205,1,1,'arched front mudguard210');
 // Lift the forward cab side shoulders up to the windshield, and close the
 // rear engine compartment; the boarding aperture remains genuinely open.
 for(const s of [-1,1]){
  rounded(g,m.paint,s*.53,.81,-.39,.16,.61,.48,.073,'front cab shoulder210');
  rounded(g,m.paint,s*.557,.80,.82,.14,.63,.64,.065,'rear quarter panel210');
  rounded(g,m.paint,s*.58,.72,.205,.105,.42,.83,.042,'passenger half door210');
  block(g,m.black,s*.639,.945,.20,.022,.042,.78,'door gasket210');
  place(g,cngFender210(compact),m.paint,s*.57,.33,.74,.096,1,1,'arched rear mudguard210');
  block(g,m.rubber,s*.64,.46,.13,.095,.057,.92,'boarding step210');
  beam(g,m.paint,[s*.558,1.11,-1.055],[s*.46,1.78,-.69],.055,'windscreen pillar210');
  beam(g,m.darkMetal,[s*.55,.61,-.24],[s*.60,1.64,-.24],.045,'forward cabin frame210');
  beam(g,m.darkMetal,[s*.58,.68,.67],[s*.62,1.60,.67],.045,'door rear frame210');
  // Full lattice above half door, like a traditional CNG passenger guard.
  const gx=s*.626,z0=-.19,z1=.63,y0=1.015,y1=1.60;
  for(const y of [y0,y1])block(g,m.darkMetal,gx,y,(z0+z1)/2,.034,.033,z1-z0,'CNG grille boundary210');
  const rows=compact?1:3,cols=compact?3:6;
  for(let j=1;j<=rows;j++)block(g,m.silver,gx,y0+(y1-y0)*j/(rows+1),(z0+z1)/2,.018,.016,z1-z0,'CNG horizontal safety grille210');
  for(let j=0;j<=cols;j++)block(g,m.silver,gx,(y0+y1)/2,z0+(z1-z0)*j/cols,.018,y1-y0,.017,'CNG vertical safety grille210');
  // Painted body panel and restrained chrome outline instead of auto-rickshaw trim.
  if(!compact){
   for(const z of [-.215,.655])block(g,m.silver,s*.633,.74,z,.023,.47,.023,'door edge210');
   block(g,m.silver,s*.635,.50,.22,.020,.022,.85,'door sill trim210');
   rounded(g,m.silver,s*.647,.875,.53,.035,.04,.15,.017,'door handle210');
   // Restrained factory-style trim and a rubber-edged canvas seam.
   block(g,m.black,s*.640,.585,.205,.023,.03,.76,'door lower rubber strip215');
   beam(g,m.black,[s*.553,1.665,-.65],[s*.638,1.555,.68],.027,'canvas side welt215');
   block(g,m.silver,s*.626,.67,.22,.018,.014,.68,'factory side pinstripe215');
   beam(g,m.darkMetal,[s*.47,1.39,-.94],[s*.65,1.48,-.84],.034,'mirror arm210');
   rounded(g,m.black,s*.692,1.49,-.83,.125,.19,.105,.047,'side mirror');
   rounded(g,m.silver,s*.692,1.49,-.769,.102,.156,.020,.010,'mirror glass');
  }
 }
 windscreen210(g,m,compact);
 // Shared curved soft-top shell; no flat canopy with dangling outer tassels.
 place(g,cngCanopy210(compact),m.canopy,0,0,0,1,1,1,'canopy');
 place(g,frontCap210(compact),m.canopy,0,0,0,1,1,1,'canvas windshield header210');
 place(g,rearCap210(compact),m.canopy,0,0,0,1,1,1,'rounded canvas rear210');
 rounded(g,m.paint,0,.83,.995,1.25,.78,.29,.11,'rear engine body210');
 rounded(g,m.black,0,1.24,1.08,1.13,.13,.14,.055,'rear canopy seal210');
 place(g,plane,m.window,0,1.49,1.148,.82,.27,1,'rear window');
 if(!compact){
  for(let j=0;j<4;j++)block(g,m.darkMetal,0,.72+j*.047,1.145,.65,.017,.022,'engine louvre210');
  rounded(g,m.black,0,.43,1.13,1.0,.105,.11,.042,'rear bumper210');
  // Little rear reflector housings and protective rubber bumper ends.
  for(const s of [-1,1]){
   rounded(g,m.darkMetal,s*.52,.57,1.138,.103,.12,.045,.025,'rear protector215');
   rounded(g,m.amber,s*.52,.58,1.164,.063,.06,.021,.012,'rear reflector215');
  }
 }
 return g;
}
