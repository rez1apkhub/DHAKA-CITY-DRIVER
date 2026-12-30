import {DISTRICTS163} from './district163.js';
const ids=new Set(DISTRICTS163.map(d=>d.id));
const n=(v,max=1e8)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export const blankService189=()=>({completed:0,clean:0,streak:0,best:0,regulars:{},premiumRides:0});
export function normalizeService189(v){
 const s=blankService189();s.completed=n(v?.completed);s.clean=n(v?.clean,s.completed);s.streak=n(v?.streak,s.clean);s.best=Math.max(s.streak,n(v?.best,s.clean));s.premiumRides=n(v?.premiumRides,s.completed);
 for(const id of ids){const count=n(v?.regulars?.[id],s.clean);if(count)s.regulars[id]=count;}
 return s;
}
export function rank189(s,rep){
 if(s.clean>=35&&rep>=90)return 'City favourite';
 if(s.clean>=15&&rep>=85)return 'Preferred driver';
 if(s.clean>=5&&rep>=80)return 'Trusted driver';
 return 'Local driver';
}
// Regular customer offers require genuinely completed local rides in the area.
export function regularOffer189(s,rep,origin,fair,roll){
 const eligible=ids.has(origin)&&rep>=80&&s.clean>=5&&(s.regulars[origin]??0)>=2;
 const premium=eligible&&roll>=0&&roll<.42?Math.min(25,Math.max(0,Math.round(fair*.08/5)*5)):0;
 return {regular:premium>0,fair:fair+premium,premium};
}
export function recordService189(s,{origin,sat,collisions,violations,regular=false}){
 s.completed=n(s.completed+1);
 const safe=Number.isFinite(sat)&&sat>=85&&collisions===0&&violations===0;
 if(safe){s.clean=n(s.clean+1,s.completed);s.streak=n(s.streak+1,s.clean);s.best=Math.max(s.best,s.streak);if(ids.has(origin))s.regulars[origin]=n((s.regulars[origin]??0)+1,s.clean);}
 else s.streak=0;
 if(regular)s.premiumRides=n(s.premiumRides+1,s.completed);
 return safe;
}
