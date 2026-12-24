// Offline support. VERSION is stamped by build.sh on every build.
const PREFIX = 'hcp-';   // only touch this app's caches
const VERSION = PREFIX + '2026.12.24-0109';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') {
    // Network first so updates arrive; the saved app when offline or when the site answers with an error.
    // Only the app's own page may replace the saved copy, never an error page or another page on this site.
    const home = /\/(index\.html)?$/.test(url.pathname) && url.pathname.split('/').length === new URL('./', self.location).pathname.split('/').length, saved = () => home ? caches.match('./index.html') : caches.match(req);
    e.respondWith(fetch(req, {cache: 'no-store'}).then(async r => {
      if (home && r.ok && !r.redirected) { const c = r.clone(); caches.open(VERSION).then(x => x.put('./index.html', c)); return r; }
      return r.status >= 500 || (home && r.status >= 400) ? (await saved()) || r : r;
    }).catch(async () => (await saved()) || Response.error()));
    return;
  }
  if (url.pathname.endsWith('version.json')) return; // always straight from the network
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
