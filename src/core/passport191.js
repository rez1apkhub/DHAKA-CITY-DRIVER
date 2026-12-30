// One-time modest XP, never repeatable cash or fleet-day credit.
export const MILESTONES191=Object.freeze([{count:5,xp:25,title:'Neighbourhood explorer'},{count:15,xp:50,title:'Dhaka navigator'},{count:25,xp:100,title:'City ambassador'}].map(Object.freeze));
export const blankPassport191=()=>({claimed:[]});
export function normalizePassport191(v,stamps=0,legacy=false){
 const claimed=Array.isArray(v?.claimed)?v.claimed:[];
 return {claimed:MILESTONES191.filter(m=>claimed.includes(m.count)||legacy&&stamps>=m.count).map(m=>m.count)};
}
export function awardPassport191(d,found){
 if(!Array.isArray(found)||!found.some(e=>e?.kind==='stamp'))return [];
 const count=d.explorer170?.stamps?.length??0;d.passport191??=blankPassport191();
 const awards=MILESTONES191.filter(m=>count>=m.count&&!d.passport191.claimed.includes(m.count));
 for(const m of awards){d.passport191.claimed.push(m.count);d.career.xp+=m.xp;}
 return awards;
}
