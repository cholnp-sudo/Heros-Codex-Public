/* ============ Recaps: a month on one page, and a year to swipe through ============ */
// p is a month ('2027-03') or a year ('2027'). Nothing here is saved except which ones you have opened: recapOf(p) works everything out from R and the save.
// Only good news: a recap never counts what was missed, and it compares with the month before only when you did more.
// The shelf in the tent holds every month from its first quest on. A finished month asks to be read for two weeks, a year from December 26 until the end of January.
const RECAP = { month:5, year:14, days:14, ready:'-12-26' };   // month, year: days with a quest done before it calls you. days: how long into the new month it asks
function newRecaps(){ state.recaps = { seen:{} }; }
const monthOf = k => k.slice(0,7), isYear = p => p.length===4, firstDay = p => isYear(p) ? p+'-01-01' : p+'-01', nextMonth = p => monthOf(addDays(p+'-28', 4)), monthBefore = k => monthOf(addDays(monthOf(k)+'-01', -1));
const lastDay = p => isYear(p) ? p+'-12-31' : addDays(nextMonth(p)+'-01', -1), monthName = p => parseKey(p+'-01').toLocaleDateString('en', { month:'long' }), many = (n, one, more) => `${fmt(n)} ${n===1 ? one : more || one+'s'}`, dayMonth = k => { const d = parseKey(k); return `${monthName(monthOf(k))} ${d.getDate()}`; };
const yearReady = p => DEMO || R.today >= p+RECAP.ready;

const recapMemo = new WeakMap();
function recapOf(p){
  let M = recapMemo.get(R); if(!M) recapMemo.set(R, M = {}); if(M[p]) return M[p];
  const X = { p, over:lastDay(p) < R.today, active:0, quests:0, xp:0, medals:{ bronze:0, silver:0, gold:0 }, perfect:0, skills:[], tasks:[], units:{}, best:null, busy:null, run:0, streak:null, months:[], weekday:'', pet:null, ups:0, from:1, to:1, oaths:0 };
  const task = Object.fromEntries(state.tasks.map(t=>[t.id,t])), skills = {}, tasks = {}, allies = {}, months = {}, wd = Array.from({ length:7 }, ()=>[0,0]), a = firstDay(p) < R.start ? R.start : firstDay(p), z = lastDay(p) < R.today ? lastDay(p) : R.today, inside = k => typeof k==='string' && k.startsWith(p+'-') && k <= R.today;
  let run = 0; const before = R.days[addDays(a,-1)]; X.from = X.to = before ? before.lv : 1;
  for(let k=a; k<=z; k=addDays(k,1)){
    const d = R.days[k]; if(!d) continue; let n = 0;
    for(const id in d.items){ const it = d.items[id], t = task[id]; if(!(it.val>0) || !t) continue; n++; X.quests++;
      const c = cfgAt(t,k), s = skills[c.skill] = skills[c.skill] || { id:c.skill, xp:0, n:0 }, q = tasks[id] = tasks[id] || { t, n:0, xp:0, streak:0 }; s.xp += it.xp; s.n++; q.n++; q.xp += it.xp; q.streak = Math.max(q.streak, it.streak);
      const u = unitAt(c); if(u && it.qty) X.units[u] = (X.units[u]||0) + it.qty; }
    X.xp += d.xp; X.to = d.lv; X.ups += d.ups.length; if(d.medal) X.medals[d.medal]++; if(d.full) X.perfect++; if(vowKept(k, state.log[k])) X.oaths++;
    if(n){ X.active++; run++; X.run = Math.max(X.run, run); if(!X.best || d.xp>X.best.xp) X.best = { k, xp:d.xp, n }; if(!X.busy || n>X.busy.n) X.busy = { k, n };
      const m = months[monthOf(k)] = months[monthOf(k)] || { p:monthOf(k), xp:0, n:0 }; m.xp += d.xp; m.n += n; const w = wd[parseKey(k).getDay()]; w[0] += d.xp; w[1]++; if(d.ally) allies[d.ally.id] = (allies[d.ally.id]||0)+1; }
    else if(!d.shielded && !d.rest && k!==R.today) run = 0; }   // shields and rest days make a run wait, as everywhere
  if(inside(R.today)) X.to = R.char.level;
  const top = (L, by) => L.sort((x,y)=>by(y)-by(x) || y.xp-x.xp);
  X.skills = top(Object.values(skills).filter(s=>state.skills.some(q=>q.id===s.id)), s=>s.xp); X.tasks = top(Object.values(tasks).filter(q=>!q.t.deleted), q=>q.n); X.streak = [...X.tasks].sort((x,y)=>y.streak-x.streak)[0] || null; X.months = Object.values(months);
  if(X.active>=28) X.weekday = DAY_NAMES[wd.map((w,i)=>[w[1] ? w[0]/w[1] : 0, i]).sort((x,y)=>y[0]-x[0])[0][1]];
  const pet = Object.entries(allies).sort((x,y)=>y[1]-x[1])[0], def = pet && petDefs().find(q=>q.id===pet[0]); if(def) X.pet = { def, n:pet[1] };
  X.bosses = Object.values(state.boss.weeks).filter(w=>inside(w.won) && BOSSES.some(b=>b.id===w.id)).sort((x,y)=>(y.hp||0)-(x.hp||0)).map(w=>({ def:BOSSES.find(b=>b.id===w.id), k:w.won, hp:w.hp||0, place:w.place }));
  X.pets = petDefs().filter(q=>!q.starter && q.id!==(state.profile.starter||'p_cat') && inside(R.pets[q.id]));
  X.feats = featsOwned().filter(f=>inside(state.feats.won[f.id])).sort((x,y)=>y.rank-x.rank);   // a chest that is still closed stays a surprise
  X.keeps = KEEPS.filter(q=>inside(state.tales.done[q.id])); X.finds = FINDS.filter(f=>inside(state.trips.finds[f.id])); X.nights = FEST_KEEPS.filter(f=>inside(state.fests.won[f.id])); X.sky = SKY.filter(c=>inside(R.sky.done[c.id]));
  X.places = STOPS.filter(q=>inside(state.trail.found[q.id]) && !(q.id==='wood' && state.trail.found.wood===state.trail.from)); X.ach = R.defs.filter(d=>inside(R.ach[d.id])); X.built = state.camp.built.filter(b=>inside(b.k)).length;
  X.place = (X.bosses[0]||{}).place || (X.bosses[0] ? X.bosses[0].def.place : '') || state.trail.at; if(!state.trail.found[X.place] || !stopById(X.place)) X.place = 'wood';
  return M[p] = X; }

/* ---- Which ones there are, and which one is new ---- */
function recapMonths(){ const L = []; for(let p=monthOf(R.today); p>=monthOf(R.start); p=monthBefore(p+'-01')) if(recapOf(p).active) L.push(p); return L; }   // newest first
function recapNews(){
  const seen = state.recaps.seen, y = R.today.slice(0,4), last = String(y-1), m = monthBefore(R.today);
  for(const p of [y, R.today.slice(5,7)==='01' ? last : '']) if(p && !seen[p] && R.today >= p+RECAP.ready && recapOf(p).active>=RECAP.year) return p;
  return !seen[m] && +R.today.slice(8)<=RECAP.days && recapOf(m).active>=RECAP.month ? m : ''; }
function sawRecap(p){ if(state.recaps.seen[p] || (isYear(p) ? R.today < p+RECAP.ready : !recapOf(p).over)) return; state.recaps.seen[p] = 1; storeQuietly(); render(); }   // looking in early doesn't count
const bookIcon = big => `<span class="rcicon ${big?'big':''}">${svg(big ? 'crown' : 'book')}</span>`;
function recapBannerHTML(){ const p = recapNews(); return p ? `<button class="vow rcbanner ${isYear(p)?'year':''}" data-act="recap" data-id="${p}">${bookIcon(isYear(p))}<span class="vm"><b>${isYear(p) ? `Your ${p} is ready` : `${monthName(p)} is written`}</b><small>${isYear(p) ? 'The whole year, page by page' : 'Your month on one page'}</small></span><em>Open${svg('right')}</em></button>` : ''; }
// A month as a tiny calendar: one square for each day, in the colour of its medal.
const dayTone = k => { const d = R.days[k]; return !d || k>R.today ? '#241d1a' : d.medal==='gold' ? '#f0c24c' : d.medal==='silver' ? '#c6ccd2' : d.medal==='bronze' ? '#c47b45' : Object.values(d.items).some(i=>i.val>0) ? '#6a5544' : '#2f2622'; };
function miniMonth(p){ const off = (parseKey(p+'-01').getDay()+6)%7, n = +lastDay(p).slice(8); return `<svg width="70" height="60" viewBox="0 0 70 60" shape-rendering="crispEdges" aria-hidden="true">${Array.from({ length:n }, (_,i)=>`<rect x="${(i+off)%7*10+1}" y="${Math.floor((i+off)/7)*10+1}" width="8" height="8" fill="${dayTone(`${p}-${pad(i+1)}`)}"/>`).join('')}</svg>`; }
function recapShelfHTML(){
  const L = recapMonths(), news = recapNews(), out = []; let year = ''; if(!L.length) return '';
  for(const p of L){ const y = p.slice(0,4); if(y!==year){ year = y; if(recapOf(y).active>=RECAP.year) out.push(yearReady(y) ? `<button type="button" class="rcyear ${news===y?'new':''}" data-act="recap" data-id="${y}">${svg('crown')}<b>${y}</b><small>${news===y ? 'New' : 'Your year'}</small></button>` : `<div class="rcyear shut">${svg('crown')}<b>${y}</b><small>Opens December 26</small></div>`); }
    out.push(`<button type="button" class="${news===p?'new':''}" data-act="recap" data-id="${p}">${miniMonth(p)}<b>${monthName(p)}</b><small>${news===p ? 'New' : recapOf(p).over ? y : 'So far'}</small></button>`); }
  return `<div class="rcshelf">${out.join('')}</div>`; }
function openRecap(p){ if(!/^\d{4}(-\d\d)?$/.test(p||'')) return; if(isYear(p)) yearShow(p); else monthSheet(p); }

/* ---- The month ---- */
// One line about the month, from the best thing in it.
function monthLine(X){
  if(X.feats.length) return `A chest fell from the sky, and inside was ${X.feats[0].name.replace(/^The /,'the ')}.`;
  if(X.bosses.length>2) return `${X.bosses.length} bosses came to your camp. None of them stayed.`;
  if(X.medals.gold>=12) return 'So many gold days that the fire hardly had time to burn low.';
  if(X.run>=20) return `${X.run} days in a row. Even the owls started to set their clocks by you.`;
  if(X.bosses.length) return `${X.bosses[0].def.name} came to your camp and left without a trophy. You kept it.`;
  if(X.to>X.from) return `You began it at level ${X.from}. ${X.over ? `You left it at level ${X.to}.` : 'That is already behind you.'}`;
  if(X.active<8) return 'A quiet month. The fire was glad every time you came by.';
  return 'Small things, done again and again.'; }
const petTile = q => `<div class="got">${petArt(q, 56)}<span>${esc(petNick(q) || q.name)}</span><small>Companion</small></div>`;
function recapHaul(X, max){
  const L = [...X.feats.map(f=>`<div class="got">${featArt(f.id, 56)}<span>${f.name}</span><small>Feat of strength</small></div>`), ...X.bosses.map(b=>`<div class="got">${sprSVG('boss_'+b.def.id, { width:56 })}<span>${b.def.name}</span><small>Beaten</small></div>`), ...X.pets.map(petTile), ...X.keeps.map(q=>`<div class="got">${findArt(q, 56)}<span>${q.name}</span><small>Story finished</small></div>`), ...X.nights.map(q=>`<div class="got">${findArt(q, 56)}<span>${q.name}</span><small>${festOf(state.fests.won[q.id]).name}</small></div>`), ...X.finds.map(q=>`<div class="got">${findArt(q, 56)}<span>${q.name}</span><small>From a trip</small></div>`)];
  return L.length ? `<div class="finds rchaul">${L.slice(0,max).join('')}</div>${L.length>max ? `<p class="hint" style="margin:0;text-align:center">And ${L.length-max} more.</p>` : ''}` : ''; }
function skillBars(X, n){ const L = X.skills.slice(0,n); return `<div class="rcskills">${L.map((s,i)=>{ const q = skillById(s.id); return `<div style="${abVar(q.ability)};--i:${i}"><div class="sigil">${svg(q.icon)}</div><b>${esc(q.name)}</b><span class="num">${fmt(s.xp)} XP</span><div class="bar thin abfill"><i style="width:${Math.max(4, s.xp/Math.max(1,L[0].xp)*100)}%"></i></div></div>`; }).join('')}</div>`; }
function monthSheet(p){
  const X = recapOf(p), B = recapOf(monthBefore(p+'-01')), name = monthName(p), L = recapMonths(), at = L.indexOf(p), older = L[at+1], newer = at>0 ? L[at-1] : '', stat = (v, l) => `<div class="stat"><b class="num">${v}</b><span>${l}</span></div>`; if(at<0) return;
  const off = (parseKey(p+'-01').getDay()+6)%7, n = +lastDay(p).slice(8), fav = X.tasks[0], row = (icon, head, text) => `<div><span class="sigil">${svg(icon)}</span><span><small>${head}</small><b>${text}</b></span></div>`, units = Object.entries(X.units).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const cal = ['M','T','W','T','F','S','S'].map(x=>`<span class="h">${x}</span>`).join('') + '<span></span>'.repeat(off) + Array.from({ length:n }, (_,i)=>{ const k = `${p}-${pad(i+1)}`, d = R.days[k], fut = k>R.today, cls = fut ? 'future' : !d ? '' : d.medal || (d.earned ? 'some' : d.rest ? 'rest' : ''); return d && !fut ? `<button class="d ${cls} ${d.shielded?'shielded':''}" data-act="calday" data-id="${k}" aria-label="${esc(niceDate(k))}${d.medal ? ', '+d.medal : ''}">${i+1}</button>` : `<span class="d ${cls}">${i+1}</span>`; }).join('');
  const rows = [X.best && row('star', 'Best day', `${niceDate(X.best.k)} · ${fmt(X.best.xp)} XP`), fav && row(skillById(fav.t.skill).icon, 'Favorite quest', `${esc(fav.t.name)} · ${many(fav.n,'time')}`), X.streak && X.streak.streak>2 && row('flame', 'Longest streak', `${esc(X.streak.t.name)} · ${X.streak.streak} in a row`), X.run>2 && row('sun', 'Most days in a row', `${X.run} days with a quest done`),
    X.pet && row('paw', 'Always beside you', `${esc(petTitle(X.pet.def))} · ${many(X.pet.n,'day')}`), units.length && row('book', 'All added up', units.map(([u,q])=>qtyText(u,q)).join(' · ')), X.oaths && row('quill', 'Oaths kept', fmt(X.oaths)), X.places.length && row('mountain', X.places.length>1 ? 'New places' : 'New place', X.places.map(q=>q.name).join(', ')), X.sky.length && row('star', 'In the stars', X.sky.map(c=>c.name).join(', ')), X.ups && row('crown', 'Skill levels gained', fmt(X.ups)), X.ach.length && row('trophy', 'Achievements', X.ach.slice(0,3).map(d=>esc(d.name)).join(', ')+(X.ach.length>3 ? ` and ${X.ach.length-3} more` : ''))].filter(Boolean);
  const more = B.active>=RECAP.month && X.quests>B.quests ? `${many(X.quests-B.quests,'more quest')} than in ${monthName(B.p)}` : '', haul = recapHaul(X, 9);
  openSheet(`<div class="label" style="color:var(--gold)">The chronicle${X.over ? '' : ' · so far'}</div><h2>${name} ${p.slice(0,4)}</h2><canvas class="stopview" id="f-land" aria-hidden="true"></canvas><p class="rcline">${esc(monthLine(X))}</p>
    <div class="stats">${stat(fmt(X.quests), 'Quests done')}${stat(fmt(X.xp), 'XP earned')}${stat(fmt(X.active), 'Days active')}${stat(X.to>X.from ? `${X.from} to ${X.to}` : X.to, 'Level')}</div>${more ? `<p class="rcmore">${svg('star')}${more}</p>` : ''}${filmButton(X)}
    <div class="cal rccal">${cal}</div><div class="rcmedals">${['gold','silver','bronze'].map(m=>`<span><i class="coin ${m}"></i><b class="num">${X.medals[m]}</b> ${m}</span>`).join('')}</div>
    ${X.skills.length ? `<div class="label">Where your XP came from</div>${skillBars(X, 5)}` : ''}<div class="label">Worth remembering</div><div class="rcrows">${rows.join('')}</div>${haul ? `<div class="label">Won, met and brought home</div>${haul}` : ''}
    <div class="btnrow"><button class="btn" id="f-older" ${older?'':'disabled'}>${svg('left')} ${older ? monthName(older) : 'Earlier'}</button><button class="btn" id="f-newer" ${newer?'':'disabled'}>${newer ? monthName(newer) : 'Later'} ${svg('right')}</button></div><button class="btn primary block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-older').onclick = ()=>older && monthSheet(older); root.querySelector('#f-newer').onclick = ()=>newer && monthSheet(newer); recapStrip(root.querySelector('#f-land'), X); });
  sawRecap(p); }
// The place you spent the month, at sunset, with the companion who was there most.
function recapStrip(cv, X){
  const g = sceneStrip(cv), HI = cv.height = 112, land = Camp.view(X.place, MAPW, 17.2, +X.p.slice(5)-1, lastDay(X.p)), pet = X.pet ? petOn(X.pet.def) : null, you = WAR.hero(), born = performance.now();
  const draw = t => { const s = (t-born)/1000; g.drawImage(land,0,HI-126); WAR.tentAt(g, 72, HI-12, s); WAR.walker(g, you, 106, HI-8, s, false); if(pet) WAR.walker(g, pet, 142, HI-9, s, false); };
  const loop = t => { if(!cv.isConnected) return; draw(t); nextPicture(loop, 14); }; draw(born); if(!STILL.matches) requestAnimationFrame(loop); }
const petOn = def => { const look = petLook(def); return { model:def.sprite, look, maxY:modelPixels(def.sprite, look, 0).maxY }; };

/* ---- The year: full-screen pages. It starts at dawn in January on the first page, and is a December night by the last ---- */
// A page: kick (small, on top), big (a number that counts up, or a word), what (the line under it), html (anything else), and paint(g, W, y, s): who stands on the ground at y after s seconds.
// fx: what drifts through the air. A page without anything to tell is left out.
function yearPages(X){
  const name = (state.profile.name||'').trim(), P = [], add = (id, o) => P.push({ id, ...o }), team = () => X.pet ? [petOn(X.pet.def)] : [], you = WAR.hero(), line = t => `<p>${t}</p>`, ends = lastDay(X.p);
  add('cover', { kick:'Hero’s Codex', word:X.p, what:name ? `The year of ${esc(name)}` : 'The story of your year', fx:'motes', cast:team(), paint:(g,W,y,s,C)=>{ WAR.tentAt(g, Math.round(W*.2), y-4, s); C.forEach(p=>WAR.walker(g, p, Math.min(W*.76, -20+s*38), y+2, s, -20+s*38<W*.76)); WAR.walker(g, you, W*.48, y+4, s, false); } });
  add('days', { kick:'You showed up on', n:X.active, what:X.active===1 ? 'day' : 'days', html:yearGrid(X)+(X.run>2 ? line(`The longest run was <b>${X.run} days</b> in a row.`) : ''), fx:'motes' });
  add('quests', { kick:'You finished', n:X.quests, what:X.quests===1 ? 'quest' : 'quests', html:line(`Worth <b>${fmt(X.xp)} XP</b>.`)+(X.busy && X.busy.n>2 ? line(`<b>${X.busy.n}</b> of them on one day, ${dayMonth(X.busy.k)}.`) : ''), fx:'embers' });
  if(X.medals.gold+X.medals.silver+X.medals.bronze){ const top = ['gold','silver','bronze'].find(m=>X.medals[m]); add('medals', { kick:'You struck', n:X.medals[top], what:`${top} ${X.medals[top]===1 ? 'day' : 'days'}`, html:`<div class="ybcoins">${['gold','silver','bronze'].filter(m=>m!==top && X.medals[m]).map(m=>`<span><i class="coin ${m}"></i>${X.medals[m]} ${m}</span>`).join('')}</div>${X.perfect ? line(`${many(X.perfect,'day')} without a single quest left over.`) : ''}`, fx:'coins', tone:top }); }
  if(X.skills.length) add('skills', { kick:X.skills.length>1 ? 'You grew most in' : 'You grew in', word:esc(skillById(X.skills[0].id).name), html:skillBars(X, 5), fx:'motes' });
  if(X.tasks.length && X.tasks[0].n>2){ const q = X.tasks[0]; add('quest', { kick:'One quest above all', word:esc(q.t.name), html:`<div class="ybtimes"><b class="num" data-n="${q.n}">${fmt(q.n)}</b> times</div>${q.streak>2 ? line(`Up to <b>${q.streak}</b> in a row.`) : ''}`, fx:'embers' }); }
  { const q = yearOf(X.p), size = q ? treeSize(X.p) : -1, n = q ? yearCount(q, X.p) : 0; if(size>0) add('tree', { kick:'Your quest for the year', word:esc(yearName(q) || 'A tree'), html:`${YEARTREE.svg(size, size===YEAR_FULL ? 'winter' : 'summer', 174)}${n ? line(`<b>${esc(yearAmt(q,n))}</b> in all.`) : ''}${size===YEAR_FULL ? line('The tree is full grown.') : ''}`, fx:'motes' }); }
  { const U = Object.entries(X.units).sort((a,b)=>(b[0]==='min')-(a[0]==='min') || b[1]-a[1]).slice(0,3); if(U.length) add('sums', { kick:'It all adds up', html:`<div class="ybsums">${U.map(([u,q])=>`<div><b class="num">${u==='min' && q>=60 ? fmt(Math.floor(q/60)) : fmtQ(q)}</b><span>${u==='min' ? q>=120 ? 'hours of practice' : q>=60 ? 'hour of practice' : 'minutes of practice' : esc(u)}</span></div>`).join('')}</div>`, fx:'motes' }); }
  if(X.best){ const m = X.months.length>1 ? [...X.months].sort((a,b)=>b.xp-a.xp)[0] : null, did = state.tasks.filter(t=>((R.days[X.best.k].items[t.id]||{}).val||0)>0 && !t.deleted).slice(0,5); add('best', { kick:'Your best day', word:dayMonth(X.best.k), what:`${fmt(X.best.xp)} XP`, html:`<ul class="ybdid">${did.map(t=>`<li>${svg('check')}${esc(t.name)}</li>`).join('')}</ul>${m ? line(`Your best month was <b>${monthName(m.p)}</b>${X.weekday ? `, and your best days were <b>${X.weekday}s</b>` : ''}.`) : ''}`, fx:'motes' }); }
  if(X.bosses.length){ const B = X.bosses, kinds = [...new Set(B.map(b=>b.def.id))].slice(0,3); add('bosses', { kick:'You sent home', n:B.length, what:B.length===1 ? 'boss' : 'bosses', html:line(B.length>1 ? `The toughest was <b>${B[0].def.name}</b>.` : `Farewell, <b>${B[0].def.name}</b>.`), fx:'embers', paint:(g,W,y,s)=>kinds.map((id,i)=>[id,i]).reverse().forEach(([id,i])=>WAR.bossOn(g, id, W*[.5,.18,.82][i], y+(i ? -9 : 3), s+i*.3)) }); }   // the toughest stands in front
  if(X.pet){ const p = X.pet, C = team(); add('pet', { kick:'Always beside you', word:esc(petNick(p.def) || p.def.name), what:`${many(p.n,'day')} together`, html:X.pets.length ? `<div class="ybpets">${X.pets.slice(0,8).map(q=>petArt(q, 48)).join('')}</div>${line(X.pets.length===1 ? 'One new companion found the camp.' : `<b>${X.pets.length}</b> new companions found the camp.`)}` : '', fx:'hearts', cast:C, paint:(g,W,y,s,C)=>{ if(!C[0]) return; g.save(); g.translate(Math.round(W/2), y+4); g.scale(2,2); WAR.walker(g, C[0], 0, 0, s, false); g.restore(); } }); }
  { const T = [...X.feats.map(f=>featArt(f.id, 64)), ...X.keeps.map(q=>findArt(q, 64)), ...X.nights.map(q=>findArt(q, 64)), ...X.finds.map(q=>findArt(q, 64))], S = [[X.feats.length,'feat of strength','feats of strength'],[X.places.length,'new place','new places'],[X.keeps.length,'story finished','stories finished'],[X.sky.length,'constellation','constellations'],[X.oaths,'oath kept','oaths kept'],[X.ach.length,'achievement','achievements']].filter(s=>s[0]).slice(0,5);
    if(T.length || S.length>1) add('haul', { kick:'You brought home', html:`${T.length ? `<div class="ybhaul">${T.slice(0,9).join('')}</div>` : ''}<ul class="yblist">${S.map(([n,a,b])=>`<li><b class="num">${fmt(n)}</b> ${n===1 ? a : b}</li>`).join('')}</ul>`, fx:'motes' }); }
  add('level', { kick:X.to>X.from ? `From level ${X.from} to` : 'You stand at', html:`<div class="lvl-shield xl"><span class="n num" data-n="${X.to}">${X.to}</span></div><div class="ybwhat">${esc(currentTitle(R))}</div>${X.ups ? line(`And ${many(X.ups,'skill level')} along the way.`) : ''}`, fx:'stars', cast:team(), paint:(g,W,y,s,C)=>{ const up = Math.abs(Math.sin(s*3))*(s<3 ? 9 : 0); C.forEach(p=>WAR.walker(g, p, W*.68, y+2-up, s, false)); WAR.walker(g, you, C.length ? W*.36 : W/2, y+4-up, s, false); } });
  add('end', { kick:name ? esc(name) : 'Hero’s Codex', word:X.p, html:`<div class="ybcard">${[['Days active',fmt(X.active)],['Quests',fmt(X.quests)],['XP',fmt(X.xp)],['Gold days',fmt(X.medals.gold)],['Bosses beaten',fmt(X.bosses.length)],['Level',X.to]].map(([l,v])=>`<div><b class="num">${v}</b><span>${l}</span></div>`).join('')}</div>${line(ends<R.today || DEMO ? 'Thank you for keeping the fire lit.' : 'The year isn’t over yet. Come back on January 1 for the last page.')}<div class="ybend"><button class="btn" data-go="again">From the start</button><button class="btn primary" data-go="close">Back to camp</button></div>`, fx:'fireworks', cast:team(), paint:(g,W,y,s,C)=>{ WAR.tentAt(g, Math.round(W*.2), y-4, s); C.forEach(p=>WAR.walker(g, p, W*.76, y+2, s, false)); WAR.walker(g, you, W*.48, y+4, s, false); } });
  const road = foundStops().map(q=>q.id), last = P.length-1; P.forEach((q,i)=>{ q.hour = 6.7+i/last*15.6; q.month = Math.round(i/last*11); q.place = road[Math.min(road.length-1, Math.floor(i/P.length*road.length))]; }); return P; }
// Every day of the year as one square, a column for each week. Two rows, so the squares are big enough to see.
function yearGrid(X){
  const a = weekStart(firstDay(X.p)), z = lastDay(X.p), out = []; let i = 0; for(let k=a; k<=z; k=addDays(k,1), i++) if(k>=firstDay(X.p)) out.push(`<rect x="${Math.floor(i/7)%27*6}" y="${i%7*6+(i<189 ? 0 : 48)}" width="5" height="5" fill="${dayTone(k)}"/>`);
  return `<svg class="ybgrid" viewBox="0 0 161 89" shape-rendering="crispEdges" role="img" aria-label="${X.active} days with a quest done, ${X.medals.gold} of them gold">${out.join('')}</svg>`; }

function yearShow(p){
  if(celebOpen || !yearReady(p)) return; const X = recapOf(p); if(!X.active) return; closeSheet(); sawRecap(p); celebOpen = true;   // other big moments wait until the book is closed
  const pages = yearPages(X), el = document.createElement('div'), still = STILL.matches, Z = devicePixelRatio>1 ? Math.round(devicePixelRatio*8/3)/devicePixelRatio : 8/3, lands = {}; let at = -1, turned = 0, W = 0, H = 0, bits = [];
  el.className = 'yearbook'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label', `Your ${p}`); el.tabIndex = -1; holdPage(el);
  el.innerHTML = `<div class="ybin"><canvas aria-hidden="true"></canvas><div class="ybshade"></div><div class="ybbars" aria-hidden="true">${pages.map(()=>'<i></i>').join('')}</div><button class="ybx" data-go="close" aria-label="Close">\u00d7</button><div class="ybpage" aria-live="polite"></div><div class="ybnav"><button data-go="back" aria-label="Previous page">${svg('left')}</button><span class="num"></span><button data-go="next" aria-label="Next page">${svg('right')}</button></div></div>`;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), box = el.querySelector('.ybpage'), LAND = 132;
  // The land at the bottom, and its sky carried on up to the top of the screen.
  const land = i => { const q = pages[i], key = i+'|'+W+'|'+H; if(lands[key]) return lands[key]; const v = Camp.view(q.place, W, q.hour, q.month, lastDay(p)), c = document.createElement('canvas'), b = c.getContext('2d'), up = Math.max(0, H-LAND); let m = null; c.width = W; c.height = H; if(up){ const d = v.getContext('2d').getImageData(0,0,W,1).data; m = [0,1,2].map(j=>{ let n = 0; for(let x=0;x<W;x++) n += d[x*4+j]; return n/W; }); for(let y=0;y<up;y++){ const t = 1-y/up*.55-.45, s = Math.floor((1-y/up)*7)/7; b.fillStyle = Scenery.css(Scenery.mix(m, [8,9,24], s*.62)); b.fillRect(0,y,W,1); } } b.drawImage(v, 0, up); if(up && ['wood','deep'].includes(q.place)) for(let y=0;y<34;y++) for(let x=0;x<W;x++) if((y/34)*16 < [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(y&3)*4+(x&3)]+.5){ b.fillStyle = Scenery.css(m); b.fillRect(x, up+y, 1, 1); }   // treetops and cave ceilings reach the top of the picture, so they dissolve into the dark above
    return lands[key] = c; };
  const size = () => { const r = el.querySelector('.ybin').getBoundingClientRect(); W = Math.max(60, Math.ceil(r.width/Z)); H = Math.max(LAND, Math.ceil(r.height/Z)); cv.width = W; cv.height = H; cv.style.width = W*Z+'px'; cv.style.height = H*Z+'px'; g.imageSmoothingEnabled = false; };
  const draw = t => { const q = pages[at], s = (t-turned)/1000; g.drawImage(land(at), 0, 0); drift(g, W, H, still ? 1.4 : s, q, bits); if(q.paint) q.paint(g, W, H-30, still ? 9 : s, q.cast||[]); };
  const loop = t => { if(!el.isConnected) return; draw(t); nextPicture(loop, 20); };
  const count = t => { for(const b of box.querySelectorAll('[data-n]')){ const n = +b.dataset.n, k = Math.min(1, (t-turned-250)/900), e = k<=0 ? 0 : 1-(1-k)**3; b.textContent = fmt(k>=1 ? n : n*e); } if(el.isConnected && t-turned<1250) requestAnimationFrame(count); };
  const go = i => { if(i<0 || i>=pages.length || i===at) return; const back = i<at, q = pages[i]; at = i; turned = performance.now(); bits = Array.from({ length:46 }, (_,j)=>[(j*37%101)/101, (j*61%97)/97, .5+(j*29%53)/53, j]);
    const long = q.word ? q.word.replace(/&[^;]+;/g,'x').length : 0; box.className = 'ybpage p-'+q.id+(back ? ' back' : ''); box.innerHTML = `<div class="ybkick">${q.kick}</div>${q.n!=null ? `<div class="ybbig num" data-n="${q.n}">${fmt(q.n)}</div>` : ''}${q.word ? `<div class="ybword ${long>22 ? 'small' : long>11 ? 'mid' : ''}">${q.word}</div>` : ''}${q.what ? `<div class="ybwhat">${q.what}</div>` : ''}${q.html||''}`; void box.offsetWidth; box.classList.add('in'); box.scrollTop = 0;
    el.querySelectorAll('.ybbars i').forEach((b,j)=>b.classList.toggle('on', j<=i)); el.querySelector('.ybnav span').textContent = `${i+1} / ${pages.length}`; el.querySelector('[data-go=back]').disabled = !i; el.querySelector('.ybnav [data-go=next]').disabled = i===pages.length-1;
    draw(turned); if(!still) requestAnimationFrame(count); sfx(q.id==='end' ? 'treasure' : q.id==='medals' || q.id==='level' ? 'medal' : 'tap'); if(i+1<pages.length) setTimeout(()=>{ if(el.isConnected && at===i) land(i+1); }, 500); };   // the next page is painted ahead, so turning is quick
  const close = () => { window.removeEventListener('resize', fit); el.remove(); nextCelebration(); }, fit = () => { size(); draw(performance.now()); };
  let from = null, swiped = -1e9;
  el.addEventListener('pointerdown', e=>{ from = { x:e.clientX, y:e.clientY }; }); el.addEventListener('pointercancel', ()=>{ from = null; });
  el.addEventListener('pointerup', e=>{ if(!from) return; const dx = e.clientX-from.x, dy = e.clientY-from.y; from = null; if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.3){ swiped = performance.now(); go(at+(dx<0 ? 1 : -1)); } });
  el.addEventListener('click', e=>{ if(performance.now()-swiped<350) return; const b = e.target.closest('button'), r = cv.getBoundingClientRect(); if(b){ const w = b.dataset.go; if(w==='close') close(); else if(w==='again') go(0); else go(at+(w==='back' ? -1 : 1)); return; } go(at+(e.clientX && e.clientX<r.left+r.width*.3 ? -1 : 1)); });
  el.addEventListener('keydown', e=>{ if(e.key==='Escape') return close(); const n = { ArrowRight:1, ArrowLeft:-1 }[e.key]; if(n){ e.preventDefault(); go(at+n); } });
  document.body.appendChild(el); window.addEventListener('resize', fit); size(); go(0); el.focus({ preventScroll:true }); if(!still) requestAnimationFrame(loop); }

// What drifts through the air on a page. bits: [across, down, speed, number], from 0 to 1.
const COIN_TONE = { gold:['#fff0b8','#f0c24c','#9c7319'], silver:['#ffffff','#c6ccd2','#7c848b'], bronze:['#ffd9b0','#c47b45','#7a4524'] };
function drift(g, W, H, s, q, bits){
  const dot = (x, y, c, a, n=1) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), n, n); }, HEART = ['.x.x.','xxxxx','xxxxx','.xxx.','..x..'];
  if(q.hour>19) for(const [a,b,v,i] of bits) dot(a*W, b*(H-110), '#fff6d0', .35+.4*Math.sin(s*v*2+i));   // stars, once it is dark
  if(q.fx==='embers') for(const [a,b,v,i] of bits){ const y = 1-((s*v*.11+b)%1); dot(a*W+Math.sin(s*v+i)*5, y*H, i%3 ? '#f7a531' : '#ffe9a0', Math.sin(y*3.14)*.9, i%5 ? 1 : 2); }
  else if(q.fx==='motes' || q.fx==='stars') for(const [a,b,v,i] of bits.slice(0,26)) dot(((a+s*v*.012)%1)*W, b*H+Math.sin(s*v+i)*4, '#ffe9a0', .25+.4*Math.sin(s*v*1.4+i));
  else if(q.fx==='hearts') for(const [a,b,v,i] of bits.slice(0,9)){ const y = 1-((s*v*.09+b)%1); g.globalAlpha = Math.sin(y*3.14)*.8; g.fillStyle = i%2 ? '#e5607a' : '#f2a0b0'; HEART.forEach((r,j)=>[...r].forEach((ch,x)=>{ if(ch==='x') g.fillRect(Math.round(a*W+Math.sin(s*v+i)*4)+x, Math.round(y*H*.7+H*.2)+j, 1, 1); })); }
  else if(q.fx==='coins'){ const T = COIN_TONE[q.tone]; for(const [a,b,v,i] of bits.slice(0,30)){ const t = s-b*1.6, floor = H-28+(i%7)*2; if(t<0) continue; const T1 = Math.sqrt(floor/420), y = t<T1 ? 420*t*t : floor-Math.abs(Math.sin(Math.min(1,(t-T1)*1.6)*Math.PI*2))*22*(1-Math.min(1,(t-T1)*1.6)), w = t<T1+.6 ? [5,4,2,4][Math.floor(t*12+i)%4] : 5, x = Math.round(4+a*(W-10)+(5-w)/2); g.globalAlpha = 1; const Y = Math.round(y)-6, r = w>3 ? 1 : 0; g.fillStyle = T[2]; g.fillRect(x+r, Y, w-r*2, 7); g.fillRect(x, Y+1, w, 5); g.fillStyle = T[1]; g.fillRect(x+r, Y, w-r*2, 6); g.fillRect(x, Y+1, w-r, 4); g.fillStyle = T[0]; g.fillRect(x+(w>2?1:0), Y+1, w>3 ? 1 : w, 3); } }
  else if(q.fx==='fireworks') for(let n=0;n<4;n++){ const u = (s*.42+n*.27)%1, r = Math.floor(s*.42+n*.27), cx = W*(.15+.7*((r*37+n*53)%89)/89), cy = H*(.1+.34*((r*61+n*17)%71)/71), c = ['#ffd76a','#ff8a6a','#9fd0ff','#b8f0a0'][(r+n)%4]; for(let i=0;i<26;i++){ const a = i/26*6.283, d = (i%2 ? 24 : 16)*(1-(1-u)**3); dot(cx+Math.cos(a)*d, cy+Math.sin(a)*d+u*u*12, c, (1-u)*1.3, u<.4 ? 2 : 1); } }
  g.globalAlpha = 1; }
