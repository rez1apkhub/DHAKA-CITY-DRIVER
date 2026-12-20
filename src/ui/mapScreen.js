import {areaRoute56} from '../core/livingCity.js';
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
  if (!el.isConnected||document.getElementById('map')!==el) return;
  map = L.map(el).setView(DHAKA_CENTER, 12);const localMap=map;
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap contributors' }).addTo(map);
  let warned = false; tiles.on('tileerror', () => { if (!warned) { warned = true; info.textContent = 'Map tiles could not load (offline?). Markers and route estimates still work.'; } });
  const from = document.getElementById('m-from'), to = document.getElementById('m-to'); let line = null, seq = 0;
  const markers=[];
  const sync = (fit=true) => {
    app.setup.pickup=from.value;app.setup.dest=to.value;
    for(const m of markers)m.remove();markers.length=0;
    const a=byId[from.value],b=byId[to.value];
    for(const [place,color,title] of [[a,'#259cd9','Start'],[b,'#e13d4a','Destination']]){
      markers.push(L.circleMarker([place.lat,place.lng],{radius:8,color:'#fff',weight:2,fillColor:color,fillOpacity:1}).addTo(map).bindTooltip(title+': '+place.name));
    }
    if(fit){
      if(line)line.remove();
      if(a!==b){line=L.polyline(areaRoute56(a,b).map(v=>[v.l.lat,v.l.lng]),{color:'#396fa4',dashArray:'6 8',weight:4}).addTo(localMap);localMap.fitBounds(line.getBounds(),{padding:[35,35],maxZoom:15});info.textContent='Approximate district route · not GPS directions';return;}
      line=null;
    }
    if(fit)map.fitBounds([[a.lat,a.lng],[b.lat,b.lng]],{padding:[35,35],maxZoom:15});
  };
  from.onchange=to.onchange=()=>{seq++;if(line){line.remove();line=null;}sync();};
  sync();
  document.getElementById('m-use').onclick = () => { sync(); app.go('setup', { mode: 'ride' }); };
  document.getElementById('m-route').onclick = async () => {
    sync(); const current=++seq;const a = byId[from.value], b = byId[to.value]; if (line) { line.remove(); line = null; }
    if (a === b) { info.textContent = 'Choose two different places.'; return; }
    info.textContent = 'Fetching route…';
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`, { signal: ctl.signal });
      const j = await r.json(); if(current!==seq||map!==localMap||!el.isConnected)return;const rt = j.routes && j.routes[0]; if (!rt) throw new Error('no route');
      line = L.geoJSON(rt.geometry, { style: { color: '#1b6fd1', weight: 5 } }).addTo(map); map.fitBounds(line.getBounds(), { padding: [30, 30] });
      info.textContent = `Real road route: ${(rt.distance / 1000).toFixed(1)} km, about ${Math.round(rt.duration / 60)} min (OSRM, without live traffic).`;
    } catch (e) {
      if(current!==seq||map!==localMap||!el.isConnected)return;line = L.polyline(areaRoute56(a,b).map(v=>[v.l.lat,v.l.lng]), { color: '#d6212f', dashArray: '6 8' }).addTo(map); map.fitBounds(line.getBounds(), { padding: [30, 30] });
      info.textContent = `Routing service unavailable. Approximate district route shown; estimated road distance ${roadKm(a, b).toFixed(1)} km.`;
    } finally { clearTimeout(t); }
  };
}
