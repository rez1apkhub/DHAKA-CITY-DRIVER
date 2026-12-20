// Same-direction main-road lane changes; curb lane remains reserved for pickups.
export function laneClear(e,x,actors,player){
 return [...actors, {...player,w:player.width||1.3,l:player.length||2.6}].every(o=>{
  if(o===e || (o.type==='obs'&&!o.solid))return true;
  const lateral=Math.abs(o.x-x), d=(o.z-e.z)*e.dir;
  const buffer=(e.l+(o.l||.6))/2+(d>=0?Math.max(5,e.speed*1.5):Math.max(6,(o.speed||0)*1.5));
  return lateral>(e.w+(o.w||.6))/2+.5 || Math.abs(d)>buffer;
 });
}
export function chooseLane(e,actors,p,junctionDistance,gap,leaderSpeed){
 if(e.x < -18 || junctionDistance<30 || gap>Math.max(12,e.speed*2) || leaderSpeed>=e.cruise-1)return null;
 const lanes=e.dir<0?[-4.5,-1.5]:[1.5,4.5,7.5];
 const ahead=x=>Math.min(80,...[...actors,{...p,w:p.width||1.3,l:p.length||2.6}].filter(o=>o!==e&&!(o.type==='obs'&&!o.solid)&&Math.abs(o.x-x)<(e.w+(o.w||.6))/2+.3&&(o.z-e.z)*e.dir>0).map(o=>(o.z-e.z)*e.dir-(e.l+(o.l||.6))/2));
 const viable=lanes.filter(x=>Math.abs(x-e.x)>1&&Math.abs(x-e.x)<=3.1&&laneClear(e,x,actors,p)).map(x=>({x,gap:ahead(x)})).filter(v=>v.gap>gap+3).sort((a,b)=>b.gap-a.gap);
 return viable[0]?.x??null;
}
export function laneStep(x,target,dt){return x+Math.sign(target-x)*Math.min(Math.abs(target-x),1.4*dt);}
