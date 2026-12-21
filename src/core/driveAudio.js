// Short street calls, never a bargaining line. Each profile has a distinct cadence.
export const callProfiles=[
 {line:'এই মামা, যাবা?',rate:1.05,pitch:1.16},
 {line:'এই মামা, যাবেন?',rate:.99,pitch:1.03},
 {line:'এই মামা! যাবা?',rate:1.13,pitch:1.24},
 {line:'মামা, যাবেন?',rate:.93,pitch:1.10},
 {line:'এই মামা, যাবেন?',rate:1.08,pitch:.96}
];
export function callProfile(index,distance){const p=callProfiles[((index%callProfiles.length)+callProfiles.length)%callProfiles.length];const far=Math.max(0,Math.min(1,distance/18));return {...p,rate:p.rate+far*.025,pitch:p.pitch+far*.06,volume:1-far*.18};}
// Prefer a local Bengali language match; never pronounce Bengali using an unrelated voice.
export function bengaliVoice69(voices,index=0){
 const bn=voices.filter(v=>/^bn(?:[-_]|$)/i.test(v.lang));
 const native=bn.filter(v=>/^bn[-_]bd$/i.test(v.lang));
 const pool=native.length?native:bn;
 return pool.length?pool[((index%pool.length)+pool.length)%pool.length]:null;
}
// Original 16-step electronic driving groove; no sampled or borrowed soundtrack.
export function musicStep(step){const s=step%16, bar=Math.floor(step/16)%4;return {kick:s%4===0,snare:s%8===4,hat:s%2===0,bass:s%2===0?[55,65.406,49,73.416][bar]*(s===10?2:1):0,lead:[2,7,11,14].includes(s)?[220,261.626,293.665,196][(bar+Math.floor(s/4))%4]:0};}
