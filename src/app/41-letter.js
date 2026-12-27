/* ============ A letter to yourself: written early in the year, sealed, and opened on its last day ============ */
// state.letters: list: year -> { letter, on: the day it was sealed, read: the day it was opened, or '' }. draft: what is being written. off: the year whose invitation was turned down.
// Nobody can read a sealed one, not even you: only sealedSheet() shows it, without a word of it. A reset keeps letters, as it keeps the journal. They are never on a friend card.
const LETTER = { opens:'-12-31', first:4, asks:'-01-21', last:'-11-30', max:4000 };   // the invitation on the Quests page comes on the fourth day of use, after the oath, and until January 21. In the tent one can be written until the end of November
function newLetters(){ state.letters = { list:{}, draft:'', off:'' }; }
function cleanLetters(L){ L.draft = L.draft.slice(0, LETTER.max); for(const y in L.list){ const q = L.list[y]; if(!/^\d{4}$/.test(y) || !isObj(q) || typeof q.letter!=='string' || !q.letter.trim() || !realDay(q.on)) delete L.list[y]; else if(!realDay(q.read)) q.read = ''; } }
const letterOf = y => state.letters.list[y], letterDue = y => !!letterOf(y).read || R.today >= y+LETTER.opens, letterName = y => `Your letter from ${monthName(monthOf(letterOf(y).on))}`;
const mayWrite = (y = R.today.slice(0,4)) => !letterOf(y) && R.today <= y+LETTER.last;
const unreadLetter = () => Object.keys(state.letters.list).sort().find(y=>!letterOf(y).read && letterDue(y)) || '';
const lettersAsk = () => { const y = R.today.slice(0,4); return mayWrite(y) && R.today <= y+LETTER.asks && state.letters.off!==y && opensOn(LETTER.first); };

const WAX_PX = ['..rrrrrr..','.rhhrrrrd.','rhhrrrrrdd','rhrrggrrdd','rrrggggrdd','rrrggggrdd','rrrrggrrdd','rrrrrrrddd','.drrrrddd.','..dddddd..'], WAX = { r:'#c8322c', h:'#ef6a55', d:'#8a1a1c', g:'#f2cd78' };
// state: 'shut', 'open' or 'new' (no wax on it yet).
function envelopeArt(width, how='shut'){
  const px = [], box = (x,y,w,h,c)=>{ for(let j=0;j<h;j++) for(let i=0;i<w;i++) px.push([x+i,y+j,c]); }, open = how==='open', [A,B,C,H] = ['#efe3c4','#dccba0','#c2ab78','#fbf4de'];
  box(1,8,46,27,'#5a3d22'); box(2,9,44,25,A); box(2,32,44,2,B);
  if(open){ box(7,-6,34,16,'#6b4a2a'); box(8,-5,32,15,H); for(const y of [-2,1,4,7]) box(11,y,y===7 ? 16 : 26,1,'#b99f72'); box(2,10,44,24,A); for(let i=0;i<12;i++){ box(2+Math.floor(i*1.83),33-i,1,1,C); box(45-Math.floor(i*1.83),33-i,1,1,C); } }
  else { for(let i=0;i<13;i++) box(4+Math.round(i*1.6),9+i,Math.max(0,40-2*Math.round(i*1.6)),1,i<2 ? H : '#e8dab6'); for(let i=0;i<14;i++){ const x = 2+Math.round(i*1.6); box(x,9+i,2,1,C); box(46-x,9+i,2,1,C); } for(let i=0;i<9;i++){ const x = Math.round(i*1.6); box(2+x,33-i,1,1,C); box(45-x,33-i,1,1,C); } }
  const at = {}; px.forEach(([x,y,c])=>{ at[x+','+y] = [x,y,c]; }); const [sx,sy] = open ? [4,25] : [19,17], wax = how==='new' ? [] : WAX_PX.flatMap((r,y)=>[...r].map((q,x)=>[sx+x,sy+y,WAX[q]])).filter(p=>p[2]), y0 = open ? -7 : 7, h = open ? 43 : 29;
  return `<svg class="envelope" width="${width}" height="${Math.round(width*h/48)}" viewBox="0 ${y0} 48 ${h}" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(Object.values(at))}<g class="wax">${pixelPaths(wax)}</g></svg>`; }

/* ---- Its line on the Quests page and in the tent ---- */
const letterBar = (id, art, name, small, go) => `<button type="button" class="vow letterbar" data-act="letter" data-id="${id}">${envelopeArt(48, art)}<span class="vm"><b>${name}</b><small>${small}</small></span><em>${go}${svg('right')}</em></button>`;
const dueBar = y => letterBar(y, 'shut', letterName(y), `Sealed on ${dayMonth(letterOf(y).on)}`, 'Open'), writeBar = () => letterBar('', 'new', 'A letter to yourself', `For December 31`, state.letters.draft.trim() ? 'Finish' : 'Write');
function letterHTML(){ const y = unreadLetter(); return y ? dueBar(y) : lettersAsk() ? writeBar() : ''; }
// At most two lines, however many years go by: the one that matters now, and the old ones together.
function letterShelfHTML(){
  const now = R.today.slice(0,4), due = unreadLetter(), y = due || (letterOf(now) ? now : ''), old = Object.keys(state.letters.list).filter(x=>x!==y && letterOf(x).read).sort(), out = [];
  if(due) out.push(dueBar(due)); else if(y) out.push(letterOf(y).read ? letterBar(y, 'open', letterName(y), `Opened ${dayMonth(letterOf(y).read)}`, 'Read') : letterBar(y, 'shut', 'A sealed letter', `Opens ${longDay(y+LETTER.opens)}`, '')); else if(mayWrite()) out.push(writeBar());
  if(old.length) out.push(old.length>1 ? letterBar('old', 'open', 'Old letters', `${old[0]} to ${old[old.length-1]}`, 'Read') : letterBar(old[0], 'open', `Your letter from ${old[0]}`, `Opened ${longDay(letterOf(old[0]).read)}`, 'Read'));
  return out.join(''); }
const letterDay = end => dayMonth(R.today.slice(0,4)+end), longDay = k => `${dayMonth(k)}, ${k.slice(0,4)}`;

/* ---- The screens ---- */
function openLetter(id){ if(id==='old') return oldLetters(); if(!id) return mayWrite() ? writeLetter() : null; if(!letterOf(id)) return; letterDue(id) ? readLetter(id) : sealedSheet(id); }
const letterHead = (art, label, title) => `<div class="letterhead">${envelopeArt(72, art)}<div><div class="label">${label}</div><h2>${title}</h2></div></div>`;
function writeLetter(){
  const L = state.letters, y = R.today.slice(0,4), asked = lettersAsk();
  openSheet(`${letterHead('new', `For ${longDay(y+LETTER.opens)}`, 'A letter to yourself')}
    <div class="page letterpage"><div class="pagetop"><span>${longDay(R.today)}</span></div><textarea id="f-letter" maxlength="${LETTER.max}" aria-label="A letter to yourself" placeholder="What you hope for, what worries you, what\u2019s on the nightstand.">${esc(L.draft)}</textarea><span class="jsaved" id="f-jsaved" role="status"></span></div>
    <p class="hint waxnote">Once sealed, it stays shut until December\u00a031. The wax doesn\u2019t take bribes.</p>
    <button class="btn primary block" id="f-seal">Seal the letter</button><button class="btn block" id="f-cancel">Close</button>${asked ? '<button class="linkbtn burn" id="f-notnow">Not this year</button>' : ''}`, root=>{
    const q = x=>root.querySelector(x), box = q('#f-letter'); let timer = 0, bar = !!L.draft.trim();
    const fit = ()=>{ box.style.height = 'auto'; box.style.height = box.scrollHeight+'px'; q('#f-seal').disabled = !box.value.trim(); }; fit();
    box.addEventListener('input', ()=>{ const at = root.scrollTop; fit(); root.scrollTop = at; state.letters.draft = box.value.slice(0, LETTER.max); storeQuietly(); q('#f-jsaved').textContent = 'Saving\u2026'; clearTimeout(timer); timer = setTimeout(()=>{ q('#f-jsaved').textContent = 'Saved'; }, 500); if(bar !== !!box.value.trim()){ bar = !bar; render(); } });
    q('#f-cancel').onclick = closeSheet; if(asked) q('#f-notnow').onclick = ()=>{ state.letters.off = y; save(); dataDirty = false; closeSheet(); render(); };
    q('#f-seal').onclick = ()=>{ const text = box.value.trim().slice(0, LETTER.max), k = todayKey(); if(!text) return; if(letterOf(y) || k<y || k>y+LETTER.last) return closeSheet();   // the year may have ended meanwhile, or another window was faster
      state.letters.list[y] = { letter:text, on:k, read:'' }; state.letters.draft = ''; save(); dataDirty = false; render(); sealedSheet(y, true); };
  }); }
function sealedSheet(y, fresh){
  openSheet(`<div class="letterbig ${fresh ? 'fresh' : ''}">${envelopeArt(192)}</div><h2 class="mid">${fresh ? 'Sealed' : 'A sealed letter'}</h2><p style="margin:0;text-align:center">${fresh ? '' : `Sealed on ${dayMonth(letterOf(y).on)}. `}It opens on ${longDay(y+LETTER.opens)}.</p>
    <button class="btn ${fresh ? 'primary' : ''} block" id="f-cancel">${fresh ? 'Done' : 'Close'}</button>${fresh && yearOpen() ? '<button class="btn gold block" id="f-year">Choose a quest for the year</button>' : ''}${fresh ? '' : '<button class="linkbtn burn" id="f-burn">Burn it</button>'}`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; const go = root.querySelector('#f-year'); if(go) go.onclick = yearPick; const b = root.querySelector('#f-burn'); if(b) b.onclick = ()=>burnSheet(y);
    if(fresh) setTimeout(()=>{ const el = root.querySelector('.wax'); if(!el || !root.isConnected) return; const r = el.getBoundingClientRect(); sfx('level'); Fx.burst(r.left+r.width/2, r.top+r.height/2, ['#ef6a55','#c8322c','#f2cd78'], 22, 200); }, STILL.matches ? 0 : 480); }); }
function readLetter(y){
  const q = letterOf(y), first = !q.read, year = yearReady(y) && recapOf(y).active>=RECAP.year; if(first){ q.read = R.today; save(); dataDirty = false; render(); }
  openSheet(`${letterHead('open', `Opened ${longDay(q.read)}`, letterName(y))}
    <div class="page letterpage ${first ? 'unfolds' : ''}"><div class="pagetop"><span>${longDay(q.on)}</span></div><div class="lettertext">${esc(q.letter)}</div></div>
    ${year ? `<button class="btn primary block" data-act="recap" data-id="${y}">Open your ${y}</button>` : ''}<button class="btn block" id="f-cancel">Close</button><button class="linkbtn burn" id="f-burn">Burn it</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-burn').onclick = ()=>burnSheet(y); if(first) sfx('reveal'); }); }
function oldLetters(){
  const L = Object.keys(state.letters.list).filter(y=>letterOf(y).read).sort().reverse();
  openSheet(`<h2>Old letters</h2><div class="pagelist letterlist">${L.map(y=>`<button type="button" data-letter="${y}"><b>${y}</b><span>${esc(letterOf(y).letter.replace(/\s+/g,' ').slice(0,80))}</span></button>`).join('')}</div><button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-letter]').forEach(b=>b.onclick = ()=>readLetter(b.dataset.letter)); }); }
function burnSheet(y){
  openSheet(`<h2>Burn this letter?</h2><p style="margin:0">${letterOf(y).read ? 'It' : 'Nobody will have read it, and it'} can\u2019t be brought back.</p><button class="btn danger block" id="f-yes">Burn it</button><button class="btn block" id="f-cancel">Keep it</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-yes').onclick = ()=>{ delete state.letters.list[y]; save(); renewCopy(); dataDirty = false; closeSheet(); render(); }; }, { calm:true }); }
