/* ============ The Guide: a small book about the app, opened from Settings. Its text is in 49-guide-text.js ============ */
// The text becomes a page only when the guide is opened, and nothing of it is saved.
// openGuide(topic) opens it anywhere: at the contents, or at a topic. When a pop-up was open (the link under "How it works"), that one waits behind it, just as it was, and comes back when the guide closes.
let gbAt = {};   // page: the chapter, '' for the contents. q: what is typed in the search. back: where the left button leads when you came from a search or from the words, and top: how far down that page was
const topicById = id => { for(const c of BOOK) for(const t of c.topics) if(t.id===id) return { c, t }; return null; };

/* ---- Search ---- */
const gbPlain = s => String(s).replace(/<[^>]*>/g,' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
let gbIndex = null;   // made anew each time the guide opens, as the text follows what you have
function makeIndex(){
  const L = []; for(const c of BOOK) for(const t of c.topics) L.push({ id:t.id, name:t.name, sub:c.name, a:gbPlain(t.name), b:gbPlain(t.find||''), c:gbPlain(c.name+' '+t.say().join(' ')) });
  for(const [name, id, say, find] of WORDS) L.push({ id, name, word:1, sub:say(), a:gbPlain(name), b:gbPlain(find||''), c:'' }); return L; }
// Every word typed must begin a word of the topic. Its name counts most, then the everyday words for it, then its text. When no topic has them all, those with the most of them come first.
const GB_SMALL = new Set('a an and are at can do does for from how i in is it many much my of on or that the there to what when where which who why will with you your'.split(' '));
function searchGuide(q){
  const all = gbPlain(q).split(' ').filter(Boolean), some = all.filter(w=>!GB_SMALL.has(w)), T = (some.length ? some : all).map(w=>w.length>6 && w.endsWith('ing') ? w.slice(0,-3) : w.length>3 && w.endsWith('s') ? w.slice(0,-1) : w); if(!T.length) return []; gbIndex = gbIndex || makeIndex();
  const has = (s, w) => (' '+s).includes(' '+w), one = (x, w) => (x.a+' ').startsWith(w) ? 0 : has(x.a,w) ? 1 : has(x.b,w) ? 2 : has(x.c,w) ? 5 : 99;
  const L = gbIndex.map((x,i)=>[x, T.reduce((n,w)=>n+one(x,w), 0), i]).filter(r=>r[1]<99*T.length).sort((p,q)=>p[1]-q[1] || p[2]-q[2]), full = L.filter(r=>r[1]<99); return (full.length ? full : L).map(r=>r[0]); }
const gbRow = x => `<button type="button" class="gbrow" data-topic="${x.id}"><span><b>${x.name}</b><small>${x.sub}</small></span>${svg('right')}</button>`;
function foundHTML(q){
  const L = searchGuide(q), T = L.filter(x=>!x.word).slice(0,8), W = L.filter(x=>x.word).slice(0,5);
  return !L.length ? '<p class="hint">Nothing found.</p>' : `${T.length ? `<div class="gblist">${T.map(gbRow).join('')}</div>` : ''}${W.length ? `<span class="label">Words</span><div class="gblist">${W.map(gbRow).join('')}</div>` : ''}`; }

/* ---- Pages ---- */
const gbHead = c => `<div class="gbhead"><i class="gbart">${c.pic()}</i><h2>${c.name}</h2></div>`;
const topicHTML = t => `<section class="gbtopic" id="gb-${t.id}"><h3>${t.name}</h3>${t.say().map(x=>x.startsWith('<div') ? x : `<p>${x}</p>`).join('')}${(t.see||[]).length ? `<p class="gbsee"><span>See also</span>${t.see.map(id=>`<button type="button" class="linkbtn" data-topic="${id}">${topicById(id).t.name}</button>`).join('')}</p>` : ''}</section>`;
function wordsHTML(){
  let was = ''; return WORDS.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(([name, id, say])=>{ const l = name[0], head = l===was ? '' : `${was ? '</div>' : ''}<h3 class="gbletter">${l}</h3><div class="gblist">`; was = l; return head+gbRow({ id, name, sub:say() }); }).join('')+'</div>'; }
const chapterHTML = c => `${gbHead(c)}${c.id==='words' ? wordsHTML() : `<nav class="gbjump" aria-label="Topics">${c.topics.map(t=>`<button type="button" class="linkbtn" data-topic="${t.id}">${t.name}</button>`).join('')}</nav>${c.topics.map(topicHTML).join('')}`}`;
const contentsHTML = () => `<div class="gbhead"><i class="gbart">${bookArt(40, true)}</i><h2>Guide</h2></div>
  <div class="field"><input type="search" id="f-guide" value="${esc(gbAt.q||'')}" placeholder="Search" aria-label="Search the guide" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div>
  <div id="f-found" aria-live="polite"></div>
  <div class="gblist gbchapters">${BOOK.map(c=>`<button type="button" class="gbrow" data-chapter="${c.id}"><i class="gbart">${c.pic()}</i><span><b>${c.name}</b><small>${c.about}</small></span>${svg('right')}</button>`).join('')}</div>`;
function guidePage(page, topic, top=0){
  const sh = ()=>$('#sheet .sheet'), old = $('#sheet'), here = old && old.dataset.same==='guide' ? gbAt.page : null, from = here==='words' || here==='' && gbAt.q ? { page:here, top:sh().scrollTop } : null;
  const c = BOOK.find(x=>x.id===page), i = BOOK.indexOf(c), next = BOOK[i+1]; gbAt = { page:c ? c.id : '', q:gbAt.q||'', back:topic && from || null };
  const B = gbAt.back, foot = c ? `<div class="savebar gbfoot"><button type="button" class="btn" id="f-gbback">${svg('left')}<span>${B ? B.page ? 'Words' : 'Search' : 'Contents'}</span></button>${next ? `<button type="button" class="btn gold" data-chapter="${next.id}"><span>${next.name}</span>${svg('right')}</button>` : ''}</div>` : '';
  openSheet(`<div class="gb">${c ? chapterHTML(c) : contentsHTML()}</div>${foot}`, root=>{
    root.addEventListener('click', e=>{ const b = e.target.closest('[data-chapter], [data-topic]'); if(!b) return; sfx('tap'); if(b.dataset.chapter) return guidePage(b.dataset.chapter); goTopic(b.dataset.topic); });
    const back = root.querySelector('#f-gbback'); if(back) back.onclick = ()=>{ sfx('tap'); B ? guidePage(B.page, '', B.top) : (gbAt.q = '', guidePage('')); };
    const inp = root.querySelector('#f-guide'); if(!inp) return; const box = root.querySelector('#f-found'), list = root.querySelector('.gbchapters');
    const look = ()=>{ gbAt.q = inp.value; const on = !!gbPlain(inp.value); list.hidden = on; box.innerHTML = on ? foundHTML(inp.value) : ''; }; inp.addEventListener('input', look); inp.addEventListener('keydown', e=>{ if(e.key==='Enter') inp.blur(); }); look();
  }, { same:'guide', leave:closeGuide });
  const el = sh(), at = topic && el.querySelector('#gb-'+topic); el.scrollTop = at ? el.scrollTop+at.getBoundingClientRect().top-el.getBoundingClientRect().top-14 : top; if(at) at.classList.add('here');
  el.setAttribute('aria-label', 'Guide'); const h = at ? at.querySelector('h3') : el.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll:true }); }   // a screen reader goes on from there
// A topic on the page you are reading only moves the page there.
function goTopic(id){ const x = topicById(id); if(x) guidePage(x.c.id, id); }

/* ---- Opening and closing ---- */
function openGuide(topic){
  document.querySelectorAll('.gbwaits').forEach(x=>x.remove()); const under = $('#sheet'); if(under && under.dataset.same==='guide') closeSheet(); else if(under){ under.id = ''; under.hidden = true; under.classList.add('gbwaits'); }
  gbAt = {}; gbIndex = null; topicById(topic) ? goTopic(topic) : guidePage(''); }
function closeGuide(){ closeSheet(); gbIndex = null; const w = document.querySelector('.gbwaits'); if(w){ w.id = 'sheet'; w.hidden = false; w.classList.remove('gbwaits'); w.classList.add('again'); } }
const guideRowHTML = () => `<button type="button" class="vow gbopen" data-act="guidebook">${bookArt(36, true)}<span class="vm"><b>Guide</b><small>How everything works, and what the words mean</small></span><em>Open${svg('right')}</em></button>`;
