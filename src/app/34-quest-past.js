/* ============ What a quest was on a day that is over ============ */
// Changing a quest never changes a day that is over. A quest keeps what it was before each change in hist, for the days before until, and the times it was retired in paused: [the first day without it, the day it came back].
// A day is judged by the quests as they were. On the day of the change itself nothing you had is lost either: see changedDay().
const PAST = ['type','xp','unit','tiers','target','perWeek','days','cadence','oneOf','skill','name'];
const pastOf = t => ({ ...Object.fromEntries(PAST.map(x=>[x, t[x]===undefined || t[x]==='daily' && x==='cadence' ? null : t[x]])), u:unitOf(t), hand:t.type==='once' });   // u: what its amounts are counted in. hand: they are typed in, not ticked
const doneToday = id => ((state.log[todayKey()]||{})[id]||0) > 0;
// Writes down what a thing was. Done today already: today still counts the way it was done, and the change starts tomorrow (done).
function keepPast(x, old, done){
  const k = todayKey(), H = x.hist = x.hist || [], late = H.find(h=>h.until > k);
  if(done){ if(!late) H.push({ ...old, until:addDays(k,1), done:1 }); return; }
  if(late) startToday(x); if(!H.some(h=>h.until===k && !h.done)) H.push({ ...old, until:k }); }
// What was done today is taken back, so a change made after it can start today after all.
function startToday(x){ const k = todayKey(), H = x && x.hist, late = (H||[]).find(h=>h.until > k); if(!late) return; if(H.some(h=>h.until===k && !h.done)) H.splice(H.indexOf(late), 1); else { late.until = k; delete late.done; } }
function changeQuest(t, fn){ const old = JSON.stringify(pastOf(t)); fn(t); if(JSON.stringify(pastOf(t)) !== old) keepPast(t, JSON.parse(old), doneToday(t.id)); }
// A skill keeps its old ability and name for the days before.
function changeSkill(s, fn){ const old = { ability:s.ability, name:s.name }; fn(s); if(s.ability !== old.ability || s.name !== old.name) keepPast(s, old, state.tasks.some(t=>doneToday(t.id) && cfgAt(t,todayKey()).skill===s.id)); }
function retireQuest(t){ t.retired = todayKey(); }
function bringBack(t){ const from = t.retired, k = todayKey(); delete t.retired; if(from < k) (t.paused = t.paused || []).push([from, k]); }
// Notes from before this was kept in full: what they leave out was read from the quest as it is now, so that is written into them once, and nothing changes.
// Notes that can't be right are left out (a backup may come from anywhere): one bad number would stop the whole app.
function fillPast(tasks, skills){
  const day = k => typeof k==='string' && /^\d{4}-\d\d-\d\d$/.test(k), num = n => n==null || typeof n==='number' && Math.abs(n) < 1e6, list = L => L==null || Array.isArray(L);
  const keep = (x, f, ok) => { if(x[f]===undefined) return; x[f] = Array.isArray(x[f]) ? x[f].filter(ok) : []; if(!x[f].length) delete x[f]; };
  for(const x of [...tasks, ...skills]) keep(x, 'hist', h=>isObj(h) && day(h.until));
  for(const s of skills) keep(s, 'hist', h=>ABILITY_NAME[h.ability]);
  for(const t of tasks){ keep(t, 'paused', p=>Array.isArray(p) && day(p[0]) && day(p[1]) && p[0] < p[1]); if(!t.hist) continue;
    const now = pastOf(t); let D = now.days;
    for(let i=t.hist.length-1;i>=0;i--){ const h = t.hist[i]; if(h.days===undefined) h.days = D; else D = h.days; for(const x in now) if(h[x]===undefined) h[x] = now[x]; }
    keep(t, 'hist', h=>num(h.xp) && num(h.target) && num(h.perWeek) && list(h.days) && h.skill!=='' && !(h.skill in {}) && (h.type==='once' || (h.type==='tiers' ? Array.isArray(h.tiers) && h.tiers.every(x=>isObj(x) && num(x.xp) && num(x.amt)) : h.unit > 0))); } }

/* ---- The day of a change ---- */
function newEdits(){ const k = todayKey(); state.edits = { from: state.tasks.some(t=>t.created===k || (t.hist||[]).some(h=>h.until===k)) ? addDays(k,1) : k, gaps: [] }; }   // from: the first day judged this way. Days before it keep the medals they had, and so do the days in gaps: an older version was in use then
const inGap = k => (state.edits.gaps||[]).some(g=>g && g[0] <= k && k < g[1]), judgedNow = k => k >= state.edits.from && !inGap(k);
// An older version went on with this save. It raises the progress in the floor but leaves its day alone: the progress then holds for this morning, and the days since keep the medals that version gave them.
function olderWasHere(today){
  const F = state.levelFloor; if(!F || !F.day || F.day >= today || F.sum===undefined || F.sum===floorSum(F)) return;
  const gaps = state.edits.gaps||[], from = state.edits.from; newEdits(); gaps.push([addDays(F.day,1), state.edits.from]); state.edits = { from, gaps }; F.day = ''; delete F.ahead; }
// The days on which a quest was made, changed, retired or brought back.
function editDays(){ const S = new Set(), add = k => { if(judgedNow(k)) S.add(k); };
  for(const t of state.tasks){ add(t.created); add(t.retired); if(t.paused) for(const p of t.paused) p.forEach(add); if(t.hist) for(const h of t.hist) if(!h.done) add(h.until); }
  for(const s of state.skills) if(s.hist) for(const h of s.hist) if(!h.done) add(h.until); return S; }
// The quests as they were on day k, as cfg, and which of them were running, as on. Between two changes nothing differs, so compute() works each stretch of days out once (turns: the days on which one begins).
function questsOn(k){
  if(!CALC) return questsAt(k); let Q = CALC.span; if(Q && k >= Q.from && (!Q.to || k < Q.to)) return Q;
  let from = '', to = ''; for(const x of CALC.turns){ if(x > k){ to = x; break; } from = x; }
  if(!(Q = CALC.spans.get(from))){ Q = questsAt(k); Q.from = from; Q.to = to; CALC.spans.set(from, Q); } return CALC.span = Q; }
function questsAt(k){ const T = state.tasks, cfg = T.map(t=>cfgAt(t,k)), on = T.map(t=>isActive(t,k)), counted = cfg.filter((c,i)=>on[i] && countsOn(T[i],k));
  return { cfg, on, counted, picked:counted.filter(c=>c.days), daily:cfg.filter((c,i)=>on[i] && !noMedal(c)), full:new Map(), possible:[], rests:{} }; }
function turnDays(){ const S = new Set([state.created, addDays(state.created,1)]); for(const t of state.tasks){ if(t.created){ S.add(t.created); S.add(addDays(t.created,1)); } if(t.retired) S.add(t.retired); if(t.paused) for(const p of t.paused) p.forEach(x=>S.add(x)); if(t.hist) for(const h of t.hist) S.add(h.until); }
  for(const s of state.skills) if(s.hist) for(const h of s.hist) S.add(h.until); return [...S].sort(); }
const isEdit = k => !!CALC && CALC.edits.has(k);
// A quest as it was on the morning of day k, or null when there was none yet. On a first day there is no list from the morning, so it is the one you make that day until you tick something (late: made after that).
const noneBefore = k => { const y = addDays(k,-1); return !state.tasks.some(t=>isActive(t,y)); };
const isLate = () => state.log[todayKey()] ? { late:todayKey() } : {};
function thatMorning(t, k){ if(!isActive(t, addDays(k,-1)) && !(t.created===k && t.late!==k && noneBefore(k))) return null; if(t.hist) for(const h of t.hist) if(k < h.until || k===h.until && !h.done) return pastCfg(t, h); return t; }
// The place that quests marked as exercise share. It is worth as much as the biggest of them, and whichever you do fills it: yoga as much as a bike ride (owner's choice), from state.fair.goals on. Half of its bubbles fill half of it.
const filled = (k, g, p) => Math.min(p, asksMore(k) ? Math.max(g.e, Math.round(g.part*p)) : g.e);
// A place that was filled keeps the size it had (was), so taking the biggest quest off the list never takes a medal back. Left at the smaller size when that is better for the day; or: what the day comes to at the other size, because a week may be better off with that (weekOf()). e, p: the rest of the day.
function bestFill(k, e, p, G){
  const S = { earned:e, possible:p }; for(const g of G) S.earned += filled(k, g, g.p);
  if(!asksMore(k)) return S; for(const g of G) if(g.part > 0 && g.was > g.p){ const n = { earned:S.earned + filled(k, g, g.was) - filled(k, g, g.p), possible:S.possible + g.was - g.p }; const o = [S.earned, S.possible]; if(dayShare(k, n.earned, n.possible) >= dayShare(k, S.earned, S.possible)) Object.assign(S, n, { or:[o] }); else S.or = [[n.earned, n.possible]]; }
  return S; }
// The size of that place on days when a quest that has been deleted since was the biggest: state.fair.place, by day. Written by purgeQuest() before the quest goes, and by changedDay() when a place grew that day, so nothing done after it makes it smaller again.
const placeWas = k => { const n = (state.fair.place||{})[k]; return typeof n==='number' && n > 0 && n < 1e6 ? n : 0; };
function keepPlace(t){
  for(const k in state.log){ if(!realDay(k) || !asksMore(k)) continue; const of = x => { const m = asksOn(thatMorning(x,k), k), c = isActive(x,k) ? asksOn(cfgAt(x,k), k) : null; return [m, c].filter(c=>c && c.oneOf); }, L = of(t); if(!L.length) continue;
    if(state.tasks.some(x=>x!==t && state.log[k][x.id] > 0 && of(x).length)) (state.fair.place = isObj(state.fair.place) ? state.fair.place : {})[k] = Math.max(placeWas(k), ...L.map(possibleXP)); } }
const asksOn = (c, k) => c && !noMedal(c) && (!c.days || c.days.includes(weekday(k))) ? c : null;
// The medal of such a day: it asks for a quest that is new from the next day on, unless there was nothing else to do. Once it is done it fills the bar all the same (owner's choice), from state.fair.fresh on: days before keep the medals they had.
// A change can make a day easier at once, but never harder. alone: how much of the day was done without the new ones; a flawless day needs all of that. fresh: new and not done.
function changedDay(k, e){
  const L = [], fresh = [], X = {}, W = {}, fills = k >= state.fair.fresh;   // W: how big a shared place was that morning
  for(const t of state.tasks){ const c = cfgAt(t,k), v = e[t.id]||0, was = asksOn(thatMorning(t,k), k), now = isActive(t,k) ? asksOn(c,k) : null, share = v ? Math.min(1, baseXP(c,v)/(possibleXP(c)||1)) : 0; if(was && was.oneOf) W[was.oneOf] = Math.max(W[was.oneOf]||placeWas(k), possibleXP(was));
    if(was && share && asksMore(k)){ const n = asksOn(c,k), x = n || was, full = possibleXP(x), e = Math.round(share*full), least = !n || was.oneOf && !n.oneOf ? 0 : Math.min(possibleXP(was), full); L.push({ id:t.id, g:x.oneOf||t.id, p:Math.max(least, e), e, s:share }); }   // what is done counts as it is now, and asks for no more than this morning unless more than that is done
    else if(was && share){ const p = possibleXP(now||was); L.push({ id:t.id, g:(now||was).oneOf||t.id, p, e:Math.round(share*p), s:share }); }
    else if(was && now) L.push({ id:t.id, g:now.oneOf||was.oneOf||t.id, p:Math.min(possibleXP(was), possibleXP(now)), e:0 });
    else if(now) fresh.push({ id:t.id, g:now.oneOf||t.id, p:possibleXP(now), e:Math.round(share*possibleXP(now)), s:share });
    else if(fills && share && t.retired===k && asksOn(c,k)) fresh.push({ id:t.id, g:c.oneOf||t.id, p:0, e:Math.round(share*possibleXP(c)), s:share, left:1 }); }   // made, done and retired on one day
  const G = {}, asked = L.length ? L : fresh.filter(x=>!x.left), more = L.length ? fresh : [], did = more.filter(x=>fills && x.e); for(const x of asked){ const g = G[x.g] = G[x.g] || { e:0, p:0, part:0, was:W[x.g]||0 }; g.e = Math.max(g.e, x.e); g.p = Math.max(g.p, x.p); g.part = Math.max(g.part, x.s||0); }
  for(const x of did) if(G[x.g]){ const g = G[x.g]; g.e = Math.max(g.e, x.e); g.part = Math.max(g.part, x.s); } else X[x.g] = Math.max(X[x.g]||0, x.e);
  for(const x in G) if(asksMore(k) && x==='exercise' && G[x].part > 0){ const g = G[x]; g.was = Math.max(g.was, placeWas(k)); if(g.p > g.was) (state.fair.place = isObj(state.fair.place) ? state.fair.place : {})[k] = g.p; }
  const sum = L => L.reduce((a,b)=>a+b,0), { earned:own, possible:list, or } = bestFill(k, 0, sum(Object.values(G).map(g=>g.p)), Object.values(G)), plus = sum(Object.values(X)), possible = list + (list && asksMore(k) ? plus : 0);   // what is new and done raises the goal by as much as it adds
  const D = { earned:Math.min(possible, own+plus), possible, or:(or||[]).map(([e,p])=>{ const all = p + (p && asksMore(k) ? plus : 0); return [Math.min(all, e+plus), all]; }), alone:dayShare(k, own, list), full:list>0 && own>=list, fresh:more.filter(x=>!did.includes(x)).map(x=>x.id) };
  return fills ? bestOfDay(k, e, D, [...asked, ...did].filter(x=>x.e).map(x=>x.id), fresh.some(x=>x.e)) : D; }
// The best such a day came to, and what was done for it (did): once a new quest has helped, no change to a quest takes that away again, today or later. Un-ticking one of them does.
function bestOfDay(k, e, D, ids, helped){
  const B = state.fair.best, n = B[k], num = x => typeof x==='number' && x >= 0 && x < 1e6, part = d => dayShare(k, d.earned, d.possible), did = Object.fromEntries(ids.map(id=>[id, e[id]]));
  const holds = isObj(n) && num(n.earned) && num(n.possible) && n.earned <= n.possible && isObj(n.did) && Object.keys(n.did).length && Object.keys(n.did).every(id=>e[id] >= n.did[id]), a = part(D), b = holds ? part(n) : -1;
  if(b > a || b===a && n.earned > D.earned) return { ...D, or:[...D.or, [D.earned, D.possible]], earned:n.earned, possible:n.possible, full:D.full || n.full===true };
  if(holds && n.full===true && !D.full){ D.full = true; Object.assign(did, n.did); } if(helped || holds) B[k] = { earned:D.earned, possible:D.possible, full:D.full, did }; else delete B[k]; return D; }
// Progress on such a day, in full days (grow() in compute()): by the quests there were that morning, or with the new ones that are done, whichever is more. So a new quest never makes the day smaller, and once done it counts as on any other day.
// Until it is done, a changed quest counts for no more than it did that morning (am: the undone ones as they were then). pred is asked about the quest now and as it was that morning.
function changedGrowth(k, items, x, side, pred, grow){
  const e = state.log[k] || {}, old = [], am = [], was = [], fresh = [], sum = L => fullOf(L, k, ()=>true), least = L => Math.min(sum([...old, ...L]), sum([...am, ...L])); let any = false, xNew = 0;
  for(const t of state.tasks){ const m = thatMorning(t,k), c = cfgAt(t,k), done = e[t.id]>0, a = m && !isSide(m) && pred(m,true) ? m : null, now = !isSide(c) && pred(c) && (done || isActive(t,k)) ? c : null;
    if(m && !isSide(m)) any = true; if(a) was.push(a); if(!now) continue;
    if(a){ old.push(done ? now : { ...(inFullDay(now) < inFullDay(a) ? now : a), oneOf:now.oneOf||a.oneOf }); am.push(done ? now : a); } else if(done){ const n = items[t.id] ? items[t.id].xp : 0; fresh.push({ now, n, q:n/(inFullDay(now)||1) }); xNew += n; } }
  if(!any) return grow(x, side, fullDay(k, pred));
  const pot = least([]) || sum(was), L = []; let X = x-xNew, best = pot || !fresh.length ? grow(X, side, pot || RULES.minFullDay) : 0;
  for(const f of fresh.sort((a,b)=>b.q-a.q)){ L.push(f.now); X += f.n; best = Math.max(best, grow(X, side, least(L) || pot || RULES.minFullDay)); }   // one by one, the most worth first: another tick never makes the day smaller
  return best; }
// A quest as the Quests page shows it on day k: as it was, with the name it has now. waits: it changes tomorrow, because it was done already.
const shownAt = (t, k) => { const c = cfgAt(t,k); return c===t ? t : { ...c, name:t.name, skill:state.skills.some(s=>s.id===c.skill) ? c.skill : t.skill, hist:null, waits:k===R.today }; };

/* ---- Levels already reached ---- */
// What there was on the morning of day: progress in full days, the companions found through levels, and the most levels in one day. That day and the ones after it add to it, so a level reached one evening is still there the next morning, whatever was un-ticked before it.
function newFloor(char, uSkill, uAb, dates, ups){
  const by = (L, U) => Object.fromEntries(L.map(id=>[id, U[id]||0])), ids = [...ABILITIES.map(a=>'p_ab_'+a[0]), ...state.skills.map(s=>'p_'+s.id)].flatMap(x=>[5,10,15].map(n=>x+'_'+n));
  const F = { day:todayKey(), char, skills:by(state.skills.map(s=>s.id), uSkill), abilities:by(ABILITIES.map(a=>a[0]), uAb), pets:Object.fromEntries(ids.filter(id=>dates[id]).map(id=>[id, dates[id]])), ups }; return { ...F, sum:floorSum(F) }; }
// A floor that holds anything but plain numbers is dropped, and the levels are worked out from the log.
function cleanFloor(s){ const F = s.levelFloor, good = F => isObj(F) && [F.char, F.ups, ...Object.values(F.skills||{}), ...Object.values(F.abilities||{})].every(n=>n==null || typeof n==='number' && n >= 0 && n < 1e6); if(F && !good(F)) s.levelFloor = null; else if(F && F.ahead && !good(F.ahead)) delete F.ahead; }
const floorSum = F => [F.char, ...Object.values(F.skills||{}), ...Object.values(F.abilities||{})].reduce((a,n)=>a+n, 0);   // tells olderWasHere() whether someone else changed the floor
// The floor to start from today. After the clock went back, the floor of the later morning is kept in ahead: when the clock jumps forward again, that one holds, so no day counts twice.
function floorsAt(today){
  const F = state.levelFloor; if(!F) return {}; if(F.day > today) return { ahead:F.ahead || F }; const A = F.ahead;
  return A && A.day <= today && F.day < addDays(today,-1) ? { floor:A } : { floor:F, ahead:A }; }
// The phone's clock was ahead and is right again: what was changed under the wrong date counts from today on. If something was done on a day in between, the clock is wrong now and will be right again, so nothing is touched. One day ahead is a journey across the date line and passes by itself.
function noFuture(today){
  const far = addDays(today,1), X = [...state.tasks, ...state.skills], late = [state.edits.from]; for(const x of X){ if(x.created) late.push(x.created); if(x.retired) late.push(x.retired); if(x.hist) for(const h of x.hist) late.push(h.done ? addDays(h.until,-1) : h.until); if(x.paused) for(const p of x.paused) late.push(p[1]); }
  if(!late.some(k=>k > far)) return; const used = Object.keys(state.log).filter(k=>k > today).sort()[0] || '9999', ahead = k => k > far && !(used < k), fix = k => ahead(k) ? today : k;
  state.edits.from = fix(state.edits.from);
  for(const x of X){ if(x.created) x.created = fix(x.created); if(x.retired) x.retired = fix(x.retired); if(x.paused) x.paused = x.paused.map(p=>p.map(fix)).filter(p=>p[0] < p[1]); if(x.hist) for(const h of x.hist) if(ahead(h.done ? addDays(h.until,-1) : h.until)){ h.until = today; delete h.done; } } }
