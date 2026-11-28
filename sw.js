const CACHE='rsi-triage-v12';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon-192-v3.png','./icons/icon-512-v3.png','./icons/maskable-512-v3.png','./icons/apple-touch-icon-v3.png','./icons/favicon-32-v3.png','./icons/logo-v3.png','./img/tub-kateter.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
// Nätverk först (så uppdateringar slår igenom), cache som reserv offline
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
});
