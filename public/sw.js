const scope=self.registration.scope;
const prefix='dhaka-traffic:'+scope+':';
const CACHE=prefix+'v102';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(new URL('precache53.json',scope),{cache:'no-store'});
 if(!r.ok)throw Error('Offline manifest unavailable');
 const list=await r.json();
 const c=await caches.open(CACHE);
 await c.addAll(list.map(p=>new Request(new URL(p,scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(scope))return;
 if(r.headers.has('range')){
  if(!u.pathname.endsWith('.mp3'))return;
  e.respondWith((async()=>{
   const c=await caches.open(CACHE),cached=await c.match(r.url);
   if(!cached)return fetch(r);
   const bytes=await cached.arrayBuffer(),size=bytes.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(r.headers.get('range'));
   const invalid=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
   if(!m||(!m[1]&&!m[2])||(!m[1]&&Number(m[2])===0))return invalid();
   const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
   const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
   if(!Number.isSafeInteger(start)||start<0||start>=size||end<start)return invalid();
   return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1)}});
  })());return;
 }
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(r.mode!=='navigate'){
   const cached=await c.match(r);if(cached)return cached;
  }
  try{const res=await fetch(r);if(res.ok&&r.mode!=='navigate'&&res.type!=='opaque')await c.put(r,res.clone()).catch(()=>{});return res;}
  catch{return (await c.match(r))||(r.mode==='navigate'?await c.match(new URL('./',scope).href):null)||Response.error();}
 })());
});
