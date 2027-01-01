self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', function(e){
  let d = {};
  try { d = e.data.json(); } catch(err) { d = { title:'Benzo', body: e.data ? e.data.text() : '' }; }
  const opts = {
    body: d.body || '',
    tag: d.tag || 'benzo',
    renotify: true,
    vibrate: d.vibrate || [200,100,200],
    requireInteraction: false,
    dir: 'rtl',
    lang: 'ar',
    data: { url: d.url || '/benzo/' }
  };
  e.waitUntil(self.registration.showNotification(d.title || 'Benzo', opts));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/benzo/';
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(list => {
    for (const c of list) { if (c.url.includes('/benzo')) return c.focus(); }
    return clients.openWindow(url);
  }));
});
