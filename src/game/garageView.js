import {applyPersonal194} from './customVisual194.js';
import {activeCar160} from '../core/business160.js';
import {showroomFit134} from '../core/orientation134.js';
import {disposeTrees125} from './optimization125.js';
import {playerRickshawFinish51} from './vehicle51.js';
import {makeVehicle} from './traffic.js';
import * as THREE from 'three';
import { buildRickshaw } from './rickshawModel.js';

/** Showroom scene used behind the menu and garage screens: the player's own rickshaw on a turntable. */
export class GarageView {
  constructor(data) {
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x102c45); this.scene.fog = new THREE.Fog(0x102c45, 9, 22);
    this.camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 60);
    this.scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x223355, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 5); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x6fa0ff, 1.2); rim.position.set(-5, 3, -4); this.scene.add(rim);
    this.turn = new THREE.Group(); this.scene.add(this.turn);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.12, 40), new THREE.MeshStandardMaterial({ color: 0x1b2a5c, metalness: 0.5, roughness: 0.4 })); disc.position.y = -0.06; this.scene.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.04, 8, 60), new THREE.MeshBasicMaterial({ color: 0xf6b30f })); ring.rotation.x = Math.PI / 2; this.scene.add(ring);
    this.model = buildRickshaw(); playerRickshawFinish51(this.model); this.model.apply(data); this.model.setLights(false); this.model.passenger.visible = false; this.turn.add(this.model.group);
    this.activeId="rickshaw";this.refresh(data);this.rot = 0.6; this.auto = true; this.vw = innerWidth; this.vh = innerHeight; this.setCam();
  }
  setCam() {
    const f=showroomFit134(this.vw,this.vh,this.screen134);
    this.camera.aspect=f.aspect;this.camera.position.set(0,f.height,f.distance);this.camera.lookAt(0,.9,0);
    this.camera.setViewOffset(this.vw,this.vh,f.offsetX,f.offsetY,this.vw,this.vh);this.camera.updateProjectionMatrix();
    this.scene.fog.near=Math.max(9,f.distance+2);this.scene.fog.far=Math.max(22,f.distance+12);
  }
  fit(aspect,screen='menu'){this.screen134=screen;this.vw=innerWidth;this.vh=innerHeight;this.setCam();}
  refresh(data) { const id=data.career?.active||'rickshaw';const key=id==='car'?'car:'+(activeCar160(data)?.id??0):id;if(this.activeId!==key){disposeTrees125([...this.turn.children]);this.turn.clear();this.activeId=key;if(id==='car'||id==='cng'){const group=makeVehicle(id,id==="cng"?"cng-classic":activeCar160(data),true);this.model={group,apply:d=>applyPersonal194(group,d,id),wheels:{front:group.userData.wheels[0].axle}};}else {this.model=buildRickshaw();playerRickshawFinish51(this.model);this.model.passenger.visible=false;this.model.setLights(false);}this.turn.add(this.model.group);}this.model.apply(data); }
  update(dt) { if (this.auto) this.rot += dt * 0.5; this.turn.rotation.y = this.rot; this.model.wheels.front.rotation.x += dt; }
  drag(dx) { this.rot += dx * 0.01; this.auto = false; clearTimeout(this.t); this.t = setTimeout(() => (this.auto = true), 3000); }
}
