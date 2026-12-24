/* ============ Apple Health: an iPhone Shortcut reads the steps and copies them, and the app takes them over ============ */
// A web app can't read Health, and an iPhone opens an installed web app without what a Shortcut puts behind its address. So the numbers come over the clipboard, with one tap on Paste.
// The Shortcut copies a number for each day, today's last: 2160 count;10300 count;5400 count. Its first day is cut off, so only the last two count. A single number is today's.
// What you enter by hand always wins (owner's rule): Health only raises what it filled in itself, and never touches a quest you changed that day.
function newHealth(){ state.health = { at:0, steps:0, asked:0, hand:{}, fill:{} }; }   // at: the last sync, steps: today's at that moment, asked: when the Sync button started one, hand: quests you changed yourself, fill: what Health entered. Both by day, for the last few days only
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
// The numbers that were copied, in order. The word behind them and dates beside them do no harm. null when it is anything else.
function readHealth(text){
  const L = [];
  for(const p of String(text||'').slice(0, 4000).replace(/(count|steps?)\b/gi, ';').split(/[;\n]/)){ const n = healthNumber(p);
    if(!isNaN(n)) L.push(n); else if(p.trim() && !/\b20\d\d\b|\d[:.]\d\d\b/.test(p)) return null; }
  return L.length ? L : null;
}
// What a number of steps is worth for this quest: the bubble it reaches, or 1 for a quest with the steps in its name.
function stepsValue(t, k, steps){
  if((t.cadence||'daily') !== 'daily') return null; const c = cfgAt(t, k);
  if(c.type==='tiers') return /^steps?$/i.test(c.unit||'') ? (tierFor(c, steps)||{ amt:0 }).amt : null;
  const m = c.type==='once' && String(t.name).match(/(\d[\d.,]*)\s*(k)?\s*steps\b/i); if(!m) return null;
  const goal = m[2] ? parseFloat(m[1].replace(',', '.'))*1000 : healthNumber(m[1]); return goal >= 500 ? (steps >= goal ? 1 : 0) : null;
}
// Enters the steps of yesterday and today, by day. Says how many quests count steps today, how many of those stay as you entered them, and how many entries went up.
function applyHealth(days){
  const H = state.health, today = todayKey(), got = { quests:0, kept:0, raised:0 }, todo = [];
  for(const k of [addDays(today,-1), today]){ if(days[k] === undefined) continue;
    for(const t of state.tasks){ if(t.deleted || !isActive(t,k) || !dueOn(t,k)) continue; const v = stepsValue(t, k, days[k]); if(v === null) continue;
      const cur = (state.log[k]||{})[t.id]||0, mine = (H.fill[k]||{})[t.id]||0; if(k===today) got.quests++;
      if((H.hand[k]||{})[t.id] || cur !== mine){ if(k===today) got.kept++; continue; }
      if(v > cur) todo.push([t.id, k, v]); } }
  got.raised = todo.length;
  const enter = () => { pruneHealth(); H.at = Date.now(); H.steps = days[today]||0; const was = viewDate;
    for(const [id, k, v] of todo){ viewDate = k; setVal(id, v, true); (H.fill[k] = H.fill[k] || {})[id] = v; } viewDate = was; };
  if(todo.length) mutate(enter); else { enter(); save(); dataDirty = false; }
  return got;
}
// Takes over what the Shortcut copied. For the pop-up: { ok, steps (today, null when not known), before (yesterday), text }.
function takeHealth(text, hour = new Date().getHours()){
  const H = state.health, today = todayKey(), L = readHealth(text), no = text => ({ ok:false, text });
  if(!L) return no('There are no steps on the clipboard.');
  if(L.length > 10) return no('These are single readings. The Shortcut needs Group By set to Day.');
  if(H.asked && keyOf(new Date(H.asked)) !== today) return no('A new day has begun. Sync once more.');
  const last = L[L.length-1], stale = last && last===H.steps && keyOf(new Date(H.at)) !== today;
  if(stale) return no('These are the numbers from the last sync.');   // the Shortcut didn't run, so they are still there from an earlier day
  const early = L.length===2 && hour < 12, before = early ? last : L[L.length-2], days = {};   // two numbers: a day without steps was left out. In the morning that is today, later the day before yesterday
  if(!early) days[today] = last; if(before !== undefined) days[addDays(today,-1)] = before;
  const g = applyHealth(days);
  return { ok:true, steps:early ? null : last, before, text:early ? 'No steps yet today.' : !g.quests ? 'No quest counts steps today.' : g.kept===g.quests ? 'Your own entry stays.' : g.raised ? 'Your quest is up to date.' : '' };
}
// Should an iPhone pass on what the Shortcut gives back, it is behind the address and nothing has to be pasted. It only counts after the Sync button, so no link can fill in anything.
function healthFromAddress(){
  const text = new URLSearchParams(location.search).get('result'); if(text === null) return null;
  try{ history.replaceState(null, '', location.pathname); }catch(e){}
  const got = waiting() ? takeHealth(text) : null; return got && got.ok ? got : null;
}

/* ---- The Sync button: it starts the Shortcut, which comes back by itself, and the pop-up takes the numbers ---- */
const SYNC_NAME = 'Codex Sync', SYNC_WAIT = 6e5;   // the name the Shortcut must have, and how long the pop-up waits for you: the first time, the iPhone asks a few things
const syncShown = () => view==='today' && !/Android/i.test(navigator.userAgent);   // there are no Shortcuts on Android
const waiting = () => { const n = Date.now()-state.health.asked; return n >= 0 && n < SYNC_WAIT; };
// Only a webapp:// address leads back to the app on the Home Screen. In a browser you go back yourself.
const installed = () => navigator.standalone===true || matchMedia('(display-mode: standalone)').matches;
const syncAddress = () => 'shortcuts://x-callback-url/run-shortcut?name='+encodeURIComponent(SYNC_NAME)+(installed() ? '&x-success='+encodeURIComponent('webapp://'+location.host+location.pathname.replace(/[^/]*$/, '')) : '');
let runShortcut = to => { const a = document.createElement('a'); a.href = to; document.body.append(a); a.click(); a.remove(); }, syncTimer = 0;   // a link, as this is known to work from an installed app
function startSync(again){
  if(!state.health.at && !again) return setupSheet();   // nothing to start yet
  state.health.asked = Date.now(); storeQuietly(); syncSheet('going'); clearTimeout(syncTimer); syncTimer = setTimeout(backFromSync, 6000);   // in case nothing opens at all
  runShortcut(syncAddress());
}
// Back in the app. It may have been opened anew, and then the pop-up comes back too.
function backFromSync(){ if($('#sheet .syncart.turn') || (waiting() && !$('#sheet'))) syncSheet('paste'); }
function endSync(){ clearTimeout(syncTimer); if(state.health.asked){ state.health.asked = 0; storeQuietly(); } }
function tellSync(got){ endSync(); if(!$('#sheet')) syncSheet('done', got); else toast('Sync complete', got.steps===null ? got.text : `${fmt(got.steps)} steps today.`, 'sync'); }
function syncSheet(at, got){
  const P = {
    going:()=>`<div class="syncart turn">${svg('sync')}</div><h2>Syncing in progress</h2><p>The Shortcut is reading your steps.</p>`,
    paste:()=>`<div class="syncart">${svg('sync')}</div><h2>Finish the sync</h2><p>${esc(got ? got.text : 'The Shortcut leaves your steps on the clipboard.')}</p><button class="btn primary block" id="f-paste">Paste steps</button>
      <div class="field" id="f-pastebox" hidden><label for="f-numbers">Steps from the Shortcut</label><input id="f-numbers" autocomplete="off" maxlength="500"><button class="btn gold block" id="f-use" style="margin-top:8px">Use these</button></div>
      <div class="btnrow"><button class="btn" id="f-again">Try again</button><button class="btn" id="f-setup">Setup</button></div>`,
    done:()=>`<div class="syncart ok">${svg('check')}</div><h2>Sync complete</h2><div class="syncsteps">${got.steps===null ? '' : `<div><b class="num">${fmt(got.steps)}</b> steps today</div>`}${got.before===undefined ? '' : `<div>${fmt(got.before)} yesterday</div>`}</div>${got.text ? `<p>${esc(got.text)}</p>` : ''}<button class="btn primary block" id="f-cancel">Done</button>`,
  };
  const leave = ()=>{ endSync(); closeSheet(); };
  openSheet(`<div class="syncbox" aria-live="polite">${P[at]()}</div>`, root=>{
    const q = x => root.querySelector(x), on = (x, f) => { const b = q(x); if(b) b.onclick = f; }, use = t => { const r = takeHealth(t); if(r.ok) endSync(); syncSheet(r.ok ? 'done' : 'paste', r); };
    on('#f-cancel', leave); on('#f-again', ()=>startSync(true)); on('#f-setup', ()=>{ endSync(); setupSheet(); });
    on('#f-paste', ()=>{ (navigator.clipboard && navigator.clipboard.readText ? navigator.clipboard.readText() : Promise.reject()).then(t=>{ if(root.isConnected) use(t); }).catch(()=>{ if(!q('#f-pastebox')) return; q('#f-pastebox').hidden = false; q('#f-numbers').focus(); }); });
    on('#f-use', ()=>use(q('#f-numbers').value));
  }, { same:'sync', leave });
}

/* ---- Setting it up: a banner in Settings and one step at a time ---- */
const healthWhen = () => { const H = state.health; if(!H.at || H.at > Date.now()+6e4) return ''; const d = new Date(H.at), day = keyOf(d); return `Last sync ${day===todayKey() ? 'today' : d.toLocaleDateString(undefined, { month:'short', day:'numeric' })} at ${d.toLocaleTimeString(undefined, { hour:'numeric', minute:'2-digit' })}`; };
const healthBanner = () => { const w = healthWhen(); return `<section class="frame gold healthbanner"><div class="hbart">${svg('heart')}</div><div><h2>Apple Health ${w ? '' : 'setup'}</h2><p>${w ? esc(w) : 'Fill in your steps from Health.'}</p></div>
  <div class="btnrow">${w ? `<button class="btn primary" data-act="sync">Sync now</button><button class="btn" data-act="health">Setup</button>` : `<button class="btn primary" data-act="health">Set up</button>`}</div></section>`; };
const SETUP = (()=>{
  const v = x => `<i class="svar">${x}</i>`, block = (...L) => `<div class="sblock">${L.map(x=>`<span>${x}</span>`).join('')}</div>`;
  return [
    { title:'Make a Shortcut', html:()=>`<p>A Shortcut reads your steps and hands them to the app. They stay on your phone.</p><ol><li>Open Apple’s <b>Shortcuts</b> app and tap <b>+</b>.</li><li>Tap the name at the top, choose <b>Rename</b> and call it exactly:</li></ol>${block(`<b>${SYNC_NAME}</b>`)}<button class="btn gold block" id="f-copy">Copy the name</button>` },
    { title:'Read your steps', html:()=>`<ol><li>Add the action <b>Find Health Samples</b>.</li><li>Change it until it says:</li></ol>${block('<b>Find Health Samples</b>', `Type is ${v('Steps')}`, `Start Date is in the last ${v('2 days')}`, `Sort by ${v('Start Date')}`, `Order ${v('Oldest First')}`, `Group By ${v('Day')}`, `Fill Missing ${v('on')}`)}<p>The last ones are behind the small arrow, <b>Show More</b>.</p>` },
    { title:'Copy them', html:()=>`<ol><li>Add the action <b>Combine Text</b>. Set its separator to <b>Custom</b> and type a semicolon.</li><li>Add the action <b>Copy to Clipboard</b>.</li><li>Tap <b>Done</b>.</li></ol>${block('<b>Combine Text</b>', `Combine ${v('Health Samples')} with ${v('Custom')} ${v(';')}`)}${block('<b>Copy to Clipboard</b>', `Copy ${v('Combined Text')} to clipboard`)}` },
    { title:'Try it', html:()=>`<p>The first time, your iPhone asks whether the Shortcut may read Health. Allow it.</p><p>Compare the numbers with the Health app. If they are too high, your phone and your watch both count: add the filter <b>Source is</b> your watch in step 2.</p><p>From then on, the ${svg('sync')} button on the Quests page starts it. Each sync also brings yesterday’s final number. What you enter yourself always stays.</p>` },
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
    const c = q('#f-copy'); if(c) c.onclick = ()=>{ (navigator.clipboard ? navigator.clipboard.writeText(SYNC_NAME) : Promise.reject()).then(()=>{ c.textContent = 'Copied'; }).catch(()=>c.remove()); };   // it stands right above
  }, { same:'setup' });
}
