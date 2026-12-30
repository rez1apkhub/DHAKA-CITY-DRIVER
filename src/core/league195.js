// A new Game Day starts only through the existing active-play clock.
// Local passenger drop-offs are the sole source of challenge progress; no shop,
// waiting, fleet, side job, photo-mode or wall-clock income is introduced.
import {byId} from '../data/locations.js';
const count=(v,max=1000000)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const valid=id=>typeof id==='string'&&Object.hasOwn(byId,id);
export const goals195=Object.freeze([{key:'rides',label:'Complete local passenger rides',target:4},{key:'clean',label:'Earn safe, satisfied fares',target:3},{key:'districts',label:'Visit different drop-off areas',target:3}]);
export function blankLeague195(day=1){return {day:Math.max(1,count(day)),rides:0,clean:0,districts:[],claimed:false,medals:0,xp:0};}
export function normalizeLeague195(raw,day){
 const s=blankLeague195(day);s.medals=count(raw?.medals);s.xp=s.medals*60;
 if(raw?.day===s.day){s.rides=count(raw.rides);s.clean=count(raw.clean,s.rides);s.districts=[...new Set(Array.isArray(raw.districts)?raw.districts.filter(valid):[])].slice(0,s.rides);s.claimed=!!raw.claimed;}
 return s;
}
export function leagueProgress195(data){const s=normalizeLeague195(data.league195,data.business160?.day??1);return {...s,goals:goals195.map(g=>({...g,value:g.key==='districts'?s.districts.length:s[g.key]})),rank:s.medals>=20?'Dhaka Legend':s.medals>=10?'City Elite':s.medals>=3?'Road Professional':'Rookie'};}
export function recordLeague195(data,{amount,clean,destination}){
 const s=data.league195=normalizeLeague195(data.league195,data.business160?.day??1);
 if(!Number.isFinite(amount)||amount<=0)return false;
 s.rides=count(s.rides+1);if(clean)s.clean=count(s.clean+1,s.rides);
 if(valid(destination)&&!s.districts.includes(destination))s.districts.push(destination);
 if(s.claimed||s.rides<4||s.clean<3||s.districts.length<3)return false;
 s.claimed=true;s.medals++;s.xp=s.medals*60;data.career.xp+=60;return true;
}
