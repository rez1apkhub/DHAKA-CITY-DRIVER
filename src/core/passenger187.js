// Contextual local requests, using the existing single boarding model and fare system.
const make=(id,label,bn,trait,note,offer,max,comfort,grace)=>Object.freeze({id,label,bn,trait,note,offer,max,comfort,grace});
export const PROFILES187=Object.freeze({
 student:make('student','Student','শিক্ষার্থী','normal','কম বাজেট; সঠিক ভাড়া পছন্দ করেন।',.72,1.06,1,1.8),
 commuter:make('commuter','Office commuter','অফিসযাত্রী','hurry','নিরাপদ ও সময়মতো পৌঁছাতে চান।',.84,1.18,1,1.65),
 shopper:make('shopper','Market shopper','বাজারের যাত্রী','normal','মালপত্র আছে; ধীরে চালান।',.78,1.13,1.25,1.9),
 family:make('family','Family passenger','পরিবারের যাত্রী','family','আরামদায়ক চালনা চান।',.84,1.18,1.45,2),
 elder:make('elder','Elderly passenger','বয়স্ক যাত্রী','gentle','হঠাৎ ব্রেক ও ঝাঁকুনি এড়িয়ে চলুন।',.80,1.15,1.6,2.1),
 evening:make('evening','Evening traveller','সন্ধ্যার যাত্রী','normal','নিরাপদে গন্তব্যে পৌঁছে দিন।',.82,1.16,1.12,1.9),
 vip:make('vip','VIP passenger','ভিআইপি যাত্রী','gentle','পরিচ্ছন্ন, ভালো অবস্থার গাড়ি এবং আরামদায়ক যাত্রা চান।',.95,1.35,1.3,1.75),
 medical:make('medical','Hospital passenger','হাসপাতালের যাত্রী','gentle','ঝাঁকুনি, হঠাৎ ব্রেক ও ধাক্কা এড়িয়ে চলুন।',.88,1.22,1.6,1.9),
 urgent:make('urgent','Urgent passenger','জরুরি যাত্রী','hurry','দ্রুত ও নিরাপদে পৌঁছাতে চান।',.9,1.28,1,1.35),
 general:make('general','Local passenger','স্থানীয় যাত্রী','normal','সাধারণ স্থানীয় ভাড়া।',.78,1.15,1,1.8)
});
const groups={commute:['commuter','commuter','student','elder','urgent','vip','general'],market:['shopper','shopper','family','elder','student'],family:['family','student','shopper','elder','medical','general'],night:['evening','commuter','elder','general'],general:['student','commuter','shopper','family','elder','medical','vip','urgent','general']};
export function selectProfile187(context='general',roll=Math.random()){
 const list=groups[context]??groups.general,r=Number.isFinite(roll)?Math.max(0,Math.min(.999999,roll)):0;
 return PROFILES187[list[Math.floor(r*list.length)]];
}
export function applyProfile187(p,profile,fair=p.fair,jitter=.5){
 const r=Math.max(0,Math.min(1,Number.isFinite(jitter)?jitter:.5)),round=n=>Math.round(n/5)*5;
 fair=Math.max(20,Math.round(fair));const maxPay=Math.max(20,round(fair*(profile.max+.06*(r-.5))));
 return {...p,fair,trait:profile.trait,traitLabel:profile.bn,traitNote:profile.note,profile187:profile.id,offer:Math.min(maxPay,Math.max(20,round(fair*(profile.offer+.10*(r-.5))))),maxPay,patience:3};
}
export const profile187=id=>PROFILES187[id]??null;
export const comfortPenalty187=(id,base)=>Math.max(0,base)*(profile187(id)?.comfort??1);
export const tripGrace187=(id,trait)=>profile187(id)?.grace??(trait==='hurry'?1.35:1.8);
