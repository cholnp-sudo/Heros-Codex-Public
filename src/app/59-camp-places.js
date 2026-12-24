/* ============ Places in the camp: what a tap opens, the signs, decorating, and the way into the tent ============ */
// Only places that do something can be tapped. Decorations are scenery: they are arranged on their own screen. Drawing and hit testing are in 55-scene (whatAt, poke).
const PLACES = {
  pet:{ name:'Companion', icon:'paw', go:()=>{ const c = currentCompanion(); if(c) petSheet(c.id); } }, egg:{ name:'The egg', icon:'heart', go:()=>eggSheet() }, fire:{ name:'Fire', icon:'flame', go:()=>gather() },
  boss:{ name:'Boss', icon:'skull', go:()=>openBoss() }, board:{ name:'Bounty board', icon:'quests', go:()=>{ openBoss(); boardSheet(); } }, forge:{ name:'Relic forge', icon:'sword', go:()=>relicSheet() },
  tower:{ name:'Star map', icon:'star', go:()=>skySheet() }, sky:{ name:'Star map', icon:'star', go:()=>skySheet() }, tent:{ name:'Your tent', icon:'home', go:()=>openTent() }, garden:{ name:'Garden', icon:'leaf', go:()=>campSheet('garden') }, chest:{ name:'A chest', icon:'trophy', go:()=>openChest() } };
let visiting = 0;
function tapCamp(e){
  if(!e || !e.clientX) return campSheet();   // opened with a keyboard or a screen reader: the Camp screen lists every place
  const id = Camp.whatAt(e), P = PLACES[id]; if(!P || visiting) return;
  if(!state.look.tapped){ state.look.tapped = true; storeQuietly(); }
  Camp.poke(id); sfx('tap'); Fx.burst(e.clientX, e.clientY, id==='sky' ? ['#fff6d0','#9fb4ff'] : GOLD_SPARKS, 7, 130);
  const go = ()=>{ visiting = 0; if(view==='today' && !$('#sheet')) P.go(); }; if(STILL.matches) go(); else visiting = setTimeout(go, 260);   // long enough to see it answer
}
// The same places as large buttons on the Camp screen, for anyone who would rather not tap small things.
function placesHTML(){
  const wait = [...campSigns(), ...(trailNews() ? ['trail'] : [])], L = [...(chestsWaiting().length ? [['chest','feat-open']] : []), ['tent','tent'],['trail','trail'],['board','board'],['forge','relics'],['tower','sky'],['pet','pet'],...(R.egg.hatched ? [] : [['egg','egg']]),['deco','decorate']].filter(([id])=>(id!=='pet' || currentCompanion()) && (id!=='board' || R.boss.def || R.boss.quiet));
  return `<div class="places">${L.map(([id,act])=>{ const P = PLACES[id] || (id==='trail' ? { name:'War table', icon:'globe' } : { name:'Decorate', icon:'brush' }); return `<button type="button" data-act="${act}" ${id==='pet' ? `data-id="${state.profile.pet}"` : ''} class="${wait.includes(id)?'new':''}">${svg(P.icon)}<span>${P.name}</span>${wait.includes(id) ? '<small>Something new</small>' : ''}</button>`; }).join('')}</div>`; }

/* ---- What you have not looked at yet ---- */
function newLook(){ state.look = { day:'', seen:{}, stars:-1, tapped:false }; }
const tentThings = () => [...FINDS.filter(f=>state.trips.finds[f.id]).map(f=>['f_'+f.id, f.name]), ...KEEPS.filter(k=>state.tales.done[k.id]).map(k=>['k_'+k.id, k.name]), ...featsOwned().map(f=>['s_'+f.id, f.name]), ...BOSSES.filter(b=>R.boss.wins[b.id]).map(b=>['b_'+b.id, b.prize]),
  ...R.defs.filter(d=>R.ach[d.id]).map(d=>['a_'+d.id, d.name]), ...ownedPets().map(p=>['p_'+p.id, petNick(p) || p.name])];
const seeTent = () => { state.look.seen = Object.fromEntries(tentThings().map(([id])=>[id,1])); };
function newInTent(){
  if(!state.look.day){ state.look.day = R.today; state.look.stars = R.sky.lit; seeTent(); storeQuietly(); }   // everything from before this began counts as seen
  return tentThings().filter(([id])=>!state.look.seen[id]); }
function sawStars(){ if(state.look.stars===R.sky.lit) return; state.look.stars = R.sky.lit; storeQuietly(); if(view==='today') Camp.mount(); }
function campSigns(){
  const news = newInTent(), b = bountyNow(), S = chestsWaiting().length ? ['chest'] : []; if(b && !b.id) S.push('board'); if(readyToForge()) S.push('forge'); if(news.length || trailNews() || recapNews() || taleReady()) S.push('tent'); if(R.sky.lit>state.look.stars) S.push('tower'); return S; }

/* ---- Decorations: a few at a time, so the camp stays easy to read ---- */
const MAX_DECO = 6;
const decoOwned = () => [...FINDS.filter(f=>state.trips.finds[f.id]).map(f=>({ f, day:state.trips.finds[f.id], away:state.trips.away })), ...KEEPS.filter(k=>state.tales.done[k.id]).map(k=>({ f:k, day:state.tales.done[k.id], away:state.tales.away }))];
const decoShown = () => decoOwned().filter(x=>!x.away[x.f.id]);
// A new one takes the place of the oldest. keep: the one you just set out.
function tidyCamp(keep){
  const on = decoShown().sort((a,b)=>String(a.day).localeCompare(String(b.day))); let n = on.length-MAX_DECO; if(n<=0) return;
  for(const x of on) if(n>0 && x.f.id!==keep){ x.away[x.f.id] = 1; n--; } storeQuietly(); }
function putDecoration(id){
  const x = decoOwned().find(q=>q.f.id===id); if(!x) return; if(x.away[id]) delete x.away[id]; else x.away[id] = 1; tidyCamp(id);
  const at = $('#sheet .sheet'), top = at ? at.scrollTop : 0; save(); dataDirty = false; render(); sfx('tap'); decorateSheet(); $('#sheet .sheet').scrollTop = top; const b = $(`#sheet [data-id=${id}]`); if(b) b.focus({ preventScroll:true }); }
// What is in the camp on top, and below it everything else in groups that fold open. decoOpen: which groups you left open.
let decoOpen = null;
function decorateSheet(){
  const own = new Set(decoOwned().map(x=>x.f.id)), out = decoShown().map(x=>x.f), tile = (f, from) => { if(!own.has(f.id)) return `<div><i>?</i><span>Not found</span><small>${from}</small></div>`;
    const on = out.includes(f); return `<button type="button" class="got ${on?'on':''}" data-act="put" data-id="${f.id}" aria-pressed="${on}">${findArt(f, 44)}<span>${f.name}</span><small>${on ? 'In camp' : f.moves ? 'It moves' : 'In the tent'}</small></button>`; };
  const G = [['trips','Woods, ruins and peaks','paw','Each trip has three of its own.', FINDS.filter(f=>f.trip), f=>tripById(f.trip).name], ['places','Places on the trail','globe','Send a companion on any trip while you camp in a place. Each has two.', FINDS.filter(f=>f.place), f=>state.trail.found[f.place] ? stopById(f.place).name : 'Not on your map yet'],
    ['seasons','The four seasons','leaf','Any trip can find these, each in its own season. They come back every year.', FINDS.filter(f=>f.season), f=>SEASONS[f.season]], ['moves','Ones that move','star','Rare. Any trip can find one.', FINDS.filter(f=>f.moves), ()=>'Any trip'], ['tales','From stories','quests','Every story you finish leaves a keepsake.', KEEPS, f=>TALES.find(t=>t.ends.includes(f)).name]];
  if(!decoOpen){ const first = G.find(q=>q[4].some(f=>own.has(f.id) && !out.includes(f))); decoOpen = new Set(first ? [first[0]] : []); }
  openSheet(`<div class="label" style="color:var(--gold)">By the campfire</div><h2>Decorate your camp</h2><canvas class="campphoto" id="f-photo-camp" aria-hidden="true"></canvas>
    <div class="worth"><span class="label">In camp</span><b class="num">${out.length} of ${MAX_DECO}</b></div>
    ${out.length ? `<div class="finds">${out.map(f=>tile(f)).join('')}</div>` : ''}
    <p class="hint" style="margin:0">${own.size ? 'Tap one to set it out or put it away. When the camp is full, the oldest one goes back to the tent.' : 'Companions bring decorations home from their trips, and every story you finish leaves a keepsake.'}</p>
    ${G.map(([id,name,icon,how,L,from])=>{ const have = L.filter(f=>own.has(f.id)).length, rest = L.filter(f=>!out.includes(f)).sort((a,b)=>own.has(b.id)-own.has(a.id)); return `<details class="fold" data-fold="${id}" ${decoOpen.has(id)?'open':''}><summary>${svg(icon)}<b>${name}</b><span class="num">${have} of ${L.length}</span>${svg('right')}</summary><p class="hint">${how}</p>${rest.length ? `<div class="finds">${rest.map(f=>tile(f, from(f))).join('')}</div>` : '<p class="hint">All of them are in your camp.</p>'}</details>`; }).join('')}
    <button class="btn block" id="f-cancel">Done</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-fold]').forEach(d=>d.ontoggle = ()=>d.open ? decoOpen.add(d.dataset.fold) : decoOpen.delete(d.dataset.fold)); Camp.photo(root.querySelector('#f-photo-camp')); });
}

/* ---- The tent: medals, trophies, companions and achievements. The page is viewTrophies() in 42, still called trophies in the code. ---- */
let tentNew = [];
function openTent(){ closeSheet(); tentNew = newInTent().map(x=>x[1]); seeTent(); storeQuietly(); view = 'trophies'; skillView = null; try{ sessionStorage.setItem('hcp-view', view); }catch(e){} render(); window.scrollTo(0,0); }
const tentBannerHTML = () => `<button class="vow tentbanner" data-act="tent">${artSVG(BUILD('tent', campLv('tent')), 56)}<span class="vm"><b>Your tent</b><small>${taleReady() ? 'A new chapter is open' : newInTent().length ? 'Something new to see' : 'Medals, trophies, companions and achievements'}</small></span><em>Open${svg('right')}</em></button>`;
function tentTopHTML(){
  const L = tentNew.slice(0,3).map(esc), more = tentNew.length-L.length;
  return `<button class="back" data-act="tab" data-id="today">${svg('left')}Back to camp</button>
  <section class="frame gold tentbox"><div class="in"><div id="tentslot" role="img" data-act="tentscene" aria-label="Inside your tent: a war table with a map, your medals and a shelf"></div>${trailBarHTML()}${taleHTML()}<button class="vow trailbar" data-act="displays">${svg('trophy')}<span class="vm"><b>On display</b><small>Choose what hangs on the wall and stands on the shelves</small></span><em>Arrange${svg('right')}</em></button>${L.length ? `<p class="tentnews"><b>New:</b> ${L.join(', ')}${more>0 ? ` and ${more} more` : ''}</p>` : ''}</div></section>`; }
