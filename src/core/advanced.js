// Pure gameplay rules, shared by the simulation and tests.
export const WEATHER = [
 {name:'Clear', grip:1, visibility:240, rain:0},
 {name:'Cloudy', grip:0.95, visibility:190, rain:0},
 {name:'Monsoon rain', grip:0.62, visibility:105, rain:1},
 {name:'Fog', grip:0.85, visibility:75, rain:0},
];
export const weatherAt = (seconds, offset=0) => WEATHER[(Math.floor(seconds/45)+offset)%WEATHER.length];
// Clear-by-default gameplay; historical weather table remains available for future explicit weather selection.
export const clearWeather92=()=>WEATHER[0];
export const repairCost = condition => Math.ceil((100-condition)*3);
export const wear = (condition, impact) => Math.max(0, condition-Math.max(0,impact));
export const conditionFactor = condition => 0.45+0.55*condition/100;
export const driverRank = s => s.perfect>=15 && s.earned>=10000 ? 'Master driver' : s.rides>=20 && s.perfect>=5 ? 'Professional' : s.rides>=10 ? 'Experienced' : s.rides>=3 ? 'Regular' : 'New driver';
