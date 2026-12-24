/* ============ Apple Health: an iPhone Shortcut reads the numbers and hands them over ============ */
// A web app can't read Health. The Shortcut opens the app with the numbers behind the address, and copies them too, for the Paste button.
// They look like this: 2026-12-24;steps=5400, with yesterday's behind it if you like: 2026-12-24;steps=5400;2026-12-23;steps=10300
// What you enter by hand always wins (owner's rule): Health only raises what it filled in itself, and never touches a quest you changed that day.
function newHealth(){ state.health = { at:0, steps:0, asked:0, hand:{}, fill:{} }; }   // at: the last sync, asked: when the Sync button started one, hand: quests you changed yourself, fill: what Health entered. Both by day, for the last few days only
const HEALTH_KEEP = 2;
function pruneHealth(){ const old = addDays(todayKey(), -HEALTH_KEEP); for(const M of [state.health.hand, state.health.fill]) for(const k in M) if(k < old || !isObj(M[k])) delete M[k]; }
// Called by setVal() for everything you tick, change or undo.
function byHand(id, k){ if(k < addDays(todayKey(), -1)) return; pruneHealth(); const H = state.health.hand; (H[k] = H[k] || {})[id] = 1; }

// Shortcuts may write a number as 5400, 5,400, 5.400 or 5400.25. The sign this phone uses for decimals decides when it could be either.
function healthNumber(x, dec = (1.5).toLocaleString().includes(',') ? ',' : '.'){
  x = String(x).replace(/[\s\u00a0\u202f'\u2019]/g, ''); if(!/^\d[\d.,]*$/.test(x)) return NaN;
  const sep = dec===',' ? '.' : ',', [whole, ...rest] = x.split(dec), groups = whole.split(sep);
  if(rest.length > 1) return NaN;
  const grouped = groups.slice(1).every(g=>g.length===3), n = Math.floor(+(grouped ? groups.join('') : groups.length===2 && !rest.length ? groups.join('.') : 'x'));
  return n >= 0 && n <= 300000 ? n : NaN;
}
// The numbers by day: { '2026-12-24': { steps:5400 } }. null when it isn't from the Shortcut at all.
function readHealth(text){
  const L = String(text||'').trim().slice(0, 500).replace(/^.*#?health=/, '').split(/[;\n]/), out = {}; let k = '';
  for(const p of L){ const day = p.trim().match(/^(\d{4}-\d\d-\d\d)/), v = p.match(/^\s*steps\s*=(.*)$/i);
    if(day) out[k = day[1]] = out[day[1]] || {}; else if(v && k){ const n = healthNumber(v[1]); if(!isNaN(n)) out[k].steps = n; } }
  return Object.keys(out).some(d=>out[d].steps !== undefined) ? out : null;
}
// What a number of steps is worth for this quest: the bubble it reaches, or 1 for a quest with the steps in its name.
function stepsValue(t, k, steps){
  if((t.cadence||'daily') !== 'daily') return null; const c = cfgAt(t, k);
  if(c.type==='tiers') return /^steps?$/i.test(c.unit||'') ? (tierFor(c, steps)||{ amt:0 }).amt : null;
  const m = c.type==='once' && String(t.name).match(/(\d[\d.,]*)\s*(k)?\s*steps\b/i); if(!m) return null;
  const goal = m[2] ? parseFloat(m[1].replace(',', '.'))*1000 : healthNumber(m[1]); return goal >= 500 ? (steps >= goal ? 1 : 0) : null;
}
// Enters the numbers. Says how it went: { steps, quests, kept, raised }.
function applyHealth(days){
  const H = state.health, today = todayKey(), got = { steps:0, quests:0, kept:0, raised:0 }, todo = [];
  for(const k of [addDays(today,-1), today]){ const n = (days[k]||{}).steps; if(n === undefined) continue; if(k===today) got.steps = n;
    for(const t of state.tasks){ if(t.deleted || !isActive(t,k) || !dueOn(t,k)) continue; const v = stepsValue(t, k, n); if(v === null) continue;
      const cur = (state.log[k]||{})[t.id]||0, mine = (H.fill[k]||{})[t.id]||0; if(k===today) got.quests++;
      if((H.hand[k]||{})[t.id] || cur !== mine){ if(k===today) got.kept++; continue; }
      if(v > cur) todo.push([t.id, k, v]); } }
  got.raised = todo.length;
  const enter = () => { pruneHealth(); H.at = Date.now(); H.steps = got.steps; const was = viewDate;
    for(const [id, k, v] of todo){ viewDate = k; setVal(id, v, true); (H.fill[k] = H.fill[k] || {})[id] = v; } viewDate = was; };
  if(todo.length) mutate(enter); else { enter(); save(); dataDirty = false; }
  return got;
}
// Takes over what the Shortcut sent. { ok, title, steps, text } for whoever tells it: the pop-up after the Sync button, a short message otherwise.
function takeHealth(text){
  const days = readHealth(text), today = todayKey(), no = text => ({ ok:false, text });
  if(!days) return no('There are no numbers from the Shortcut to paste.');
  if(!days[today] && !days[addDays(today,-1)]) return no('These numbers are from another day.');
  const g = applyHealth(days);
  return { ok:true, steps:days[today] ? g.steps : null, text:!days[today] ? 'Yesterday is up to date.' : !g.quests ? 'No quest counts steps today.' : g.kept===g.quests ? 'Your own entry stays.' : g.raised ? 'Your quest is up to date.' : '' };
}
// Opened by the Shortcut. The numbers leave the address at once, so they count one time only.
function healthFromAddress(later){
  if(!/^#health=/.test(location.hash)) return null; let text = location.hash; try{ text = decodeURIComponent(text); }catch(e){}
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  const got = takeHealth(text); if(!later) tellSync(got); return got;
}

/* ---- The Sync button: it starts the Shortcut, and the pop-up waits for the numbers ---- */
const SYNC_NAME = 'Codex Sync', SYNC_WAIT = 120000;   // the name the Shortcut must have
const syncShown = () => view==='today' && !/Android/i.test(navigator.userAgent);   // there are no Shortcuts on Android
const syncOpen = () => { const s = $('#sheet'); return !!s && s.dataset.same==='sync'; }, waiting = () => { const n = Date.now()-state.health.asked; return n >= 0 && n < SYNC_WAIT; };
let runShortcut = () => { location.href = 'shortcuts://run-shortcut?name='+encodeURIComponent(SYNC_NAME); }, syncTimer = 0;
function startSync(again){
  if(!state.health.at && !again) return setupSheet();   // nothing to start yet
  state.health.asked = Date.now(); storeQuietly(); syncSheet('going'); clearTimeout(syncTimer); syncTimer = setTimeout(()=>{ if(document.visibilityState==='visible') syncLate(); }, 6000);
  runShortcut();
}
// Back in the app without numbers: wait a moment, then offer to paste them.
function backFromSync(){ if(!syncOpen() || !waiting()) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncLate, 2000); }
function syncLate(){ if(syncOpen() && waiting() && document.visibilityState==='visible') syncSheet('late'); }
function endSync(){ clearTimeout(syncTimer); if(state.health.asked){ state.health.asked = 0; storeQuietly(); } }
function tellSync(got){
  const asked = waiting(), free = !$('#sheet') || syncOpen(); endSync();
  if(asked && free) return syncSheet(got.ok ? 'done' : 'late', got);
  toast('Apple Health', (got.ok && got.steps !== null ? `${fmt(got.steps)} steps today. ` : '')+got.text, 'sync');
}
function syncSheet(at, got){
  const paste = `<button class="btn primary block" id="f-paste">Paste from Health</button>
    <div class="field" id="f-pastebox" hidden><label for="f-numbers">Numbers from the Shortcut</label><input id="f-numbers" autocomplete="off" maxlength="500"><button class="btn gold block" id="f-use" style="margin-top:8px">Use these numbers</button></div>`;
  const P = {
    going:()=>`<div class="syncart turn">${svg('sync')}</div><h2>Syncing in progress</h2><p>The Shortcut is reading your steps.</p>`,
    done:()=>`<div class="syncart ok">${svg('check')}</div><h2>Sync complete</h2>${got.steps===null ? '' : `<div class="syncsteps"><b class="num">${fmt(got.steps)}</b> steps today</div>`}${got.text ? `<p>${esc(got.text)}</p>` : ''}<button class="btn primary block" id="f-cancel">Done</button>`,
    late:()=>`<div class="syncart">${svg('sync')}</div><h2>No numbers yet</h2><p>${esc(got ? got.text : 'If the Shortcut ran, its numbers are ready to paste.')}</p>${paste}<div class="btnrow"><button class="btn" id="f-again">Try again</button><button class="btn" id="f-setup">Setup</button></div>`,
  };
  const leave = ()=>{ endSync(); closeSheet(); };
  openSheet(`<div class="syncbox" aria-live="polite">${P[at]()}</div>`, root=>{
    const q = x => root.querySelector(x), on = (x, f) => { const b = q(x); if(b) b.onclick = f; }, use = t => { const r = takeHealth(t); endSync(); syncSheet(r.ok ? 'done' : 'late', r); };
    on('#f-cancel', leave); on('#f-again', ()=>startSync(true)); on('#f-setup', ()=>{ endSync(); setupSheet(); });
    on('#f-paste', ()=>{ (navigator.clipboard && navigator.clipboard.readText ? navigator.clipboard.readText() : Promise.reject()).then(t=>{ if(root.isConnected) use(t); }).catch(()=>{ if(!q('#f-pastebox')) return; q('#f-pastebox').hidden = false; q('#f-numbers').focus(); }); });
    on('#f-use', ()=>use(q('#f-numbers').value));
  }, { same:'sync', leave });
}

/* ---- Setting it up: a banner in Settings and one step at a time ---- */
const healthAddress = () => 'webapp://' + location.host + location.pathname.replace(/[^/]*$/, '') + '#health=';
const healthWhen = () => { const H = state.health; if(!H.at || H.at > Date.now()+6e4) return ''; const d = new Date(H.at), day = keyOf(d); return `Last sync ${day===todayKey() ? 'today' : d.toLocaleDateString(undefined, { month:'short', day:'numeric' })} at ${d.toLocaleTimeString(undefined, { hour:'numeric', minute:'2-digit' })}`; };
const healthBanner = () => { const w = healthWhen(); return `<section class="frame gold healthbanner"><div class="hbart">${svg('heart')}</div><div><h2>Apple Health ${w ? '' : 'setup'}</h2><p>${w ? esc(w) : 'Fill in your steps from Health, with one tap.'}</p></div>
  <div class="btnrow">${w ? `<button class="btn primary" data-act="sync">Sync now</button><button class="btn" data-act="health">Setup</button>` : `<button class="btn primary" data-act="health">Set up</button>`}</div></section>`; };
const SETUP = (()=>{
  const v = x => `<i class="svar">${x}</i>`, block = (...L) => `<div class="sblock">${L.map(x=>`<span>${x}</span>`).join('')}</div>`, copy = (what, name) => `<button class="btn gold block" data-copy="${what}">${name}</button>`;
  return [
    { title:'Make a Shortcut', html:()=>`<ol><li>Open Apple’s <b>Shortcuts</b> app and tap <b>+</b>.</li><li>Tap the name at the top, choose <b>Rename</b> and call it exactly:</li></ol>${block(`<b>${SYNC_NAME}</b>`)}${copy('name','Copy the name')}` },
    { title:'Read your steps', html:()=>`<ol><li>Add the action <b>Find Health Samples</b>.</li><li>Add filters until it says:</li></ol>${block(`<b>Find Health Samples</b>`, `Type is ${v('Steps')}`, `Start Date is ${v('today')}`, `Source is ${v('your watch')}`)}<p>Leave out Source if you have no watch. With one, the phone and the watch would both count.</p>` },
    { title:'Add them up', html:()=>`<ol><li>Add the action <b>Calculate Statistics</b>.</li><li>Set it to <b>Sum</b>.</li></ol>${block(`<b>Calculate Statistics</b>`, `${v('Sum')} of ${v('Health Samples')}`)}` },
    { title:'Write the message', html:()=>`<ol><li>Add the action <b>Text</b> and paste this address into it:</li></ol>${copy('address','Copy the address')}<ol start="2"><li>Right behind it, without a space, insert <b>Current Date</b>.</li><li>Type <b>;steps=</b></li><li>Insert the result of <b>Calculate Statistics</b>.</li></ol>${block(`<b>Text</b>`, `${esc(healthAddress())}${v('Current Date')};steps=${v('Statistics')}`)}` },
    { title:'Set the date', html:()=>`<ol><li>In that text, tap <b>Current Date</b>.</li><li>Set Date Format to <b>ISO 8601</b>.</li></ol>${block(`<b>Date Format</b>`, v('ISO 8601'))}` },
    { title:'Send it here', html:()=>`<ol><li>Add <b>Copy to Clipboard</b> and give it the Text.</li><li>Add <b>Open URLs</b> and give it the Text.</li><li>Tap <b>Done</b>.</li></ol>${block(`<b>Copy to Clipboard</b>`, v('Text'))}${block(`<b>Open URLs</b>`, v('Text'))}` },
    { title:'Try it', html:()=>`<p>The first time, your iPhone asks whether the Shortcut may read Health and open this app. Allow both.</p><p>From then on, the ${svg('sync')} button on the Quests page does it all. What you enter yourself always stays.</p>` },
  ];
})();
let setupAt = 0;   // the step you were on, so you can switch to Shortcuts and back
function setupSheet(){
  const n = SETUP.length, p = SETUP[setupAt], last = setupAt===n-1;
  openSheet(`<div class="setup"><div class="label" style="color:var(--gold)">Apple Health setup</div><div class="setuphead"><span class="num">${setupAt+1}</span><h2>${p.title}</h2></div>
    <div class="setupbody">${p.html()}</div></div>
    <div class="savebar"><button type="button" class="btn" id="f-prev" ${setupAt?'':'disabled'}>Back</button><button class="btn primary" id="f-next">${last ? 'Sync now' : 'Next'}</button><span class="guidepips" role="img" aria-label="Step ${setupAt+1} of ${n}">${SETUP.map((_,i)=>`<i class="${i<setupAt?'on':i===setupAt?'now':''}"></i>`).join('')}</span></div>`, root=>{
    const q = x => root.querySelector(x), go = d => { setupAt += d; setupSheet(); const s = $('#sheet'); if(s) s.firstChild.scrollTop = 0; };
    q('#f-prev').onclick = ()=>go(-1); q('#f-next').onclick = ()=>{ if(!last) return go(1); setupAt = 0; startSync(true); };
    root.querySelectorAll('[data-copy]').forEach(b=>b.onclick = ()=>{ const text = b.dataset.copy==='name' ? SYNC_NAME : healthAddress();
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(()=>{ b.textContent = 'Copied'; }).catch(()=>{ b.outerHTML = `<div class="field"><input readonly value="${esc(text)}" aria-label="Copy this"></div>`; }); });
  }, { same:'setup' });
}
