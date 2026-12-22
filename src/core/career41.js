export const VEHICLES=[{id:'rickshaw',name:'Electric rickshaw',cost:0,xp:0,speed:70},{id:'premium',name:'Upgraded e-rickshaw',cost:3500,xp:500,speed:90},{id:'cng',name:'CNG auto-rickshaw',cost:9500,xp:1500,speed:110},{id:'car',name:'Private car · Ride-hailing',cost:32000,xp:3000,speed:130}];
export const careerXP=(sat,collisions,violations)=>Math.max(10,Math.round(35+sat*.35-collisions*12-violations*8));
export const vehicleTier=id=>VEHICLES.find(v=>v.id===id)||VEHICLES[0];
export function buyVehicle(d,id){const v=vehicleTier(id);if(v.id!==id)return false;if(d.career.owned.includes(id)){d.career.active=id;return true;}if((d.recovery84?.debt??0)>0||d.wallet<v.cost||d.career.xp<v.xp)return false;d.wallet-=v.cost;d.career.owned.push(id);d.career.active=id;return true;}
