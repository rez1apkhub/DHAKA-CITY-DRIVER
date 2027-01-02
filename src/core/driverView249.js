// Horizontal visibility is the design target, rather than a fixed vertical
// FOV which becomes a narrow tunnel on a portrait phone.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function driverFov249(aspect){
 const a=Number.isFinite(aspect)&&aspect>0?aspect:1;
 const horizontal=a<1?70+22*smooth((a-.60)/.40):92+34*smooth((a-1)/.65);
 return clamp(Math.atan(Math.tan(horizontal*Math.PI/360)/a)*360/Math.PI,48,108);
}
// Image-plane coordinates: leave room for the HUD above and controls below,
// and keep the complete mirror inside the viewport even on tall screens.
export function mirrorLayout249(aspect,side){
 const a=Math.max(.25,aspect||1),portrait=a<1,ratio=144/88;
 const width=portrait?.45:Math.min(.29,.27*ratio/a);
 return {x:side*(portrait?.755:.825),y:portrait?-.16:-.09,width,height:width*a/ratio};
}
export function mirrorInterval249({mobile=false,scale=1,quality='high',pressure=0}={}){
 return pressure||scale<.82||quality==='low'?.22:mobile?.15:.12;
}
