import {JUNCTION_HALF,SHORTCUT_HALF,MAIN_LIMIT} from './roadDimensions161.js';
import {isShortcutConnector,shortcutZ} from './urban46.js';
// Deterministic junctions in the procedural corridor, not geographic Dhaka intersections.
export const junctionAt = z => { const n=Math.round((z+120)/180); return {z:n*180-120, four:Math.abs(n)%2===0}; };
export const branchOpen = (z,side,margin=0) => {const j=junctionAt(z);return (Math.abs(z-j.z)<JUNCTION_HALF+margin && (side<0||j.four)) || (side<0&&Math.abs(z-shortcutZ(z))<SHORTCUT_HALF+margin);};
export const lateralLimit=(z,side)=>branchOpen(z,side)?27:MAIN_LIMIT;
export function accelerate(speed,max,rate,dt){return Math.min(max,speed+rate*(1-Math.max(0,speed)/Math.max(max,.01)*.7)*dt);}
export function destinationPin(ahead){return {y:Math.max(20,Math.min(137,115-ahead)),offscreen:ahead>95||ahead< -22};}
