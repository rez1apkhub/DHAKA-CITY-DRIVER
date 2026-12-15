export function drivingReaction({speed,steer,braking,deceleration,nearPass=false}) {
  if (nearPass && speed>3) return 'overtake';
  if (braking && deceleration>3.5 && speed>3) return 'brake';
  if (speed>5 && Math.abs(steer)>.65) return 'rough';
  if (speed>10) return 'speed';
  return null;
}
export function impactReaction(rel,kind) { return rel>=7 || kind==='ped' ? 'accident' : 'collision'; }
export function reactionEvent(kind,now,last=-Infinity,occupied=true) {
  if (!occupied || !kind || now-last<(kind==='accident'?1:7)) return null;
  const accident=kind==='accident';
  return {kind, passenger:accident?'ও বাবারে! পড়ে গেলাম রে!':'মামা, সাবধানে চালান!', driver:accident?null:'আচ্ছা মামা, ঠিক আছে।', penalty:accident?0:kind==='collision'?0:kind==='overtake'?5:3, duration:accident?1.5:.65};
}
