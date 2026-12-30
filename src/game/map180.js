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
