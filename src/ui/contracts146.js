import {eventSession200,eventLock200,eventLegs200,reward200,eventConfig200} from '../core/event200.js';
import {gameDayCard160} from './fleet160.js';
import {extraLock156} from '../core/business160.js';
import {QUICK_JOBS142,CITY_EVENTS144,fareMultiplier143,extraReward156} from '../core/career146.js';
import {DISPATCH150,DISPATCH_MILESTONES150,dispatchLock150,dispatchState150} from '../core/dispatch150.js';
import {vehicleTier} from '../core/career41.js';
import {byId} from '../data/locations.js';
import {esc,fmtMoney} from '../core/util.js';
export function contractsScreen146({d,p={}}){
 const tab=p.tab==='dispatch'?'dispatch':p.tab==='events'?'events':'quick';
 const event=tab==='events',dispatch=tab==='dispatch',jobs=dispatch?DISPATCH150:event?CITY_EVENTS144:QUICK_JOBS142;
 const m=fareMultiplier143(d.career?.active,d.upgrades),ds=dispatchState150(d);
 const tabs=[['quick','Quick Jobs'],['events','City Events'],['dispatch','Dispatch']].map(([k,name])=>`<button class="btn ${tab===k?'green':'alt'}" data-go="contracts142" data-p='{"tab":"${k}"}'>${name}</button>`).join('');
 const cards=jobs.map(j=>{
  const active=eventSession200(d),locked=(event?eventLock200(d,j.id):active?'Finish the active City Event first':extraLock156(d))||(dispatch?dispatchLock150(j,d):''),passenger=dispatch&&j.passenger;const shown=event?eventConfig200({...j,event144:true,baseReward200:j.reward},d):j;
  return `<article class="contract-card142 ${j.weather===2?'rain144':j.tod<.15?'night144':''} ${locked?'locked150':''}">
    <div class="contract-art142"><span>${j.icon}</span><div><small>${dispatch?(passenger?'Passenger dispatch':'Commercial cargo'):event?'City event · Ride '+(shown.eventLeg200??1)+'/'+eventLegs200(j.id).length:'Local delivery'} · ${shown.meters} m</small><b>${esc(d.settings.language==='bn'?j.bn:j.title)}</b><small>${esc(byId[shown.from].name)} → ${esc(byId[shown.to].name)}</small></div><strong>${fmtMoney(event?shown.reward:reward200(j,d))}</strong></div>
    <div class="contract-meta142"><span>${j.weather===2?'Monsoon rain':j.tod<.15?'Night':j.tod<.4?'Morning':'Daytime'}</span><span>No collision · No red light fine${passenger?' · 85% satisfaction':''}</span></div>
    <button class="btn ${locked?'alt':'green'}" data-act="startContract142" data-v="${j.id}" ${locked?'disabled':''}>${locked?'🔒 '+esc(locked):event&&active?.id===j.id?'▶ Continue event':passenger?'▶ Start passenger trip':'▶ Start delivery / কাজ শুরু'}</button>
  </article>`;
 }).join('');
 const milestones=DISPATCH_MILESTONES150.map((g,i)=>`<div class="${ds.claimed>i?'claimed144':''}"><small>${g.count} jobs</small><b>${ds.claimed>i?'✓ ':''}${fmtMoney(g.bonus)}</b></div>`).join('');
 return `<section class="screen panel contracts-screen142"><header class="bar-top"><button class="back" data-go="menu">←</button><h2>${dispatch?'Commercial Dispatch':event?'City Events / সিটি ইভেন্ট':'Quick Jobs / দ্রুত আয়'}</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header>
 <div class="scroll"><div class="contract-tabs142">${tabs}</div>
 <div class="contract-summary142"><div><small>Current vehicle</small><b>${esc(vehicleTier(d.career?.active).name)}</b></div><div><small>Local fare multiplier</small><b>×${m.toFixed(2)}</b></div><div><small>${dispatch?'Dispatches':'Deliveries'}</small><b>${dispatch?ds.done:d.contracts142?.done??0}</b></div></div>
 ${dispatch?`<div class="card daily-goal144"><b>Dispatch business progress</b><small>${d.career?.xp??0} Career XP · Reputation ${d.stats?.reputation??0} · Lifetime gross ${fmtMoney(ds.earned)}</small><div class="battbar"><i style="width:${Math.min(100,ds.done/15*100)}%"></i></div><div class="goal-rewards144">${milestones}</div></div>`:''}
 ${gameDayCard160(d)}${event&&eventSession200(d)?'<button class="btn alt" data-act="cancelEvent200">Abandon remaining event rides</button>':""}${cards}<p class="note">Extra jobs share a 3-start Game Day limit. Complete 5 local passenger rides first. Each City Event unlocks 2–3 consecutive rides with no cooldown between legs; finish the session for a bonus. Cooldown applies between sessions.</p>
 <p class="note">Drive to the red destination marker and stop safely. Payment only after completing all objectives. No negotiation required.${dispatch?' Terminal transfers use existing simulated city checkpoints.':''}</p></div></section>`;
}
