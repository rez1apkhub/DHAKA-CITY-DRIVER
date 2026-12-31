// V211: only sustained, unambiguous wrong-way travel can trigger a fictional
// traffic stop. Navigation and police now share the same lane convention.
import {lane211,laneMotion211} from './lanes211.js';
import {MAIN_LIMIT} from './roadDimensions161.js';
import {coordinatedPhase,nextJunction} from './trafficNetwork.js';
import {portal130} from './flyover130.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const lane201=lane211;
export function wrongWay201(before,p){const a=laneMotion211(before,p);return a?.wrong?a:null;}
export function policeState201(){return {distance:0,seconds:0,legal:0,uncertain:0,road:null,warning:false,roll:null,caught:0,cooldown:0,checkpoint:0};}
export function risk201(distance,caught=0){return distance<12?0:clamp((distance-12)/110,0,.7)+Math.min(.12,caught*.03);}
function resetEpisode(s){s.distance=0;s.seconds=0;s.legal=0;s.uncertain=0;s.road=null;s.warning=false;s.roll=null;s.checkpoint=0;}
export function policeStep201(s,before,p,dt,random=Math.random,red=false,canStop=()=>true){
 s.cooldown=Math.max(0,s.cooldown-dt);
 if(s.cooldown>0)return null;
 const motion=laneMotion211(before,p);
 if(motion?.wrong){
  if(s.road&&s.road!==motion.road)resetEpisode(s);
  s.road=motion.road;s.legal=0;s.uncertain=0;s.seconds+=dt;s.distance+=motion.distance;
  if(s.roll===null)s.roll=clamp(random(),0,1);
  s.warning=s.distance>=6&&s.seconds>=.55;
  // No artificial distance bonus at red lights: a short crossing or steering
  // correction cannot instantly become a full wrong-way episode.
  const risk=Math.min(.84,risk201(s.distance,s.caught)+Math.min(.32,s.checkpoint*.10));
  if(s.distance>=18&&s.seconds>=2.25&&s.roll<risk&&canStop(motion)){
   s.caught++;const caught=s.caught;resetEpisode(s);s.cooldown=12;
   return {...motion,fine:Math.min(45,25+(caught-1)*5),caught};
  }
  if(s.distance>=32*(s.checkpoint+1)){s.checkpoint++;s.roll=clamp(random(),0,1);}
 }else if(motion&&!motion.wrong){
  // Clear the warning on legal travel; do not carry suspicion through a
  // completed turn or corrected lane change.
  s.warning=false;s.legal+=motion.distance;s.seconds=0;
  if(s.legal>=7||s.road!==motion.road)resetEpisode(s);
 }else{
  // Neither reversing, stopped queues, sideways manoeuvres, roundabouts,
  // service entrances nor flyover ramps count toward an offence.
  s.warning=false;
  if(Math.abs(p.z-before.z)+Math.abs(p.x-before.x)>.012){s.uncertain+=dt;if(s.uncertain>=1.2)resetEpisode(s);}
 }
 return null;
}
export function signalCross201(before,p,clock){
 if(before.flyover130||p.flyover130||p.speed<.5||Math.abs(Math.cos(p.yaw??0))<.72)return null;
 const dir=Math.sign(p.z-before.z);
 if(!dir||dir!==-Math.sign(Math.cos(p.yaw??0))||Math.abs(p.x-before.x)>Math.abs(p.z-before.z)*.65||Math.abs(p.x)>MAIN_LIMIT||Math.abs(before.x)>MAIN_LIMIT||Math.abs(p.x)<1||Math.abs(before.x)<1||Math.sign(before.x)!==Math.sign(p.x))return null;
 const j=nextJunction(before.z,dir),line=j-dir*(before.flyoverEnabled130&&portal130(j)?15.35:9.35);
 return (before.z-line)*dir<0&&(p.z-line)*dir>=0&&coordinatedPhase(clock,j)==='red'?{j,wrong:p.x*dir<0}:null;
}
export const legalYaw201=offset=>offset<0?0:Math.PI;
export function safePoliceStop211(p,actors,stop){
 // An officer cannot stop the player amid a queue or oncoming close traffic.
 // If no safe gap exists, the officer can wait for another opportunity.
 const radius=Math.max(10,Math.abs(p.speed)*1.5+4);
 return !actors.some(e=>e.type==='veh'&&!!e.flyover130===!!p.flyover130&&Math.abs(e.z-p.z)<radius+(e.l??2.6)/2&&Math.abs(e.x-p.x)<((e.w??1.5)+(p.width??1.3))/2+.75);
}
