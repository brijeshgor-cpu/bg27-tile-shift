// Offline support. Everything the game needs is saved on first visit, so it plays with no connection.
// Pages: try the network first (so updates show at once) but give up after 3 seconds and use the saved copy.
// Fonts: saved copy first. Bump CACHE when files change so phones drop the old copy.
const CACHE='bg27-tile-shift-v10';
// Every BG Studios app shares the brijeshgor-cpu.github.io origin and so one Cache Storage. This worker deletes only
// its own older caches (names starting 'bg27-tile-shift-v') and reads only from its own named cache, never the global
// caches.match(), so updating it never removes another app's offline copy.
const fromCache = (req, opts) => caches.open(CACHE).then((c) => c.match(req, opts));
const FILES=['./','index.html','manifest.webmanifest',
  'icons/icon.svg','icons/favicon-32.png','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png',
  'help/open-light.webp','help/open-dark.webp','help/shift-light.webp','help/shift-dark.webp','help/turn-light.webp','help/turn-dark.webp'];
const FONTS=['fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter((k) => k.startsWith('bg27-tile-shift-v') && k !== CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(r,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res};
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(FONTS.includes(u.hostname)){e.respondWith(fromCache(r).then(m=>m||fetch(r).then(res=>put(r,res))));return}
  if(u.origin!==location.origin) return;
  const net=fetch(r).then(res=>put(r,res));
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(()=>fromCache(r,{ignoreSearch:true}));
  e.respondWith(Promise.race([net.catch(()=>null),slow]).then(res=>res||net)
    .catch(()=>null).then(res=>res||fromCache(r,{ignoreSearch:true})).then(m=>m||fromCache('./')));
});
