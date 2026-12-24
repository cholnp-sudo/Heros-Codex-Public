/* ============ Apple Health: an iPhone Shortcut reads the numbers and hands them over ============ */
// A web app can't read Health. The Shortcut opens the app with the numbers behind the address, or copies them for the Paste button.
// They look like this: 2026-12-24;steps=5400, with yesterday's behind it if you like: 2026-12-24;steps=5400;2026-12-23;steps=10300
// What you enter by hand always wins (owner's rule): Health only raises what it filled in itself, and never touches a quest you changed that day.
function newHealth(){ state.health = { at:0, steps:0, hand:{}, fill:{} }; }   // hand: quests you changed yourself, fill: what Health entered. Both by day, for the last few days only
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
function takeHealth(text){
  const days = readHealth(text), today = todayKey();
  if(!days) return toast('Apple Health', 'No numbers from the Shortcut found.', 'heart'), false;
  if(!days[today] && !days[addDays(today,-1)]) return toast('Apple Health', 'These numbers are from another day. Run the Shortcut again.', 'heart'), false;
  const g = applyHealth(days);
  toast('Apple Health', (days[today] ? `${fmt(g.steps)} steps today.` : 'Yesterday is up to date.') + (!days[today] ? '' : !g.quests ? ' No quest counts steps today.' : g.kept===g.quests ? ' Your own entry stays.' : ''), 'heart');
  return true;
}
// Opened by the Shortcut. The numbers leave the address at once, so they count one time only.
function healthFromAddress(){
  if(!/^#health=/.test(location.hash)) return false; let text = location.hash; try{ text = decodeURIComponent(text); }catch(e){}
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  if(!state.met && firstRun) return false; return takeHealth(text);
}
const healthAddress = () => 'webapp://' + location.host + location.pathname.replace(/[^/]*$/, '') + '#health=';
const healthWhen = () => { const H = state.health; if(!H.at || H.at > Date.now()+6e4) return 'Not used yet'; const d = new Date(H.at), day = keyOf(d); return `${day===todayKey() ? 'Today' : 'Last on '+d.toLocaleDateString(undefined, { month:'short', day:'numeric' })} at ${d.toLocaleTimeString(undefined, { hour:'numeric', minute:'2-digit' })}, ${fmt(H.steps)} steps`; };
const healthRow = () => `<div class="rule">Apple Health</div>
  <div class="mlist"><div class="mrow"><div class="sigil">${svg('heart')}</div><div class="mm"><b>Steps</b><span>${esc(healthWhen())}</span></div><button class="btn" data-act="health">Open</button></div></div>`;
function healthSheet(){
  openSheet(`<h2>Apple Health</h2>
    <p class="hint" style="margin:0">An iPhone Shortcut brings your steps here. What you enter yourself always stays.</p>
    <button class="btn primary block" id="f-paste">Paste from Health</button>
    <div class="field" id="f-pastebox" hidden><label for="f-numbers">Numbers from the Shortcut</label><input id="f-numbers" autocomplete="off" maxlength="500"><button class="btn gold block" id="f-use" style="margin-top:8px">Use these numbers</button></div>
    <details class="unfold"><summary><b>Set up the Shortcut</b>${svg('right')}</summary><div class="unfolded">
      <ol class="healthsteps"><li><b>Find Health Samples</b>: Steps, where Start Date is today. If you wear a watch, add Source is your watch, or steps can count twice.</li>
      <li><b>Calculate Statistics</b>: Sum.</li>
      <li><b>Text</b>: paste the address below. Behind it put Current Date, then <b>;steps=</b> and then the Statistics.</li>
      <li>Tap Current Date in that text and set the format to ISO 8601.</li>
      <li><b>Copy to Clipboard</b>: the Text.</li>
      <li><b>Open URLs</b>: the Text.</li></ol>
      <div class="field"><input id="f-address" readonly value="${esc(healthAddress())}" aria-label="Address"></div><button class="btn block" id="f-copy" style="margin-top:8px">Copy address</button></div></details>
    ${how('Each time the Shortcut runs, your steps can go up, never down.', 'Once you change the quest yourself, Health leaves it alone for that day.', 'The numbers stay on this phone.')}
    <button class="btn block" id="f-cancel">Done</button>`, root=>{
    const q = x => root.querySelector(x), byKey = () => { q('#f-pastebox').hidden = false; q('#f-numbers').focus(); };
    q('#f-cancel').onclick = closeSheet;
    q('#f-paste').onclick = ()=>{ (navigator.clipboard && navigator.clipboard.readText ? navigator.clipboard.readText() : Promise.reject()).then(t=>{ if(!root.isConnected) return; if(readHealth(t)) closeSheet(); takeHealth(t); }).catch(byKey); };
    q('#f-use').onclick = ()=>{ const t = q('#f-numbers').value; if(readHealth(t)) closeSheet(); takeHealth(t); };
    q('#f-copy').onclick = ()=>{ const i = q('#f-address'); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(()=>{ q('#f-copy').textContent = 'Copied'; }).catch(()=>{ i.focus(); i.select(); }); };
  });
}
