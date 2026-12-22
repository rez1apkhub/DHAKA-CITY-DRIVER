// Arcade repair quote: no payment until service is complete.
export function repairQuote80(condition,wallet,requested=100){
 if(![condition,wallet,requested].every(Number.isFinite)||condition<0||condition>=100||wallet<0||requested<=0)return null;
 const gain=Math.min(100-condition,requested);
 const cost=Math.ceil(gain*3-1e-8);
 if(cost<=0||cost>wallet)return null;
 return {start:condition,gain,target:Math.min(100,condition+gain),cost,seconds:3+gain*.16};
}
