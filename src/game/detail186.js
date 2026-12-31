// Compact original diffuse textures: improve existing instanced meshes, not
// mesh count, shadow count, streaming distance or render resolution.
export function drawAwning186(c,w,h){
 c.fillStyle='#f5f3eb';c.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){
  const x=i*w/8;
  c.fillStyle='#b9b6ad';c.fillRect(x,0,w/32,h);
  c.fillStyle='#fffdf4';c.fillRect(x+w/32,0,w/32,h);
  c.fillStyle='#dedbd2';c.fillRect(x+w/10,0,w/40,h);
 }
 c.fillStyle='#aaa69c';c.fillRect(0,h*.91,w,h*.09);
 c.fillStyle='#fffdf4';c.fillRect(0,h*.89,w,h*.022);
 for(let y=2;y<h;y+=5){c.fillStyle='#aeaa9415';c.fillRect(0,y,w,1);}
}
export function drawShirt186(c,w,h){
 c.fillStyle='#f7f7f4';c.fillRect(0,0,w,h);
 // Tonal fabric folds work with every existing instance shirt colour.
 for(let x=0;x<w;x+=8){
  c.fillStyle='#5e61591c';c.fillRect(x,0,2,h);
  c.fillStyle='#ffffff35';c.fillRect(x+2,0,1,h);
 }
 // Baked seam, collar and subtle weave: garment remains instance-tinted.
 for(let y=3;y<h;y+=5){c.fillStyle='#8c8e8610';c.fillRect(0,y,w,1);}
 const fold=c.createLinearGradient?.(0,0,w,0);
 if(fold?.addColorStop){fold.addColorStop(0,'#444b4528');fold.addColorStop(.23,'#ffffff12');fold.addColorStop(.73,'#ffffff20');fold.addColorStop(1,'#48534b38');c.fillStyle=fold;c.fillRect(0,0,w,h);}
 c.fillStyle='#a6a7a0';c.fillRect(0,h*.94,w,h*.06);
 c.fillStyle='#bebfb9';c.fillRect(0,0,w,h*.055);
 // LatheGeometry faces local -Z at U=.5 (the direction of travel).
 const x=w*.5;
 c.fillStyle='#d5d5ce';c.fillRect(x-3,h*.05,6,h*.60);
 c.fillStyle='#a4a49e';c.fillRect(x-3,h*.05,1,h*.6);
 c.fillStyle='#fff';c.fillRect(x+2,h*.05,1,h*.6);
 for(let i=0;i<4;i++){c.fillStyle='#767972';c.beginPath();c.arc(x,h*(.15+i*.15),1.25,0,Math.PI*2);c.fill();}
 c.fillStyle='#c8c9c2';c.fillRect(x+w*.075,h*.29,w*.082,h*.19);
 c.fillStyle='#eeeeea';c.fillRect(x+w*.08,h*.31,w*.071,h*.13);
 c.fillStyle='#90938e';c.fillRect(x+w*.075,h*.285,w*.082,1.5);
 c.fillStyle='#a9aaa3';c.beginPath();c.moveTo(x-w*.12,0);c.lineTo(x-3,h*.16);c.lineTo(x-w*.055,h*.03);c.closePath();c.fill();
 c.beginPath();c.moveTo(x+w*.12,0);c.lineTo(x+3,h*.16);c.lineTo(x+w*.055,h*.03);c.closePath();c.fill();
}
