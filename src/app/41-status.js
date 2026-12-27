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
// Under the page of a day: a rest day, time away, and how you were.
function feelHTML(k){
  const on = state.conditions[k] || [], D = state.conditionDefs, rest = D.find(c=>c.id===REST), chip = c => `<button type="button" class="cchip ${c.kind==='bad'?'bad':'good'} ${on.includes(c.id)?'on':''}" data-cond="${esc(c.id)}" aria-pressed="${on.includes(c.id)}">${svg(c.icon)}${esc(c.name)}</button>`, L = D.filter(c=>c.id!==REST);
  return `<div class="feel">${rest ? switchRow('f-rest', on.includes(REST), esc(rest.name), 'Streaks wait and no shield is used. Quests still count.') : ''}
    <button type="button" class="awayrow" id="f-away"><b>Planned time away</b>${svg('right')}</button>
    <div class="feelhead"><span class="label">Conditions</span><button type="button" class="linkbtn" id="f-conds">Edit</button></div>
    <div class="cchips">${[...L.filter(c=>c.kind!=='bad'), ...L.filter(c=>c.kind==='bad')].map(chip).join('')}<button type="button" class="cchip add" id="f-newcond">New</button></div></div>`; }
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
function journalSheet(k = R.today){
  const L = journalDays(), text = (state.journal||{})[k]||'', prev = L.filter(d=>d<k).pop(), next = L.find(d=>d>k) || (k<R.today ? R.today : ''), d = R.days[k]||{}, old = yearsAgo(k);
  const months = [...new Set(L.map(x=>x.slice(0,7)))].reverse();
  openSheet(`<div class="bookhead">${bookArt(42, true)}<div><div class="label" style="color:var(--gold)">Journal</div><h2>${k===R.today ? 'Today' : esc(niceDate(k))}</h2></div></div>
    <div class="page"><div class="pagetop"><span>${esc(longDate(k))}</span>${d.medal ? `<span class="chip ${d.medal}"><span class="dot"></span>${d.medal}</span>` : ''}</div>
      <textarea id="f-journal" maxlength="1000" aria-label="Journal, ${esc(longDate(k))}" placeholder="How did the day go?">${esc(text)}</textarea><span class="jsaved" id="f-jsaved" role="status"></span></div>
    <div class="pageturn"><button type="button" class="iconbtn" id="f-prev" aria-label="Earlier page" ${prev?'':'disabled'}>${svg('left')}</button><span class="num">${L.length} page${L.length===1?'':'s'} written</span><button type="button" class="iconbtn" id="f-next" aria-label="Later page" ${next?'':'disabled'}>${svg('right')}</button></div>
    ${feelHTML(k)}
    ${old.map(([y, name])=>`<button type="button" class="oldpage" data-page="${y}"><span class="label">${name}</span><span class="jentry">${esc(state.journal[y])}</span></button>`).join('')}
    ${months.length ? `<details class="unfold" id="f-pages"><summary><b>All pages</b>${svg('right')}</summary><div class="unfolded ideas">${months.map(m=>`<details data-month="${m}"><summary><b>${monthName(m)} ${m.slice(0,4)}</b><span class="num">${L.filter(x=>x.startsWith(m)).length}</span>${svg('right')}</summary><div class="pagelist"></div></details>`).join('')}</div></details>` : ''}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    const q = x=>root.querySelector(x), box = q('#f-journal'), go = day => journalSheet(day); let timer = 0;
    box.addEventListener('input', ()=>{ const v = box.value.slice(0,1000), had = !!(state.journal||{})[k]; state.journal = state.journal || {}; if(v.trim()) state.journal[k] = v; else delete state.journal[k]; storeQuietly();
      const s = q('#f-jsaved'); s.textContent = 'Saving\u2026'; clearTimeout(timer); timer = setTimeout(()=>{ s.textContent = 'Saved'; }, 500);
      if(had !== !!v.trim()){ const b = $('.bookbtn'); if(b && k===viewDate) b.innerHTML = bookArt(28, !!v.trim()); } });
    const flip = id => { if(R.today!==todayKey()){ closeSheet(); return newDay(); } toggleCond(id, k); sfx('tap'); journalSheet(k); }, rest = q('#f-rest');
    if(rest) rest.onchange = ()=>flip(REST); root.querySelectorAll('[data-cond]').forEach(b=>b.onclick = ()=>flip(b.dataset.cond)); q('#f-away').onclick = awaySheet; q('#f-conds').onclick = ()=>condsSheet(k); q('#f-newcond').onclick = ()=>condSheet(null, ()=>journalSheet(k));
    q('#f-prev').onclick = ()=>go(prev); q('#f-next').onclick = ()=>go(next); q('#f-cancel').onclick = closeSheet;
    root.querySelectorAll('.oldpage').forEach(b=>b.onclick = ()=>go(b.dataset.page));
    root.querySelectorAll('[data-month]').forEach(x=>x.addEventListener('toggle', ()=>{ const list = x.querySelector('.pagelist'); if(!x.open || list.firstChild) return;
      list.innerHTML = L.filter(y=>y.startsWith(x.dataset.month)).reverse().map(y=>`<button type="button" data-page="${y}"><b>${esc(shortDay(y))}</b><span>${esc((state.journal[y]||'').replace(/\s+/g,' ').slice(0,80))}</span></button>`).join(''); list.querySelectorAll('button').forEach(b=>b.onclick = ()=>go(b.dataset.page)); }));
  }, { same:'journal|'+k });
}
// The way to it from the tent.
function journalShelfHTML(){ const L = journalDays(), old = yearsAgo(R.today)[0]; return `<button class="vow bookbar" data-act="journal" data-id="${R.today}">${bookArt(28, true)}<span class="vm"><b>Your journal</b><small>${old ? `${old[1]} today, you wrote something` : L.length ? `${L.length} page${L.length===1?'':'s'} written` : 'The first page is empty'}</small></span><em>Open${svg('right')}</em></button>`; }
