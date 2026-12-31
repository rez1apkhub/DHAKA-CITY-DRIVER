import {speedLimit162} from './driving162.js';
import {roundLimit97} from './roadContact97.js';
import {junctionAt} from './junctions.js';
import {shortcutZ} from './urban46.js';
import {damageLimit196} from './urban196.js';
// Road geometry and vehicle/condition caps still apply, but steering no longer
// stacks three different automatic braking functions in a single simulation step.
export function driveEnvelope214(p,tier,effort,normalMax,condition){
 const round=roundLimit97(p),road=speedLimit162(p,tier,0),health=damageLimit196(condition);
 const u=Math.abs(effort),junction=Math.min(Math.abs(p.z-junctionAt(p.z).z),Math.abs(p.z-shortcutZ(p.z)));
 let turn=Infinity;
 // Small taps do not reduce speed. Deliberate sustained turns only limit
 // excessive speed; ordinary 20–30 km/h driving keeps its momentum.
 if(u>.58&&junction<22){
  const weight=Math.min(1,(u-.58)/.42)*(1-junction/22);
  const max=tier==='rickshaw'||tier==='premium'?9.72:normalMax;
  turn=max-weight*Math.max(0,max-(tier==='car'?9.5:8.5));
 }
 const cap=Math.min(normalMax,health,round,road,turn);
 return {cap,decel:cap===round?4.2:cap===health?4:cap===turn?2.0:cap===road?2.8:4};
}
