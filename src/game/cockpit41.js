import * as THREE from 'three';
// Camera-mounted instruments, inspired by the supplied 26537 reference.
export function buildCockpit41(){
 const g=new THREE.Group(), mat=(color,metalness=.2,roughness=.55)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const add=(parent,geo,m,x,y,z,order=1000)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.renderOrder=order;parent.add(o);return o;};
 const black=mat(0x181c1e),chrome=mat(0x9ca4a5,.8,.24),rubber=mat(0x111212,0,.9),skin=mat(0xb9805e,0,.85);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=360;
 const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
 add(g,new THREE.PlaneGeometry(.98,.345),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false}),0,-.48,-1.02,1010);
 const bar=new THREE.Group();bar.position.set(0,-.61,-.96);g.add(bar);g.userData.handlebar=bar;
 const wrap=document.createElement('canvas');wrap.width=512;wrap.height=128;const c=wrap.getContext('2d');c.fillStyle='#1b742e';c.fillRect(0,0,512,128);
 for(let x=0;x<512;x+=64){c.fillStyle='#b72429';c.fillRect(x,0,28,128);for(let y=20;y<128;y+=36){c.fillStyle='#f7d24c';c.beginPath();c.arc(x+30,y,11,0,Math.PI*2);c.fill();c.fillStyle='#ffe4b7';c.beginPath();c.arc(x+30,y,4,0,Math.PI*2);c.fill();}}
 const wt=new THREE.CanvasTexture(wrap);wt.colorSpace=THREE.SRGBColorSpace;
 const rod=add(bar,new THREE.CylinderGeometry(.035,.035,1.36,16),new THREE.MeshStandardMaterial({map:wt}),0,0,0);rod.rotation.z=Math.PI/2;
 for(const s of [-1,1]){
  const grip=add(bar,new THREE.CylinderGeometry(.056,.056,.22,16),rubber,s*.59,0,0,1020);grip.rotation.z=Math.PI/2;
  for(let i=0;i<7;i++){const ring=add(bar,new THREE.TorusGeometry(.056,.005,6,16),black,s*(.49+i*.029),0,0,1021);ring.rotation.y=Math.PI/2;}
  const arm=add(bar,new THREE.CylinderGeometry(.065,.085,.48,12),skin,s*.57,-.22,.16,1022);arm.rotation.x=-.65;arm.rotation.z=s*.24;
  const hand=add(bar,new THREE.SphereGeometry(.083,16,12),skin,s*.58,-.015,.052,1023);hand.scale.set(1.45,.8,1);
  const lever=add(bar,new THREE.CylinderGeometry(.012,.012,.22,10),chrome,s*.47,.07,-.03,1021);lever.rotation.z=Math.PI/2+s*.15;
 }
 const mirrors=[];
 for(const s of [-1,1]){
  const stem=add(g,new THREE.CylinderGeometry(.016,.022,.49,12),black,s*.61,-.29,-1.08);stem.rotation.z=-s*.48;
  const housing=new THREE.Shape();housing.moveTo(-.22,-.113);housing.quadraticCurveTo(-.25,-.113,-.26,-.065);housing.lineTo(-.23,.09);housing.quadraticCurveTo(-.22,.135,-.16,.135);housing.lineTo(.18,.115);housing.quadraticCurveTo(.23,.11,.23,.06);housing.lineTo(.21,-.08);housing.quadraticCurveTo(.2,-.12,.15,-.12);housing.closePath();
  const b=add(g,new THREE.ShapeGeometry(housing),new THREE.MeshBasicMaterial({color:0x101214,side:THREE.DoubleSide}),s*.77,-.065,-1.12,1004);b.scale.x=s;
  const target=new THREE.WebGLRenderTarget(256,128,{depthBuffer:true});target.texture.colorSpace=THREE.SRGBColorSpace;target.texture.repeat.x=-1;target.texture.offset.x=1;
  const screen=add(g,new THREE.PlaneGeometry(.405,.194),new THREE.MeshBasicMaterial({map:target.texture,depthTest:false,depthWrite:false}),s*.77,-.065,-1.105,1005);
  mirrors.push({s,target,camera:new THREE.PerspectiveCamera(64,2,.2,180),screen});
 }
 g.userData.mirrors=mirrors;g.userData.dash={cv,tx,last:''};g.userData.resources=[wt,tx];
 drawDashboard41(g,0,100,0,false);return g;
}
export function drawDashboard41(g,speed,batt,signal,blink,mode='D'){
 const d=g.userData.dash,key=[speed,Math.ceil(batt),signal,blink,mode].join();if(d.last===key)return;d.last=key;
 const c=d.cv.getContext('2d');c.clearRect(0,0,1024,360);
 const shape=()=>{c.beginPath();c.moveTo(32,330);c.quadraticCurveTo(0,310,20,190);c.quadraticCurveTo(38,15,160,16);c.lineTo(864,16);c.quadraticCurveTo(984,15,1004,190);c.quadraticCurveTo(1024,310,992,330);c.closePath();};
 shape();let v=c.createLinearGradient(0,0,0,360);v.addColorStop(0,'#636969');v.addColorStop(.15,'#24292b');v.addColorStop(.85,'#101416');v.addColorStop(1,'#424849');c.fillStyle=v;c.fill();c.strokeStyle='#101212';c.lineWidth=12;c.stroke();
 c.fillStyle='#070f15';c.fillRect(105,75,814,205);c.strokeStyle='#56636a';c.lineWidth=6;c.strokeRect(105,75,814,205);
 c.textAlign='center';c.fillStyle='#53dfff';c.font='bold 118px monospace';c.fillText(String(speed).padStart(2,'0'),512,220);c.font='bold 29px sans-serif';c.fillText('km/h',512,254);
 c.strokeStyle=batt<=10?'#ff6250':'#70ef62';c.lineWidth=7;c.strokeRect(156,111,107,51);c.fillStyle=c.strokeStyle;c.fillRect(266,126,10,21);c.fillRect(164,119,91*Math.max(0,batt)/100,35);c.font='bold 44px sans-serif';c.fillText(Math.ceil(batt)+'%',213,218);
 c.fillStyle='#56dcff';c.font='bold 60px sans-serif';c.fillText(mode,816,180);
 c.fillStyle=blink&&(signal===1||signal===3)?'#79ff65':'#294a36';c.font='bold 42px sans-serif';c.fillText('◀',765,245);c.fillStyle=blink&&(signal===2||signal===3)?'#79ff65':'#294a36';c.fillText('▶',867,245);
 d.tx.needsUpdate=true;
}
