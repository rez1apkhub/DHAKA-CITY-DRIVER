const profiles={rickshaw:{radius:1.75,response:8,accel:1,brake:1,bump:1},premium:{radius:1.85,response:8.5,accel:1.05,brake:1.07,bump:.8},cng:{radius:2.25,response:7,accel:1.12,brake:1.12,bump:.72},car:{radius:3.1,response:6,accel:1.28,brake:1.25,bump:.55}};
export const handling80=id=>profiles[id]||profiles.rickshaw;
export function cappedYaw80(rate,speed,id){const max=Math.abs(speed)/handling80(id).radius;return Math.max(-max,Math.min(max,rate));}
export function surfaceRide80(z,speed,rough,dt,previous=0,bump=1){
 const motion=Math.min(1,Math.abs(speed)/6),target=(Math.sin(z*2.2)*.009+Math.sin(z*5.7)*.004+(rough?Math.sin(z*3.4)*.045:0))*motion*bump;
 return previous+(target-previous)*(1-Math.exp(-Math.max(0,dt)*12));
}
