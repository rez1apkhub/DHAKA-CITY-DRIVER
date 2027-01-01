import * as THREE from 'three';
import {CNG_LENGTH217,cngZ217} from '../core/refinement217.js';
// Body, canvas, frames and light fixtures shorten together; preserve wheel
// radius, rider anatomy, and all stored material/animation references.
export function compactCng217(root,driver=null,wheels=[]){
 if(root.userData.compact217)return root;
 const arches=root.children.filter(o=>o.name.startsWith('arched ')&&o.name.endsWith('mudguard210'));
 const moving=new Set([driver,...wheels,...arches]),shell=new THREE.Group();
 shell.name='compact-cng-body217';
 for(const o of [...root.children])if(!moving.has(o)){shell.add(o);}
 shell.scale.z=CNG_LENGTH217;root.add(shell);
 for(const wheel of [...wheels,...arches])wheel.position.z=cngZ217(wheel.position.z);
 if(driver){
  const hands=driver.userData.walkParts?.hands72??[];
  driver.updateMatrixWorld(true);
  const z=hands.length?hands.reduce((n,h)=>n+root.worldToLocal(h.getWorldPosition(new THREE.Vector3())).z,0)/hands.length:driver.position.z;
  // Translate the rider so both hands meet the compacted grip, preserving arm proportions.
  driver.position.z+=(CNG_LENGTH217-1)*z;
 }
 root.userData.compact217=true;
 return root;
}
