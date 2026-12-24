/* ============ Apple Health: an iPhone Shortcut reads the steps and copies them, and the app takes them over ============ */
// A web app can't read Health, and an iPhone opens an installed web app without what a Shortcut puts behind its address. So the numbers come over the clipboard, with one tap on Paste.
// The Shortcut copies a part for each kind of data: its name, then the days, then a number for each day. So far there is one, and sleep or exercise can follow as further parts of the same Shortcut:
//   steps / Dec 23, 2026 at 12:00 AM / Dec 24, 2026 at 12:00 AM / 10300 count / 5400 count
// Shortcuts adds up what an iPhone and a watch counted at the same time, so it reads one of them. A number on its own is today's.
// What you enter by hand always wins (owner's rule): Health only raises what it filled in itself, and never touches a quest you changed that day.
function newHealth(){ state.health = { at:0, steps:0, asked:0, hand:{}, fill:{} }; }   // at: the last sync, steps: today's at that moment, asked: when the Sync button started one, hand: quests you changed yourself, fill: what Health entered. Both by day
const HEALTH_KEEP = 30;   // days hand stays: a sync only looks at yesterday and today, but a clock can jump. fill stays for good, because the shields look at it
function pruneHealth(){ const { hand, fill } = state.health, old = addDays(todayKey(), -HEALTH_KEEP); for(const M of [hand, fill]) for(const k in M) if(!isObj(M[k]) || !Object.keys(M[k]).length || (M===hand && k < old)) delete M[k]; }
// Called by setVal() for everything you tick, change or undo.
function byHand(id, k){ const { hand, fill } = state.health; if(isObj(fill[k])) delete fill[k][id]; pruneHealth(); if(k >= addDays(todayKey(), -1)) (hand[k] = hand[k] || {})[id] = 1; }
// Whether an entry is still the one Health made. Such steps never stand in for the exercise you usually do: a shield goes on guarding its streak, as if you had not synced.
function fromHealth(id, k){ const v = (state.health.fill[k]||{})[id]; return v > 0 && v === (state.log[k]||{})[id]; }

// Shortcuts may write a number as 5400, 5,400, 5.400 or 5400.25. The sign this phone uses for decimals decides when it could be either.
function healthNumber(x, dec = (1.5).toLocaleString().includes(',') ? ',' : '.'){
  x = String(x).replace(/[\s\u00a0\u202f'\u2019]/g, ''); if(!/^(?!0\d)\d[\d.,]*$/.test(x)) return NaN;
  const sep = dec===',' ? '.' : ',', [whole, ...rest] = x.split(dec), groups = whole.split(sep);
  if(rest.length > 1) return NaN;
  const grouped = groups.length===1 || (groups[0].length < 4 && groups.slice(1).every(g=>g.length===3)), n = Math.floor(+(grouped ? groups.join('') : groups.length===2 && !rest.length ? groups.join('.') : 'x'));
  return n >= 0 && n <= 300000 ? n : NaN;
}
// The day in a line, however the phone writes dates: the key of today or yesterday, '' for any other day, null when there is no date in it.
const MONTHS_EN = ['january','february','march','april','may','june','july','august','september','october','november','december'];
function healthDay(s){
  const near = [todayKey(), addDays(todayKey(),-1)], iso = s.match(/\b\d{4}-\d\d-\d\d/); if(iso) return near.includes(iso[0]) ? iso[0] : '';
  const date = s.replace(/\d{1,2}(:|\sh\s)\d\d(:\d\d)?|\s\d{1,2}\.\d\d$/, ' '), N = (date.match(/\d+/g)||[]).map(Number);   // without the time
  if(N.length!==3 && !(N.length===2 && Math.max(...N)>=1900)) return null;   // 24.12.2026 or Dec 24, 2026
  const name = (date.toLowerCase().match(/\p{L}{3,}/gu)||[]).map(w=>MONTHS_EN.findIndex(m=>m.startsWith(w))+1).find(Boolean);   // the month by its name, if it is English
  return near.find(k=>{ const [y,m,d] = k.split('-').map(Number), rest = [...N], take = n => { const i = rest.indexOf(n); return i>=0 && !!rest.splice(i, 1); };
    return take(d) && (N.length===3 ? take(m) : !name || name===m) && (rest[0]===y || rest[0]===y%100 || rest[0]>2200); }) || '';   // over 2200: the year of another calendar
}
// The steps in the text: { days } by day, { one } for a number without a day, { none } when the Shortcut found nothing, { odd } when days and numbers don't match. null when it is something else.
function readHealth(text){
  const parts = [{ name:'steps', days:[], nums:[] }], days = {}, L = String(text||'').slice(0, 2e4).split('\n').map(s=>s.trim()), plain = L.some(s=>/^\d{4,}([.,]\d+)?(\s*\p{L}+)?$/u.test(s));   // 10300 and not 10,300: then every sign is for decimals
  for(const s of L){ const P = parts[parts.length-1], n = healthNumber(s.replace(/\s*\p{L}+$/u, ''), plain ? (s.includes(',') ? ',' : '.') : undefined), k = healthDay(s);
    if(/^\p{L}+:?$/u.test(s)) parts.push({ name:s.toLowerCase().replace(':', ''), days:[], nums:[] });
    else if(!isNaN(n)) P.nums.push(n); else if(k!==null) P.days.push(k); else if(s && P.name==='steps') return null; }
  const S = parts.slice(1).filter(p=>p.name==='steps'); if(parts[0].nums.length || parts[0].days.length) S.push(parts[0]);
  if(!S.some(p=>p.nums.length)) return parts.length>1 && S.length ? { none:true } : null;
  if(S.length===1 && S[0].nums.length===1 && !S[0].days.length) return S[0].nums[0] < 1e5 ? { one:S[0].nums[0] } : null;   // six digits on their own are rather a code from a message
  if(S.some(p=>p.nums.length!==p.days.length)) return { odd:true };
  for(const p of S){ const sum = {}; p.nums.forEach((n, i)=>{ const k = p.days[i]; if(k) sum[k] = (sum[k]||0)+n; }); for(const k in sum) days[k] = Math.max(days[k]||0, sum[k]); }   // a second part with steps is another device, so the larger one counts
  return { days };
}
// What a number of steps is worth for this quest: the bubble it reaches, or 1 for a quest with the steps in its name. Fewer than this is about stairs or a dance.
const LEAST_STEPS = 500;
function stepsValue(t, k, steps){
  if((t.cadence||'daily') !== 'daily') return null; const c = cfgAt(t, k);
  if(c.type==='tiers') return /^steps?$/i.test(c.unit||'') && topTier(c) >= LEAST_STEPS ? (tierFor(c, steps)||{ amt:0 }).amt : null;
  const m = c.type==='once' && String(t.name).match(/(\d{1,3}(?:[.,\s\u00a0\u202f'\u2019]\d{3})+(?!\d)|\d[\d.,]*)\s*(k)?\s*steps\b/i); if(!m) return null;   // 8000, 8,000, 8.000, 8 000 or 8k: people write as they like, whatever the phone does
  const goal = m[2] ? parseFloat(m[1].replace(',', '.'))*1000 : /^\d{1,3}(\D\d{3})+$/.test(m[1]) ? +m[1].replace(/\D/g, '') : healthNumber(m[1]); return goal >= LEAST_STEPS ? (steps >= goal ? 1 : 0) : null;
}
const enterSteps = L => { const F = state.health.fill; for(const [id, k, v] of L){ (state.log[k] = state.log[k] || {})[id] = v; (F[k] = F[k] || {})[id] = v; } };
// Filling in yesterday plays it again: the shield that stood in for the steps comes back, and shorter streaks it held as well end, as they would have that evening. Tried out on a copy first, as it must never cost a streak worth a shield, a level, an achievement or a companion.
function costly(L){
  const real = state, a = R; let b; try{ state = JSON.parse(JSON.stringify(real)); enterSteps(L); b = compute(); }finally{ state = real; }
  return b.char.level < a.char.level || state.skills.some(s=>b.skills[s.id].level < a.skills[s.id].level) || state.tasks.some(t=>a.cur[t.id] >= RULES.shields.guard && b.cur[t.id] < a.cur[t.id]) || ['ach','pets'].some(x=>Object.keys(a[x]).some(id=>!b[x][id]));
}
// Enters the steps of yesterday and today, by day. Says how many quests count steps today, how many of those stay as you entered them, how many entries went up, and whether yesterday had to stay as it was.
function applyHealth(days){
  newDay();   // the pop-up may have been open past midnight
  const H = state.health, today = todayKey(), got = { quests:0, kept:0, raised:0, left:false }; let todo = [];
  for(const k of [addDays(today,-1), today]){ if(days[k] === undefined) continue;
    for(const t of state.tasks){ if(t.deleted || !isActive(t,k) || !dueOn(t,k)) continue; const v = stepsValue(t, k, days[k]); if(v === null) continue;
      const cur = (state.log[k]||{})[t.id]||0, mine = (H.fill[k]||{})[t.id]||0; if(k===today) got.quests++;
      if((H.hand[k]||{})[t.id] || cur !== mine){ if(k===today) got.kept++; continue; }
      if(v > cur) todo.push([t.id, k, v]); } }
  const late = todo.filter(x=>x[1]!==today); if(late.length && costly(late)){ got.left = true; todo = todo.filter(x=>x[1]===today); }
  got.raised = todo.length;
  mutate(()=>{ pruneHealth(); H.at = Date.now(); H.steps = days[today]||0; const was = viewDate;
    for(const [id, k, v] of todo){ viewDate = k; setVal(id, v, true); } viewDate = was; enterSteps(todo); });
  return got;
}
// Takes over what the Shortcut copied. For the pop-up: { ok, steps (today, null when not known), before (yesterday), text }.
function takeHealth(text, typed){
  const H = state.health, today = todayKey(), yesterday = addDays(today,-1), got = readHealth(text), no = text => ({ ok:false, text });
  if(!got) return no(typed ? 'There are no steps in this text.' : 'There are no steps on the clipboard.');
  if(got.none) return no('The Shortcut found no steps. Make sure it is allowed to read Health.');
  if(got.odd) return no('The numbers came without their days. Step 3 of the setup adds them.');
  if(got.one!==undefined){   // it says nothing about its day, so it must be from this sync
    if(H.asked && keyOf(new Date(H.asked)) !== today) return no('A new day has begun. Sync once more.');
    if(got.one && got.one===H.steps && keyOf(new Date(H.at)) !== today) return no('This is the number from the last sync.');
    got.days = { [today]:got.one }; }
  const D = got.days, steps = D[today], before = D[yesterday]; if(steps===undefined && before===undefined) return no('These steps are from an earlier day.');
  const g = applyHealth(D);
  return { ok:true, steps:steps===undefined ? null : steps, before, text:g.left ? 'Yesterday stays as it was. Filling it in would take back something you earned.' : steps===undefined ? 'No steps yet today.' : !g.quests ? 'No quest counts steps today.' : g.kept===g.quests ? 'Your own entry stays.' : g.raised ? 'Your quest is up to date.' : '' };
}

/* ---- The Sync button: it starts the Shortcut, which comes back by itself, and the pop-up takes the numbers ---- */
const SYNC_NAME = 'Codex Sync', SYNC_WAIT = 6e5;   // the name the Shortcut must have, and how long the pop-up waits for you: the first time, the iPhone asks a few things
const noShortcuts = () => /Android/i.test(navigator.userAgent), syncShown = () => view==='today' && !noShortcuts();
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
function syncSheet(at, got){
  const P = {
    going:()=>`<div class="syncart turn">${svg('sync')}</div><h2>Syncing in progress</h2><p>The Shortcut is reading your steps.</p>`,
    paste:()=>`<div class="syncart">${svg('sync')}</div><h2>Finish the sync</h2><p>${esc(got ? got.text : 'The Shortcut leaves your steps on the clipboard.')}</p><button class="btn primary block" id="f-paste">Paste steps</button>
      <div class="field" id="f-pastebox" hidden><label for="f-numbers">Steps from the Shortcut</label><textarea id="f-numbers" rows="3" maxlength="2000"></textarea><p class="hint" id="f-err" role="alert" hidden></p><button class="btn gold block" id="f-use" style="margin-top:8px">Use these</button></div>
      <div class="btnrow"><button class="btn" id="f-again">Try again</button><button class="btn" id="f-setup">Setup</button></div>`,
    done:()=>`<div class="syncart ok">${svg('check')}</div><h2>Sync complete</h2><div class="syncsteps">${got.steps===null ? '' : `<div><b class="num">${fmt(got.steps)}</b> steps today</div>`}${got.before===undefined ? '' : `<div>${fmt(got.before)} yesterday</div>`}</div>${got.text ? `<p>${esc(got.text)}</p>` : ''}<button class="btn primary block" id="f-cancel">Done</button>`,
  };
  const leave = ()=>{ endSync(); closeSheet(); };
  openSheet(`<div class="syncbox" aria-live="polite">${P[at]()}</div>`, root=>{
    const q = x => root.querySelector(x), on = (x, f) => { const b = q(x); if(b) b.onclick = f; }, use = (t, typed) => { const r = takeHealth(t, typed); if(r.ok) endSync(); else if(typed){ const e = q('#f-err'); e.textContent = r.text; e.hidden = false; return; } syncSheet(r.ok ? 'done' : 'paste', r); };   // what you typed stays, so you can correct it
    on('#f-cancel', leave); on('#f-again', ()=>startSync(true)); on('#f-setup', ()=>{ endSync(); setupSheet(); });
    on('#f-paste', ()=>{ (navigator.clipboard && navigator.clipboard.readText ? navigator.clipboard.readText() : Promise.reject()).then(t=>{ if(root.isConnected) use(t); }).catch(()=>{ if(!q('#f-pastebox')) return; q('#f-pastebox').hidden = false; q('#f-numbers').focus(); }); });
    on('#f-use', ()=>use(q('#f-numbers').value, true));
  }, { same:'sync', leave });
}

/* ---- Setting it up: a banner in Settings and one step at a time ---- */
const healthWhen = () => { const H = state.health; if(!H.at || H.at > Date.now()+6e4) return ''; const d = new Date(H.at), day = keyOf(d); return `Last sync ${day===todayKey() ? 'today' : d.toLocaleDateString(undefined, { month:'short', day:'numeric' })} at ${d.toLocaleTimeString(undefined, { hour:'numeric', minute:'2-digit' })}`; };
const healthBanner = () => { const w = healthWhen(); return noShortcuts() ? '' : `<section class="frame gold healthbanner"><div class="hbart">${svg('heart')}</div><div><h2>Apple Health ${w ? '' : 'setup'}</h2><p>${w ? esc(w) : 'Fill in your steps from Health.'}</p></div>
  <div class="btnrow">${w ? `<button class="btn primary" data-act="sync">Sync now</button><button class="btn" data-act="health">Setup</button>` : `<button class="btn primary" data-act="health">Set up</button>`}</div></section>`; };
const SETUP = (()=>{
  const v = x => `<i class="svar">${x}</i>`, block = (...L) => `<div class="sblock">${L.map(x=>`<span>${x}</span>`).join('')}</div>`;
  return [
    { title:'Make a Shortcut', html:()=>`<p>A Shortcut in Apple’s <b>Shortcuts</b> app reads your steps and hands them over. They stay on your phone.</p><ol><li><button class="btn gold block" id="f-new">Copy the name and open Shortcuts</button></li><li>In the new Shortcut, tap the name at the top, choose <b>Rename</b> and paste it. It must be exactly:</li></ol>${block(`<b>${SYNC_NAME}</b>`)}` },
    { title:'Read your steps', html:()=>`<ol><li>Add the action <b>Find Health Samples</b>.</li><li>Change it until it says:</li></ol>${block('<b>Find Health Samples</b>', `Type is ${v('Steps')}`, `Start Date is in the last ${v('2 days')}`, `Source is ${v('your watch')}`, `Group By ${v('Day')}`)}<p>Your phone and your watch count the same steps, so only one of them is read. Without a watch, leave out Source.</p>` },
    { title:'Copy them', html:()=>`<ol><li>Add the action <b>Text</b>. Type <b>steps</b>, and below it insert <b>Health Samples</b> twice, each on its own line.</li><li>Tap the first one and choose <b>Start Date</b>, then the second and choose <b>Value</b>.</li><li>Add the action <b>Copy to Clipboard</b> and tap <b>Done</b>.</li></ol>${block('<b>Text</b>', 'steps', v('Start Date'), v('Value'))}${block('<b>Copy to Clipboard</b>', `Copy ${v('Text')} to clipboard`)}` },
    { title:'Try it', html:()=>`<p>The first time, your iPhone asks whether the Shortcut may read Health. Allow it. If you are still in Shortcuts after that, open the Codex again: the sync waits there.</p><p>From then on, the ${svg('sync')} button on the Quests page starts it. Each sync also brings yesterday’s final number.</p><p>What you enter yourself always stays. Steps your phone counts while the watch is off are left out.</p>` },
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
    const c = q('#f-new'); if(c) c.onclick = ()=>{ if(navigator.clipboard) navigator.clipboard.writeText(SYNC_NAME).catch(()=>{}); runShortcut('shortcuts://create-shortcut'); };   // Apple's address for a new, empty Shortcut. The name to type stands below
  }, { same:'setup' });
}
