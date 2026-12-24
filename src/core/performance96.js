export const mobileFrame96=(requested,mobile,scale=1,quality)=>Math.min(requested,mobile?(quality&&quality!=='ultra'?30:scale<.84?30:60):120);
export const crowdRange96=(mobile,scale=1)=>mobile?(scale<.84?85:135):248;
export const facadeRange96=(quality,mobile,scale=1)=>{const n={low:42,medium:68,high:100,ultra:135}[quality]??68;return mobile?Math.min(n,scale<.84?34:50):n;};
export const trafficTarget96=(target,mobile)=>mobile?Math.min(target,24):target;
export const trafficDraw96=(distance,mobile,scale=1)=>!mobile||distance<(scale<.84?115:170);
