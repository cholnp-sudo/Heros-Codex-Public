/* ============ Sit by the fire: the camp fills the screen while you do something that takes time ============ */
// state.sit: the quest (id, or '' for none), the day it belongs to (k), when you sat down (from) and for how many minutes (min, 0 while nobody sits). Everything else is worked out by the clock, so it goes on when the phone locks or the app closes.
// last: the length you took last for each quest. kept: minutes that don't reach the first step of a quest yet, [day, minutes]. Any amount in the log counts as done, so they wait here until there are enough.
const SIT = { lengths:[5,10,15,25,45,60], usual:15, most:180, stars:30, fade:6000,
  pose:()=>'sit<' };   // how your hero sits
function newSit(){ state.sit = { id:'', k:'', from:0, min:0, last:{}, kept:{} }; }
function cleanSit(S){
  const n = (x, most) => Number.isFinite(x) && x>0 && x<=most; if(!n(S.min, SIT.most) || !n(S.from, 1e14) || !realDay(S.k)) S.min = 0; S.min = Math.round(S.min);
  for(const id in S.last) if(!n(S.last[id], SIT.most)) delete S.last[id]; for(const id in S.kept) if(!Array.isArray(S.kept[id]) || !realDay(S.kept[id][0]) || !n(S.kept[id][1], 1440)) delete S.kept[id]; }
function purgeSit(id){ delete state.sit.last[id]; delete state.sit.kept[id]; }
const sitting = () => !!(state && state.sit && state.sit.min);

/* ---- The clock ---- */
let sitClock = 0;   // the time when we last looked: when the phone's clock goes back, what was sat so far stays
function sitTime(){ const S = state.sit, now = Date.now(); if(sitClock && now<sitClock-2000) S.from -= sitClock-now; if(S.from>now) S.from = now; sitClock = now; return Math.min(S.min, (now-S.from)/6e4); }   // in minutes
const sitDay = () => state.sit.k>todayKey() ? todayKey() : state.sit.k;

/* ---- What a sitting does for a quest ---- */
const stepsOf = t => t.type==='tiers' ? t.tiers.map(x=>x.amt).sort((a,b)=>a-b) : [t.unit];
const keptMin = (id, k) => { const K = state.sit.kept[id]; return K && K[0]===k && !(state.log[k]||{})[id] ? K[1] : 0; };   // none once the day has an amount, wherever it came from
const inMinutes = t => t.type!=='once' && unitOf(t)==='min';
const minutesOf = (t, k) => ((state.log[k]||{})[t.id]||0) + keptMin(t.id, k);   // a quest in minutes: what it has that day
// Minutes to the next step of a quest in minutes, or 0 when every step is reached.
function toNextStep(t, k){ const have = minutesOf(t, k); if(t.type==='timed') return have>=(t.target||t.unit) ? 0 : t.unit-have%t.unit; const next = stepsOf(t).find(x=>x>have); return next ? next-have : 0; }
// How long a quest takes, if its name says so: "10 minutes", "for an hour", "ten minutes".
const NUMBER_WORDS = { a:1, an:1, one:1, two:2, three:3, four:4, five:5, ten:10, fifteen:15, twenty:20, thirty:30, forty:40 };
function namedMinutes(name){ const m = /(\d+|\b(?:an?|one|two|three|four|five|ten|fifteen|twenty|thirty|forty))[\s-]*(min(?:ute)?s?|hours?)\b/i.exec(name||''); if(!m) return 0; const n = (+m[1] || NUMBER_WORDS[m[1].toLowerCase()] || 0)*(/^h/i.test(m[2]) ? 60 : 1)/(/half an hour/i.test(name) ? 2 : 1); return n<=SIT.most ? n : 0; }
// The length to start with. In minutes: what is missing to the next step, or the shorter one you took last time. Any other quest: what its name says, then the one you took last, then what its kind usually takes.
function sitLength(t, k){ const last = t ? state.sit.last[t.id] : 0, need = t && inMinutes(t) ? toNextStep(t, k) : 0; return Math.min(SIT.most, Math.ceil(need ? Math.min(need, last||need) : t && namedMinutes(t.name) || last || t && (stillKind(t)||[])[0] || SIT.usual)); }
// Today's quests that aren't finished: those in minutes first, then those with the flame, then the rest; in each daily, weekly and side quests.
function canSit(t, k){ const n = (state.log[k]||{})[t.id] || 0; return !t.deleted && isActive(t,k) && n<(t.type==='once' ? 1 : t.type==='timed' ? t.target||t.unit : topTier(t)) && !!(isSide(t) ? !t.retired && (t.repeat || !R.sideDone[t.id]) : isWeekly(t) ? n || weekTimes(t,k)<perWeek(t) : dueOn(t,k)); }
function sitQuests(k){
  const rank = t => isSide(t) ? 2 : isWeekly(t) ? 1 : 0, L = state.tasks.map(t=>shownAt(t,k)).filter(t=>canSit(t,k));
  return L.map((t,i)=>[t, (inMinutes(t) ? 0 : byFire(t) ? 10 : 20)+rank(t), i]).sort((a,b)=>a[1]-b[1] || a[2]-b[2]).map(x=>x[0]); }
// The quest you sit with, as it was that day. Nothing when there is none, or when it was deleted, retired or finished for good meanwhile.
function sitQuest(){ const S = state.sit, k = sitDay(), t = S.id && state.tasks.find(x=>x.id===S.id); if(!t || t.deleted || !isActive(t,k) || isSide(t) && !t.repeat && R.sideDone[t.id] && R.sideDone[t.id]!==k) return null; return cfgAt(t,k); }
// Whether the minutes themselves go into it, so that getting up early keeps them too.
const takesMinutes = t => !!t && (inMinutes(t) || t.type==='once' && unitOf(t)==='min' && (state.log[sitDay()]||{})[t.id]>0);

/* ---- Which quests get the flame ---- */
// Those counted in minutes, and those done sitting still, told by their name: [the length to start with, the words]. The first line that fits counts. fire on a quest is the switch in its form, true or false once someone used it. It says nothing about past days, so it isn't in PAST (34).
const STILL_KINDS = [
  [10, /\bmeditat(e|es|ing|ions?)\b|\bbreath(e|ing|work)\b|\bmindfulness\b|\b(in|of) silence\b|\bsit (still|quietly)\b|\bpray(er|ers|ing)?\b|\brosary\b|\bdevotions?\b/i],
  [10, /\bjournal(ing|s)?\b|\bdiary\b|\breflect(ion|ing)?\b|\blook back on (the|my|your) (day|week|month|year)\b|\bgo over (the|my|your) notes\b|\bquiz (myself|yourself)\b|\bflash ?cards?\b|\bduolingo\b|\bmorning pages\b|\bpoems?\b/i],
  [25, /\bstud(y|ying)\b|\bhomework\b|\brevis(e|ion)\b|\bessay\b|\bthesis\b|\bdeep work\b|\bwork on\b|\bcod(e|ing) (for|practice)\b|\bcoding\b/i],
  [15, /\bread(ing)?\b|\bbible\b|\bwrit(e|ing)\b|\bedit(ing)?\b|\bpractic(e|ing)\b|\bpractise\b|\blanguages?\b|\blessons?\b|\b(online|a) course\b|\btutorial\b|\bpuzzles?\b|\bcrosswords?\b|\bsudoku\b|\bplan (the|my|your) (day|week|month)\b|\bplan the next\b/i],
  [15, /\bdraw(ing)?\b|\bsketch(ing)?\b|\bdoodl(e|ing)\b|\bcalligraphy\b|\bcolou?ring\b|\bpaint(ing)?\b|\bknit(ting)?\b|\bcrochet(ing)?\b|\bsew(ing)?\b|\bembroider(y|ing)?\b|\bwith (your|my) hands\b|\binstrument\b|\b(piano|guitar|violin|cello|flute|ukulele)\b|\bwind down\b/i]];
// Never by its name: what takes a moment, what is done on the move or away from the phone, and what one sitting can't finish.
const NOT_STILL = /\bwrite down\b|\bwrite off\b|\b(a|the|my) che(ck|que)s?\b|\blist\b|\bphrase\b|\bwatch\b|\b(walk|run|running|hik|hike|rid|ride|swim|swimming|workout|sport|danc|dance|driv|drive|park|jog|jogging|climb|serv|serve|shoot|stretch|squat|kick|throw|skat|skate|ski|skii|surf|clean)(s|es|ed|ing)?\b|\b(gym|balance|soccer|football|basketball|baseball|softball|volleyball|hockey|tennis|golf|yoga|karate|judo|boxing|(skate|snow|surf)board(ing)?|(hand|head)stands?|(pull|push|sit|chin)[ -]?ups?|abs|posture|planks?|drills?|cpr|blood pressure|labels)\b|\b(paint|draw|read|work on|edit|sew) ((the|a|an|my|our|your) )?(wall|fence|house|room|door|car|garden|yard|shed|deck|porch|garage|kitchen|bath|bathroom|bedroom|hall|ceiling|curtain|nail|meter|bike|boat|truck|lawn|roof)s?\b|\b(finish|fill)\b|\bby heart\b/i;
function stillKind(t){ const n = String(t.name||''); return t.oneOf==='exercise' || NOT_STILL.test(n) || isSide(t) && !t.repeat && sizeOf(t)==='big' ? null : STILL_KINDS.find(x=>x[1].test(n)) || null; }
const byFire = t => typeof t.fire==='boolean' ? t.fire : unitOf(t)==='min' || !!stillKind(t);

/* ---- Choosing ---- */
// The campfire (its own icon, so nobody takes it for the flame of a streak) on the row of a quest, today and until it is finished.
const sitButton = (t, k) => k===todayKey() && k===R.today && byFire(t) && canSit(t,k) ? `<button class="iconbtn sitbtn" data-act="sit" data-id="${esc(t.id)}" aria-label="${esc(t.name)}: sit by the fire">${svg('campfire')}</button>` : '';
// Minutes that wait for the first step of a quest.
const keptTag = (t, k) => { const n = inMinutes(t) ? keptMin(t.id,k) : 0, first = n && stepsOf(t)[0]; return n ? `<span class="tag">${n<first ? `${n} of ${first} min` : fmtMin(n)+' so far'}</span>` : ''; };
const lengthChips = (min, set=SIT.lengths) => [...new Set([...set, min])].sort((a,b)=>a-b).map(n=>`<button type="button" data-min="${n}" aria-pressed="${n===min}">${n}</button>`).join('');
function sitSheet(only){
  const k = todayKey(), one = only && state.tasks.find(x=>x.id===only), L = one ? [cfgAt(one,k)] : sitQuests(k), SHOWN = 4; let id = L.length ? L[0].id : '', min = 0;
  const row = t => { const s = skillById(t.skill), have = inMinutes(t) ? minutesOf(t,k) : 0; return `<button type="button" data-sit="${esc(t.id)}" style="${abVar(abilityOf(t.skill))}"><span class="sigil">${svg(s.icon)}</span><span class="vm"><b>${esc(t.name)}</b><small>${esc(s.name)}${isSide(t) ? ' · Side quest' : isWeekly(t) ? ' · Weekly' : ''}</small></span>${have ? `<em class="num">${fmtMin(have)} so far</em>` : ''}</button>`; };
  openSheet(`${one ? '<div class="label" style="color:var(--gold)">Sit by the fire</div>' : ''}<h2>${one ? esc(one.name) : 'Sit by the fire'}</h2>
    ${one ? '' : `<div class="vowlist sitlist">${L.slice(0,SHOWN).map(row).join('')}${L.length>SHOWN ? `<details class="unfold"><summary><b>More quests</b><span class="num">${L.length-SHOWN}</span>${svg('right')}</summary><div class="unfolded vowlist">${L.slice(SHOWN).map(row).join('')}</div></details>` : ''}<button type="button" data-sit=""><span class="sigil">${svg('flame')}</span><span class="vm"><b>No quest</b><small>Just the fire for a while</small></span></button></div>`}
    <div class="field"><span class="label">Minutes</span><div class="sitmins num" role="group" aria-label="Minutes"></div></div>
    <button class="btn primary block" id="f-sit">Sit down</button>
    ${how('A star lights up over the camp as the minutes pass. It goes on while the phone is locked or the app is closed.', 'A quest measured in minutes gets the time you sat, also when you get up early. If that is less than its first step, it waits for your next sitting that day. Any other quest is finished at the end.', { guide:'sit' })}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    const mins = root.querySelector('.sitmins'), length = n => { min = n; mins.innerHTML = lengthChips(n); }, pick = x => { id = x; root.querySelectorAll('[data-sit]').forEach(b=>{ const on = b.dataset.sit===id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); length(sitLength(L.find(t=>t.id===id), k)); }; pick(id);
    root.querySelectorAll('[data-sit]').forEach(b=>b.onclick = ()=>pick(b.dataset.sit));
    mins.onclick = e=>{ const b = e.target.closest('[data-min]'); if(!b) return; min = +b.dataset.min; mins.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed', x===b)); };
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-sit').onclick = ()=>sitDown(id, min); });
}
function sitDown(id, min){
  closeSheet(); if(adoptOtherWindow() && sitting()) return; const S = state.sit; S.id = id; S.k = todayKey(); S.from = sitClock = Date.now(); S.min = min; if(id) S.last[id] = min; save(); dataDirty = false; sitSync(); }

/* ---- Getting up ---- */
// enter: the time goes into the quest. amt: the amount chosen, for a quest measured in something else.
function getUp(enter, amt){
  if(adoptOtherWindow() && !sitting()) return;   // the other window was quicker
  if(R.today!==todayKey()){ const was = viewDate===R.today; R = compute(); if(was) viewDate = R.today; }   // past midnight
  if(state.sit.k!==R.today) newsWaits = true;
  const S = state.sit, k = sitDay(), n = Math.floor(sitTime()+1e-6), over = n>=S.min, t = sitQuest(), id = S.id; S.min = 0; S.id = ''; sitSync();
  const gets = enter && t && (takesMinutes(t) ? n>0 : over); if(!gets){ save(); dataDirty = false; render(); return sitNews(); }
  closeSheet(); view = 'today'; skillView = null; viewDate = k; window.scrollTo(0,0);
  let done = true;
  if(inMinutes(t)){ const all = minutesOf(t,k)+n; if(all<stepsOf(t)[0] && !(state.log[k]||{})[id]){ done = false; S.kept[id] = [k, all]; for(const x in S.kept) if(S.kept[x][0]<addDays(todayKey(),-1)) delete S.kept[x]; } else { justDone = id; mutate(()=>{ delete S.kept[id]; setVal(id, all); }); } }
  else { justDone = id; const cur = (state.log[k]||{})[id]||0; mutate(()=>{ setVal(id, t.type==='once' ? 1 : Math.max(cur, amt||0, stepsOf(t)[0])); if(t.type==='once' && unitOf(t)==='min') setAmount(k, id, loggedAmt(k,id)+n); }); }
  if(done) questWin({ x:innerWidth/2, y:innerHeight*.4 }, id); else { save(); dataDirty = false; }
  if(k!==R.today || !done){ viewDate = R.today; render(); }
  if(!done) toast(t.name, `${keptMin(id,k)} min ${k===R.today ? 'so far' : 'on '+niceDate(k).split(',')[0]}. It counts from ${stepsOf(t)[0]} min on.`, 'flame'); else if(k!==R.today) toast(t.name, `Entered for ${niceDate(k).split(',')[0]}, the day you sat down.`, 'flame');
  if(done && t.type==='once' && t.log && t.logUnit && unitOf(t)!=='min'){ const ask = ()=>logSheet(id, k); if(celebOpen) afterCeleb.push(ask); else ask(); } sitNews(); }
// News that would have come up while you sat wait until you get up.
let newsWaits = false;
function sitNews(){ if(!newsWaits || sitting()) return; if(celebOpen) return void afterCeleb.push(sitNews); if($('#sheet')) return void setTimeout(sitNews, 700); newsWaits = false; allNews(); }

/* ---- The screen ---- */
let sitEl = null, sitTimer = 0, sitLock = null, sitOver = false, calmAt = 0, wokeUp = -1e9;
// Shows the screen while someone sits and takes it away otherwise. Called whenever the save or the page may have changed.
function sitSync(){ if(!opened || sitting()===!!sitEl) return; if(sitEl) closeSit(); else openSit(); }
async function stayAwake(){ if(!sitEl || sitOver || sitLock || !navigator.wakeLock || document.visibilityState!=='visible') return; try{ const L = await navigator.wakeLock.request('screen'); if(!sitEl || sitOver || sitLock) return L.release(); sitLock = L; L.addEventListener('release', ()=>{ if(sitLock===L) sitLock = null; }); }catch(e){} }   // the phone lets go of it by itself when the app is left
function letSleep(){ const L = sitLock; sitLock = null; if(L) L.release().catch(()=>{}); }
document.addEventListener('visibilitychange', ()=>{ if(sitEl && document.visibilityState==='visible'){ stayAwake(); wakeSit(); tellSit(); } });
function wakeSit(){ if(!sitEl) return; if(sitEl.classList.contains('calm')) wokeUp = performance.now(); sitEl.classList.remove('calm'); calmAt = performance.now()+SIT.fade; }
function openSit(){
  closeSheet(); const el = sitEl = document.createElement('div'); el.className = 'sitby'; el.tabIndex = -1; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); sitClock = 0; sitOver = false;
  el.innerHTML = '<div class="sitscene"></div><div class="sithead"><b></b><span class="num"></span></div><div class="sitfoot"></div>'; holdPage(el); document.body.appendChild(el);
  for(const ev of ['pointerdown','keydown','focusin']) el.addEventListener(ev, wakeSit); el.addEventListener('click', e=>{ if(performance.now()-wokeUp<450){ e.stopPropagation(); e.preventDefault(); } }, true);   // the touch that brings the buttons back presses none of them
  tellSit(true); wakeSit(); Camp.sitBy(SITTING); el.focus({ preventScroll:true }); stayAwake(); sitTimer = setInterval(tellSit, 1000); }
function closeSit(){ rowsRest(); clearInterval(sitTimer); sitEl.remove(); sitEl = null; letSleep(); SITTING.memo = null; Camp.sitBy(); }
// The words and buttons. They are only written anew when something in them changed.
let sitSaid = '', sitLit = -1;
function tellSit(first){
  if(!sitEl || !sitting()) return; const S = state.sit, at = sitTime(), n = Math.floor(at+1e-6), over = n>=S.min, t = sitQuest(), amounts = over && t && t.type==='tiers' && !inMinutes(t), left = Math.ceil(S.min-at-1e-6);
  if(!over) sitOver = false; else if(!sitOver){ sitOver = true; letSleep(); wakeSit(); if(!first) sfx('rest'); }
  if(!first && !over && !STILL.matches && performance.now()>calmAt) sitEl.classList.add('calm');
  if(STILL.matches && !first && sitLit!==litStars()) Camp.sitBy(SITTING); sitLit = litStars();
  const mine = takesMinutes(t), keep = over ? `Add ${S.min} min` : `Get up, keep ${n} min`, main = !t ? 'Get up' : mine ? n ? keep : 'Get up' : over ? 'Finish quest' : 'Get up', other = t && (mine ? n>0 : over) ? mine ? 'Leave without adding it' : 'Leave it open' : '';
  const said = [t ? t.name : '', left, main, other, amounts].join('|'); if(!first && said===sitSaid) return; sitSaid = said;
  sitEl.setAttribute('aria-label', t ? t.name : 'Sit by the fire'); sitEl.querySelector('.sithead b').textContent = t ? t.name : 'By the fire'; const s = sitEl.querySelector('.sithead span'); if(over) s.setAttribute('role','status'); s.textContent = over ? `${S.min} min by the fire` : `${left} min left`;
  const had = document.activeElement && document.activeElement.id, foot = sitEl.querySelector('.sitfoot');
  // For a quest measured in something else, such as pages, one button for each of its amounts.
  foot.innerHTML = `${amounts ? `<div class="sitamts">${stepsOf(t).map(x=>`<button class="btn primary" data-amt="${x}">${esc(tierLabel(t,x))}</button>`).join('')}</div>` : `<button class="btn ${over ? 'primary' : ''}" id="sit-up">${main}</button>`}${other ? `<button class="linkbtn" id="sit-leave">${other}</button>` : t ? '<i></i>' : ''}`;   // the empty line keeps the button where it is
  foot.querySelectorAll('.btn').forEach(b=>b.onclick = ()=>getUp(true, +b.dataset.amt)); const l = foot.querySelector('#sit-leave'); if(l) l.onclick = ()=>getUp(false); if(!first && had && $('#'+had)) $('#'+had).focus(); }

/* ---- The stars: one for each minute, or for two and more in a long sitting ---- */
const starCount = () => { const m = state.sit.min; return Math.ceil(m/Math.ceil(m/SIT.stars)); }, starsAt = () => sitTime()/state.sit.min*starCount(), litStars = () => Math.floor(starsAt()+1e-6);
// They follow a flame from its foot over the tip and back, and with twelve or more the small one inside it, so a whole flame stands over the fire at the end. Places lie in a box from -1 to 1 and from 0 (foot) to 1 (tip).
const FLAME_UP = [[-.1,0],[-.55,.06],[-.9,.23],[-.96,.42],[-.78,.62],[-.6,.5],[-.46,.66],[-.2,.8],[.12,1]], FLAME_DOWN = [[.12,1],[.2,.8],[.5,.62],[.56,.46],[.8,.58],[.98,.38],[.88,.2],[.55,.06],[.1,0]], FLAME_IN = [[0,.09],[-.36,.17],[-.38,.3],[-.1,.42],[.02,.6],[.2,.42],[.4,.28],[.32,.15],[0,.09]];
function along(L, n, from=0){ const D = [0]; for(let i=1;i<L.length;i++) D.push(D[i-1]+Math.hypot((L[i][0]-L[i-1][0])*.62, L[i][1]-L[i-1][1])); return Array.from({ length:n }, (_,j)=>{ const d = D[D.length-1]*(j+from)/n; let i = 1; while(i<L.length-1 && D[i]<d) i++; const q = (d-D[i-1])/(D[i]-D[i-1]); return [L[i-1][0]+(L[i][0]-L[i-1][0])*q, L[i-1][1]+(L[i][1]-L[i-1][1])*q]; }); }
const flameRings = n => { const q = n<12 ? 0 : Math.round(n*.27); return q ? [n-q, q] : [n]; };   // how many stars the outer and the inner flame have
const flameStars = n => { const [o, q] = flameRings(n), a = Math.max(1, Math.floor(o/2)); return [...along(FLAME_UP, a), ...along(FLAME_DOWN, o-a), ...(q ? along(FLAME_IN, q) : [])]; };
const arcStars = n => Array.from({ length:n }, (_,i)=>{ const a = Math.PI*(i+.5)/n; return [-Math.cos(a), Math.sin(a)]; });
// What the camp asks for while it fills the screen (sitBy in 55-scene).
const SITTING = {
  get el(){ return sitEl.querySelector('.sitscene'); }, memo:null,
  zoom:(w, h) => { const d = devicePixelRatio||1; return Math.max(1, Math.round(Math.min(w/195, h/(h<500 ? 170 : 300))*d))/d; },   // a whole number of dots for each art pixel
  below:(w, h) => h<500 ? 26 : 114,
  stars(g, W, up, s){
    const n = starCount(), on = starsAt(), lit = Math.floor(on+1e-6), key = [W,up,n].join();
    if(!this.memo || this.memo.key!==key){ const cv = this.el.querySelector('canvas'), z = cv.clientWidth/W, head = sitEl.querySelector('.sithead').getBoundingClientRect().bottom/z-up+8, foot = 12, room = foot-head, tall = room>=56;
      const h = tall ? Math.min(room, W*.72) : Math.max(16, 40-Math.max(head,-up+6)), w = tall ? h*.36 : W*.34, y0 = tall ? foot-(room-h)*.45 : 44; this.memo = { key, w:W, up, P:(tall ? flameStars(n) : arcStars(n)).map(([x,y])=>[Math.round(W/2+x*w), Math.round(y0-y*h)]), rings:tall ? flameRings(n) : [n], tall }; }
    const { P, rings, tall:closes } = this.memo, dot = (x, y, c, a) => { if(a<=0) return; g.globalAlpha = Math.min(1,a); g.fillStyle = c; g.fillRect(x,y,1,1); }, cross = (x, y, r, c, a) => { for(const [u,v] of [[r,0],[-r,0],[0,r],[0,-r]]) dot(x+u, y+v, c, a); };
    let from = 0; for(const len of rings){ for(let i=0;i<len && from+i<lit;i++){ const j = (i+1)%len; if(j ? from+j<lit : closes && lit>=from+len) starLine(P[from+i], P[from+j]).forEach(([x,y])=>dot(x, y, '#9fb4ff', .36)); } from += len; }
    P.forEach(([x,y],i)=>{ if(i<lit){ const tw = .82+.18*Math.sin(s*1.5+i*2.1), fresh = Math.max(0, 1-(on-i-1)*state.sit.min/n*60/2.4), big = i%4===1; dot(x,y,'#fffbe6',1); cross(x,y,1,'#ffe9a0',tw*(big ? .8 : .55)); if(big) cross(x,y,2,'#ffe9a0',tw*.3); if(fresh>0) for(let r=2;r<7;r++) cross(x,y,r,'#fff6d0',fresh*(1-r/8)); }
      else if(i===lit){ const q = on-lit; dot(x,y,'#ffe9a0',.35+.4*q+.15*Math.sin(s*2.2)); cross(x,y,1,'#ffe9a0',.12+.25*q+.08*Math.sin(s*2.2)); } else { dot(x,y,'#a9b9ff',.55); cross(x,y,1,'#9fb4ff',.1); } }); g.globalAlpha = 1; } };
// Where the stars stand on the screen, for the tests.
const starSpots = () => { const r = SITTING.el.querySelector('canvas').getBoundingClientRect(), z = r.width/SITTING.memo.w; return SITTING.memo.P.map(([x,y])=>[r.left+x*z, r.top+(y+SITTING.memo.up)*z]); };
