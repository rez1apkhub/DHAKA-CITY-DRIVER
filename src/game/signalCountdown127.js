import * as THREE from 'three';

// All 26 possible whole-second numerals are baked once per driving scene.
// Changing a number only updates four UV vertices; no canvas redraw, texture
// upload, new material or new geometry is needed in the render loop.
const COLS=8,ROWS=4,CELL_W=96,CELL_H=64;
const TONES={red:0xff4b4b,amber:0xffc23d,green:0x42ff85};
export function createSignalAtlas127(){
 const canvas=document.createElement('canvas');canvas.width=COLS*CELL_W;canvas.height=ROWS*CELL_H;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle='#060a0d';c.fillRect(0,0,canvas.width,canvas.height);
 c.font='bold 51px monospace';c.textAlign='center';c.textBaseline='middle';
 for(let n=0;n<=25;n++){
  const x=(n%COLS)*CELL_W,y=Math.floor(n/COLS)*CELL_H;
  c.fillStyle='#ffffff';c.fillText(String(n).padStart(2,'0'),x+CELL_W/2,y+CELL_H/2+2,CELL_W-10);
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;
 return texture;
}
export function createSignalDisplay127(atlas){
 const geometry=new THREE.PlaneGeometry(.68,.42);
 const material=new THREE.MeshBasicMaterial({map:atlas,color:0xffffff,toneMapped:false});
 const mesh=new THREE.Mesh(geometry,material);mesh.name='traffic-countdown127';
 mesh.position.set(0,4.23,.179);mesh.visible=false;
 return mesh;
}
export function updateSignalDisplay127(mesh,state,visible=true){
 mesh.visible=visible;
 if(!visible)return;
 if(mesh.userData.phase127!==state.phase){
  mesh.material.color.setHex(TONES[state.phase]);mesh.userData.phase127=state.phase;
 }
 const n=Math.max(0,Math.min(25,state.countdown|0));
 if(mesh.userData.number127===n)return;
 mesh.userData.number127=n;
 const x=n%COLS,y=Math.floor(n/COLS),uv=mesh.geometry.attributes.uv;
 const l=(x+.025)/COLS,r=(x+.975)/COLS,t=1-(y+.025)/ROWS,b=1-(y+.975)/ROWS;
 // PlaneGeometry vertices are top-left, top-right, bottom-left, bottom-right.
 uv.setXY(0,l,t);uv.setXY(1,r,t);uv.setXY(2,l,b);uv.setXY(3,r,b);uv.needsUpdate=true;
}
