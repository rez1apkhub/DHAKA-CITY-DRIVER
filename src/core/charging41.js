export const STATION_SPACING=240;
export const stationAt=z=>Math.round((z+30)/STATION_SPACING)*STATION_SPACING-30;
export const stationsNear=(z,span=360)=>{const a=[];for(let q=stationAt(z-span-STATION_SPACING/2);q<=z+span+STATION_SPACING/2;q+=STATION_SPACING)a.push(q);return a;};
export const chargingReady=(p,z)=>Math.abs(p.z-z)<=6&&Math.abs(p.x+7.4)<=1+(p.width||1.3)/2&&Math.abs(p.speed)<.7;
export const chargeQuote=(battery,target,wallet)=>{const start=Math.max(0,Math.min(100,battery)),end=Math.max(start,Math.min(100,target)),gain=Math.min(end-start,Math.max(0,Math.floor(wallet)));return {gain,cost:Math.ceil(gain),target:start+gain,seconds:gain*.3};};
export const canPickup=battery=>battery>10;

// V85: conservative in-game energy forecast at ordinary cruising speed.
// Turbo, detours and hills/traffic can increase the actual energy requirement.
export function tripCharge85(meters,energyFactor=1,occupied=true){
 const d=Math.max(0,Number(meters)||0),factor=Math.max(.25,Number(energyFactor)||1);
 return Math.ceil(d*.0105*factor*(occupied?1.35:1)*1.12);
}
export function tripFits85(battery,meters,factor=1,reserve=3){
 return Number.isFinite(battery)&&battery>=tripCharge85(meters,factor)+reserve;
}
export function chargerMode85({battery,distance=null,factor=1,requested=false}){
 // Allow an already occupied vehicle to finish a reachable nearby drop first.
 return requested||(battery<=10&&(distance==null||!tripFits85(battery,distance,factor,1)));
}
export function chooseTrip85(offers,battery,factor=1,random=Math.random){
 if(!offers.length)return null;
 const safe=offers.filter(o=>tripFits85(battery,o.distance,factor));
 const options=safe.length?safe:offers.slice().sort((a,b)=>a.distance-b.distance).slice(0,1);
 return options[Math.max(0,Math.min(options.length-1,Math.floor(random()*options.length)))];
}

// Keep the normalized saved energy value compatible with old saves, but
// select the physical service and presentation from the active vehicle.
export const isGas236=tier=>tier==='cng';
export const fuelLabels236=tier=>isGas236(tier)?{
 label:'CNG Gas',hud:'GAS',icon:'⛽',nav:'GAS',station:'CNG station',stationBn:'সিএনজি গ্যাস স্টেশন',action:'Refuel',ongoing:'Refuelling',complete:'Refuelling complete',low:'⚠ CNG gas low!',empty:'CNG gas depleted — engine stopped.',service:'Gas refill'
}:{label:'Battery',hud:'CHARGE',icon:'⚡',nav:'CHG',station:'Charger',stationBn:'চার্জিং স্টেশন',action:'Recharge',ongoing:'Charging',complete:'Charging complete',low:'⚠ Battery low!',empty:'Battery depleted — the motor cut out.',service:'Battery charge'};
export const consumption236=(tier,moving,dt,motorOn=true)=>isGas236(tier)?moving*.86+(motorOn?Math.max(0,dt)*.006:0):moving;
export const refillSeconds236=(tier,quote)=>isGas236(tier)?Math.max(2,quote.gain*.17):quote.seconds;
