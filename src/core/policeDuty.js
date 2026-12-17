export const DUTY_TIMES=[25,85,135];
export function clearanceReady(vehicles,peds,stop=-11){return !vehicles.some(v=>v.crossed&&v.s-v.l/2<8)&&!peds.some(p=>p.state==='cross'||p.state==='jay'&&p.u<6.4);}
export function emergencyResult(seconds,crashed=false){return crashed||seconds>35?{success:false,pay:0,points:-10}:{success:true,pay:seconds<=20?150:80,points:15};}
export function dutyBonus(s){return (s.emergencySaved||0)*15-(s.emergencyFailed||0)*10;}
