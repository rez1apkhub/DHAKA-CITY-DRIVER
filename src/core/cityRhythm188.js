import {districtAt163} from './district163.js';
const make=(id,label,bn,flow,pace,request)=>Object.freeze({id,label,bn,flow,pace,request});
const E=Object.freeze({
 quiet:make('quiet','Quiet night','শান্ত রাত',.78,1,'night'),
 morning:make('morning','Morning commute','সকালের অফিস সময়',1,.90,'commute'),
 market:make('market','Market rush','বাজারের ব্যস্ত সময়',1,.83,'market'),
 afternoon:make('afternoon','Afternoon trips','বিকেলের যাত্রা',.94,.97,'family'),
 evening:make('evening','Evening commute','সন্ধ্যার অফিস ছুটি',1,.88,'commute'),
 normal:make('normal','City movement','শহরের স্বাভাবিক চলাচল',.94,1,'general')
});
export function cityRhythm188(z,tod=.5){
 const t=Number.isFinite(tod)?((tod%1)+1)%1:.5,p=districtAt163(z).profile;
 if(t<.22||t>=.86)return E.quiet;
 if((p==='market'||p==='heritage')&&t>=.38&&t<.74)return E.market;
 if(t>=.28&&t<.42)return E.morning;
 if(t>=.66&&t<.80)return E.evening;
 if(t>=.49&&t<.66)return E.afternoon;
 return E.normal;
}
export function rhythmCap188(base,event){return Math.max(0,Math.min(base,Math.ceil(base*(event?.flow??1))));}
export function rhythmPace188(event,kind){return kind==='ambulance'||kind==='police'?1:(event?.pace??1);}
