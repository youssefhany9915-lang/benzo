const CACHE = 'benzo-v4';
const SHELL = ['/benzo/', '/benzo/index.html', '/benzo/manifest.json', 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (u.origin !== location.origin) return;            // Supabase + fonts go to the network
  if (!u.pathname.startsWith('/benzo')) return;
  e.respondWith(
    fetch(req).then(resp => {
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{});
      return resp;
    }).catch(() => caches.match(req).then(r => r || caches.match('/benzo/index.html')))
  );
});
self.addEventListener('push', function(e){
  let d = {};
  try { d = e.data.json(); } catch(err) { d = { title:'Benzo', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Benzo', {
    body: d.body || '', tag: d.tag || 'benzo', renotify: true,
    vibrate: d.vibrate || [200,100,200], dir: 'rtl', lang: 'ar',
    data: { url: d.url || '/benzo/' }
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/benzo/';
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(list => {
    for (const c of list) { if (c.url.includes('/benzo')) return c.focus(); }
    return clients.openWindow(url);
  }));
});
