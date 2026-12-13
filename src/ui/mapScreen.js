import { LOCATIONS, byId, DHAKA_CENTER, roadKm } from '../data/locations.js';
// Real geographic map: OpenStreetMap tiles via Leaflet, route via the public OSRM demo server.
// Both need internet; every failure falls back to a straight dashed line + a distance estimate.
let map = null;
export function unmountMap() { if (map) { map.remove(); map = null; } }
export async function mountMap(app) {
  const el = document.getElementById('map'), info = document.getElementById('m-info');
  let L;
  try { const mod = await import('leaflet'); L = mod.default || mod; await import('leaflet/dist/leaflet.css'); }
  catch (e) { info.textContent = 'Map library failed to load.'; return; }
  if (!document.getElementById('map')) return;
  map = L.map(el).setView(DHAKA_CENTER, 12);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap contributors' }).addTo(map);
  let warned = false; tiles.on('tileerror', () => { if (!warned) { warned = true; info.textContent = 'Map tiles could not load (offline?). Markers and route estimates still work.'; } });
  const from = document.getElementById('m-from'), to = document.getElementById('m-to'); let line = null, pick = 0;
  const bounds = [];
  for (const l of LOCATIONS) {
    const m = L.circleMarker([l.lat, l.lng], { radius: 7, color: '#fff', weight: 2, fillColor: '#d6212f', fillOpacity: 1 }).addTo(map).bindTooltip(l.name);
    m.on('click', () => { const sel = pick++ % 2 ? to : from; sel.value = l.id; sync(); });
    bounds.push([l.lat, l.lng]);
  }
  map.fitBounds(bounds, { padding: [20, 20] });
  const sync = () => { app.setup.pickup = from.value; app.setup.dest = to.value; };
  from.onchange = to.onchange = sync;
  document.getElementById('m-use').onclick = () => { sync(); app.go('setup', { mode: 'ride' }); };
  document.getElementById('m-route').onclick = async () => {
    sync(); const a = byId[from.value], b = byId[to.value]; if (line) { line.remove(); line = null; }
    if (a === b) { info.textContent = 'Choose two different places.'; return; }
    info.textContent = 'Fetching route…';
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`, { signal: ctl.signal });
      const j = await r.json(); const rt = j.routes && j.routes[0]; if (!rt) throw new Error('no route');
      line = L.geoJSON(rt.geometry, { style: { color: '#1b6fd1', weight: 5 } }).addTo(map); map.fitBounds(line.getBounds(), { padding: [30, 30] });
      info.textContent = `Real road route: ${(rt.distance / 1000).toFixed(1)} km, about ${Math.round(rt.duration / 60)} min (OSRM, without live traffic).`;
    } catch (e) {
      line = L.polyline([[a.lat, a.lng], [b.lat, b.lng]], { color: '#d6212f', dashArray: '6 8' }).addTo(map); map.fitBounds(line.getBounds(), { padding: [30, 30] });
      info.textContent = `Routing service unavailable. Straight line shown; estimated road distance ${roadKm(a, b).toFixed(1)} km.`;
    } finally { clearTimeout(t); }
  };
}
