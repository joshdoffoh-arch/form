// Service worker: caches the app so it opens instantly and works offline.
// Bump VERSION whenever you change the app so phones pick up the new files.
const VERSION = 'form-v119';
const FILES = ['./', './index.html', './rankTables.js', './speedRules.js', './exercises.js', './recoveryRules.js', './blueprintRules.js', './blueprint.js', './blueprint.css', './rulesConfig.js', './homeGuide.js', './homeGuide.css', './manifest.json', './phone.html', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon.svg', './icons/favicon-64.png',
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
