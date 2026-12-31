// Reserve the footer before painting navigation labels. The map keeps its
// original player-centred projection and clickable marker coordinates.
export const MAP_FOOTER180=126;
export function mapPin180(x,y){
 const dx=x-75,dy=y-75,k=Math.min(1,64/Math.max(Math.abs(dx),.001),(dy<0?55:43)/Math.max(Math.abs(dy),.001));
 return {x:75+dx*k,y:75+dy*k,off:k<1,angle:Math.atan2(dx,-dy)};
}
export function mapFooter180(g,distance,eta,hint,local){
 g.save();g.fillStyle='rgba(231,240,234,.90)';g.fillRect(0,MAP_FOOTER180,150,24);
 g.fillStyle='#526a64';g.fillRect(0,MAP_FOOTER180,150,.6);
 g.textBaseline='middle';g.textAlign='left';g.font='bold 9px sans-serif';g.fillStyle='#213d36';
 if(Number.isFinite(distance)){const label=Math.round(distance)+'m · '+(eta==null?'—':eta<60?eta+'s':Math.ceil(eta/60)+'m');g.fillText(label,5,132.5,102);}
 g.textAlign='right';g.fillText(local?'LOCAL':'ROUTE',145,132.5,40);
 if(hint){g.textAlign='left';g.font='bold 9px sans-serif';g.fillStyle=hint.kind==='reverse'?'#964526':'#163f35';g.fillText(hint.text,5,144,140);}
 g.restore();
}

// Directional chevrons along the live route; fixed screen spacing and a hard
// cap keep the minimap inexpensive on slow mobile devices.
export function routeArrows211(g,points,project){
 if(points.length<2)return;
 let carry=18,count=0;g.save();g.fillStyle='#fff';
 for(let i=1;i<points.length&&count<18;i++){
  const a=project(points[i-1].x,points[i-1].z),b=project(points[i].x,points[i].z);
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<.01)continue;
  while(carry<=len&&count<18){const x=a.x+dx*carry/len,y=a.y+dy*carry/len;
   if(x>6&&x<144&&y>18&&y<MAP_FOOTER180-4&&Math.hypot(x-75,y-75)>12){g.save();g.translate(x,y);g.rotate(Math.atan2(dx,-dy));g.beginPath();g.moveTo(0,-3.5);g.lineTo(-2,1);g.lineTo(0,0);g.lineTo(2,1);g.closePath();g.fill();g.restore();count++;}
   carry+=18;
  }carry-=len;
 }g.restore();
}
