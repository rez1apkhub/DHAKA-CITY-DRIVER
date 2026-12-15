export const calls=['এই খালি, যাবা?','এই মামা, যাবা?','এই রিকশা, দাঁড়াও!'];
export function canCall({distance,occupied,visible,used,last,now}) {return !occupied&&visible&&!used&&distance<=18&&now-last>=12;}
export function cashLabel(wallet){return '৳ '+Math.round(Number(wallet)||0).toLocaleString('en-BD');}
export function hornProfile(kind,distance){const f={bus:180,cng:490,car:350,truck:150,bike:550}[kind]||350;return {f,volume:.13*Math.max(0,1-distance/35),duration:kind==='bus'?.48:.22};}
