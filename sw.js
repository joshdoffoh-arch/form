// Service worker: caches the app so it opens instantly and works offline.
// Bump VERSION whenever you change the app so phones pick up the new files.
const VERSION = 'form-v140';
const FILES = ['./', './index.html', './rankTables.js', './speedRules.js', './exercises.js', './recoveryRules.js', './blueprintRules.js', './blueprint.js', './blueprint.css', './rulesConfig.js', './homeGuide.js', './homeGuide.css', './reminders.js', './prestige.js', './prestige.css', './recoveryTab.js', './recoveryTab.css', './wwbd.js', './wwbd.css', './manifest.json', './phone.html', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon.svg', './icons/favicon-64.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));   // one missing file can't break the install
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
// App files: network first (so updates show up), but if the network is slow or gone, use the saved copy.
// Account & sync requests (supabase.co) are never cached: they always go straight to the internet.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.url.includes('supabase.co')) return;
  if (req.url.includes('/demos/') || req.headers.get('range')) return;   // demo videos: let the phone stream them directly (iPhones need this)
  e.respondWith(new Promise(resolve => {
    let done = false;
    const fallback = () => caches.match(req).then(r => { if (r && !done) { done = true; resolve(r); } return r; });
    const timer = setTimeout(fallback, 3500);              // weak signal: show the saved app after 3.5s
    fetch(req).then(res => {
      clearTimeout(timer);
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      if (!done) { done = true; resolve(res); }
    }).catch(() => { clearTimeout(timer); fallback().then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
  }));
});

// Push reminders (sent by the Supabase function form-push)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'FORM', { body: d.body || '', icon: './icons/icon-192.png', badge: './icons/icon-192.png', data: { url: d.url || './index.html?full=1' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) { if ('navigate' in c) c.navigate(url); return c.focus(); }
    return clients.openWindow(url);
  }));
});
