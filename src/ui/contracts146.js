import {eventSession200,eventLock200,eventLegs200,reward200,eventConfig200,eventPackage231} from '../core/event200.js';
import {gameDayCard160} from './fleet160.js';
import {business160,extraLock156,EVENT_LIMIT231} from '../core/business160.js';
import {QUICK_JOBS142,CITY_EVENTS144,fareMultiplier143} from '../core/career146.js';
import {DISPATCH150,DISPATCH_MILESTONES150,dispatchLock150,dispatchState150} from '../core/dispatch150.js';
import {vehicleTier} from '../core/career41.js';
import {byId} from '../data/locations.js';
import {esc,fmtMoney} from '../core/util.js';
export function contractsScreen146({d,p={}}){
 const tab=p.tab==='dispatch'?'dispatch':p.tab==='events'?'events':'quick';
 const event=tab==='events',dispatch=tab==='dispatch',jobs=dispatch?DISPATCH150:event?CITY_EVENTS144:QUICK_JOBS142;
 const m=fareMultiplier143(d.career?.active,d.upgrades),ds=dispatchState150(d),business=business160(d);
 const tabs=[['quick','Quick Jobs'],['events','City Events'],['dispatch','Dispatch']].map(([k,name])=>`<button class="btn ${tab===k?'green':'alt'}" data-go="contracts142" data-p='{"tab":"${k}"}'>${name}</button>`).join('');
 const cards=jobs.map(j=>{
  const active=eventSession200(d),locked=(event?eventLock200(d,j.id):active?'Finish the active City Event first':extraLock156(d))||(dispatch?dispatchLock150(j,d):''),passenger=dispatch&&j.passenger;const shown=event?eventConfig200({...j,event144:true,baseReward200:j.reward},d):j;const pack=event?eventPackage231(j,d):null;
  return `<article class="contract-card142 ${j.weather===2?'rain144':j.tod<.15?'night144':''} ${locked?'locked150':''}">
    <div class="contract-art142"><span>${j.icon}</span><div><small>${dispatch?(passenger?'Passenger dispatch':'Commercial cargo'):event?'City event · Ride '+(shown.eventLeg200??1)+'/'+eventLegs200(j.id).length:'Local delivery'} · ${shown.meters} m</small><b>${esc(d.settings.language==='bn'?j.bn:j.title)}</b><small>${esc(byId[shown.from].name)} → ${esc(byId[shown.to].name)}</small></div><div class="contract-value231"><small>${event?'FULL PACKAGE':'REWARD'}</small><strong>${fmtMoney(event?pack.total:reward200(j,d))}</strong></div></div>
    ${event?'<div class="package-breakdown231"><span>Ride '+shown.eventLeg200+': <b>'+fmtMoney(shown.reward)+'</b></span><span>Finish bonus: <b>'+fmtMoney(pack.bonus)+'</b></span>'+(pack.next?'<span>Already earned: <b>'+fmtMoney(pack.earned)+'</b></span>':'')+'</div>':''}
    <div class="contract-meta142"><span>${j.weather===2?'Monsoon rain':j.tod<.15?'Night':j.tod<.4?'Morning':'Daytime'}</span><span>No collision · No traffic violation${passenger?' · 85% satisfaction':''}</span></div>
    <button class="btn ${locked?'alt':'green'}" data-act="startContract142" data-v="${j.id}" ${locked?'disabled':''}>${locked?'🔒 '+esc(locked):event&&active?.id===j.id?'▶ Continue event':passenger?'▶ Start passenger trip':'▶ Start delivery / কাজ শুরু'}</button>
  </article>`;
 }).join('');
 const milestones=DISPATCH_MILESTONES150.map((g,i)=>`<div class="${ds.claimed>i?'claimed144':''}"><small>${g.count} jobs</small><b>${ds.claimed>i?'✓ ':''}${fmtMoney(g.bonus)}</b></div>`).join('');
 return `<section class="screen panel contracts-screen142"><header class="bar-top"><button class="back" data-go="menu">←</button><h2>${dispatch?'Commercial Dispatch':event?'City Events / সিটি ইভেন্ট':'Quick Jobs / দ্রুত আয়'}</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header>
 <div class="scroll"><div class="contract-tabs142">${tabs}</div>
 <div class="contract-summary142"><div><small>Current vehicle</small><b>${esc(vehicleTier(d.career?.active).name)}</b></div><div><small>Local fare multiplier</small><b>×${m.toFixed(2)}</b></div><div><small>${dispatch?'Dispatches':'Deliveries'}</small><b>${dispatch?ds.done:d.contracts142?.done??0}</b></div></div>
 ${dispatch?`<div class="card daily-goal144"><b>Dispatch business progress</b><small>${d.career?.xp??0} Career XP · Reputation ${d.stats?.reputation??0} · Lifetime gross ${fmtMoney(ds.earned)}</small><div class="battbar"><i style="width:${Math.min(100,ds.done/15*100)}%"></i></div><div class="goal-rewards144">${milestones}</div></div>`:''}
 ${gameDayCard160(d)}${event?'<div class="card event-limit231"><b>City Event packages: '+(business.eventToday231??0)+'/'+EVENT_LIMIT231+' this Game Day</b><small>One premium package per active Game Day. Complete all rides for the finish bonus.</small></div>':''}${event&&eventSession200(d)?'<button class="btn alt" data-act="cancelEvent200">Abandon remaining event rides</button>':""}${cards}<p class="note">Extra jobs share a 3-start Game Day limit. Complete 5 local passenger rides first. One City Event package per Game Day; its 2–3 rides unlock together without waiting. Failed or abandoned starts still count. A 10-minute active-play cooldown applies between extra jobs. Shown package totals include the finish bonus for successful completion.</p>
 <p class="note">Drive to the red destination marker and stop safely. Payment only after completing all objectives. No negotiation required.${dispatch?' Terminal transfers use existing simulated city checkpoints.':''}</p></div></section>`;
}
