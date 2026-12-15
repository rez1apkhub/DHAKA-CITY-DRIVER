export const EXIT_SECONDS=1.6;
export function dropoffReady(p,target){return p.x>=-8.05&&p.x<=-6&&Math.abs(p.z-target)<=2.5&&Math.abs(p.speed)<.35;}
export function exitProgress(seconds){return Math.max(0,Math.min(1,seconds/EXIT_SECONDS));}
export function journeyNotice(z,target,flags){if(z<target-7&&!flags.passed){flags.passed=true;return 'আরে মামা, কই যান! এখানে নামায় দেন।';}if(Math.abs(z-target)<35&&!flags.near){flags.near=true;return 'মামা, সামনে নামায় দিয়েন।';}return null;}
