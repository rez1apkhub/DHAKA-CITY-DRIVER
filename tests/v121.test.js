import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {selectLot100,hideLot121} from '../src/game/static100.js';
test('V121 hidden buildings detach but retain identity and geometry',()=>{
 const slot=new THREE.Group(),model=new THREE.Group();model.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial()));
 const lot={slot,variant:-1,building:null};selectLot100(lot,0,true,[model],[model]);
 const saved=lot.building,geometry=saved.children[0].geometry;hideLot121(lot);
 assert.equal(slot.children.length,0);assert.equal(lot.building,saved);
 selectLot100(lot,0,true,[model],[model]);assert.equal(slot.children[0],saved);assert.equal(saved.children[0].geometry,geometry);
 selectLot100(lot,0,false,[model],[model]);hideLot121(lot);selectLot100(lot,0,true,[model],[model]);assert.equal(slot.children[0],saved);assert.equal(Object.keys(lot.lod100).length,2);
});
