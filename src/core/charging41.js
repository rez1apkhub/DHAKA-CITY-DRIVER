export const STATION_SPACING=360;
export const stationAt=z=>Math.round((z+30)/STATION_SPACING)*STATION_SPACING-30;
export const stationsNear=(z,span=360)=>{const a=[];for(let q=stationAt(z-span-STATION_SPACING/2);q<=z+span+STATION_SPACING/2;q+=STATION_SPACING)a.push(q);return a;};
export const chargingReady=(p,z)=>Math.abs(p.z-z)<=6&&Math.abs(p.x+7.4)<=1+(p.width||1.3)/2&&Math.abs(p.speed)<.7;
export const chargeQuote=(battery,target,wallet)=>{const start=Math.max(0,Math.min(100,battery)),end=Math.max(start,Math.min(100,target)),gain=Math.min(end-start,Math.max(0,Math.floor(wallet)));return {gain,cost:Math.ceil(gain),target:start+gain,seconds:gain*.3};};
export const canPickup=battery=>battery>10;
