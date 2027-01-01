export const mobileFrame96=(requested,mobile,scale=1,quality)=>Math.min(requested,mobile?(quality&&quality!=='ultra'?30:scale<.84?30:60):120);
export const crowdRange96=(mobile,scale=1)=>mobile?(scale<.32?40:scale<.48?52:scale<.60?66:scale<.84?85:135):(scale<.48?85:scale<.60?135:248);
export const facadeRange96=(quality,mobile,scale=1)=>{const n={low:42,medium:68,high:100,ultra:135}[quality]??68;return mobile?Math.min(n,scale<.32?18:scale<.48?23:scale<.60?28:scale<.84?34:50):n;};
export const trafficTarget96=(target,mobile)=>mobile?Math.min(target,24):target;
export const trafficDraw96=(distance,mobile,scale=1)=>distance<(mobile&&scale<.32?95:scale<.48?105:scale<.60?105:mobile?(scale<.84?115:170):Infinity);
