// Rendering budget, independent of the game's fixed physics substeps.
export const FPS_LIMITS75=Object.freeze(['30','60','90','120']);
export function frameRate75(value){return FPS_LIMITS75.includes(String(value))?Number(value):60;}
export function resolution75({width,height,dpr=1,quality='medium',desktop=false,scale=1,maxTexture=4096}){
 const cap={low:1,medium:1.25,high:1.65,ultra:2}[quality]??1.25;
 const requested=desktop?cap:Math.min(Math.max(1,dpr),cap);
 const area=desktop?6_000_000:2_500_000;
 const safeWidth=Math.max(1,width),safeHeight=Math.max(1,height);
 const ratio=Math.min(requested*Math.max(.58,Math.min(1,scale)),Math.sqrt(area/(safeWidth*safeHeight)),maxTexture/safeWidth,maxTexture/safeHeight);
 return Math.max(.1,ratio);
}
export class FrameMeter75{
 constructor(){this.reset();}
 reset(){this.last=0;this.lastTick=0;this.fastest=Infinity;this.ticks=0;this.sum=0;this.frames=0;this.fps=0;}
 tick(now){if(this.lastTick){const dt=now-this.lastTick;if(dt>=3&&dt<=40)this.fastest=Math.min(this.fastest,dt);}this.lastTick=now;if(++this.ticks>=300){this.ticks=0;this.fastest=Infinity;}}
 budget(interval){return Math.max(interval,Math.min(1000/60,this.fastest));}
 frame(now){if(this.last&&now-this.last<250){this.sum+=now-this.last;this.frames++;}this.last=now;if(this.sum>=650&&this.frames){this.fps=Math.round(this.frames*1000/this.sum);this.sum=0;this.frames=0;return true;}return false;}
}

export function resolution89({width,height,dpr=1,quality='medium',desktop=false,scale=1,maxTexture=4096}){
 const cap=(desktop?{low:1,medium:1.5,high:1.85,ultra:2.2}:{low:1,medium:1.4,high:1.65,ultra:2})[quality]??1.4;
 const wanted=desktop?cap:Math.min(Math.max(1,dpr),cap),w=Math.max(1,width),h=Math.max(1,height);
 return Math.max(.1,Math.min(wanted*Math.max(.58,Math.min(1,scale)),Math.sqrt((desktop?7_000_000:2_800_000)/(w*h)),maxTexture/w,maxTexture/h));
}
