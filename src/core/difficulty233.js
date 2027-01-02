import {DIFFICULTIES} from '../data/missions.js';
// Use the existing unlocked ride thresholds, not a new progression scale.
// Recompute when the player opens setup so old saves and newly earned levels
// are honored without changing any saved progress.
export function unlockedDifficulty233(data){
 const rides=Math.max(0,Math.floor(Number(data?.stats?.rides)||0));
 return DIFFICULTIES.reduce((best,d)=>rides>=d.unlockRides?d.id:best,0);
}
export function difficultyAllowed233(data,id){
 return Number.isInteger(id)&&id>=0&&id<=unlockedDifficulty233(data)&&!!DIFFICULTIES[id];
}
export function selectDifficulty233(data,requested){
 return difficultyAllowed233(data,requested)?requested:unlockedDifficulty233(data);
}
