// Rain density is cosmetic. Physics, road wetness, visibility and weather
// transitions use the original simulation regardless of the graphics budget.
export function rainCount184(total,mobile,mode){
 return Math.max(0,Math.min(total,Math.floor(total*(mobile?(mode===2?.55:mode===1?.78:1):1))));
}
// Soft falloff instead of bright rings; no added point lights.
export function lampPool183(c,w,h,peak=.58){
 const gr=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
 for(const [at,a] of [[0,peak],[.22,peak*.81],[.48,peak*.39],[.76,peak*.09],[1,0]])gr.addColorStop(at,'rgba(255,224,173,'+a+')');
 c.fillStyle=gr;c.fillRect(0,0,w,h);
}
