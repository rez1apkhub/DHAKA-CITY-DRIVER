// Fictional, arcade-only economy. Minor bumps cause wear, not wallet deductions.
export function collisionCost78(speed,kind='crash'){
 const s=Math.abs(Number(speed)||0);
 return {fine:s<8?0:Math.round(Math.min(30,8+(s-8)*.9)),damage:Math.max(.25,s*.7)};
}
export function poleCost78(speed){const s=Math.abs(Number(speed)||0);return s<5?0:Math.round(Math.min(28,10+s*.65));}
