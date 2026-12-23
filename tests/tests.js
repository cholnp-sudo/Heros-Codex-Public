// Every test opens the real built app in a frame with a small made-up save, then uses it like a person would.
// Run: serve the project folder on localhost and open /tests/. The result is on the page and in window.result.
// Add a test for each new feature: test('what should be true', async () => { ... eq(actual, expected) }).
const LOCAL = ['localhost','127.0.0.1'].includes(location.hostname);   // the live site shares storage with the real app, so never run there
const KEY = 'heros-codex-public-v1', DEMO_KEY = 'heros-codex-public-demo-v1', APP = new URLSearchParams(location.search).get('app') || '../', ONLY = new URLSearchParams(location.search).get('only') || '';
const tests = [], test = (name, fn) => tests.push([name, fn]), wait = ms => new Promise(r=>setTimeout(r, ms));
const eq = (a, b, what='') => { if(JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what} got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`); };
const ok = (x, what) => { if(!x) throw new Error(what); };
const K = n => { const d = new Date(); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }, WD = n => { const d = new Date(); d.setDate(d.getDate()+n); return d.getDay(); };
const saved = () => JSON.parse(localStorage[KEY]);
let frames = [], demo = null;
async function app(save, { page='index.html', width=390 } = {}){
  if(save !== undefined) save===null ? localStorage.removeItem(KEY) : localStorage[KEY] = typeof save==='string' ? save : JSON.stringify(save);
  const f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:844px;border:0;opacity:.01`; f.src = APP+page+'?'+Math.random(); document.body.append(f); frames.push(f);
  await new Promise(r=>f.onload = r); await wait(60);
  const w = f.contentWindow, d = w.document, a = { f, w, d, errors:[], q:s=>d.querySelector(s), R:()=>w.__HL.compute(), H:w.__HL, text:()=>d.body.innerText,
    async tap(s){ const el = typeof s==='string' ? d.querySelector(s) : s; if(!el) throw new Error('not on the page: '+s); el.click(); await wait(40); d.querySelectorAll('.celebrate').forEach(x=>x.click()); }, tab:id=>a.tap(`#tabs [data-id=${id}]`) };
  w.addEventListener('error', e=>a.errors.push(e.message)); return a;
}
// A small save. days(n, fn): fn gives what was done n days ago.
function save(tasks, log, extra){
  const from = K(-Math.max(1, ...Object.keys(log).map(k=>Math.round((new Date(K(0))-new Date(k))/864e5))));
  return Object.assign({ v:2, met:1, created:from, profile:{ name:'Test', pet:'p_cat', starter:'p_cat', petSince:from }, skills:demo.skills, tasks:tasks.map(t=>({ skill:'exercise', type:'once', size:'medium', xp:20, created:'2000-01-01', cadence:'daily', ...t })),
    log, balance:{ v:1, from }, travelLog:[{ pet:'p_cat', from }], egg:{ sprite:'axolotl', from }, shields:{ from:K(0), seen:'' }, camp:{ from, pile:0, hours:0, at:Date.now(), rate:0, got:0, built:[] }, trips:{ from, used:0, extra:0, out:[], finds:{}, away:{}, eggs:[], dry:{}, done:0 } }, extra);
}
const days = (n, fn) => Object.fromEntries(Array.from({ length:n }, (_,i)=>[K(i-n), fn(i-n)]).filter(x=>x[1]));
const sample = () => JSON.parse(JSON.stringify(demo));

/* ---- Rules ---- */
test('XP, streak bonus and medals', async () => { const a = await app(save([{id:'a'},{id:'b'}], { [K(-3)]:{a:1,b:1}, [K(-2)]:{a:1}, [K(-1)]:{a:1,b:1} })), D = a.R().days;
  eq([-3,-2,-1].map(n=>[D[K(n)].items.a.xp, D[K(n)].medal]), [[20,'gold'],[22,'bronze'],[22,'gold']]); eq(D[K(-1)].items.b.xp, 20, 'broken streak'); });
test('Level 2 after four full days', async () => { const mk = n => save([{id:'a'}], days(n, ()=>({a:1}))); eq((await app(mk(2))).R().char.level, 1); eq((await app(mk(4))).R().char.level, 2); });
test('A shield saves a long streak, once', async () => { const a = await app(save([{id:'a'}], days(12, n=>n===-3 || n===-1 ? null : {a:1}), { shields:{ from:K(-12), seen:K(0) }, camp:{ from:K(-12), pile:0, hours:0, at:Date.now(), rate:0, got:0, built:[] } })), R = a.R();
  eq(R.days[K(-3)].shielded, true); eq(R.shield.used.length, 2, 'start with one, earn one after 5 medal days:'); });
test('Rest days keep the streak and count no medal', async () => { const a = await app(save([{id:'a', days:[WD(-1), WD(-3)]}], { [K(-3)]:{a:1}, [K(-1)]:{a:1} })), R = a.R(); eq(R.cur.a, 2); eq(R.days[K(-2)].rest, true); });
test('Embers: a full day earns 100, building spends them', async () => { const a = await app(save([{id:'a', size:'big', xp:30}], { [K(-1)]:{a:1} })); eq(a.H.embers(), 100); await a.tap('[data-act=camp]'); await a.tap('[data-act=build][data-id=fire]'); eq(a.H.embers(), 40); eq(saved().camp.built.length, 1); });
test('The egg hatches on the fifth warm day', async () => { const a = await app(save([{id:'a'}], days(4, ()=>({a:1})))); eq(a.R().egg.warm, 4); await a.tap('[data-act=toggle]'); eq(a.R().egg.hatched, true); ok(a.R().pets.p_egg, 'companion joined'); });
/* ---- Expeditions ---- */
test('A trip: send, reload, come home once', async () => { const s = sample(); s.trips.out = []; let a = await app(s); const n = a.H.supplies(); a.H.sendTrip('p_cat','woods'); eq(saved().trips.out.length, 0, 'the traveling companion stays:'); a.H.sendTrip('p_creativity_rare','ruins'); eq(a.H.supplies(), n-2);
  const out = saved().trips.out; a = await app(); eq(saved().trips.out, out, 'after reload'); const t = saved(); t.trips.out[0].back = Date.now()-1; a = await app(t); const e = a.H.embers(); await a.tap('#tripbar'); eq(a.H.embers(), e+out[0].e); eq(saved().trips.out.length, 0); });
test('Deleting a quest keeps embers and supplies', async () => { const a = await app(sample()), was = [a.H.embers(), a.H.supplies()]; await a.tab('hero'); await a.tap('[data-act=edit-task][data-id=q_read]'); await a.tap('#f-del'); await a.tap('#f-yes'); ok(!saved().tasks.some(t=>t.id==='q_read'), 'deleted'); eq([a.H.embers(), a.H.supplies()], was); });
test('Never travels with a companion who is away', async () => { const s = sample(); s.profile.pet = 'p_creativity_rare'; s.trips.out = [{ pet:'p_cat', trip:'woods', at:Date.now(), back:Date.now()+36e5, e:9, find:'', egg:false }]; const a = await app(s); await a.tab('hero'); await a.tap('[data-act=edit-skill][data-id=creativity]'); await a.tap('#f-sdel'); await a.tap('#f-yes'); ok(!saved().skills.some(x=>x.id==='creativity'), 'skill deleted'); ok(saved().profile.pet !== 'p_cat', 'the cat is on a trip and traveling too'); });
test('Ticking again gives no second shiny chance', async () => { const s = sample(); s.log[K(0)] = {}; s.pets = {}; s.trips.out = []; const a = await app(s), r = a.w.Math.random; a.w.Math.random = ()=>.9; await a.tap('[data-act=toggle]'); await a.tap('[data-act=toggle]'); a.w.Math.random = ()=>1e-9; await a.tap('[data-act=toggle]'); a.w.Math.random = r; eq(Object.keys(saved().pets), []); });
test('A first tick can still find a shiny', async () => { const s = sample(); s.log[K(0)] = {}; s.pets = {}; s.trips.out = []; const a = await app(s), r = a.w.Math.random; a.w.Math.random = ()=>1e-9; await a.tap('[data-act=toggle]'); a.w.Math.random = r; ok(Object.keys(saved().pets).length > 0, 'none found'); });
/* ---- Saving ---- */
test('A save from before the camp, egg and trips opens with the same progress', async () => { const s = sample(), was = (await app(s)).R().char; for(const k of ['egg','shields','camp','trips']) delete s[k]; const a = await app(s); eq([a.R().char.level, a.R().char.total], [was.level, was.total]); ok(saved().trips && saved().camp && saved().egg, 'new parts added'); });
test('A damaged piece never blanks the app', async () => { const bad = { nullTask:s=>s.tasks.push(null), noBuilt:s=>delete s.camp.built, emptyTrips:s=>s.trips = {}, nullEgg:s=>s.trips.eggs = [null], nullDay:s=>s.log[K(-2)] = null, badSkills:s=>s.skills.push(null), wrongLog:s=>s.conditions = 'x' };
  for(const k in bad){ const s = sample(); bad[k](s); const a = await app(s); ok(a.q('.camp-scene'), k+': blank screen'); eq(a.R().char.total > 0, true, k); } });
test('An unreadable save falls back to the daily copy', async () => { localStorage[KEY+'-lastgood'] = JSON.stringify({ day:K(-1), raw:JSON.stringify(sample()) }); const a = await app('{broken'); ok(a.text().toUpperCase().includes('YOUR CODEX WAS RESTORED'), 'no message'); ok(a.R().char.total > 0, 'progress'); eq(localStorage[KEY+'-damaged'], '{broken'); });
test('A save this version cannot use is left alone', async () => { const s = sample(); s.tasks[0] = { id:'x', name:'x', skill:'exercise', type:'tiers', unit:'min', tiers:[null], created:'2000-01-01' }; const raw = JSON.stringify(s), a = await app(raw); ok(a.text().includes('still on this device'), 'no rescue screen'); eq(localStorage[KEY]===raw, true, 'save untouched'); await a.tap('.rule'); eq(a.errors, []); });
test('First open shows the welcome screen', async () => { const a = await app(null); ok(a.q('#f-begin'), 'no welcome'); await a.tap('#f-begin'); eq(saved().met, 1); });
test('After midnight a tap never lands on yesterday', async () => { const s = sample(); s.log[K(0)] = {}; const a = await app(s), D = a.w.Date; a.w.Date = class extends D { constructor(...x){ x.length ? super(...x) : super(D.now()+864e5); } static now(){ return D.now()+864e5; } };
  await a.tap('[data-act=toggle]'); eq(Object.keys(saved().log[K(0)]||{}), [], 'yesterday'); await a.tap('[data-act=toggle]'); eq(Object.keys(saved().log[K(0)]||{}), [], 'yesterday'); eq(Object.keys(saved().log[K(1)]||{}).length, 1, 'the new day'); });
test('Two open windows keep both ticks', async () => { const s = sample(); s.log[K(0)] = {}; const a = await app(s), b = await app(); await a.tap('[data-act=toggle][data-id=q_stretch]'); await wait(150); await b.tap('[data-act=toggle][data-id=q_reflect]'); await wait(150); eq(Object.keys(saved().log[K(0)]).sort(), ['q_reflect','q_stretch']); const n = localStorage[KEY]; await wait(400); eq(localStorage[KEY]===n, true, 'windows keep overwriting each other'); });
test('Full storage never undoes a tick on screen', async () => { const s = sample(); s.log[K(0)] = {}; const a = await app(s), P = a.w.Storage.prototype, set = P.setItem; P.setItem = ()=>{ throw new Error('full'); }; await a.tap('[data-act=toggle][data-id=q_stretch]'); await a.tap('[data-act=toggle][data-id=q_reflect]'); P.setItem = set; eq(a.d.querySelectorAll('[data-act=toggle][aria-pressed=true]').length, 2); });
async function restore(a, text){ await a.tab('hero'); await a.tap('[data-act=import]'); a.q('#f-paste').value = text; await a.tap('#f-go'); }
test('Backup, reset and restore', async () => { const s = sample(); s.tasks[0].name = 'Read "Dune" & <rest>'; s.journal = { [K(-1)]:'It\'s <fine>' }; const a = await app(s); await a.tab('hero'); await a.tap('[data-act=export]'); const text = a.q('#f-data').value, xp = a.R().char.total; await a.tap('#f-cancel'); await a.tab('today'); await a.tab('hero'); await a.tap('[data-act=reset-ask]'); await a.tap('#f-yes'); eq(a.R().char.total, 0); await restore(a, text); eq(a.R().char.total, xp); eq([saved().tasks[0].name, saved().journal[K(-1)]], [s.tasks[0].name, s.journal[K(-1)]]); eq(a.R().camp.earned > 0, true); });
test('A backup cannot run code', async () => { const x = '"><img src=x onerror="parent.hacked=1">', s = sample(); s.conditionDefs = [{ id:x, name:x, desc:x, kind:x, icon:'sun' }]; s.tasks[0].id = x; s.tasks[0].name = x; s.tasks[1].skill = x; s.skills[0].name = x; s.profile.portrait = "x');\"><img src=x onerror=\"parent.hacked=1\">"; s.journal = { [K(0)]:x }; window.hacked = 0; const a = await app(sample()); await restore(a, JSON.stringify(s)); for(const t of ['today','skills','trophies','hero']) await a.tab(t); await wait(300); eq(window.hacked, 0); eq(a.d.querySelectorAll('img').length, 0, 'injected pictures'); });
test('A bad backup changes nothing', async () => { const a = await app(sample()), xp = a.R().char.total; await restore(a, '{"tasks":[{"id":"x","type":"tiers","tiers":[null]}],"log":{}}'); eq(a.q('#f-err').hidden, false); eq(a.R().char.total, xp); });
/* ---- Updates and offline ---- */
test('Reloads once per version, not in a loop', async () => { sessionStorage.clear(); const a = await app(sample()); eq([a.H.mayReload('v9'), a.H.mayReload('v9'), a.H.mayReload('v10')], [true,false,true]); sessionStorage.clear(); });
test('Only the real app page becomes the offline copy', async () => { const code = await (await fetch(APP+'sw.js')).text(), on = {}, put = [], base = 'https://x.io/app/'; let next;
  new Function('self','caches','fetch','location', code)({ addEventListener:(n,f)=>on[n]=f, location:{ href:base+'sw.js', toString:()=>base+'sw.js' } }, { open:async()=>({ put:async(k)=>put.push(k) }), match:async()=>'saved copy' }, async()=>{ if(!next) throw new Error('offline'); return next; }, { origin:'https://x.io' });
  const go = async (path, status) => { put.length = 0; next = status && { ok:status<400, status, redirected:false, clone(){ return this; } }; let r; on.fetch({ request:{ method:'GET', mode:'navigate', url:base+path }, respondWith:p=>r = p }); r = await r; await wait(5); return [put.length, r==='saved copy' ? 'saved' : r.status]; };
  eq([await go('',200), await go('index.html',200), await go('preview.html',200), await go('',404), await go('',503), await go('',0)], [[1,200],[1,200],[0,200],[0,'saved'],[0,'saved'],[0,'saved']]); });
/* ---- Screens ---- */
for(const width of [320,390,1200]) test(`Every tab fits a ${width} wide screen without errors`, async () => { const a = await app(sample(), { width }); for(const t of ['skills','trophies','friends','hero','today']){ await a.tab(t); ok(a.d.documentElement.scrollWidth <= width, `${t} is ${a.d.documentElement.scrollWidth} wide`); ok(a.q('main').innerText.length > 80, t+' is empty'); }
  for(const act of ['camp','trips','shields','egg','new-daily']){ const el = a.q(`[data-act=${act}]`); if(!el) continue; await a.tap(el); ok(a.q('#sheet .sheet').scrollWidth <= a.q('#sheet .sheet').clientWidth+1, act+' screen is too wide'); a.q('#sheet').click(); } eq(a.errors, []); });

(async () => {
  const out = document.getElementById('out'); if(!LOCAL){ out.textContent = 'Not on localhost, so nothing ran.'; return; }
  const bad = [], t0 = performance.now(); let good = 0; localStorage.clear();
  await app(undefined, { page:'preview.html' }); demo = JSON.parse(localStorage[DEMO_KEY]); frames[0].remove(); frames = [];
  for(const [name, fn] of tests){ if(ONLY && !name.toLowerCase().includes(ONLY.toLowerCase())) continue; localStorage.clear(); sessionStorage.clear(); try{ await fn(); good++; }catch(e){ bad.push(`FAIL ${name}: ${e.message}`); } frames.forEach(f=>f.remove()); frames = []; }
  localStorage.clear(); sessionStorage.clear();
  window.result = `${good} passed, ${bad.length} failed (${Math.round((performance.now()-t0)/1000)} s)` + bad.map(x=>'\n'+x).join(''); out.textContent = window.result;
})();
