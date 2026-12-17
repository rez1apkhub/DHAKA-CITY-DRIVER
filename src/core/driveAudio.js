export const callProfiles=[
 {line:'এই মামা! ... খালি যাবা?',rate:.91,pitch:1.05},
 {line:'এই যে ভাই! খালি যাবেন?',rate:1.02,pitch:1.17},
 {line:'এইই মামা! যাবা?',rate:1.12,pitch:1.13},
 {line:'বাবা, খালি যাবা?',rate:.86,pitch:.91},
 {line:'এই রিকশা! ... একটু দাঁড়াও!',rate:1.04,pitch:1.08}
];
export function callProfile(index,distance){const p=callProfiles[index%callProfiles.length];return {...p,volume:Math.max(.55,1-distance/45)};}
// Original 16-step electronic driving groove; no sampled or borrowed soundtrack.
export function musicStep(step){const s=step%16, bar=Math.floor(step/16)%4;return {kick:s%4===0,snare:s%8===4,hat:s%2===0,bass:s%2===0?[55,65.406,49,73.416][bar]*(s===10?2:1):0,lead:[2,7,11,14].includes(s)?[220,261.626,293.665,196][(bar+Math.floor(s/4))%4]:0};}
