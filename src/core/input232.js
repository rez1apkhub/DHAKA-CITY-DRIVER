// Real event-time digital input timeline. Preserve short taps and reversals
// between renders without replaying a whole frame at the newest key state.
export class InputTimeline232{
 constructor(){this.clear();}
 clear(now=null){this.events=[];this.last=now;this.value=0;this.live=0;this.parts=[];this.pressAt=null;}
 change(value,at){
  if(value===this.live)return;
  // An explicit opposite press cancels any pending minimum-tap release.
  this.events=this.events.filter(e=>e.at<=at);
  let when=at;
  if(value===0&&this.live!==0&&this.pressAt!==null)when=Math.max(at,this.pressAt+20);
  else if(value!==0)this.pressAt=at;
  this.live=value;this.events.push({value,at:when});
  if(this.events.length>128){const e=this.events.shift();this.value=e.value;}
 }
 frame(total,now){
  if(!(total>0))return;
  const start=Math.max(this.last??now-total*1000,now-Math.max(250,total*1000)),span=Math.max(1,now-start),scale=total/span;
  let t=start,v=this.value;const parts=[];
  const push=(u,seconds)=>{if(seconds>1e-8){const q=parts.at(-1);if(q?.value===u)q.dt+=seconds;else parts.push({value:u,dt:seconds});}};
  const remaining=[];
  for(const e of this.events){
   if(e.at>now){remaining.push(e);continue;}
   const when=Math.max(t,Math.min(now,e.at));push(v,(when-t)*scale);t=when;v=e.value;
  }
  push(v,(now-t)*scale);
  this.value=v;this.last=now;this.events=remaining;this.parts=parts;
 }
 take(dt){
  const out=[];let left=dt;
  while(left>1e-8&&this.parts.length){const p=this.parts[0],q=Math.min(left,p.dt);if(q>0)out.push({value:p.value,dt:q});left-=q;p.dt-=q;if(p.dt<1e-8)this.parts.shift();}
  if(left>1e-8)out.push({value:this.live,dt:left});
  return out;
 }
}
