export const EXIT_SECONDS=1.6;
export const DROPOFF_ZONE=Object.freeze({left:-8.8,right:-5.5,halfLength:6});
export function dropoffReady(p,target,braking=false){
 const {left,right,halfLength}=DROPOFF_ZONE;
 const halfW=(p.width||1.3)/2,halfL=(p.length||2.6)/2;
 const contact=p.x+halfW>=left&&p.x-halfW<=right&&Math.abs(p.z-target)<=halfLength+halfL;
 return contact&&(Math.abs(p.speed)<=.7||braking&&Math.abs(p.speed)<=12);
}
export function ridePayment(fare,sat,collisions,violations,elapsed,expected){
 fare=Math.max(0,Math.round(fare||0));
 const safe=collisions===0&&violations===0;
 const rate=safe&&sat>=95&&elapsed<=expected? .15:safe&&sat>=85? .10:safe&&sat>=75? .05:0;
 const tip=Math.round(fare*rate);
 return {fare,tip,total:fare+tip};
}
export function exitProgress(seconds){return Math.max(0,Math.min(1,seconds/EXIT_SECONDS));}
export function journeyNotice(z,target,flags,direction=-1){if((z-target)*direction>9&&!flags.passed){flags.passed=true;return 'আরে মামা, কই যান! এখানে নামায় দেন।';}if(Math.abs(z-target)<35&&!flags.near){flags.near=true;return 'মামা, সামনে নামায় দিয়েন।';}return null;}
