import {BYPASS_X} from './roadDimensions161.js';
import {MAIN_LIMIT,BYPASS_HALF,LOCAL_HALF} from './roadDimensions161.js';
import {localX65} from './roadplay.js';
export const parkedAtCurb = p => (p.parked243||(Math.abs(p.x) >= 7.65 && Math.abs(p.x) <= MAIN_LIMIT)||(Math.abs(p.x-BYPASS_X)>=3.05&&Math.abs(p.x-BYPASS_X)<=BYPASS_HALF)||(Number.isFinite(p.z)&&Math.abs(p.x-localX65(p.z))>=2.9&&Math.abs(p.x-localX65(p.z))<=LOCAL_HALF)) && Math.abs(p.speed)<0.65;
export const trafficLane = x => x === -7.5 ? -4.5 : x;
export const dialogueLine = (kind, fare, variant=0) => {
 const lines={ask:[`এই মামা, ${fare} যাবা?`,`ভাই, ${fare} যাবেন?`,`মামা, ${fare} যেতে হবে, যাবেন?`],quote:[`হ্যাঁ মামা, ${fare} টাকা লাগবে।`,`যাব ভাই, ভাড়া ${fare} টাকা।`],raise:[`রাস্তায় জ্যাম আছে, ${fare} টাকা দেন।`,`এত কমে হবে না ভাই, ${fare} দেন।`],counter:[`বেশি হয়ে যায়, ${fare} টাকা দিব।`,`ভাই, ${fare} হলে চলেন।`,`আরেকটু কমান, ${fare} দিতে পারি।`],accept:['আচ্ছা ভাই, চলেন।','ঠিক আছে মামা।'],board:['আচ্ছা মামা, উঠেন।','ঠিক আছে ভাই, উঠে বসেন।']};
 const a=lines[kind];return a[Math.abs(variant)%a.length];
};
