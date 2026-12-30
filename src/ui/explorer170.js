import {passportCard191} from './progression192.js';
import {normalizeExplorer170,TOURS170,tourDestination170} from '../core/explorer170.js';
import {byId} from '../data/locations.js';
import {esc,fmtMoney} from '../core/util.js';
export function explorerScreen170({d}){
 const s=normalizeExplorer170(d.explorer170),bn=d.settings.language==='bn',complete=TOURS170.filter(t=>s.tours[t.id]===t.places.length).length;
 return `<section class="screen panel explorer170"><header class="bar-top"><button class="back" data-go="menu" aria-label="Back">←</button><h2>City Passport</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header><div class="scroll">
 <div class="passport-hero170"><small>DHAKA CITY DRIVER</small><h2>${bn?'ঢাকা আবিষ্কার করুন':'Explore your city'}</h2><div class="passport-summary170"><div><b>${s.stamps.length}<small>/25</small></b><span>District stamps</span></div><div><b>${complete}<small>/5</small></b><span>Tours</span></div><div><b>${(s.bestClean/1000).toFixed(2)}</b><span>Clean km best</span></div></div><div class="passport-progress170"><i style="width:${s.stamps.length/25*100}%"></i></div><p>Drive through each district to collect its stamp. Follow a tour or collect stamps during ordinary drives. New stamp milestones award limited, one-time career XP. Normal fares remain unchanged.</p></div>
 ${passportCard191(d)}
 ${TOURS170.map(t=>{const n=s.tours[t.id],next=tourDestination170(t.id,s);return `<article class="passport-tour170" style="--tour-accent:${t.color}"><div class="tour-heading170"><div><small>${esc(t.subtitle)} · ${t.id==='market'?'Monsoon':t.id==='leaf'?'Cloudy':t.id==='civic'?'Dusk':'Clear'}</small><h3>${esc(bn?t.bn:t.title)}</h3></div><strong>${n}/${t.places.length}</strong></div><div class="tour-path170">${t.places.map((id,i)=>`<div class="${i<n?'passed':''}"><i>${i<n?'✓':i===n?'●':'○'}</i><span>${esc(byId[id].name)}</span><small>${s.stamps.includes(id)?'STAMPED':''}</small></div>`).join('')}</div><button class="btn green" data-act="startTour170" data-v="${t.id}">${n===t.places.length?'Replay tour':n?'Continue tour':'Start tour'}${next?' · '+esc(next.place.name):''}</button></article>`;}).join('')}
 </div></section>`;
}
