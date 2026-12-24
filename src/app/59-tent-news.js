/* ============ What is new in the tent: a small sign on each thing, and a list at the top that leads there ============ */
// The sign over the tent in the camp stays until you have really seen what it stands for: a new thing counts as seen once it (or the group it is folded in) was on the screen.
// The war table, a story and a recap have a memory of their own. ids are those of tentThings() in 59-camp-places: a letter for the kind, then the thing.
const TENT_PARTS = { shelf:{ kinds:'fk', many:'things for your shelves' }, feats:{ kinds:'s', many:'feats of strength' }, boss:{ kinds:'b', many:'boss trophies' }, pets:{ kinds:'p', many:'companions' }, achs:{ kinds:'a', many:'achievements' } };
let tentNew = [], tentWatch = null, tentTimer = 0; const partOf = id => Object.keys(TENT_PARTS).find(k=>TENT_PARTS[k].kinds.includes(id[0]));
const markHTML = () => `<i class="mark" role="img" aria-label="New"><svg viewBox="0 0 9 10" width="18" height="20" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(Camp.SIGN.flatMap((r,y)=>[...r].map((ch,x)=>[x, y, Camp.SIGNC[ch]])).filter(p=>p[2]))}</svg></i>`;
// Everything new since you came in stays marked until you leave.
function keepNew(){ for(const x of newInTent()) if(!tentNew.some(y=>y[0]===x[0])) tentNew.push(x); return tentNew; }
function tentNewsHTML(){
  const N = keepNew(), p = recapNews(), chip = (to, text) => `<button type="button" data-act="tent-show" data-id="${to}">${markHTML()}<span>${text}</span></button>`, L = [];
  if(p) L.push(chip('recap', isYear(p) ? `Your ${p}` : `${monthName(p)} is written`));
  for(const k in TENT_PARTS){ const X = N.filter(x=>partOf(x[0])===k); if(X.length) L.push(chip(k, X.length>1 ? `${X.length} ${TENT_PARTS[k].many}` : esc(X[0][1]))); }
  return L.length ? `<div class="tentnews"><b>New in here</b>${L.join('')}</div>` : ''; }
// Where a new thing is on the page: its own tile, or the group it is folded in.
function tentSpots(id){
  const key = CSS.escape(id.slice(2)), k = partOf(id), all = s => [...document.querySelectorAll('main '+s)];
  if(k==='shelf') return all('[data-act=displays]'); if(k==='feats') return all(`.haul [data-id="${key}"]`); if(k==='boss') return all(`[data-prize="${key}"]`);
  const near = all(`.newest [data-id="${key}"]`); if(near.length) return near; const inside = all(`.pagefold[open] .${k==='pets' ? 'pet' : 'ach'}[data-id="${key}"]`);
  const p = k==='pets' && petDefs().find(x=>x.id===id.slice(2)), d = k==='achs' && R.defs.find(x=>x.id===id.slice(2)), fold = p ? 'pets-'+(p.group==='egg' ? 'starter' : p.group) : d ? 'ach-'+achGroup(d) : ''; return [...all(`[data-pagefold="${fold}"]>summary`), ...inside]; }
function markTent(){
  if(view!=='trophies') return; const put = el => { if(!el || el.querySelector(':scope>.mark')) return; const at = el.matches('.vow') ? el.querySelector('em') : el.matches('summary') ? el.querySelector('.num') : null; if(at) at.insertAdjacentHTML('beforebegin', markHTML()); else { el.insertAdjacentHTML('beforeend', markHTML()); el.classList.add('marked'); } };
  if(tentWatch) tentWatch.disconnect(); clearTimeout(tentTimer); const wait = new Map(), saw = ids => { let any = false; for(const id of ids) if(!state.look.seen[id]){ state.look.seen[id] = 1; any = true; } if(any) storeQuietly(); };
  const main = document.querySelector('main'), one = s => main.querySelector(s); if(trailNews()) put(one('[data-act=trail]')); if(taleReady()) put(one('[data-act=tale-read]')); if(recapNews()) put(one('.rcshelf .new')); if(chestsWaiting().length) put(one('.chestbar')); if(R.sky.lit>state.look.stars) put(one('.skybanner'));
  for(const [id] of tentNew){ const L = tentSpots(id); if(!L.length){ saw([id]); continue; } L.forEach(put); if(!state.look.seen[id]) wait.set(L[0], [...(wait.get(L[0])||[]), id]); }
  if(!wait.size) return; if(!window.IntersectionObserver) return saw([...wait.values()].flat());
  const now = new Set(); tentWatch = new IntersectionObserver(E=>{ for(const e of E) e.isIntersecting ? now.add(e.target) : now.delete(e.target); clearTimeout(tentTimer); if(now.size) tentTimer = setTimeout(()=>{ if(view==='trophies') saw([...now].flatMap(el=>wait.get(el)||[])); }, 500); }, { threshold:.6 }); for(const el of wait.keys()) tentWatch.observe(el); }
// A tap in the list at the top: go to the thing, and open the group it is folded in.
function showInTent(part){
  let L = part==='recap' ? [...document.querySelectorAll('.rcshelf .new')] : tentNew.filter(x=>partOf(x[0])===part).flatMap(x=>tentSpots(x[0])); if(!L.length) return; let el = L[0];
  if(el.matches('summary')){ el.parentNode.open = true; } el.scrollIntoView({ behavior:STILL.matches ? 'auto' : 'smooth', block:'center' }); L.forEach(x=>{ x.classList.remove('lookhere'); void x.offsetWidth; x.classList.add('lookhere'); }); }
