import {worldPose} from './physics50.js';
import {center} from './roadplay.js';
// Pedestrians yield to a vehicle that is already present, including when parked.
// Transform the segment into the vehicle's local frame and test the expanded
// oriented footprint. An overlapping actor may move outward, never deeper.
export function walkerMayMove100(player,z0,x0,z1,x1,margin=.34){
 if(!player||worldPose(player).y>2.2)return true;
 if(Math.min(z0,z1)>player.z+6||Math.max(z0,z1)<player.z-6)return true;const p=worldPose(player);
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const local=(z,x)=>{const dx=center(z)+x-p.x,dz=z-p.z;return [dx*c-dz*s,dx*s+dz*c];};
 const a=local(z0,x0),b=local(z1,x1),half=[p.w/2+margin,p.l/2+margin];
 const inside=v=>Math.abs(v[0])<half[0]&&Math.abs(v[1])<half[1];
 if(inside(a))return Math.hypot(b[0]/half[0],b[1]/half[1])>Math.hypot(a[0]/half[0],a[1]/half[1])+1e-7;
 let lo=0,hi=1;
 for(let i=0;i<2;i++){const delta=b[i]-a[i];if(Math.abs(delta)<1e-9){if(Math.abs(a[i])>=half[i])return true;continue;}const t1=(-half[i]-a[i])/delta,t2=(half[i]-a[i])/delta;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>=hi)return true;}
 return false;
}
