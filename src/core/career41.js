export const VEHICLES=[{id:'rickshaw',name:'Electric rickshaw',cost:0,xp:0,speed:82},{id:'premium',name:'Upgraded e-rickshaw',cost:5000,xp:500,speed:102},{id:'cng',name:'CNG auto-rickshaw',cost:15000,xp:1500,speed:110},{id:'car',name:'Private car · Ride-hailing',cost:50000,xp:3000,speed:130}];
export const careerXP=(sat,collisions,violations)=>Math.max(10,Math.round(35+sat*.35-collisions*12-violations*8));
export const vehicleTier=id=>VEHICLES.find(v=>v.id===id)||VEHICLES[0];
export function buyVehicle(d,id){const v=vehicleTier(id);if(v.id!==id)return false;if(d.career.owned.includes(id)){d.career.active=id;return true;}if(d.wallet<v.cost||d.career.xp<v.xp)return false;d.wallet-=v.cost;d.career.owned.push(id);d.career.active=id;return true;}
