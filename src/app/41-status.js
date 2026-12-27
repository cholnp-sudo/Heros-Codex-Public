/* ============ The journal, with how you were that day ============ */
// The book beside your name opens the page of the day you are looking at.
const BOOK_PX = ['..ooooooooooo.','.obbbbbbbbbbbo','obrrrrrrrrrrdo','obrggggggggrdo','obrgrrrrrrgrdo','obrgrrggrrgrdo','obrgrggggrgrdo','obrgrggggrgrdo','obrgrrggrrgrdo','obrgrrrrrrgrdo','obrggggggggrdo','obrrrrrrrrrrdo','obdddddddddddo','oppppppppppppo','oqqqqqqqqqqqqo','.oddddddddddo.','..oooooooooo..'];
function bookArt(width, on){ const C = on ? { o:'#140a06', b:'#d2583a', r:'#a5381f', d:'#6e2012', g:'#f2cd78', p:'#fff4d8', q:'#cbb88e' } : { o:'#140a06', b:'#8a5a40', r:'#6b4230', d:'#46291d', g:'#a08a5a', p:'#d8ccb0', q:'#a89a78' }, px = [];
  BOOK_PX.forEach((r,y)=>[...r].forEach((ch,x)=>{ if(C[ch]) px.push([x,y,C[ch]]); })); return `<svg width="${width}" height="${Math.round(width*17/14)}" viewBox="0 0 14 17" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(px)}</svg>`; }
function journalBtnHTML(k){
  const day = k===R.today ? 'today' : niceDate(k), wrote = !!(state.journal||{})[k];
  return `<span class="statusbar"><button type="button" class="bookbtn" data-act="journal" aria-label="Journal ${esc(day)}${wrote ? ': written' : ''}">${bookArt(28, wrote)}</button></span>`; }
function toggleCond(id, k){
  const flip = ()=>{ const on = state.conditions[k] || []; const i = on.indexOf(id); if(i>=0) on.splice(i,1); else on.push(id); if(on.length) state.conditions[k] = on; else delete state.conditions[k]; };
  mutate(()=>id===REST ? awayEdit(flip) : flip()); }
// Under the page of a day: how you were, with the five conditions you use most and the rest behind More. condsShown keeps them where they are while the page is open.
const CONDS_SHOWN = 5; let condsShown = { k:'', ids:[], all:false };
function fewConds(k){
  const D = state.conditionDefs.filter(c=>c.id!==REST), n = {}; if(condsShown.k!==k){ for(const d in state.conditions) if(d!==k) state.conditions[d].forEach(id=>{ n[id] = (n[id]||0)+1; });
    condsShown = { k, all:false, ids:D.map(c=>c.id).sort((x,y)=>(n[y]||0)-(n[x]||0)).slice(0,CONDS_SHOWN) }; }
  for(const id of state.conditions[k]||[]) if(!condsShown.ids.includes(id)) condsShown.ids.push(id);
  return condsShown.all || D.length<=CONDS_SHOWN+1 ? null : D.filter(c=>condsShown.ids.includes(c.id)); }
function condsHTML(k){
  const on = state.conditions[k] || [], few = fewConds(k), L = few || state.conditionDefs.filter(c=>c.id!==REST), chip = c => `<button type="button" class="cchip ${c.kind==='bad'?'bad':'good'} ${on.includes(c.id)?'on':''}" data-cond="${esc(c.id)}" aria-pressed="${on.includes(c.id)}">${svg(c.icon)}${esc(c.name)}</button>`;
  return `<div class="feel"><div class="feelhead"><span class="label">Conditions</span>${few ? '' : '<button type="button" class="linkbtn" id="f-conds">Edit</button>'}</div>
    <div class="cchips">${[...L.filter(c=>c.kind!=='bad'), ...L.filter(c=>c.kind==='bad')].map(chip).join('')}<button type="button" class="cchip add" id="${few ? 'f-morecond' : 'f-newcond'}">${few ? 'More' : 'New'}</button></div></div>`; }
function restHTML(k){ const rest = state.conditionDefs.find(c=>c.id===REST);
  return `<div class="feel">${rest ? switchRow('f-rest', (state.conditions[k]||[]).includes(REST), esc(rest.name), 'Streaks wait and no shield is used. Quests still count.') : ''}<button type="button" class="awayrow" id="f-away"><b>Planned time away</b>${svg('right')}</button></div>`; }
// The list of your own conditions, to change them.
function condsSheet(k){
  openSheet(`<h2>Conditions</h2><div class="mlist">${state.conditionDefs.map(c=>`<div class="mrow"><div class="sigil cond-${c.kind==='bad'?'bad':'good'}">${svg(c.icon)}</div><div class="mm"><b>${esc(c.name)}</b><span>${c.kind==='bad'?'Negative':'Positive'}${c.desc?' · '+esc(c.desc):''}</span></div><button type="button" class="btn" data-editcond="${esc(c.id)}">Edit</button></div>`).join('')}</div>
    <button class="btn gold block" id="f-newcond">New condition</button><button class="btn block" id="f-cancel">Back to the journal</button>`, root=>{
    const again = ()=>condsSheet(k); root.querySelector('#f-cancel').onclick = ()=>journalSheet(k); root.querySelector('#f-newcond').onclick = ()=>condSheet(null, again);
    root.querySelectorAll('[data-editcond]').forEach(b=>b.onclick = ()=>condSheet(b.dataset.editcond, again)); }); }

/* ---- The journal: one page for each day you wrote something, kept on this phone only (never on friend cards) ---- */
const journalDays = () => Object.keys(state.journal||{}).filter(k=>realDay(k) && k<=R.today).sort();
const longDate = k => `${niceDate(k)}, ${k.slice(0,4)}`;
// The same day in earlier years, the latest first.
const yearsAgo = k => journalDays().filter(d=>d<k && d.slice(5)===k.slice(5)).reverse().map(d=>{ const n = k.slice(0,4)-d.slice(0,4); return [d, n===1 ? 'A year ago' : `${n} years ago`]; });
// The page of a day: its medal, the days around it, what you wrote, how you were, and what you did. From the book beside your name, the calendar and the tent.
function dayStrip(k){
  const near = k>addDays(R.today,-7), end = near ? R.today : addDays(k,3);
  return `<div class="daystrip">${[-6,-5,-4,-3,-2,-1,0].map(i=>{ const d = addDays(end,i), m = (R.days[d]||{}).medal, wrote = !!(state.journal||{})[d];
    return `<button type="button" data-day="${d}" ${d===k ? 'aria-current="date"' : ''} ${d>R.today || d<R.start && !wrote ? 'disabled' : ''} aria-label="${esc(niceDate(d))}${m ? ', '+m : ''}${wrote ? ', written' : ''}">${m ? medalArt(m) : '<i></i>'}<span>${esc(niceDate(d).slice(0,3))}</span></button>`; }).join('')}</div>`; }
function didHTML(k, d){
  const kind = t => isSide(t) ? 'Side' : isWeekly(t, k) ? 'Weekly' : 'Daily', done = state.tasks.filter(t=>((d.items[t.id]||{}).val||0)>0), chips = (name, L) => L.length ? `<div class="field"><label>${name}</label><div class="condchips">${L.join('')}</div></div>` : '';
  return `${done.length ? `<details class="unfold" id="f-did"><summary><b>Quests done</b><span class="num">${done.length}</span>${svg('right')}</summary><div class="unfolded"><div class="list">${done.map(t=>{ const it = d.items[t.id]; return `<div><span>${esc(t.name)}<br><span class="muted" style="font-size:13px">${kind(t)} \u00b7 ${esc(skillById(t.skill).name)}${t.type==='tiers' ? ' \u00b7 '+esc(tierLabel(t, it.val)) : ''}</span></span><b class="num" style="color:var(--gold)">+${fmt(it.xp)}</b></div>`; }).join('')}</div>${(state.petPets||{})[k] ? '<p class="hint" style="margin:0">You petted your companion (+1 XP).</p>' : ''}</div></details>` : ''}
    ${d.shielded ? `<div class="shieldbar">${svg('shield')}<span>A shield protected your streaks.</span></div>` : ''}
    ${chips('Achievements earned', R.defs.filter(x=>R.ach[x.id]===k).map(a=>`<span class="cond good">${svg(a.icon)}${esc(a.name)}</span>`))}
    ${chips('Companions found', petDefs().filter(x=>R.pets[x.id]===k && !x.starter).map(x=>`<span class="cond good">${svg('paw')}${esc(petTitle(x))}</span>`))}`; }
function journalSheet(k = R.today){
  const L = journalDays(), text = (state.journal||{})[k]||'', d = R.days[k] || { earned:0, possible:0, xp:0, medal:'', items:{} }, old = yearsAgo(k), months = [...new Set(L.map(x=>x.slice(0,7)))].reverse(), here = k===viewDate && view==='today';
  const what = d.medal ? d.medal[0].toUpperCase()+d.medal.slice(1) : awayAt(k) ? 'Time away' : d.rest ? 'Rest day' : k===R.today ? 'No medal yet' : 'No medal';
  openSheet(`<div class="dayhead">${d.medal ? medalArt(d.medal) : ''}<div><h2>${k===R.today ? 'Today' : esc(k.slice(0,4)===R.today.slice(0,4) ? niceDate(k) : longDate(k))}</h2><p><b>${what}</b>${d.possible ? ` \u00b7 ${fmt(d.earned)} of ${fmt(d.possible)} XP` : ''}</p></div></div>
    ${dayStrip(k)}
    <div class="page"><textarea id="f-journal" maxlength="1000" aria-label="Journal, ${esc(longDate(k))}" placeholder="How did the day go?">${esc(text)}</textarea><span class="jsaved" id="f-jsaved" role="status"></span></div>
    ${condsHTML(k)}
    ${didHTML(k, d)}
    ${old.map(([y, name])=>`<button type="button" class="oldpage" data-page="${y}"><span class="label">${name}</span><span class="jentry">${esc(state.journal[y])}</span></button>`).join('')}
    ${months.length ? `<details class="unfold" id="f-pages"><summary><b>All pages</b><span class="num">${L.length}</span>${svg('right')}</summary><div class="unfolded ideas">${months.map(m=>`<details data-month="${m}"><summary><b>${monthName(m)} ${m.slice(0,4)}</b><span class="num">${L.filter(x=>x.startsWith(m)).length}</span>${svg('right')}</summary><div class="pagelist"></div></details>`).join('')}</div></details>` : ''}
    ${restHTML(k)}
    ${here || k<R.start ? '' : `<button type="button" class="btn block" data-act="goday" data-id="${k}">Open on the Quests page</button>`}`, root=>{
    const q = x=>root.querySelector(x), box = q('#f-journal'), go = day => { condsShown.k = ''; journalSheet(day); }; let timer = 0;
    box.addEventListener('input', ()=>{ const v = box.value.slice(0,1000), had = !!(state.journal||{})[k]; state.journal = state.journal || {}; if(v.trim()) state.journal[k] = v; else delete state.journal[k]; storeQuietly();
      const s = q('#f-jsaved'); s.textContent = 'Saving\u2026'; clearTimeout(timer); timer = setTimeout(()=>{ s.textContent = 'Saved'; }, 500);
      if(had !== !!v.trim()){ const b = $('.bookbtn'); if(b && k===viewDate) b.innerHTML = bookArt(28, !!v.trim()); } });
    const flip = id => { if(R.today!==todayKey()){ closeSheet(); return newDay(); } toggleCond(id, k); sfx('tap'); journalSheet(k); }, on = (s, f) => { const b = q(s); if(b) b.onclick = f; }, rest = q('#f-rest');
    if(rest) rest.onchange = ()=>flip(REST); root.querySelectorAll('[data-cond]').forEach(b=>b.onclick = ()=>flip(b.dataset.cond));
    on('#f-away', awaySheet); on('#f-conds', ()=>condsSheet(k)); on('#f-newcond', ()=>condSheet(null, ()=>journalSheet(k))); on('#f-morecond', ()=>{ condsShown.all = true; journalSheet(k); });
    root.querySelectorAll('[data-day]').forEach(b=>b.onclick = ()=>{ if(b.dataset.day!==k) go(b.dataset.day); }); root.querySelectorAll('.oldpage').forEach(b=>b.onclick = ()=>go(b.dataset.page));
    root.querySelectorAll('[data-month]').forEach(x=>x.addEventListener('toggle', ()=>{ const list = x.querySelector('.pagelist'); if(!x.open || list.firstChild) return;
      list.innerHTML = L.filter(y=>y.startsWith(x.dataset.month)).reverse().map(y=>`<button type="button" data-page="${y}"><b>${esc(shortDay(y))}</b><span>${esc((state.journal[y]||'').replace(/\s+/g,' ').slice(0,80))}</span></button>`).join(''); list.querySelectorAll('button').forEach(b=>b.onclick = ()=>go(b.dataset.page)); }));
  }, { same:'journal' });
}
// The way to it from the tent.
function journalShelfHTML(){ const L = journalDays(), old = yearsAgo(R.today)[0]; return `<button class="vow bookbar" data-act="journal" data-id="${R.today}">${bookArt(28, true)}<span class="vm"><b>Your journal</b><small>${old ? `${old[1]} today, you wrote something` : L.length ? `${L.length} page${L.length===1?'':'s'} written` : 'The first page is empty'}</small></span><em>Open${svg('right')}</em></button>`; }
