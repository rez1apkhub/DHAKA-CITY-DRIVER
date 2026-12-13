import { LOCATIONS, byId, roadKm, gameMeters } from '../data/locations.js';
import { UPGRADES, CUSTOMS, upgradeCost, vehicleStats } from '../data/vehicleData.js';
import { DIFFICULTIES, MISSIONS, CHALLENGES, ACHIEVEMENTS, RANKS, rankIndex } from '../data/missions.js';
import { INFRA, infraCost } from '../game/policeGame.js';
import { fairFare } from '../game/negotiate.js';
import { fmtMoney, fmtTime, esc } from '../core/util.js';
import { t } from '../core/i18n.js';

// Each screen is a function (ctx) => HTML string. Buttons use data-go="screen" or data-act="action".
const TODS = [['Morning', 0.3], ['Noon', 0.5], ['Evening', 0.72], ['Night', 0.02]];
const back = (to = 'menu', p = '') => `<button class="back" data-go="${to}" ${p}>←</button>`;
const head = (title, d, to) => `<header class="bar-top">${back(to)}<h2>${title}</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header>`;
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const diffUnlocked = (d, i) => d.stats.rides >= DIFFICULTIES[i].unlockRides;
const diffChips = (d, sel) => `<div class="chips">${DIFFICULTIES.map((x) => `<button class="chip-btn ${sel === x.id ? 'sel' : ''}" ${diffUnlocked(d, x.id) ? `data-act="setDiff" data-v="${x.id}"` : 'disabled'}>${x.name}${diffUnlocked(d, x.id) ? '' : ` 🔒<small>${x.unlockRides} rides</small>`}</button>`).join('')}</div>`;
const wxChips = (sel) => `<div class="chips">${[['auto', '🎲 Random'], ['clear', '☀ Clear'], ['rain', '🌧 Rain']].map(([v, n]) => `<button class="chip-btn ${sel === v ? 'sel' : ''}" data-act="setWx" data-v="${v}">${n}</button>`).join('')}</div>`;
const todChips = (sel) => `<div class="chips">${TODS.map(([n, v]) => `<button class="chip-btn ${Number(sel) === v ? 'sel' : ''}" data-act="setTod" data-v="${v}">${n}</button>`).join('')}</div>`;
const objText = (o) => (o.type === 'noCollision' ? 'No collisions' : o.type === 'satisfaction' ? `Passenger satisfaction ≥ ${o.min}%` : o.type === 'time' ? 'Arrive before the time limit' : `Use under ${o.maxUse}% battery`);
const locOpts = (sel) => LOCATIONS.map((l) => `<option value="${l.id}" ${l.id === sel ? 'selected' : ''}>${l.name}</option>`).join('');

export const screens = {
  menu: ({ d }) => `
  <section class="screen menu">
    <div class="wallet-chip top-right">${fmtMoney(d.wallet)}</div>
    <div class="menu-bottom">
      <img class="logo" src="icons/logo-384.png" alt="DHAKA TRAFFIC" width="120" height="120" />
      <button class="btn big" data-go="modes">▶ ${t('play')}</button>
      <div class="grid2">
        <button class="btn alt" data-go="garage">🔧 ${t('garage')}</button><button class="btn alt" data-go="missions">🎯 ${t('missions')}</button>
        <button class="btn alt" data-go="map">🗺️ ${t('map')}</button><button class="btn alt" data-go="profile">👤 ${t('profile')}</button>
        <button class="btn alt" data-go="wallet">💰 ${t('wallet')}</button><button class="btn alt" data-go="settings">⚙️ ${t('settings')}</button>
      </div>
      <p class="credit">Developed by Md. Rezwanul Islam</p>
    </div>
  </section>`,

  modes: ({ d }) => `
  <section class="screen panel">${head(t('modes'), d, 'menu')}
    <div class="scroll">
      <button class="mode" data-go="missions" data-p='{"tab":"career"}'><span>🏆</span><div><b>${t('career')}</b><small>12 story missions with objectives and rewards</small></div></button>
      <button class="mode" data-act="openSetup" data-v="free"><span>🛺</span><div><b>${t('free')}</b><small>Cruise the avenue — no passengers, no pressure</small></div></button>
      <button class="mode" data-act="openSetup" data-v="ride"><span>🧍</span><div><b>${t('passenger')}</b><small>Pick a route, negotiate the fare, deliver safely</small></div></button>
      <button class="mode" data-go="police"><span>👮</span><div><b>${t('police')}</b><small>Run an intersection, earn a salary, upgrade the city</small></div></button>
      <button class="mode" data-go="missions" data-p='{"tab":"challenges"}'><span>⚡</span><div><b>${t('challenge')}</b><small>Timed, no-collision and efficiency challenges</small></div></button>
    </div></section>`,

  setup: ({ d, p, app }) => {
    const s = app.setup, free = p.mode === 'free';
    let info = '';
    if (!free) {
      const a = byId[s.pickup], b = byId[s.dest], km = roadKm(a, b), m = gameMeters(km);
      info = `<div class="card info"><div class="kv"><span>Real road distance (estimate)</span><b>${km.toFixed(1)} km</b></div><div class="kv"><span>Playable 3D trip</span><b>${m} m</b></div><div class="kv"><span>Standard fare</span><b>${fmtMoney(fairFare(km))}</b></div><div class="kv"><span>Approx. battery use</span><b>~${Math.round(m * 0.02 * vehicleStats(d.upgrades).energyFactor)}%</b></div><p class="note">Battery now: ${Math.round(d.battery)}%</p></div>`;
    }
    return `<section class="screen panel">${head(free ? 'Free Ride' : 'Passenger Mission', d, 'modes')}<div class="scroll">
      ${free ? '' : `<label class="field">Pickup<select data-change="setPickup">${locOpts(s.pickup)}</select></label>
      <label class="field">Destination<select data-change="setDest">${locOpts(s.dest)}</select></label>`}
      <h4>Difficulty</h4>${diffChips(d, s.diff)}<h4>Time of day</h4>${todChips(s.tod)}<h4>${t('weather')}</h4>${wxChips(d.settings.weather)}${info}
      <button class="btn big green" data-act="${free ? 'startFree' : 'requestPassenger'}" ${!free && s.pickup === s.dest ? 'disabled' : ''}>${free ? '🛺 Start Free Ride' : '📞 Find a Passenger'}</button>
      ${!free && s.pickup === s.dest ? '<p class="note bad">Pickup and destination must differ.</p>' : ''}</div></section>`;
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
      <p class="note">Battery: ${Math.round(d.battery)}% — charge in the Garage if it is low.</p></div></section>`;
  },

  brief: ({ d, app }) => {
    const c = app.brief, diff = DIFFICULTIES[c.diff];
    return `<section class="screen panel">${head(esc(c.title), d, 'missions')}<div class="scroll">
      <div class="card"><p>${esc(c.desc)}</p><div class="kv"><span>Route</span><b>${esc(c.pickup.name)} → ${esc(c.dest.name)}</b></div><div class="kv"><span>Trip length</span><b>${c.meters} m</b></div><div class="kv"><span>Traffic</span><b>${diff.name}</b></div><div class="kv"><span>Reward</span><b>${fmtMoney(c.reward)}</b></div></div>
      <div class="card"><b>Objectives (all must pass)</b><ul>${c.obj.map((o) => `<li>${objText(o)}</li>`).join('')}</ul></div>
      <p class="note">Battery: ${Math.round(d.battery)}%</p><button class="btn green big" data-act="startChallenge">🏁 Start</button></div></section>`;
  },

  missions: ({ d, p }) => {
    const tab = p.tab || 'career';
    const tabs = `<div class="tabs">${[['career', '🏆 Career'], ['challenges', '⚡ Challenges'], ['ach', '🎖 Achievements']].map(([k, n]) => `<button class="${tab === k ? 'sel' : ''}" data-go="missions" data-p='{"tab":"${k}"}'>${n}</button>`).join('')}</div>`;
    let body = '';
    const row = (m, done, lock, kind) => `<div class="card mission ${done ? 'done' : ''} ${lock ? 'locked' : ''}"><div><b>${done ? '✅ ' : lock ? '🔒 ' : ''}${esc(m.title)}</b><small>${esc(m.desc)}</small><small>${byId[m.from].name} → ${byId[m.to].name} · ${DIFFICULTIES[m.diff].name} · ${fmtMoney(m.reward)}</small>${lock ? `<small class="bad">${lock}</small>` : ''}</div>${lock ? '' : `<button class="btn sm ${done ? 'alt' : 'green'}" data-act="${kind === 'career' ? 'startMission' : 'openChallenge'}" data-v="${m.id}">${done ? 'Replay' : 'Start'}</button>`}</div>`;
    if (tab === 'career') body = MISSIONS.map((m, i) => { const prev = i > 0 && !d.missionsDone[MISSIONS[i - 1].id]; const dl = !diffUnlocked(d, m.diff); return row(m, d.missionsDone[m.id], prev ? `Finish “${MISSIONS[i - 1].title}” first` : dl ? `Needs ${DIFFICULTIES[m.diff].unlockRides} completed rides` : '', 'career'); }).join('');
    else if (tab === 'challenges') body = CHALLENGES.map((m) => row(m, d.challengesDone[m.id], !diffUnlocked(d, m.diff) ? `Needs ${DIFFICULTIES[m.diff].unlockRides} completed rides` : '', 'chal')).join('');
    else body = ACHIEVEMENTS.map((a) => `<div class="card ${d.achievements[a.id] ? 'done' : 'locked'}"><div><b>${d.achievements[a.id] ? '🎖 ' : '🔒 '}${a.name}</b><small>${a.desc} · +৳100</small></div></div>`).join('');
    return `<section class="screen panel">${head('Missions', d, 'menu')}${tabs}<div class="scroll">${body}</div></section>`;
  },

  garage: ({ d, p, app }) => {
    const tab = p.tab || 'perf', st = vehicleStats(d.upgrades);
    const tabs = `<div class="tabs">${[['perf', 'Performance'], ['custom', 'Customize'], ['charge', 'Charge & Repair']].map(([k, n]) => `<button class="${tab === k ? 'sel' : ''}" data-go="garage" data-p='{"tab":"${k}"}'>${n}</button>`).join('')}</div>`;
    let body = '';
    if (tab === 'perf') body = Object.entries(UPGRADES).map(([k, u]) => { const l = d.upgrades[k], max = l >= u.max, cost = upgradeCost(k, l); return `<div class="card up"><div class="ico">${u.icon}</div><div class="grow"><b>${u.name}</b> <span class="stars">${stars(l)}</span><small>${u.desc}</small><small class="eff">Now: ${u.effect(l)}${max ? '' : ` → ${u.effect(l + 1)}`}</small></div><button class="btn sm ${d.wallet >= cost ? 'gold' : 'alt'}" data-act="buyUp" data-v="${k}" ${max ? 'disabled' : ''}>${max ? 'MAX' : fmtMoney(cost)}</button></div>`; }).join('');
    else if (tab === 'custom') body = Object.entries(CUSTOMS).map(([cat, c]) => `<h4>${c.name}</h4><div class="swatches">${c.items.map((i) => { const owned = d.owned.includes(cat + ':' + i.id), eq = cat === 'acc' ? d.custom.acc.includes(i.id) : d.custom[cat] === i.id; return `<button class="sw ${eq ? 'sel' : ''}" data-act="buyCustom" data-cat="${cat}" data-v="${i.id}">${i.color !== undefined ? `<i style="background:#${i.color.toString(16).padStart(6, '0')}"></i>` : '<i class="acc">✨</i>'}<span>${i.name}</span><small>${eq ? (cat === 'acc' ? 'ON — tap to remove' : 'Equipped') : owned ? 'Owned' : fmtMoney(i.price)}</small></button>`; }).join('')}</div>`).join('');
    else { const missing = 100 - Math.round(d.battery), cost = Math.ceil(missing * 0.6); body = `<div class="card info"><div class="kv"><span>Battery</span><b>${Math.round(d.battery)}%</b></div><div class="battbar"><i style="width:${d.battery}%"></i></div><div class="kv"><span>Max speed</span><b>${Math.round(st.maxSpeed * 3.6)} km/h</b></div><div class="kv"><span>Energy efficiency</span><b>${Math.round((1 / st.energyFactor) * 100)}%</b></div></div><button class="btn big green" data-act="recharge" ${missing <= 0 || d.wallet < cost ? 'disabled' : ''}>🔌 Recharge to 100% — ${fmtMoney(cost)}</button>${d.wallet < cost ? '<p class="note bad">Not enough money — complete a ride first.</p>' : ''}<div class="card info"><div class="kv"><span>${t('damage')}</span><b>${Math.round(d.damage || 0)}%</b></div><div class="battbar"><i style="width:${100 - (d.damage || 0)}%;background:linear-gradient(90deg,#ff5a4a,#ffd35a)"></i></div><small>Damage lowers top speed, acceleration and braking. Collisions and potholes cause it.</small></div><button class="btn big gold" data-act="repair" ${(d.damage || 0) < 1 || d.wallet < Math.ceil((d.damage || 0) * 3) ? 'disabled' : ''}>🔧 ${t('repair')} — ${fmtMoney(Math.ceil((d.damage || 0) * 3))}</button>`; }
    return `<section class="screen garage"><header class="bar-top">${back('menu')}<h2>Garage</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header><div class="gpanel">${tabs}<div class="scroll">${body}</div></div></section>`;
  },

  profile: ({ d }) => {
    const ri = rankIndex(d.police.points), nx = RANKS[ri + 1];
    return `<section class="screen panel">${head('Profile', d, 'menu')}<div class="scroll">
      <label class="field">Driver name<input data-change="setName" maxlength="16" value="${esc(d.name)}" /></label>
      <div class="card info"><div class="kv"><span>Rides completed</span><b>${d.stats.rides}</b></div><div class="kv"><span>Total earned</span><b>${fmtMoney(d.stats.earned)}</b></div><div class="kv"><span>Collisions</span><b>${d.stats.collisions}</b></div><div class="kv"><span>Perfect rides</span><b>${d.stats.perfect}</b></div><div class="kv"><span>Places delivered to</span><b>${d.stats.places.length}/24</b></div><div class="kv"><span>Police rank</span><b>${RANKS[ri].name}</b></div><div class="kv"><span>Police shifts</span><b>${d.police.shifts}</b></div><div class="kv"><span>Achievements</span><b>${Object.keys(d.achievements).length}/${ACHIEVEMENTS.length}</b></div>${nx ? `<p class="note">${nx.points - d.police.points} career points to ${nx.name}</p>` : ''}</div>
      <button class="btn alt" data-go="missions" data-p='{"tab":"ach"}'>🎖 View achievements</button></div></section>`;
  },

  wallet: ({ d }) => {
    const days = Object.keys(d.daily).sort().reverse().slice(0, 7);
    return `<section class="screen panel">${head('Wallet', d, 'menu')}<div class="scroll">
      <div class="card info center"><small>Balance</small><div class="huge">${fmtMoney(d.wallet)}</div><div class="kv"><span>Today’s income</span><b>${fmtMoney(d.daily[new Date().toISOString().slice(0, 10)] || 0)}</b></div></div>
      <h4>Daily income</h4>${days.length ? days.map((k) => `<div class="kv card"><span>${k}</span><b>${fmtMoney(d.daily[k])}</b></div>`).join('') : '<p class="note">No income yet.</p>'}
      <h4>Recent transactions</h4>${d.log.length ? d.log.slice(0, 15).map((t) => `<div class="kv card"><span>${esc(t.reason)}</span><b class="${t.amount < 0 ? 'bad' : 'good'}">${t.amount < 0 ? '−' : '+'}${fmtMoney(Math.abs(t.amount))}</b></div>`).join('') : '<p class="note">Nothing yet.</p>'}</div></section>`;
  },

  settings: ({ d }) => `<section class="screen panel">${head(t('settings'), d, 'menu')}<div class="scroll">
    <label class="field">${t('language')}<select data-change="setLang"><option value="en" ${d.settings.lang === 'en' ? 'selected' : ''}>English</option><option value="bn" ${d.settings.lang === 'bn' ? 'selected' : ''}>বাংলা</option></select></label>
    <label class="field row"><span>${t('sound')}</span><input type="checkbox" data-change="setSound" ${d.settings.sound ? 'checked' : ''} /></label>
    <label class="field">${t('volume')}<input type="range" min="0" max="1" step="0.05" value="${d.settings.volume}" data-change="setVolume" /></label>
    <label class="field">${t('quality')}<select data-change="setQuality">${['low', 'medium', 'high'].map((q) => `<option ${d.settings.quality === q ? 'selected' : ''}>${q}</option>`).join('')}</select></label>
    <label class="field">${t('camera')}<select data-change="setCam"><option value="chase" ${d.settings.cam === 'chase' ? 'selected' : ''}>Chase (close)</option><option value="far" ${d.settings.cam === 'far' ? 'selected' : ''}>Far</option><option value="side" ${d.settings.cam === 'side' ? 'selected' : ''}>Side view</option><option value="fp" ${d.settings.cam === 'fp' ? 'selected' : ''}>Driver view</option></select></label>
    <label class="field">${t('controls')}<select data-change="setCtl"><option value="buttons" ${d.settings.ctl === 'buttons' ? 'selected' : ''}>${t('buttons')}</option><option value="wheel" ${d.settings.ctl === 'wheel' ? 'selected' : ''}>${t('wheel')}</option></select></label>
    <label class="field">${t('sens')}<input type="range" min="0.5" max="1.6" step="0.1" value="${d.settings.sens}" data-change="setSens" /></label>
    <label class="field row"><span>${t('lefty')}</span><input type="checkbox" data-change="setLefty" ${d.settings.lefty ? 'checked' : ''} /></label>
    <label class="field">${t('weather')}<select data-change="setWx2"><option value="auto" ${d.settings.weather === 'auto' ? 'selected' : ''}>Random</option><option value="clear" ${d.settings.weather === 'clear' ? 'selected' : ''}>Always clear</option><option value="rain" ${d.settings.weather === 'rain' ? 'selected' : ''}>Always rain</option></select></label>
    <div class="card"><b>Controls</b><small>Keyboard: ←/→ or A/D steer · ↑/W accelerate · Space brake · ↓/S reverse · H horn · C camera · Esc pause</small><small>Tip: to enter a side street or goli, drive to the kerb side of the avenue at its mouth, then turn in.</small></div>
    <button class="btn red" data-act="resetAll">${t('reset')}</button><p class="credit">DHAKA TRAFFIC GAME · Developed by Md. Rezwanul Islam</p></div></section>`,

  pause: ({ app }) => `<section class="screen overlay"><div class="dialog"><h2>${t('paused')}</h2>
    <button class="btn big green" data-act="resume">▶ ${t('resume')}</button>
    <label class="field row"><span>Sound</span><input type="checkbox" data-change="setSound" ${app.data.settings.sound ? 'checked' : ''} /></label>
    <button class="btn red" data-act="quit">✖ ${app.mode === 'police' ? 'End shift (no salary)' : 'Quit (no payment)'}</button></div></section>`,

  result: ({ app }) => {
    const r = app.result, rows = [];
    if (r.kind === 'ride') rows.push(['Agreed fare', fmtMoney(r.fare)], ['Tip', fmtMoney(r.tip)], ['Collision fines', '−' + fmtMoney(r.fines)]);
    if (r.reward || (r.objectives || []).length) rows.push(['Objective reward', fmtMoney(r.reward)]);
    return `<section class="screen overlay"><div class="dialog wide"><h2>${r.kind === 'challenge' && !r.allOk ? '❌ Challenge Failed' : '🎉 Trip Complete!'}</h2><p class="sub">${esc(r.title)}</p>
      ${rows.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}<div class="kv total"><span>Earned</span><b>${fmtMoney(r.payout)}</b></div>
      <div class="kv"><span>Satisfaction</span><b>${r.sat}%</b></div><div class="kv"><span>Collisions</span><b>${r.collisions}</b></div><div class="kv"><span>Time</span><b>${fmtTime(r.elapsed)}</b></div><div class="kv"><span>Battery used</span><b>${Math.round(r.battUsed)}%</b></div>
      ${r.objectives.length ? `<h4>Objectives</h4>${r.objectives.map((o) => `<div class="obj ${o.ok ? 'ok' : 'no'}">${o.ok ? '✔' : '✖'} ${esc(o.text)}</div>`).join('')}` : ''}
      ${app.newAch.length ? `<div class="card"><b>🎖 Achievement unlocked!</b>${app.newAch.map((a) => `<small>${esc(a)} (+৳100)</small>`).join('')}</div>` : ''}
      <button class="btn big green" data-act="again">↻ Another ride</button><button class="btn alt" data-go="garage">🔧 Garage</button><button class="btn alt" data-go="menu">🏠 Menu</button></div></section>`;
  },

  gameover: ({ app }) => `<section class="screen overlay"><div class="dialog"><h2>💥 Trip Failed</h2><p class="sub">${esc(app.failReason)}</p>
    <div class="kv"><span>Collisions</span><b>${app.failInfo.collisions}</b></div><div class="kv"><span>Fines paid</span><b>${fmtMoney(app.failInfo.paid)}</b></div><div class="kv"><span>Time</span><b>${fmtTime(app.failInfo.elapsed)}</b></div>
    <button class="btn big green" data-act="retry">↻ Try again</button><button class="btn alt" data-go="garage">🔧 Garage</button><button class="btn alt" data-go="menu">🏠 Menu</button></div></section>`,

  police: ({ d }) => {
    const ri = rankIndex(d.police.points), rk = RANKS[ri], nx = RANKS[ri + 1], P = d.police, l = P.last;
    return `<section class="screen panel">${head('Traffic Police', d, 'modes')}<div class="scroll">
      <div class="card info"><div class="kv"><span>Rank</span><b>${rk.name}</b></div><div class="kv"><span>Base hourly pay</span><b>${fmtMoney(rk.hourly)}/hr</b></div><div class="kv"><span>Career points</span><b>${P.points}${nx ? ` / ${nx.points}` : ' (max)'}</b></div><div class="battbar"><i style="width:${nx ? Math.min(100, ((P.points - rk.points) / (nx.points - rk.points)) * 100) : 100}%"></i></div><div class="kv"><span>Shifts · tickets issued</span><b>${P.shifts} · ${P.tickets}</b></div></div>
      <div class="card"><b>How it works</b><small>Switch the signal with N–S / E–W / WALK. Tap red-flashing cars to ticket them, amber cars to tow, and obey the control-room radio (ambulances, rallies, breakdowns). Use 🎥 for the officer’s own view. Keep flow high, avoid accidents and illegal crossings. A shift lasts 3 minutes (08:00–16:00).</small></div>
      <button class="btn big green" data-act="startPolice">👮 Start Shift</button>
      ${l ? `<div class="card info"><b>Last shift</b><div class="kv"><span>Vehicles passed</span><b>${l.passed}/${l.target}</b></div><div class="kv"><span>Average flow</span><b>${Math.round(l.flowAvg * 100)}%</b></div><div class="kv"><span>Accidents · tickets</span><b>${l.accidents} · ${l.tickets}</b></div></div>` : ''}
      <h4>Improve the city (uses your wallet)</h4>
      ${Object.entries(INFRA).map(([k, u]) => { const lv = P.infra[k], max = lv >= 5, cost = infraCost(k, lv); return `<div class="card up"><div class="ico">${u.icon}</div><div class="grow"><b>${u.name}</b> <span class="stars">${stars(lv)}</span><small>${u.desc}</small><small class="eff">Now: ${u.effect(lv)}${max ? '' : ` → ${u.effect(lv + 1)}`}</small></div><button class="btn sm ${d.wallet >= cost ? 'gold' : 'alt'}" data-act="buyInfra" data-v="${k}" ${max ? 'disabled' : ''}>${max ? 'MAX' : fmtMoney(cost)}</button></div>`; }).join('')}</div></section>`;
  },

  policeReport: ({ app }) => {
    const r = app.report;
    return `<section class="screen overlay"><div class="dialog wide"><h2>🕓 Shift Complete</h2><p class="sub">${r.promoted ? '🎖 Promoted to ' + RANKS[r.newRank].name + '! Bonus ' + fmtMoney(r.promoBonus) : RANKS[r.rank].name}</p>
      <div class="kv"><span>Hourly salary</span><b>${fmtMoney(r.hourly)}</b></div><div class="kv"><span>Ticket & tow pay</span><b>${fmtMoney(r.ticketPay)}</b></div><div class="kv"><span>Throughput bonus (${r.passed}/${r.target})</span><b>${fmtMoney(r.bonusThru)}</b></div><div class="kv"><span>Safety bonus</span><b>${fmtMoney(r.bonusSafe)}</b></div><div class="kv total"><span>Daily salary</span><b>${fmtMoney(r.total + (r.promoBonus || 0))}</b></div>
      <div class="kv"><span>Average flow</span><b>${Math.round(r.flowAvg * 100)}%</b></div><div class="kv"><span>Accidents · red-light runners · illegal crossings</span><b>${r.accidents} · ${r.runners} · ${r.jay}</b></div><div class="kv"><span>Radio calls · ambulances cleared</span><b>${r.radio} · ${r.amb}</b></div><div class="kv"><span>Career points</span><b>+${r.points}</b></div>
      <button class="btn big green" data-act="startPolice">↻ Another shift</button><button class="btn alt" data-go="police">🏙 Improve city</button><button class="btn alt" data-go="menu">🏠 Menu</button></div></section>`;
  },

  map: ({ d, app }) => `<section class="screen map-screen"><header class="bar-top">${back('menu')}<h2>Dhaka Map</h2><div class="wallet-chip">${fmtMoney(d.wallet)}</div></header>
    <div id="map"></div>
    <div class="map-panel"><div class="row2"><select id="m-from">${locOpts(app.setup.pickup)}</select><select id="m-to">${locOpts(app.setup.dest)}</select></div>
      <div id="m-info" class="note">Real map: OpenStreetMap tiles + OSRM route (internet required). Tap a marker to pick it.</div>
      <div class="row2"><button class="btn alt sm" id="m-route">Show route</button><button class="btn green sm" id="m-use">Use for a ride</button></div></div></section>`,
};
