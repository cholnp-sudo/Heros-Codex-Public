/* ============ The quest for the year: a big goal for one quest, and a tree in the camp that grows with it ============ */
// state.year.list: year -> { quest or skill (one of them is empty), u: the unit it counts, or '' for how often, goal (minutes for time), on: the day it was planted, grew: step -> the day the tree reached it }.
// What was done is counted from the log, since January 1. A step stays for good once its day is over, whatever happens to the goal or the quest. On the day itself it goes again when you take back what brought it, so a slip of the finger doesn't.
const YEAR = { grows:[0,.03,.15,.3,.5,.75,1], last:'-11-30', first:4, look:56, sure:14, shown:6 };   // grows: how much of the goal each size needs. last: until when one can be planted. first: the day of use it is offered from. look, sure: the days your pace is worked out from, and how many it takes
const YEAR_FULL = YEAR.grows.length-1, YEAR_TITLE = 'Oakheart';
function newYear(){ state.year = { list:{} }; }
function cleanYear(Y){ for(const y in Y.list){ const q = Y.list[y]; if(!/^\d{4}$/.test(y) || !isObj(q) || !(q.goal>0 && q.goal<=1e7) || !realDay(q.on)){ delete Y.list[y]; continue; }
  for(const f of ['quest','skill','u']) if(typeof q[f]!=='string') q[f] = ''; if(!isObj(q.grew)) q.grew = {}; for(const s in q.grew) if(!(+s>0 && YEAR.grows[+s]) || !realDay(q.grew[s])) delete q.grew[s]; } }
const yearNow = () => R.today.slice(0,4), yearOf = y => state.year.list[y], yearWon = () => Object.values(state.year.list).some(q=>q.grew[YEAR_FULL]);
const yearOpen = () => !yearOf(yearNow()) && R.today <= yearNow()+YEAR.last && opensOn(YEAR.first) && yearQuests().length>0;

/* ---- Counting ---- */
let yearMemo = new WeakMap();
// How much of it was done in a year so far. q: { quest or skill, u }.
function yearCount(q, y, from = y+'-01-01'){
  let M = yearMemo.get(R); if(!M) yearMemo.set(R, M = {}); const key = JSON.stringify([q.quest, q.skill, q.u, y, from]); if(key in M) return M[key];
  const t = q.quest && state.tasks.find(x=>x.id===q.quest), task = q.skill ? Object.fromEntries(state.tasks.map(x=>[x.id,x])) : null; let n = 0;
  for(const k in R.days){ if(k<from || k.slice(0,4)>y || k>R.today) continue; const I = R.days[k].items;
    if(q.skill){ if(Object.keys(I).some(id=>I[id].val>0 && task[id] && cfgAt(task[id],k).skill===q.skill)) n++; } else { const it = t && I[t.id]; if(it && it.val>0) n += !q.u ? 1 : unitAt(cfgAt(t,k))===q.u ? it.qty||0 : 0; } }
  return M[key] = Math.round(n*10)/10; }
const yearSize = share => YEAR.grows.reduce((a,x,i)=>share>=x ? i : a, 0);
// How big the tree of a year is, or was on a day. -1: nothing planted.
function treeSize(y, day = R.today){ const q = yearOf(y); return !q || q.on>day ? -1 : Object.keys(q.grew).reduce((a,s)=>q.grew[s]<=day ? Math.max(a,+s) : a, 0); }
// On New Year's night last year's tree still stands under the fireworks. It goes with the lanterns.
function treeYear(now = new Date()){ const y = yearNow(), was = String(y-1); return !yearOf(y) && R.today===y+'-01-01' && now.getHours()<FEST.morning && yearOf(was) ? was : y; }
// The steps reached since the last look. quiet: right after planting, when what was done before counts at once.
function claimYear(quiet){
  const y = yearNow(), q = yearOf(y); if(!q) return; const size = treeSize(y), now = yearSize(yearCount(q,y)/q.goal), won = yearWon(); let changed = false;
  for(let s=1;s<=YEAR_FULL;s++){ const k = q.grew[s]; if(s<=now ? !k || k>R.today : k===R.today){ if(s<=now) q.grew[s] = R.today; else delete q.grew[s]; changed = true; } }
  if(!changed) return; storeQuietly(); if(view==='today') render(); if(treeSize(y)<=size) return;
  if(now===YEAR_FULL) showCelebration({ kind:'gold', kicker:`Your quest for ${y}`, art:`<div class="keepart">${YEARTREE.svg(YEAR_FULL, seasonOf(new Date().getMonth()), 150)}</div>`, what:'The tree is full grown', more:[`${yearName(q)}: ${yearAmt(q, yearCount(q,y))}.`], titles:won ? [] : [YEAR_TITLE] });
  else if(!quiet) toast('Your tree has grown', `${yearName(q)}: ${yearAmt(q, yearCount(q,y))}`, 'leaf'); }

/* ---- Words and numbers ---- */
const yearName = q => q.skill ? (state.skills.find(s=>s.id===q.skill)||{}).name || '' : (state.tasks.find(t=>t.id===q.quest)||{}).name || '';
const yearUnit = (q, n) => q.skill ? n===1 ? 'day' : 'days' : !q.u ? n===1 ? 'time' : 'times' : q.u==='min' ? n===60 ? 'hour' : 'hours' : n===1 && /s$/.test(q.u) ? q.u.slice(0,-1) : q.u;
const yearNum = (q, n) => fmtQ(q.u==='min' ? n/60 : n), yearAmt = (q, n) => `${yearNum(q,n)} ${yearUnit(q,n)}`;
// What can be chosen: every quest that comes back, the ones you do most on top, and skills with more than one of them.
function yearQuests(){
  const T = state.tasks.filter(t=>isActive(t,R.today) && !t.deleted && (!isSide(t) || t.repeat)), often = {}, from = addDays(R.today,-YEAR.look); for(const k in R.days) if(k>from) for(const id in R.days[k].items) if(R.days[k].items[id].val>0) often[id] = (often[id]||0)+1;
  return T.map(t=>({ quest:t.id, skill:'', u:unitOf(t)||'' })).sort((a,b)=>(often[b.quest]||0)-(often[a.quest]||0)); }
const yearSkills = () => state.skills.filter(s=>yearQuests().filter(q=>state.tasks.find(t=>t.id===q.quest).skill===s.id).length>1).map(s=>({ quest:'', skill:s.id, u:'' }));
const daysLeft = () => Math.round((parseKey(yearNow()+'-12-31')-parseKey(R.today))/864e5)+1;
const roundish = n => { const ten = 10**Math.floor(Math.log10(Math.max(1,n))), step = Math.max(1, ten*(n<2*ten ? .1 : n<4*ten ? .25 : .5)); return Math.max(1, Math.round(n/step)*step); };
// Three goals: from your own pace, or for a new quest from its first step.
function yearGoals(q){
  const y = yearNow(), had = yearCount(q,y), left = daysLeft(), t = state.tasks.find(x=>x.id===q.quest), a = addDays(R.today,1-YEAR.look), from = [a, R.start, t ? t.created||'' : ''].sort().pop(), span = Math.round((parseKey(R.today)-parseKey(from))/864e5)+1, sum = span>=YEAR.sure ? yearCount(q, y, from) : 0, h = q.u==='min' ? 60 : 1;
  const first = !q.u ? 1 : t && t.type==='tiers' && t.tiers && t.tiers[0] ? t.tiers[0].amt : q.u==='min' ? 30 : 10, mine = sum>0 ? [.7,1.1,1.5].map(f=>had+sum/span*left*f) : [2,4,6].map(w=>had+first*(t && isWeekly(t) ? w/4*perWeek(t)*.7 : w)*left/7), most = q.u ? 1e7 : had+left, out = [];
  for(const g of mine){ let n = Math.min(most, roundish(g/h)*h); while(n<=Math.max(had, out[out.length-1]||0) && n<most) n = Math.min(most, n+Math.max(1, roundish(n/h/5))*h); if(!out.includes(n) && n>had) out.push(n); }
  return out; }
function yearPace(q, goal){
  const day = Math.max(0, goal-yearCount(q,yearNow()))/daysLeft(); if(!day) return 'Reached'; if(q.u==='min') return day>=1 ? `${Math.ceil(day)} min a day` : `${Math.ceil(day*7)} min a week`;
  if(!q.u && day>.93) return 'Every day'; return day>=1 ? `${fmt(Math.ceil(day))} a day` : day*7>=1 ? `${Math.ceil(day*7)} a week` : `${Math.max(1, Math.ceil(day*30))} a month`; }

/* ---- The screens ---- */
function openYear(){ const y = treeYear(); yearOf(y) ? treeSheet(y) : yearOpen() ? yearPick() : null; }
// Its line on the Camp screen.
function treeRow(){
  const y = treeYear(), q = yearOf(y); if(!q) return yearOpen() ? `<div class="camprow"><div class="sigil">${svg('leaf')}</div><div class="cm"><b>A quest for the year</b><p>One big goal, and a tree that grows with it.</p></div><button class="btn" data-act="year">Choose</button></div>` : '';
  return `<div class="camprow own"><div class="sigil">${svg('leaf')}</div><div class="cm"><b>Your quest for ${y}</b><p>${esc(yearName(q) || 'A tree')} \u00b7 ${yearNum(q,yearCount(q,y))} of ${yearAmt(q,q.goal)}</p>${bar('year-'+y, Math.min(100, yearCount(q,y)/q.goal*100), 'goldfill')}</div><button class="btn" data-act="year">View</button></div>`; }
function yearPick(){
  const S = yearSkills(), T = yearQuests(), all = [...T, ...S], row = q => { const s = skillById(q.skill || state.tasks.find(t=>t.id===q.quest).skill), i = all.indexOf(q); return `<button type="button" data-pick="${i}" style="${abVar(s.ability)}">${svg(s.icon)}<span><b>${esc(yearName(q))}</b><small>${q.skill ? 'Counts days with any of its quests' : `Counts ${esc(yearUnit(q,0))}`}</small></span>${svg('right')}</button>`; }, fold = (name, icon, L) => L.length ? `<details class="fold"><summary>${svg(icon)}<b>${name}</b><span class="num">${L.length}</span>${svg('right')}</summary><div class="ytlist">${L.map(row).join('')}</div></details>` : '';
  openSheet(`<div class="ythead">${YEARTREE.svg(1, 'summer', 64, [20,16])}<div><div class="label">${yearNow()}</div><h2>A quest for the year</h2></div></div><p style="margin:0">A big goal for one of your quests. A tree in the camp grows with it.</p>
    <div class="ytlist">${T.slice(0,YEAR.shown).map(row).join('')}</div>${fold('More quests','quests',T.slice(YEAR.shown))}${fold('A whole skill','star',S)}<button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-pick]').forEach(b=>b.onclick = ()=>yearGoal(all[b.dataset.pick])); }); }
// Choosing the goal, for a new tree or for the one that stands.
function yearGoal(q){
  const y = yearNow(), own = yearOf(y), same = own && own.quest===q.quest && own.skill===q.skill, G = yearGoals(q), had = yearCount(q,y), h = q.u==='min' ? 60 : 1; let goal = same ? own.goal : G[Math.min(1,G.length-1)] || roundish((had+1)/h)*h;
  const other = same && !G.includes(goal), size = own ? treeSize(y) : 0, tall = [16,16,26,42,56,66,72], wide = [18,18,18,28,38,46,56];
  openSheet(`<div><div class="label" style="color:var(--gold)">A quest for the year</div><h2>${esc(yearName(q))}</h2></div>
    <div class="field"><span class="label">${esc(yearUnit(q,0))} in ${y}</span><div class="ytgoals">${G.map(g=>`<button type="button" data-goal="${g}"><b class="num">${yearNum(q,g)}</b><span>${yearPace(q,g)}</span></button>`).join('')}</div></div>
    <button type="button" class="btn block" id="f-other" ${other ? 'hidden' : ''}>Another number</button><div class="field" id="f-own" ${other ? '' : 'hidden'}><label for="f-goal">Your own goal</label><div class="ytown"><input id="f-goal" inputmode="decimal" autocomplete="off" maxlength="8" value="${other ? goal/h : ''}"><span id="f-pace" class="hint" role="status"></span></div></div>
    <div class="ytrow" aria-hidden="true">${YEAR.grows.map((_,i)=>i===5 ? '' : YEARTREE.svg(i, 'summer', wide[i]*1.5, [wide[i],tall[i]])).join('')}</div>
    <p class="hint" style="margin:0">${had>0 ? `${yearAmt(q,had)} since January 1 already ${had===h ? 'counts' : 'count'}. ` : ''}The goal can be changed all year. What has grown stays.</p>
    <button class="btn primary block" id="f-plant">${own ? 'Save' : 'Plant the acorn'}</button><button class="btn block" id="f-cancel">Back</button>`, root=>{
    const el = x=>root.querySelector(x), inp = el('#f-goal'), show = ()=>{ const typing = !el('#f-own').hidden; root.querySelectorAll('[data-goal]').forEach(b=>b.setAttribute('aria-pressed', !typing && +b.dataset.goal===goal)); el('#f-pace').textContent = typing && goal ? yearPace(q,goal) : ''; el('#f-plant').disabled = !goal; };
    root.querySelectorAll('[data-goal]').forEach(b=>b.onclick = ()=>{ goal = +b.dataset.goal; el('#f-own').hidden = true; el('#f-other').hidden = false; show(); });
    el('#f-other').onclick = ()=>{ el('#f-own').hidden = false; el('#f-other').hidden = true; inp.value = goal ? String(goal/h) : ''; inp.focus(); inp.select(); show(); };
    inp.addEventListener('input', ()=>{ const n = parseFloat(inp.value.replace(/[\s,](?=\d{3}(\D|$))/g,'').replace(',','.')); goal = n>0 ? Math.min(1e7, Math.round(n*h*10)/10) : 0; if(!q.u && goal) goal = Math.max(1, Math.round(goal)); show(); });
    el('#f-cancel').onclick = ()=>same ? treeSheet(y) : yearPick();
    el('#f-plant').onclick = ()=>{ if(!goal) return; if(yearNow()!==y || todayKey().slice(0,4)!==y || !own && yearOf(y)) return closeSheet();   // the year may have ended meanwhile, or another window was faster
      const old = yearOf(y); state.year.list[y] = { quest:q.quest, skill:q.skill, u:q.u, goal, on:old ? old.on : R.today, grew:old ? old.grew : {} }; save(); dataDirty = false; claimYear(true); render(); sfx(old ? 'tap' : 'level'); treeSheet(y); };
    show(); }); }
function treeSheet(y){
  const q = yearOf(y); if(!q) return; const n = yearCount(q,y), size = treeSize(y), next = YEAR.grows[size+1], name = yearName(q), now = y===yearNow(), M = {}, stat = (v, l) => `<div class="stat"><b class="num">${v}</b><span>${l}</span></div>`;
  for(let m=1;m<=12;m++){ const p = `${y}-${String(m).padStart(2,'0')}`; if(p<=R.today.slice(0,7)) M[p] = yearMonth(q,p); } const best = Object.keys(M).sort((a,b)=>M[b]-M[a] || (a<b ? -1 : 1))[0], full = q.grew[YEAR_FULL];
  openSheet(`<div><div class="label" style="color:var(--gold)">Your quest for ${y}</div><h2>${esc(name || 'A tree')}</h2></div><canvas class="ytscene" id="f-tree" role="img" aria-label="Your tree"></canvas>
    <div><div class="ytnum"><b class="num">${yearNum(q,n)}</b><span>of ${esc(yearAmt(q,q.goal))}</span></div>${bar('yeartree-'+y, Math.min(100, n/q.goal*100), 'goldfill')}</div>
    ${next && now ? `<p class="hint" style="margin:0">It grows again at ${esc(yearAmt(q, Math.ceil(next*q.goal/(q.u==='min' ? 6 : 1)-1e-9)*(q.u==='min' ? 6 : 1)))}.</p>` : ''}
    <div class="stats">${stat(dayMonth(q.on), 'Planted')}${full ? stat(dayMonth(full), 'Full grown') : M[best]>0 ? stat(monthName(best), 'Best month') : stat(fmt(size), 'Times grown')}</div>
    <button class="btn block" id="f-cancel">Close</button>${now ? `<button class="linkbtn ytquiet" id="f-change">Change the goal</button>` : ''}`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; const c = root.querySelector('#f-change'); if(c) c.onclick = ()=>yearChange(q); treeScene(root.querySelector('#f-tree'), size); }); }
const yearMonth = (q, p) => { const y = p.slice(0,4), m = +p.slice(5), a = p+'-01', b = m===12 ? '' : `${y}-${String(m+1).padStart(2,'0')}-01`; return yearCount(q,y,a) - (b && b<=R.today ? yearCount(q,y,b) : 0); };
// Another number, or another quest. If the quest is gone, only another one.
function yearChange(q){ if(!yearName(q)) return yearPick(); yearGoal(q); const b = $('#sheet #f-cancel'); if(b) b.insertAdjacentHTML('afterend', '<button class="linkbtn ytquiet" id="f-switch">Choose another quest</button>'); const s = $('#sheet #f-switch'); if(s) s.onclick = yearPick; }
// The tree where the camp is, by day.
function treeScene(cv, size){
  const W = cv.width = 140, H = cv.height = 92, g = cv.getContext('2d'), m = new Date().getMonth(), at = campAt()==='road' ? 'wood' : campAt(); g.drawImage(Camp.view(at, W, 11, m), 0, -12); g.fillStyle = 'rgba(20,12,16,.28)'; g.fillRect(W/2-12, 84, 25, 2);
  for(const [x,y,c] of YEARTREE.get(size, seasonOf(m)).px){ g.fillStyle = Scenery.css(c); g.fillRect(W/2+x, 84+y, 1, 1); } }
