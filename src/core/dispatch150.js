// Original fictional commercial contracts on the existing playable Dhaka routes.
// Terminal-transfer names are destinations in the game's scaled city, not real navigation.
export const DISPATCH150=Object.freeze([
 {id:'dispatch-wholesale',title:'Wholesale Express',bn:'পাইকারি পণ্য ডেলিভারি',icon:'🚚',from:'karwan-bazar',to:'farmgate',meters:620,reward:1050,diff:1,tod:.39,weather:0,passenger:false,xp:0,rep:0,tiers:[]},
 {id:'dispatch-rail',title:'Railway Transfer',bn:'রেলস্টেশন সংযোগ যাত্রা',icon:'🚆',from:'shahbag',to:'motijheel',meters:540,reward:1200,diff:1,tod:.53,weather:0,passenger:true,xp:90,rep:20,tiers:[]},
 {id:'dispatch-vip',title:'VIP Business Ride',bn:'ভিআইপি যাত্রী পরিবহন',icon:'💼',from:'banani',to:'gulshan-1',meters:720,reward:1650,diff:2,tod:.46,weather:0,passenger:true,xp:250,rep:55,tiers:['premium','cng','car']},
 {id:'dispatch-airport',title:'Airport Transfer',bn:'বিমানবন্দর সংযোগ যাত্রা',icon:'✈️',from:'mohakhali',to:'uttara',meters:940,reward:2000,diff:2,tod:.66,weather:0,passenger:true,xp:500,rep:40,tiers:['premium','cng','car']}
]);
export const DISPATCH_MILESTONES150=Object.freeze([{count:3,bonus:250},{count:8,bonus:650},{count:15,bonus:1300}]);
export function dispatchLock150(q,d){
 if(!q)return 'Unknown contract';
 if((d.career?.xp??0)<q.xp)return q.xp+' Career XP required';
 if((d.stats?.reputation??0)<q.rep)return 'Reputation '+q.rep+' required';
 if(q.tiers.length&&!q.tiers.includes(d.career?.active))return 'Select upgraded rickshaw, CNG or car';
 return '';
}
export function dispatchState150(d){
 const x=d.dispatch150??{};
 return {done:Math.max(0,Math.floor(Number(x.done)||0)),earned:Math.max(0,Number(x.earned)||0),claimed:Math.max(0,Math.min(DISPATCH_MILESTONES150.length,Math.floor(Number(x.claimed)||0)))};
}
export function progressDispatch150(d,payout){
 const s=dispatchState150(d);if(!Number.isFinite(payout)||payout<=0)return {...s,bonus:0};
 s.done++;s.earned+=payout;let bonus=0;
 while(s.claimed<DISPATCH_MILESTONES150.length&&s.done>=DISPATCH_MILESTONES150[s.claimed].count)bonus+=DISPATCH_MILESTONES150[s.claimed++].bonus;
 d.dispatch150=s;return {...s,bonus};
}
