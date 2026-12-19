const CACHE = 'dhaka-traffic-v43-dropoff-hands-footpath';
self.addEventListener('install', e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','manifest.webmanifest','icons/icon-192.png','audio/night-drive.mp3'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dhaka-traffic-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin||r.headers.has('range'))return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{}));}return res;}).catch(async()=>{const c=await caches.open(CACHE);return (await c.match(r))||(r.mode==='navigate'?await c.match('./'):null)||Response.error();}));});
