export const parkedAtCurb = p => ((p.x >= -8.1 && p.x <= -7.65)||(p.x>=-33&&p.x<=-32.05)) && Math.abs(p.speed)<0.65;
export const trafficLane = x => x === -7.5 ? -4.5 : x;
export const dialogueLine = (kind, fare, variant=0) => {
 const lines={ask:[`এই মামা, ${fare} যাবা?`,`ভাই, ${fare} যাবেন?`,`মামা, ${fare} যেতে হবে, যাবেন?`],quote:[`হ্যাঁ মামা, ${fare} টাকা লাগবে।`,`যাব ভাই, ভাড়া ${fare} টাকা।`],raise:[`রাস্তায় জ্যাম আছে, ${fare} টাকা দেন।`,`এত কমে হবে না ভাই, ${fare} দেন।`],counter:[`বেশি হয়ে যায়, ${fare} টাকা দিব।`,`ভাই, ${fare} হলে চলেন।`,`আরেকটু কমান, ${fare} দিতে পারি।`],accept:['আচ্ছা ভাই, চলেন।','ঠিক আছে মামা।'],board:['আচ্ছা মামা, উঠেন।','ঠিক আছে ভাই, উঠে বসেন।']};
 const a=lines[kind];return a[Math.abs(variant)%a.length];
};
