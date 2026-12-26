// Opens the app from the copy on this phone, but only when nothing is in doubt. In any doubt it asks the site first, as it always did.
// VERSION is stamped by build.sh on every build. Beside the copy the page keeps two notes (79-updates.js): 'opened', it started properly here, and 'newest', when the site last said there is nothing newer.
const PREFIX = 'hcp-', VERSION = PREFIX + '2026.12.26-0533';   // only touch this app's caches
const TRUST = 3*864e5;      // how long the site's word that this is the newest version counts
const PATIENCE = 4000;      // how long to wait for the site before the copy opens anyway
const GIVE_UP = 60000;      // a download that stalls stops here, so it can't stand in the way of the next one
const REST = ['./manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './fonts/cinzel-latin.woff2', './fonts/roboto-condensed-latin.woff2'];
const mine = async path => (await caches.open(VERSION)).match(path);
const limit = (p, ms) => new Promise((yes, no) => { const t = setTimeout(() => no(new Error('too slow')), ms); p.then(yes, no).finally(() => clearTimeout(t)); });

// A new version is only kept when it came whole, is the one this file belongs to, fits its fingerprint and can be read as a script. Otherwise the phone keeps the version it has and tries again later.
async function sound(html){
  const text = html.replace(/\r\n?/g, '\n'), from = text.indexOf('\n<script>') + 9, code = text.slice(from, text.indexOf('</script>', from));
  if(from < 9 || !code.includes("APP_VERSION = '2026.12.26-0533'") || !text.trimEnd().endsWith('</html>')) return false;
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)));
  if(!text.includes("script-src 'sha256-" + btoa(String.fromCharCode(...sum)) + "'")) return false;
  try{ new Function(code); }catch(e){ if(e instanceof SyntaxError) return false; }   // only reads it, runs nothing
  return true;
}
async function collect(signal){
  const r = await fetch('./index.html', { cache:'no-cache', signal });
  if(!r.ok || r.redirected || !await sound(await r.clone().text())) throw new Error('This version was refused');
  const c = await caches.open(VERSION); await c.addAll(REST.map(u => new Request(u, { cache:'no-cache', signal }))); await c.put('./index.html', r);
}
self.addEventListener('install', e => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), GIVE_UP);
  e.waitUntil(collect(stop.signal).then(() => self.skipWaiting(), async err => { await caches.delete(VERSION); throw err; }).finally(() => clearTimeout(t)));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// Trust is used up by opening the app. The page gives it back once it has started, so a copy that stays blank is doubted the next time.
async function trusted(){
  const c = await caches.open(VERSION), newest = await c.match('./newest'), age = newest ? Date.now() - Number(await newest.text()) : -1;   // below zero: the clock went back
  return await c.delete('./opened') && age >= 0 && age < TRUST;
}
async function openApp(req){
  const saved = await mine('./index.html'); if(!saved) return fetch(req);
  if(await trusted()) return saved;
  // Only the app's own page may open here, never an error page.
  const ask = async () => { const r = await fetch('./index.html', { cache:'no-cache' }); if(!r.ok || r.redirected) throw new Error('not the app'); return new Response(await r.arrayBuffer(), { headers:{ 'Content-Type':'text/html; charset=utf-8' } }); };
  return limit(ask(), PATIENCE).catch(() => saved);
}
// Lettering for names in other alphabets is kept once it has been used.
async function openFile(req, url){
  const hit = await mine(url.pathname); if(hit) return hit;
  const r = await fetch(req); if(r.ok && /\/fonts\/[^/]+$/.test(url.pathname)){ const c = r.clone(); caches.open(VERSION).then(x => x.put(url.pathname, c)).catch(() => {}); }
  return r;
}
self.addEventListener('fetch', e => {
  const req = e.request; if(req.method !== 'GET') return;
  const url = new URL(req.url), home = new URL('./', self.location).pathname;
  if(url.origin !== location.origin || url.pathname.endsWith('version.json')) return;   // always straight from the network
  if(req.mode !== 'navigate') e.respondWith(openFile(req, url));
  else if(url.pathname === home || url.pathname === home + 'index.html') e.respondWith(openApp(req).catch(() => fetch(req)));   // if the copy can't be read at all
});
