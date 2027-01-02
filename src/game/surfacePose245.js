import * as THREE from 'three';
import {flyoverHeight130,flyoverGrade130,flyoverAt136} from '../core/flyover130.js';
// Match the actual one-metre tessellation in the rendered deck mesh.
export const DECK_BASE245=.035;
export function deckHeight245(z){
 const a=Math.floor(z),t=z-a;return DECK_BASE245+(1-t)*flyoverHeight130(a)+t*flyoverHeight130(a+1);
}
// The wheel centres are captured once from the real model (including the
// compact CNG wheelbase and the player's front assembly pivot).
export function wheelAnchors245(root,playerWheels=null,fallbackLength=2.6,fallbackWidth=1.3){
 if(root.userData.anchors245)return root.userData.anchors245;
 const wheels=root.userData.wheels?.length?root.userData.wheels:playerWheels?Object.values(playerWheels).map(axle=>({axle,r:.3})):[];
 const anchors=[];
 for(const {axle,r} of wheels){
  if(!axle||!Number.isFinite(r))continue;
  const p=axle.position.clone();
  // Root-local centre; children such as the rickshaw steering pivot only
  // add their transforms, never the vehicle's world position.
  for(let parent=axle.parent;parent&&parent!==root;parent=parent.parent){p.multiply(parent.scale).applyQuaternion(parent.quaternion).add(parent.position);}
  p.y-=r;anchors.push(p);
 }
 if(!anchors.length)for(const x of [-fallbackWidth*.38,fallbackWidth*.38])for(const z of [-fallbackLength*.31,fallbackLength*.31])anchors.push(new THREE.Vector3(x,0,z));
 root.userData.anchors245=anchors;
 return anchors;
}
const up=new THREE.Vector3(),front=new THREE.Vector3(),right=new THREE.Vector3(),back=new THREE.Vector3(),point=new THREE.Vector3(),matrix=new THREE.Matrix4(),orientation=new THREE.Quaternion();
// Build a tangent basis in WORLD axes; no pitch/yaw Euler-order inversion
// when the same vehicle travels toward the opposite end of the bridge.
function basis245(yaw,slope){
 up.set(0,1,-slope).normalize();
 front.set(-Math.sin(yaw),-slope*Math.cos(yaw),-Math.cos(yaw)).normalize();
 right.crossVectors(front,up).normalize();back.copy(front).negate();
 matrix.makeBasis(right,up,back);return orientation.setFromRotationMatrix(matrix);
}
export function fitFlyover245(root,z,yaw,anchors=wheelAnchors245(root)){
 let slope=flyoverGrade130(z);
 // Secant through the two extreme wheel contacts rather than the gradient
 // at the centre. Iteration corrects the change in horizontal wheelbase as
 // the chassis tilts; also supports diagonal headings and three-wheelers.
 for(let i=0;i<3;i++){
  basis245(yaw,slope);let lo=Infinity,hi=-Infinity;
  for(const a of anchors){point.copy(a).applyQuaternion(orientation);lo=Math.min(lo,z+point.z);hi=Math.max(hi,z+point.z);}
  if(hi-lo>.04)slope=(deckHeight245(hi)-deckHeight245(lo))/(hi-lo);
 }
 basis245(yaw,slope);
 // Minimax vertical fit: no single axle floats because the chassis happens
 // to be centred on a different part of the curved ramp transition.
 let low=Infinity,high=-Infinity;
 for(const a of anchors){point.copy(a).applyQuaternion(orientation);const h=deckHeight245(z+point.z)-point.y;low=Math.min(low,h);high=Math.max(high,h);}
 root.rotation.order='YXZ';root.quaternion.copy(orientation);root.position.y=(low+high)*.5;
 root.userData.onDeck245=true;
 return high-low;
}
export function fitTrafficDeck245(e){
 const root=e.mesh;if(!root)return;
 const transition=e.turn?.mode==='flyover-entry'||e.turn?.mode==='flyover-exit';
 if(!e.flyover130&&!transition&&!root.userData.onDeck245)return;
 const f=flyoverAt136(e.z,3);
 if(e.flyover130||transition&&f&&Math.abs(e.x-f.x)<=f.half+.5){
  fitFlyover245(root,e.z,root.rotation.y,wheelAnchors245(root,null,e.l,e.w));
 }else if(root.userData.onDeck245){
  root.rotation.set(0,root.rotation.y,0,'YXZ');root.userData.onDeck245=false;root.position.y=0;
 }
}
