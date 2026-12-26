/* ============ Opening from the saved copy, and updates ============ */
// sw.js opens the app from the copy on this phone when nothing is in doubt. It goes by two notes kept beside that copy: 'opened' (this version started properly here) and 'newest' (the site has nothing newer).
const SITE = location.protocol==='https:' && !DEMO, shelf = v => 'hcp-'+v, notes = {};
async function note(name){
  if(!SITE || !window.caches) return; if(name) notes[name] = Date.now();
  try{ if(!await caches.has(shelf(APP_VERSION))) return; const c = await caches.open(shelf(APP_VERSION)); for(const n in notes) await c.put('./'+n, new Response(String(notes[n]))); }catch(e){}
}
// Reload by itself at most once every 10 minutes for the same version, in case the site is still handing out the old page.
function mayReload(v){
  let last = {}; try{ last = JSON.parse(sessionStorage.getItem('hcp-tried') || '{}'); }catch(e){}
  if(last.v === v && Date.now()-last.at < 6e5) return false;
  try{ sessionStorage.setItem('hcp-tried', JSON.stringify({ v, at:Date.now() })); }catch(e){ return false; }
  return true;
}
let touched = false, ready = '', leftAt = 0;   // ready: a newer version that is on this phone and opens next
if(SITE) for(const ev of ['pointerdown','keydown','wheel']) addEventListener(ev, ()=>{ touched = true; }, { capture:true, passive:true });
const idle = () => !typing() && !$('.yearbook') && !$('.figure');
// Brings a newer version to this phone in the background. True once it is here and sw.js has accepted it.
async function fetchUpdate(v){
  const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if(!r) return true;   // nothing saved on this device: reloading asks the site anyway
  await r.update(); const w = r.installing || r.waiting;
  if(w) await new Promise(done=>{ const look = ()=>{ if(w.state==='activated' || w.state==='redundant') done(); }; w.addEventListener('statechange', look); look(); setTimeout(done, 65000); });
  return caches.has(shelf(v));
}
// Ask the site which version is live. A newer one takes over by itself only while nothing has been touched. Otherwise it opens the next time, or when you come back to the app.
function checkForUpdate(manual){
  if(!SITE){ if(manual) toast('Updates','Updates only apply to the installed app.','shield'); return; }
  fetch('version.json?t=' + Date.now(), {cache:'no-store'}).then(r=>r.json()).then(async v=>{
    if(!v || !v.version) return;
    if(v.version===APP_VERSION){ note('newest'); if(manual) toast('Up to date', 'You have the newest version ('+APP_VERSION+').', 'shield'); return; }
    if(manual) toast('Updating','Loading the newest version\u2026','star');
    const here = await fetchUpdate(v.version).catch(()=>false);
    if(!here){ if(manual) toast('Not ready yet','The new version hasn\u2019t arrived complete. This one keeps working, so try again later.','shield'); return; }
    if(manual || (!touched && idle() && mayReload(v.version))) location.reload(); else ready = v.version;
  }).catch(()=>{ if(manual) toast('Offline','Couldn\u2019t reach the server. Try again with a connection.','cloud'); });
}
// Back in the app after more than a minute: the newer version may open now. Shorter trips, such as picking a photo, are never interrupted. True when it is about to open.
function cameBack(){
  if(Date.now()-leftAt < 6e4) return false; touched = false;
  if(!ready || !idle() || !mayReload(ready)) return false; location.reload(); return true;
}
