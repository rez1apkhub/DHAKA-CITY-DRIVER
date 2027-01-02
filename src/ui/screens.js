import {isGas236,fuelLabels236} from '../core/charging41.js';
import {unlockedDifficulty233,difficultyAllowed233,selectDifficulty233} from '../core/difficulty233.js';
import {tripHistory205} from '../core/service205.js';
import {ratingSummary200} from '../core/rating200.js';
import {leagueProgress195} from '../core/league195.js';
import {customKey194,customCategories194,customItems194,equippedCustom194} from '../core/customization194.js';
import {serviceCard189,ownershipCard190} from './progression192.js';
import {explorerScreen170} from './explorer170.js';
import {normalizeExplorer170} from '../core/explorer170.js';
import {fleetScreen160,gameDayCard160} from './fleet160.js';
import {business160,extraLock156} from '../core/business160.js';
import {extraReward156} from '../core/career146.js';
import {contractsScreen146} from './contracts146.js';
import {fareMultiplier143} from '../core/career146.js';
import {garageCharge84,recoveryQuote84,recoveryDebt84,recoveryNeeded84,serviceDebt89,totalDebt89} from '../core/state.js';
import {FPS_LIMITS75} from '../core/render75.js';
import {rulesPage73} from './rules73.js';
import {VEHICLES,vehicleTier} from '../core/career41.js';
import {dhakaDay} from '../core/safetyCareer.js';
import { repairCost, driverRank } from '../core/advanced.js';
import { LOCATIONS, byId, roadKm, gameMeters } from '../data/locations.js';
import { UPGRADES, CUSTOMS, upgradeCost, vehicleStats } from '../data/vehicleData.js';
import { DIFFICULTIES, MISSIONS, CHALLENGES, ACHIEVEMENTS } from '../data/missions.js';
import { fairFare } from '../game/negotiate.js';
import { fmtMoney, fmtTime, esc } from '../core/util.js';

// Each screen is a function (ctx) => HTML string. Buttons use data-go="screen" or data-act="action".
const isBn = (d) => d.settings?.language === 'bn';
const TODS = [['Morning', 0.3], ['Noon', 0.5], ['Evening', 0.72], ['Night', 0.02]];
const back = (to = 'menu', p = '') => `<button class="back" data-go="${to}" ${p}>←</button>`;
const head = (title, d, to) => `<header class="bar-top">${back(to)}<h2>${title}</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header>`;
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const diffUnlocked = difficultyAllowed233;
const diffChips = (d, sel) => `<div class="chips">${DIFFICULTIES.map((x) => `<button class="chip-btn ${sel === x.id ? 'sel' : ''}" ${diffUnlocked(d, x.id) ? `data-act="setDiff" data-v="${x.id}"` : 'disabled'}>${x.name}${diffUnlocked(d, x.id) ? '' : ` 🔒<small>${x.unlockRides} rides</small>`}</button>`).join('')}</div>`;
const todChips = (sel) => `<div class="chips">${TODS.map(([n, v]) => `<button class="chip-btn ${Number(sel) === v ? 'sel' : ''}" data-act="setTod" data-v="${v}">${n}</button>`).join('')}</div>`;
const objText = (o) => (o.type === 'noCollision' ? 'No collisions' : o.type === 'satisfaction' ? `Passenger satisfaction ≥ ${o.min}%` : o.type === 'time' ? 'Arrive before the time limit' : `Use under ${o.maxUse}% energy`);
const locOpts = (sel) => LOCATIONS.map((l) => `<option value="${l.id}" ${l.id === sel ? 'selected' : ''}>${l.name}</option>`).join('');

const recoveryCard84=(d,kind)=>{
 const q=recoveryQuote84(d,kind);if(!q)return '';
 const shift=d.recovery84?.shift,debt=recoveryDebt84(d);
 return `<div class="card recovery-card84"><b>⚠ ${q.bn} · ${q.label}</b><div class="kv"><span>Current → recovery</span><b>${Math.round(q.start)}% → ${q.target}%</b></div>${shift?'<small>Garage assistance in progress. Open Recovery to complete or cancel it.</small>':q.mode==='work'?`<small>Emergency debt ৳${debt} outstanding. Help at the garage for ${q.seconds}s to receive only the necessary service. No extra cash or debt.</small><button class="btn gold" data-act="recoveryWork84" data-v="${kind}">🧰 Garage assistance · ${q.seconds}s</button>`:`<div class="kv"><span>Pay now</span><b>${fmtMoney(q.mode==='cash'?q.cost:0)}</b></div>${q.mode==='credit'?`<div class="kv"><span>Emergency debt</span><b>${fmtMoney(q.cost)}</b></div><small>Up to 30% of future earnings repays the debt automatically.</small>`:''}<button class="btn green" data-act="emergency84" data-v="${kind}">${q.mode==='credit'?'Get service on credit':'Get minimum recovery'} · ${q.target}%</button>`}</div>`;
};
const recoveryShift84=d=>{
 const s=d.recovery84?.shift;if(!s)return '';
 const seconds=Math.max(0,Math.ceil((s.readyAt-Date.now())/1000));
 return `<div class="card recovery-card84"><b>🧰 Garage assistance</b><small>Wait here or return later. Service only, no cash reward.</small><b id="recovery-count84">${seconds?seconds+'s remaining':'Ready to collect'}</b><button class="btn green" id="recovery-claim84" data-act="finishRecovery84" ${seconds?'disabled':''}>Collect recovery service</button><button class="btn alt" data-act="cancelRecovery84">Cancel assistance</button></div>`;
};

const orientationSelect134=d=>`<label class="field">Screen orientation / স্ক্রিনের দিক<select data-change="setOrientation134"><option value="portrait" ${d.settings.orientation134!=='landscape'&&d.settings.orientation134!=='auto'?'selected':''}>Portrait (default)</option><option value="landscape" ${d.settings.orientation134==='landscape'?'selected':''}>Landscape</option><option value="auto" ${d.settings.orientation134==='auto'?'selected':''}>Auto rotate</option></select></label>`;

export const screens = {
  menu: ({ d }) => `
  <section class="screen menu home197">
    <header class="home-head197"><img class="logo" src="icons/logo-384.png" alt="DCR" width="52" height="52"/><h1 class="dcd-title">DHAKA CITY RIDER</h1><div class="home-wallet236"><div class="wallet-chip">${fmtMoney(d.wallet)}</div><small class="virtual-balance236">${isBn(d)?'এই টাকা আসল টাকা নয়, গেমের ব্যালান্স মাত্র':'Not real money — game balance only'}</small></div></header>
    <div class="hero197"><div class="vehicle-meta197"><small>${isBn(d)?'বর্তমান গাড়ি':'ACTIVE VEHICLE'}</small><b>${esc(vehicleTier(d.career?.active).name)}</b><span>Condition ${Math.round(d.condition??100)}% · ${isGas236(d.career?.active)?(isBn(d)?'গ্যাস':'Gas'):(isBn(d)?'চার্জ':'Charge')} ${Math.round(d.battery??100)}%</span><button class="preview-garage197" data-go="garage">${isBn(d)?'সাজান ও উন্নত করুন':'Customize vehicle'} ›</button></div></div>
    <div class="menu-bottom">
      <button class="btn big" data-go="modes">▶ ${isBn(d) ? 'খেলা শুরু' : 'PLAY'}</button>
      <button id="install108" class="btn gold install108" type="button" hidden>⬇ ${isBn(d) ? 'গেম ইনস্টল করুন' : 'INSTALL GAME'}</button>
      <p id="install-help108" class="install-help108" role="status" hidden></p>
      <div class="grid2">
        <button class="btn quick-job142" data-go="contracts142">💵 Quick Jobs + Dispatch</button><button class="btn city-event144" data-go="contracts142" data-p='{"tab":"events"}'>🌆 City Events</button>
        <button class="btn alt" data-go="garage">🔧 ${isBn(d) ? 'গ্যারেজ' : 'Garage'}</button><button class="btn alt" data-go="missions">🎯 ${isBn(d) ? 'মিশন' : 'Missions'}</button>
        <button class="btn alt" data-go="map">🗺️ ${isBn(d) ? 'মানচিত্র' : 'Map'}</button><button class="btn alt" data-go="profile">👤 ${isBn(d) ? 'প্রোফাইল' : 'Profile'}</button>
        <button class="btn alt" data-go="wallet">💰 ${isBn(d) ? 'ওয়ালেট' : 'Wallet'}</button><button class="btn alt" data-go="settings">⚙️ ${isBn(d) ? 'সেটিংস' : 'Settings'}</button>
      </div>
      <button class="btn passport-entry170" data-go="explorer170"><span>◈ City Passport</span><small>${normalizeExplorer170(d.explorer170).stamps.length}/25 districts · 5 tours</small></button>
      <button class="btn league-entry195" data-go="league195"><span>🏆 Driver League</span><small>${leagueProgress195(d).rank} · Day ${business160(d).day}</small></button>
      <button class="btn gold" data-go="fleet160">🚘 My Fleet · Day ${business160(d).day} · ${Math.floor(business160(d).seconds/60)}/60m</button>
      <button class="btn alt rules-entry" data-go="rules">📖 Game Rules / খেলার নিয়ম</button>
      ${recoveryNeeded84(d)?`<button class="btn gold" data-go="garage" data-p='{"tab":"recovery"}'>⚡ জরুরি সহায়তা / Recovery</button>`:''}
      <div class="career-strip">${driverRank(d.stats)} · Energy ${Math.round(d.driverEnergy??100)}% · Balance ${fmtMoney(d.wallet)}</div><p class="credit">Developed by Md. Rezwanul Islam</p>
    </div>
  </section>`,

  league195: ({d}) => {const l=leagueProgress195(d);return `<section class="screen panel">${head('Driver League',d,'menu')}<div class="scroll league195">
    <div class="league-hero195"><span>🏆</span><h2>${l.rank}</h2><div>Game Day ${l.day} · ${l.medals} medals</div><div class="kv"><span>League XP earned</span><b>+${l.xp}</b></div></div>
    <h3>Today's shift challenge</h3>
    ${l.goals.map(g=>`<div class="card league-goal195"><div class="kv"><b>${g.label}</b><b>${Math.min(g.target,g.value)} / ${g.target}</b></div><progress max="${g.target}" value="${Math.min(g.target,g.value)}"></progress></div>`).join('')}
    <div class="card"><b>${l.claimed?'✓ Medal earned for this Game Day':'Complete all three objectives · +60 XP'}</b><small>Only settled local fares count. A safe fare requires no collisions or violations and at least 85% passenger satisfaction. Complete a new challenge each active Game Day. No cash bonus.</small></div>
    <button class="btn big green" data-go="modes">Drive a local passenger</button></div></section>`;},
  photo195:()=>`<section class="photo-screen195"><header><button class="photo-button195" data-act="closePhoto195" aria-label="Back to pause">← Back</button><b>PHOTO MODE</b><button class="photo-button195" data-act="photoAdjust195" data-v="reset">Reset</button></header><div class="photo-toolbar195"><div class="photo-tools195"><button data-act="photoAdjust195" data-v="left" aria-label="Orbit left">↶</button><button data-act="photoAdjust195" data-v="right" aria-label="Orbit right">↷</button><button data-act="photoAdjust195" data-v="near" aria-label="Zoom in">＋</button><button data-act="photoAdjust195" data-v="far" aria-label="Zoom out">−</button><button data-act="photoAdjust195" data-v="up" aria-label="Raise camera">↑</button><button data-act="photoAdjust195" data-v="down" aria-label="Lower camera">↓</button></div><button class="btn gold" data-act="capturePhoto195">📷 Save photo</button></div></section>`,
  explorer170: explorerScreen170,
  contracts142: contractsScreen146,
  fleet160:fleetScreen160,
  rules: ({ d,p }) => `<section class="screen panel">${head('Game Rules / খেলার নিয়ম',d,'menu')}<div class="scroll">${rulesPage73(p.lang??'bn')}</div></section>`,
  modes: ({ d }) => `
  <section class="screen panel">${head(isBn(d) ? 'গেম মোড' : 'Game Modes', d, 'menu')}
    <div class="scroll">
      <button class="mode" data-go="missions" data-p='{"tab":"career"}'><span>🏆</span><div><b>${isBn(d) ? 'ক্যারিয়ার মোড' : 'Career Mode'}</b><small>${isBn(d) ? 'লক্ষ্য ও পুরস্কারসহ ১২টি গল্পভিত্তিক মিশন' : '12 story missions with objectives and rewards'}</small></div></button>
      <button class="mode" data-act="openSetup" data-v="free"><span>🛺</span><div><b>${isBn(d) ? 'মুক্ত ভ্রমণ' : 'Free Ride'}</b><small>${isBn(d) ? 'রাস্তার যাত্রী তুলুন, ভাড়া আয় করুন' : 'Find real roadside passengers • earn fares • survive traffic'}</small></div></button>
      <button class="mode" data-act="openSetup" data-v="ride"><span>🧍</span><div><b>${isBn(d) ? 'যাত্রী মিশন' : 'Passenger Mission'}</b><small>${isBn(d) ? 'ভাড়া ঠিক করে যাত্রীকে নিরাপদে পৌঁছে দিন' : 'Start in your chosen area and pick up passengers on the street'}</small></div></button>
      <button class="mode" data-go="explorer170"><span>◈</span><div><b>City Explorer</b><small>Five scenic tours · collect 25 district stamps</small></div></button>
      <button class="mode" data-go="missions" data-p='{"tab":"challenges"}'><span>⚡</span><div><b>Challenge Mode</b><small>Timed, no-collision and efficiency challenges</small></div></button>
    </div></section>`,

  setup: ({ d, p, app }) => {
    const s = app.setup, free = p.mode === 'free';
    let info = '';
    if (!free) {
      const a = byId[s.pickup], b = byId[s.dest], km = roadKm(a, b), m = gameMeters(km);
      info = `<div class="card info"><div class="kv"><span>Real road distance (estimate)</span><b>${km.toFixed(1)} km</b></div><div class="kv"><span>Playable 3D trip</span><b>${m} m</b></div><div class="kv"><span>Standard fare</span><b>${fmtMoney(fairFare(km,d.career?.active,d.upgrades))}</b></div><div class="kv"><span>Approx. ${isGas236(d.career?.active)?'gas':'battery'} use</span><b>~${Math.round(m * 0.02 * vehicleStats(d.upgrades).energyFactor)}%</b></div><p class="note">${fuelLabels236(d.career?.active).label} now: ${Math.round(d.battery)}%</p></div>`;
    }
    return `<section class="screen panel">${head(free ? 'Free Ride' : 'Passenger Mission', d, 'modes')}<div class="scroll">
      <label class="field">Where do you want to start?<select data-change="setPickup">${locOpts(s.pickup)}</select></label>
      <h4>Difficulty</h4><p class="note">Recommended: ${DIFFICULTIES[unlockedDifficulty233(d)].name} · based on completed rides. You may select a lower level.</p>${diffChips(d, selectDifficulty233(d,s.diff))}<h4>Time of day</h4>${todChips(s.tod)}<h4>Weather</h4><div class="chips">${['Clear','Cloudy','Monsoon','Fog','Changing'].map((n,i)=>`<button class="chip-btn ${(s.weather170??0)===i?'sel':''}" data-act="setWeather170" data-v="${i}">${n}</button>`).join('')}</div>
      <button class="btn big green" data-act="${free ? 'startFree' : 'requestPassenger'}" >${free ? '🛺 Start Free Ride' : '🛺 Find passengers on the road'}</button>
      </div></section>`;
  },

  negotiate: ({ d, app }) => {
    const n = app.neg, pa = n.p;
    return `<section class="screen panel">${head('Passenger Request', d, 'modes')}<div class="scroll">
      <div class="card pass"><div class="avatar">🧑</div><div><b>${esc(pa.name)}</b><small>${esc(pa.traitLabel)} — ${esc(pa.traitNote)}</small></div></div>
      <div class="bubble">“${esc(n.line)}”</div>
      <div class="card info"><div class="kv"><span>Route</span><b>${esc(n.cfg.pickup.name)} → ${esc(n.cfg.dest.name)}</b></div><div class="kv"><span>Distance</span><b>${pa.km.toFixed(1)} km real · ${n.cfg.meters} m drive</b></div><div class="kv"><span>Passenger offers</span><b class="big-num">${fmtMoney(pa.offer)}</b></div><div class="kv"><span>Patience</span><b>${'❤'.repeat(pa.patience)}${'♡'.repeat(3 - pa.patience)}</b></div></div>
      ${n.mission ? `<div class="card"><b>Mission objectives · reward ${fmtMoney(n.mission.reward)}</b><ul>${(n.mission.obj.length ? n.mission.obj : [{ type: 'deliver' }]).map((o) => `<li>${o.type === 'deliver' ? 'Deliver the passenger' : objText(o)}</li>`).join('')}</ul></div>` : ''}
      <button class="btn green big" data-act="acceptOffer">✅ Accept ${fmtMoney(pa.offer)}</button>
      <div class="counter"><button class="btn alt sm" data-act="cstep" data-v="-5">−5</button><div class="big-num">${fmtMoney(n.counter)}</div><button class="btn alt sm" data-act="cstep" data-v="5">+5</button></div>
      <button class="btn gold" data-act="sendCounter">💬 Counter-offer ${fmtMoney(n.counter)}</button>
      <button class="btn red" data-act="rejectRide">❌ Reject ride</button>
      <p class="note">${fuelLabels236(d.career?.active).label}: ${Math.round(d.battery)}% — ${fuelLabels236(d.career?.active).action.toLowerCase()} in the Garage if low.</p></div></section>`;
  },

  brief: ({ d, app }) => {
    const c = app.brief, diff = DIFFICULTIES[c.diff];
    return `<section class="screen panel">${head(esc(c.title), d, 'missions')}<div class="scroll">
      <div class="card"><p>${esc(c.desc)}</p><div class="kv"><span>Route</span><b>${esc(c.pickup.name)} → ${esc(c.dest.name)}</b></div><div class="kv"><span>Trip length</span><b>${c.meters} m</b></div><div class="kv"><span>Traffic</span><b>${diff.name}</b></div><div class="kv"><span>Reward</span><b>${fmtMoney(c.reward)}</b></div></div>
      <div class="card"><b>Objectives (all must pass)</b><ul>${c.obj.map((o) => `<li>${objText(o)}</li>`).join('')}</ul></div>
      <p class="note">${fuelLabels236(d.career?.active).label}: ${Math.round(d.battery)}%</p><button class="btn green big" data-act="startChallenge">🏁 Start</button></div></section>`;
  },

  missions: ({ d, p }) => {
    const tab = p.tab || 'career';
    const tabs = `<div class="tabs">${[['career', '🏆 Career'], ['challenges', '⚡ Challenges'], ['ach', '🎖 Achievements']].map(([k, n]) => `<button class="${tab === k ? 'sel' : ''}" data-go="missions" data-p='{"tab":"${k}"}'>${n}</button>`).join('')}</div>`;
    let body = '';
    const row = (m, done, lock, kind) => `<div class="card mission ${done ? 'done' : ''} ${lock ? 'locked' : ''}"><div><b>${done ? '✅ ' : lock ? '🔒 ' : ''}${esc(m.title)}</b><small>${esc(m.desc)}</small><small>${byId[m.from].name} → ${byId[m.to].name} · ${DIFFICULTIES[m.diff].name} · ${fmtMoney(kind === 'chal' ? extraReward156(m.reward,d.career?.active,d.upgrades) : m.reward)}</small>${lock ? `<small class="bad">${lock}</small>` : ''}</div>${lock ? '' : `<button class="btn sm ${done ? 'alt' : 'green'}" data-act="${kind === 'career' ? 'startMission' : 'openChallenge'}" data-v="${m.id}">${done ? 'Replay' : 'Start'}</button>`}</div>`;
    if (tab === 'career') body = MISSIONS.map((m, i) => { const prev = i > 0 && !d.missionsDone[MISSIONS[i - 1].id]; const dl = !diffUnlocked(d, m.diff); return row(m, d.missionsDone[m.id], prev ? `Finish “${MISSIONS[i - 1].title}” first` : dl ? `Needs ${DIFFICULTIES[m.diff].unlockRides} completed rides` : '', 'career'); }).join('');
    else if (tab === 'challenges') body = CHALLENGES.map((m) => row(m, d.challengesDone[m.id], !diffUnlocked(d, m.diff) ? `Needs ${DIFFICULTIES[m.diff].unlockRides} completed rides` : extraLock156(d), 'chal')).join('');
    else body = ACHIEVEMENTS.map((a) => `<div class="card ${d.achievements[a.id] ? 'done' : 'locked'}"><div><b>${d.achievements[a.id] ? '🎖 ' : '🔒 '}${a.name}</b><small>${a.desc} · +৳100</small></div></div>`).join('');
    return `<section class="screen panel">${head('Missions', d, 'menu')}${tabs}<div class="scroll">${tab==='perf'&&d.medical.debt>0?'<p class="note bad">Repay medical debt in Wallet to unlock performance upgrades. Repairs and charging remain available.</p>':''}${body}</div></section>`;
  },

  garage: ({ d, p, app }) => {
    const tab = p.tab || 'perf', st = vehicleStats(d.upgrades);
    const tabs = `<div class="tabs">${[['perf', 'Performance'], ['custom', 'Customize'], ['charge', fuelLabels236(d.career?.active).label], ['repair', 'Workshop'], ['career','Vehicles'], ['fleet','My Fleet'], ['recovery','Recovery']].map(([k, n]) => `<button class="${tab === k ? 'sel' : ''}" data-go="${k==='fleet'?'fleet160':'garage'}" data-p='{"tab":"${k}"}'>${n}</button>`).join('')}</div>`;
    let body = '';
    if(tab==='career')body='<div class="card info"><b>Career XP: '+d.career.xp+'</b><small>Earn XP by completing passenger trips. Select your owned vehicle before driving. Manage additional private cars in My Fleet.</small></div>'+VEHICLES.map(v=>`<div class="card up"><div class="grow"><b>${v.name}</b><small>${v.speed} km/h · ${v.xp} XP · ${fmtMoney(v.cost)}</small><small class="eff">Fare ×${fareMultiplier143(v.id,d.upgrades).toFixed(2)}</small></div><button class="btn sm gold" data-act="buyVehicle" data-v="${v.id}" ${d.career.active===v.id||(!d.career.owned.includes(v.id)&&(d.wallet<v.cost||d.career.xp<v.xp||recoveryDebt84(d)>0))?'disabled':''}>${d.career.active===v.id?'Active':d.career.owned.includes(v.id)?'Drive':'Buy'}</button></div>`).join('');
    else if (tab === 'perf') body = Object.entries(UPGRADES).map(([k, u]) => { const l = d.upgrades[k], max = l >= u.max, cost = upgradeCost(k, l); return `<div class="card up"><div class="ico">${u.icon}</div><div class="grow"><b>${isGas236(d.career?.active)&&k==='battery'?'Gas efficiency':isGas236(d.career?.active)&&k==='motor'?'Engine':u.name}</b> <span class="stars">${stars(l)}</span><small>${isGas236(d.career?.active)&&k==='battery'?'More efficient fuel delivery and gas consumption.':isGas236(d.career?.active)&&k==='motor'?'Engine tuning for quicker acceleration.':u.desc}</small><small class="eff">Now: ${u.effect(l)}${max ? '' : ` → ${u.effect(l + 1)}`}</small></div><button class="btn sm ${d.wallet >= cost ? 'gold' : 'alt'}" data-act="buyUp" data-v="${k}" ${max || d.medical.debt>0 || recoveryDebt84(d)>0 ? 'disabled' : ''}>${max ? 'MAX' : fmtMoney(cost)}</button></div>`; }).join('');
    else if(tab==='custom'){
      const key=customKey194(d),profile=equippedCustom194(d,key),cats=customCategories194(key),cat=cats.includes(p.customCat)?p.customCat:'body';
      const car=key.startsWith('car:'),name=car?'Private car #'+key.split(':')[1]:vehicleTier(d.career?.active).name;
      const labels={body:'Paint',seat:'Seats',roof:'Canopy',finish:'Finish',trim:'Trim',wheels:'Rims',decal:'Graphics',acc:'Decor'};
      body=`<div class="custom-head194"><b>${esc(name)}</b><small>Preview updates instantly · Unlocked cosmetics work on compatible vehicles.</small></div><div class="custom-tabs194">${cats.map(k=>`<button class="${cat===k?'sel':''}" data-go="garage" data-p='{"tab":"custom","customCat":"${k}"}' aria-pressed="${cat===k}">${labels[k]}</button>`).join('')}</div><h4>${CUSTOMS[cat].name}</h4><div class="swatches custom-swatches194">${customItems194(key,cat).map(i=>{
        const owned=d.owned.includes(cat+':'+i.id)||i.price===0,eq=cat==='acc'?profile.acc.includes(i.id):profile[cat]===i.id;
        return `<button class="sw ${eq?'sel':''}" aria-pressed="${eq}" data-act="buyCustom" data-cat="${cat}" data-v="${i.id}" ${!owned&&(recoveryDebt84(d)>0||d.wallet<i.price)?'disabled':''}>${i.color!==undefined?`<i style="background:#${i.color.toString(16).padStart(6,'0')}"></i>`:`<i class="acc">${cat==='finish'?'✦':cat==='acc'?'✨':'↺'}</i>`}<span>${esc(i.name)}</span><small>${eq?(cat==='acc'?'ON · Remove':'✓ Equipped'):owned?'Use':fmtMoney(i.price)}</small></button>`;
      }).join('')}</div>`;
    }
    else if(tab==='recovery')body=`<div class="card info"><b>জরুরি সহায়তা / Emergency Recovery</b><div class="kv"><span>Outstanding recovery debt</span><b>${fmtMoney(recoveryDebt84(d))}</b></div><small>Pay in Wallet or repay from future earnings. New credit is blocked until the previous debt is paid.</small></div>${recoveryShift84(d)}${['battery','repair','food'].map(k=>recoveryCard84(d,k)).join('')}<div class="card info"><b>🍽 Driver meal & rest</b><div class="kv"><span>Current energy</span><b>${Math.round(d.driverEnergy)}%</b></div><button class="btn green" data-act="garageMeal84" ${d.wallet<25||d.driverEnergy>=100?'disabled':''}>Meal & rest +35% (max 100%) — ৳25</button></div>`;
    else if (tab === 'repair') { const cost = repairCost(d.condition); body = `${ownershipCard190(d)}<div class="card info"><b>Vehicle condition</b><div class="huge">${Math.round(d.condition)}%</div><div class="battbar"><i style="width:${d.condition}%"></i></div><small>Damage reduces speed and acceleration. Repair restores performance.</small></div><button class="btn big green" data-act="repair" ${!cost || d.wallet < cost ? 'disabled' : ''}>Repair — ${fmtMoney(cost)}</button>${recoveryCard84(d,'repair')}`; }
    else { const cost=Math.ceil((100-d.battery)*.6-1e-8),partial=garageCharge84(d,25); body = `<div class="card info"><div class="kv"><span>${fuelLabels236(d.career?.active).label}</span><b>${Math.round(d.battery)}%</b></div><div class="battbar"><i style="width:${d.battery}%"></i></div><div class="kv"><span>Max speed</span><b>${Math.round(Math.max(st.maxSpeed * 3.6,vehicleTier(d.career?.active).speed))} km/h</b></div><div class="kv"><span>Energy efficiency</span><b>${Math.round((1 / st.energyFactor) * 100)}%</b></div></div><button class="btn big green" data-act="recharge" ${cost<=0||d.wallet<cost?'disabled':''}>${fuelLabels236(d.career?.active).icon} ${fuelLabels236(d.career?.active).action} to 100% — ${fmtMoney(cost)}</button><button class="btn alt" data-act="partialCharge84" ${!partial?'disabled':''}>${partial?fuelLabels236(d.career?.active).icon+' Partial '+(isGas236(d.career?.active)?'refill':'charge')+' to '+Math.floor(partial.target)+'% — '+fmtMoney(partial.cost):fuelLabels236(d.career?.active).icon+' Partial '+(isGas236(d.career?.active)?'refill':'charge')+' (cash required)'}</button>${recoveryCard84(d,'battery')}${d.recovery84?.shift?`<button class="btn alt" data-go="garage" data-p='{"tab":"recovery"}'>Garage assistance status</button>`:''}`; }

    return `<section class="screen garage"><header class="bar-top">${back('menu')}<h2>Garage</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header><div class="gpanel">${tabs}<div class="scroll">${tab==='perf'&&d.medical.debt>0?'<p class="note bad">Repay medical debt in Wallet to unlock performance upgrades. Repairs and charging remain available.</p>':''}${recoveryDebt84(d)>0&&['perf','custom','career'].includes(tab)?'<p class="note bad">Pay emergency debt in Wallet before buying upgrades, new vehicles or customization.</p>':''}${body}</div></div></section>`;
  },

  profile: ({ d }) => {
    const rating=ratingSummary200(d);return `<section class="screen panel">${head('Profile', d, 'menu')}<div class="scroll">
      <label class="field">Driver name<input data-change="setName" maxlength="16" value="${esc(d.name)}" /></label>
      <div class="card info"><div class="kv"><span>Rides completed</span><b>${d.stats.rides}</b></div><div class="kv"><span>Total earned</span><b>${fmtMoney(d.stats.earned)}</b></div><div class="kv"><span>Collisions</span><b>${d.stats.collisions}</b></div><div class="kv"><span>Perfect rides</span><b>${d.stats.perfect}</b></div><div class="kv"><span>Places delivered to</span><b>${d.stats.places.length}/24</b></div><div class="kv"><span>Achievements</span><b>${Object.keys(d.achievements).length}/${ACHIEVEMENTS.length}</b></div></div>
      <div class="card"><b>Driver Rating · ${rating.rank}</b><div class="big-num">${rating.count?rating.average.toFixed(2)+" ★":"Not rated"}</div><small>${rating.count} rated trips · latest 20 rides determine your average. Higher ratings improve negotiation.</small></div>
      ${serviceCard189(d)}
      <div class="card trip-history205"><b>Recent passenger trips</b>${tripHistory205(d).length?tripHistory205(d).reverse().map(t=>`<div class="trip-history-row205"><div><b>${esc(t.to)}</b><small>${t.stars?'★'.repeat(t.stars)+' · ':''}${t.sat}% satisfaction · ${t.safe?'Safe ride':'Incidents'}${t.seconds?' · '+fmtTime(t.seconds):''}</small></div><div><b>${fmtMoney(t.net)}</b><small>Net · tip ${fmtMoney(t.tip+t.bonus)}</small></div></div>`).join(''):'<small>Your completed passenger rides will appear here.</small>'}</div>
      <button class="btn alt" data-go="missions" data-p='{"tab":"ach"}'>🎖 View achievements</button></div></section>`;
  },

  wallet: ({ d }) => {
    const days = Object.keys(d.daily).sort().reverse().slice(0, 7);
    return `<section class="screen panel">${head('Wallet', d, 'menu')}<div class="scroll">
      <div class="card info center"><small>Balance</small><div class="huge">${fmtMoney(d.wallet)}</div><div class="kv"><span>Today’s income</span><b>${fmtMoney(d.daily[dhakaDay()] || 0)}</b></div></div>
      <div class="card recovery-card84"><b>Emergency service debt</b><div class="kv"><span>Outstanding</span><b>${fmtMoney(recoveryDebt84(d))}</b></div><small>Up to 30% of future income repays emergency bills.</small><button class="btn green" data-act="repayRecovery84" ${!recoveryDebt84(d)||!d.wallet?'disabled':''}>Pay emergency debt — ${fmtMoney(Math.min(d.wallet,recoveryDebt84(d)))}</button></div>
      <div class="card info"><b>Road safety & medical compensation</b><div class="kv"><span>Medical debt</span><b>${fmtMoney(d.medical.debt)}</b></div><div class="kv"><span>Total compensation</span><b>${fmtMoney(d.medical.total)}</b></div><div class="kv"><span>Pedestrian accidents</span><b>${d.medical.count}</b></div><div class="kv"><span>Safe trip streak</span><b>${d.medical.streak}</b></div><small>15% of future income repays outstanding debt.</small></div>${gameDayCard160(d)}<div class="card info"><b>Traffic fines</b><div class="kv"><span>Red light violations</span><b>${d.medical.redLights}</b></div><div class="kv"><span>Unpaid traffic fines</span><b>${fmtMoney(d.medical.trafficDebt)}</b></div><button class="btn green" data-act="repayMedical" ${!d.medical.debt||!d.wallet?'disabled':''}>Pay medical debt — ${fmtMoney(Math.min(d.wallet,d.medical.debt))}</button></div><div class="card info"><b>বকেয়া / Outstanding</b><div class="kv"><span>Charging & food advance</span><b>${fmtMoney(serviceDebt89(d))}</b></div><div class="kv"><span>Total outstanding</span><b>${fmtMoney(totalDebt89(d))}</b></div><small>Future income automatically repays fines (up to 15%) and service advances (up to 30% combined).</small></div><h4>Accident history</h4>${d.medical.history.slice(0,10).map(a=>`<div class="kv card"><span>${esc(a.name)} · ${new Date(a.t).toLocaleDateString()}</span><b>${fmtMoney(a.fine)}</b></div>`).join('')||'<p class="note">No accidents recorded.</p>'}<h4>Daily income</h4>${days.length ? days.map((k) => `<div class="kv card"><span>${k}</span><b>${fmtMoney(d.daily[k])}</b></div>`).join('') : '<p class="note">No income yet.</p>'}
      <h4>Recent transactions</h4>${d.log.length ? d.log.slice(0, 15).map((t) => `<div class="kv card"><span>${esc(t.reason)}</span><b class="${t.amount < 0 ? 'bad' : 'good'}">${t.amount < 0 ? '−' : '+'}${fmtMoney(Math.abs(t.amount))}</b></div>`).join('') : '<p class="note">Nothing yet.</p>'}</div></section>`;
  },

  settings: ({ d }) => `<section class="screen panel">${head(isBn(d) ? 'সেটিংস' : 'Settings', d, 'menu')}<div class="scroll">
    ${orientationSelect134(d)}<button class="btn alt sm" type="button" data-act="fullscreen134">Toggle fullscreen</button>
    <label class="field">Language / ভাষা<select data-change="setLanguage"><option value="en" ${d.settings.language !== 'bn' ? 'selected' : ''}>English</option><option value="bn" ${d.settings.language === 'bn' ? 'selected' : ''}>বাংলা</option></select></label>
    <label class="field row"><span>Sound</span><input type="checkbox" data-change="setSound" ${d.settings.sound ? 'checked' : ''} /></label>
    <label class="field row"><span>Background music (menu + gameplay)</span><input type="checkbox" data-change="setMusic" ${d.settings.music?'checked':''}/></label>
    <label class="field">Optional local music (licensed audio; session only)<input type="file" accept="audio/*" data-change="setLocalMusic"/></label><div class="card"><b>Soundtrack</b><small id="now-playing47">Night Drive — Original</small><button class="btn alt" data-act="resetMusic">Restore city soundtrack</button><small>Automatic city playlist; Turbo switches to energetic original tracks, then resumes the previous cruise track.</small></div><label class="field">Music volume<input type="range" min="0" max="1" step="0.05" value="${d.settings.musicVolume}" data-change="setMusicVolume"/></label>
    <label class="field">Overall volume<input type="range" min="0" max="1" step="0.05" value="${d.settings.volume}" data-change="setVolume" /></label>
    <label class="field">Dhaka city ambience<input type="range" min="0" max="1" step="0.05" value="${d.settings.cityVolume ?? 0.72}" data-change="setCityVolume" /></label>
    <label class="field">Rickshaw motor volume<input type="range" min="0" max="1" step="0.05" value="${d.settings.motorVolume ?? 0.22}" data-change="setMotorVolume" /></label>
    <div class="card"><b>City soundscape</b><small>Traffic passing, distant horns, crowd murmur and occasional rickshaw bells are mixed separately from the motor.</small></div>
    <label class="field">Graphics quality<select data-change="setQuality"><option value="auto" ${d.settings.autoGraphics167!==false?'selected':''}>Auto — recommended</option>${['low', 'medium', 'high', 'ultra'].map((q) => `<option value="${q}" ${d.settings.autoGraphics167===false&&d.settings.quality === q ? 'selected' : ''}>${q}</option>`).join('')}</select></label>
    <label class="field row"><span>Control vibration</span><input type="checkbox" data-change="setVibration116" ${d.settings.vibration116!==false?'checked':''}/></label>
    <label class="field">Control size<select data-change="setControlSize">${['compact','normal','large'].map(q=>`<option ${d.settings.controlSize===q?'selected':''}>${q}</option>`).join('')}</select></label>
    <label class="field">Control layout<select data-change="setControlLayout">${['standard','mirrored'].map(q=>`<option ${d.settings.controlLayout===q?'selected':''}>${q}</option>`).join('')}</select></label>
    <label class="field">Frame rate limit<select data-change="setFrameLimit">${FPS_LIMITS75.map(q=>`<option ${d.settings.frameLimit===q?'selected':''}>${q}</option>`).join('')}</select></label>
    <div class="card"><b>Rendering performance</b><small id="render-status75">Drive to measure actual performance. FPS, render resolution and texture count are shown here.</small><small>Auto detects screen pixel density and starts with a sharp device-appropriate resolution. It adjusts distant detail before lowering resolution, and remembers a stable calibration on this device. Very heavy sustained load can temporarily lower clarity. Manual quality applies to the next driving scene; selected frame rate is a maximum.</small><label class="field row"><span>Show FPS and render resolution</span><input type="checkbox" data-change="setShowFps75" ${d.settings.showFps75?'checked':''}/></label></div>
    <label class="field">Driving camera<select data-change="setCam"><option value="chase" ${d.settings.cam === 'chase' ? 'selected' : ''}>Chase (close)</option><option value="driver" ${d.settings.cam === 'driver' ? 'selected' : ''}>Driver view (first person)</option></select></label>
    <div class="card"><b>Controls</b><small>Keyboard: ←/→ or A/D steer · ↑/W accelerate · Shift turbo · Space brake · ↓/S reverse · H horn · Esc pause</small><small>Touch: hold arrow buttons to steer; use the separate horn button.</small></div>
    <button class="btn red" data-act="resetAll">Reset all progress</button><p class="credit">DHAKA CITY RIDER · Developed by Md. Rezwanul Islam</p></div></section>`,

  pause: ({ app,d=app.data }) => `<section class="screen overlay pause243"><div class="dialog"><h2>Paused</h2>
    <button class="btn big green" data-act="resume">▶ Resume</button>
    <small id="resume-status237" class="note" role="status" hidden></small>
    <button class="btn alt" data-act="restoreGraphics237">${isBn(d)?'গ্রাফিক্স পুনরুদ্ধার':'Restore Graphics'}</button>
    <button class="btn alt" data-act="openPhoto195">📷 Cinematic Photo Mode</button>
    ${orientationSelect134(d)}
    <label class="field row"><span>Sound</span><input type="checkbox" data-change="setSound" ${app.data.settings.sound ? 'checked' : ''} /></label>
    <label class="field row"><span>Control vibration</span><input type="checkbox" data-change="setVibration116" ${d.settings.vibration116!==false?'checked':''}/></label>
    <button class="btn alt" data-act="quitRecovery84">⚡ End ride &amp; go to recovery (no fare)</button><button class="btn red" data-act="quit">✖ Quit (no payment)</button></div></section>`,

  result: ({ app }) => {
    const r = app.result, rows = [];
    if (r.kind === 'ride') rows.push(['Agreed fare', fmtMoney(r.fare)], ['Tip', fmtMoney(r.tip)], ['Collision fines', '−' + fmtMoney(r.fines)]);
    if(r.rating200)rows.push(['Passenger rating','★'.repeat(r.rating200)+'☆'.repeat(5-r.rating200)]);if(r.satisfactionBonus200)rows.push(['Passenger satisfaction bonus',fmtMoney(r.satisfactionBonus200)]);if(r.eventBonus200)rows.push(['Event completion bonus',fmtMoney(r.eventBonus200)]);
    if (r.reward || (r.objectives || []).length) rows.push(['Objective reward', fmtMoney(r.reward)]);if(r.dailyBonus)rows.push(['Daily goal bonus',fmtMoney(r.dailyBonus)]);if(r.dispatchBonus)rows.push(['Dispatch milestone bonus',fmtMoney(r.dispatchBonus)]);const gross231=r.payout+(r.eventBonus200??0),net231=Number.isFinite(r.deliveryNet)?r.deliveryNet+(r.eventBonusNet231??0):gross231;if(net231!==gross231)rows.push(['Cash after debt deduction',fmtMoney(net231)]);
    return `<section class="screen overlay"><div class="dialog wide"><h2>${r.kind === 'challenge' && !r.allOk ? '❌ Challenge Failed' : '🎉 Trip Complete!'}</h2><p class="sub">${esc(r.title)}</p>
      ${rows.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}<div class="kv total"><span>Earned</span><b>${fmtMoney(gross231)}</b></div>
      <div class="kv"><span>Driving score</span><b>⭐ ${r.score || 0} pts (${r.nearMisses || 0} near-misses)</b></div><div class="kv"><span>Satisfaction</span><b>${r.sat}%</b></div><div class="kv"><span>Collisions</span><b>${r.collisions}</b></div><div class="kv"><span>Time</span><b>${fmtTime(r.elapsed)}</b></div><div class="kv"><span>Battery used</span><b>${Math.round(r.battUsed)}%</b></div>
      ${r.objectives.length ? `<h4>Objectives</h4>${r.objectives.map((o) => `<div class="obj ${o.ok ? 'ok' : 'no'}">${o.ok ? '✔' : '✖'} ${esc(o.text)}</div>`).join('')}` : ''}
      ${app.newAch.length ? `<div class="card"><b>🎖 Achievement unlocked!</b>${app.newAch.map((a) => `<small>${esc(a)} (+৳100)</small>`).join('')}</div>` : ''}
      ${r.event200&&!r.event200.done?`<button class="btn big green" data-act="startContract142" data-v="${esc(app.lastCfg.id)}">▶ Continue event · Ride ${r.event200.next+1}/${r.event200.total}</button>`:`<button class="btn big green" data-act="again">↻ Another ride</button>`}<button class="btn alt" data-go="garage">🔧 Garage</button><button class="btn alt" data-go="menu">🏠 Menu</button></div></section>`;
  },

  gameover: ({ app }) => `<section class="screen overlay"><div class="dialog"><h2>💥 Trip Failed</h2><p class="sub">${esc(app.failReason)}</p>
    <div class="kv"><span>Collisions</span><b>${app.failInfo.collisions}</b></div><div class="kv"><span>Fines paid</span><b>${fmtMoney(app.failInfo.paid)}</b></div><div class="kv"><span>Time</span><b>${fmtTime(app.failInfo.elapsed)}</b></div>
    <button class="btn big green" data-act="retry">↻ Try again</button><button class="btn gold" data-go="garage" data-p='{"tab":"recovery"}'>⚡ Emergency Recovery</button><button class="btn alt" data-go="garage">🔧 Garage</button><button class="btn alt" data-go="menu">🏠 Menu</button></div></section>`,

  map: ({ d, app }) => `<section class="screen map-screen"><header class="bar-top">${back('menu')}<h2>Dhaka Map</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header>
    <div id="map"></div>
    <div class="map-panel"><div class="row2"><select id="m-from">${locOpts(app.setup.pickup)}</select><select id="m-to">${locOpts(app.setup.dest)}</select></div>
      <div id="m-info" class="note">Real map: OpenStreetMap tiles + OSRM route (internet required). Choose start and destination from the lists.</div>
      <div class="row2"><button class="btn alt sm" id="m-route">Show route</button><button class="btn green sm" id="m-use">Use for a ride</button></div></div></section>`,
};
