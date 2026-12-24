// Arcade balancing, not real vehicle specifications. Turbo is a hold-to-boost control.
export const TURBO_SPEED=1.25;
export const TURBO_ACCEL=1.30;
export const TURBO_DRAIN=2.6;
export const TURBO_RESERVE=10;
export function turboAvailable({battery,live=true,rough=false,speed=0,brake=false,reverse=false}){
 return live&&battery>TURBO_RESERVE&&!rough&&speed>=0&&!brake&&!reverse;
}
export function driveBoost({requested=false,battery,live=true,rough=false,speed=0,brake=false,reverse=false,normalMax=0,normalAccel=0,turboRatio=TURBO_SPEED}){
 const active=!!requested&&turboAvailable({battery,live,rough,speed,brake,reverse});
 return {active,max:battery>0?Math.min(rough?9:Infinity,normalMax*(active?turboRatio:1)):0,accel:normalAccel*(active?TURBO_ACCEL:1),drain:active?TURBO_DRAIN:1};
}
