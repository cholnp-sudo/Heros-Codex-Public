/* ============ The Boss tab: the fight, your party, and the way to the bounty board, the trophies and the forge ============ */
// The moving battle is drawn in 56-arena.js.
function openBoss(){ closeSheet(); view = 'boss'; skillView = null; try{ sessionStorage.setItem('hcp-view', view); }catch(e){} render(); window.scrollTo(0,0); }
// Who fights today: the companion you travel with first, then the two who joined.
const partyNow = () => { const lead = currentCompanion(); return lead ? [lead, ...helpersNow()] : []; };
const fighterName = p => petNick(p) || p.name;
// Hits made since you last looked, in the order they are played. What was seen is remembered per fight.
function newHits(){
  const X = R.boss, was = state.boss.saw.wk===X.wk ? state.boss.saw : {}, own = X.dmg-X.help-X.crit, now = { wk:X.wk, own, crit:X.crit, pals:X.pals }, more = (a, b) => Math.max(0, a-(+b||0)), out = [];
  if(!X.def || document.hidden || JSON.stringify(state.boss.saw)===JSON.stringify(now)) return out;   // a window in the background has not shown you anything
  const pals = isObj(was.pals) ? was.pals : {}; out.push({ who:-1, n:more(own, was.own) }, { who:-1, n:more(X.crit, was.crit), crit:true });
  partyNow().forEach((p,i)=>out.push({ who:i, n:more(X.pals[p.id]||0, pals[p.id]) }));
  state.boss.saw = now; storeQuietly(); return X.dead ? [] : out.filter(h=>h.n>0);
}
// The party: one tile each, with what it did in this fight. How it fights is on its own page.
function crewHTML(){
  const X = R.boss, team = partyNow(); if(!team.length) return `<div class="qhead"><h2>Your party</h2></div><p class="hint" style="margin:0">Travel with a companion and it will help you fight, with two friends from camp. Pick one in your tent.</p>`;
  return `<div class="qhead"><h2>Your party</h2><button type="button" class="headbtn" data-act="party">Choose${svg('right')}</button></div><div class="crew">${team.map((p,i)=>{ const k = allyKind(p.id), n = (X.pals||{})[p.id]||0; return `<button type="button" class="mate" style="--c:${ALLY_SHOT[k][0]}" data-act="pet" data-id="${p.id}">${petArt(p, 48)}<b>${esc(fighterName(p))}</b><small>${ALLY[k].name}</small>${X.def ? `<span class="num" aria-label="${fmt(n)} damage in this fight">${fmt(n)}</span>` : ''}</button>`; }).join('')}</div>`; }
// Where the damage came from, in a fold: these lines add up to all of it. Then the quests that hit hardest.
function damageHTML(){
  const X = R.boss, row = (name, n) => `<div><span>${name}</span><b class="num">${fmt(n)}</b></div>`, top = Object.entries(X.by).sort((p,q)=>q[1]-p[1]).slice(0,3).map(([id,n])=>[state.tasks.find(t=>t.id===id), n]).filter(x=>x[0]); if(!X.dmg) return '';
  return `<div class="folds">${foldHTML('fight-damage', 'sword', 'Damage in this fight', fmt(X.dmg), ()=>`<div class="list">${row('Your quests', X.dmg-X.help-X.crit-X.flow)}${X.flow ? row('Your streaks', X.flow) : ''}${X.crit ? row('Kept oaths', X.crit) : ''}${X.help ? row('Companions', X.help) : ''}</div>${top.length ? `<div class="label">Hardest hits</div><div class="list">${top.map(([t,n])=>row(esc(t.name), n)).join('')}</div>` : ''}`)}</div>`; }
// What a win brings, in one row.
const spoilsHTML = b => { const cell = (art, name, small) => `<span><span class="sp">${art}</span><b>${name}</b><small>${small}</small></span>`, g = gearById(famOf(b)); return `<div class="spoils" aria-label="Reward">${cell('<i class="ember"></i>', `${bossPay()} embers`, 'For a win')}${R.boss.wins[b.id] ? '' : cell(b.kind==='mount' ? findArt({ id:'head-'+b.gift }, 34) : svg('trophy'), b.prize, KIND[b.kind])}${cell(matArt(g.id, 34), g.ore, 'For your forge')}</div>`; };
// The way to everything else that has to do with bosses. The trophies themselves are in the tent.
function bossLinksHTML(board){
  const won = BOSSES.filter(x=>R.boss.wins[x.id]), last = won.find(x=>bossUse(x.kind)===x.gift) || won[0];
  return `<div class="bosslinks">${board ? boardBannerHTML() : ''}${last ? `<button class="vow" data-act="boss-trophies">${bossArt(last.id, 48)}<span class="vm"><b>Boss trophies</b><small>${won.length} of ${BOSSES.length}, in your tent</small></span><em>Open${svg('right')}</em></button>` : ''}${gearBannerHTML()}</div>`; }
function openTrophies(){ pageOpen['all-boss'] = true; openTent(); const el = $('#bosstrophies'); if(el) el.scrollIntoView({ block:'start' }); }
function viewBoss(){
  const X = R.boss, b = X.def;
  if(X.quiet) return `<section class="frame gold arenabox"><div class="in"><div class="arenahead"><span class="label">${onRoad() ? `There ${whenArrive(onRoad())}` : cleared(state.trail.at) ? 'At peace' : 'Resting'}</span><h2>${placeName()}</h2></div>${stopPic(campAt())}</div></section><div class="bosswords"><p>${restHint()}</p><p class="hint">Your quests count for everything else as always.</p></div><button class="btn primary block" data-act="trail">Open the war table</button>${partyNow().length ? crewHTML() : ''}${bossLinksHTML(true)}`;
  if(X.soon) return `<section class="frame gold arenabox"><div class="in"><div class="arenahead"><span class="label">${placeName()}</span><h2>All quiet</h2></div>${stopPic(campAt())}</div></section><div class="bosswords"><p>The first boss arrives tomorrow.</p><p class="hint">Every quest you finish will be a hit.</p></div>`;
  if(!b){ const L = lurking(); return `<section class="frame gold arenabox"><div class="in"><div class="arenahead"><span class="label">${placeName()}</span><h2>No boss yet</h2></div>${stopPic(campAt())}</div></section><div class="bosswords">${L ? `<p><b>${L.name}</b> is waiting nearby.</p>` : ''}<p>${lurkText}</p></div><button class="btn primary block" data-act="ideas">Pick a quest</button><button class="btn block" data-act="new-daily">Custom quest</button>${bossLinksHTML()}`; }
  Arena.play(newHits()); const left = Arena.left(), team = partyNow();
  if(left !== X.left) barMem['arena-'+X.wk] = left/X.hp*100;
  return `<section class="frame gold arenabox"><div class="in"><div class="arenahead"><span class="label">${X.dead ? 'Beaten' : bossDays(X.days)}</span><h2>${esc(b.name)}</h2>
      ${X.dead ? '' : `<div class="arenahp">${bar('arena-'+X.wk, left/X.hp*100, 'hpfill')}<b class="num"><span id="arenahp">${fmt(left)}</span> / ${fmt(X.hp)}</b></div>`}</div>
    <div class="arenaslot" id="arenaslot" role="img" aria-label="${esc(X.dead ? `${b.name} is asleep, beaten` : `${b.name} against ${team.length ? team.map(fighterName).join(', ') : 'you'}`)}"></div></div></section>
  ${stepsHTML('boss')}${X.dead ? `${hoardHTML()}<div class="bosswords"><p>${restHint() || `The next boss arrives ${whenDay(X.nextDay)}.`}</p>${X.restNext===state.trail.at ? '<button class="btn block" data-act="trail">Open the war table</button>' : ''}</div>`
    : `<div class="bosswords"><p>${b.say}</p>${foeHTML(b, X)}${spoilsHTML(b)}</div>`}
  ${crewHTML()}${damageHTML()}${bossLinksHTML(true)}
  ${how(X.dead ? '' : `<b>Weak to ${ABILITY_NAME[b.weak]}.</b> ${b.soft}`, X.dead ? '' : `<b>Resists ${ABILITY_NAME[b.firm]}.</b> ${b.hard}`, `Every XP you earn is a hit, and weekly quests hit twice as hard. Longer streaks add up to ${Math.round(BOSS.edgeMax*100)}%, and a kept oath is a critical hit.`, 'The companion you travel with leads, and two friends help.', X.dead ? '' : 'After seven days the boss leaves.', { guide:'boss-hits' })}`;
}
// In the tent: the newest three, and all of them by kind in a fold.
function prizesHTML(){
  const X = R.boss, won = BOSSES.filter(x=>X.wins[x.id]), day = {}; for(const w of Object.values(state.boss.weeks)) if(w.won && !(day[w.id]>w.won)) day[w.id] = w.won;
  const tile = x => { const on = bossUse(x.kind)===x.gift; return `<button type="button" class="got ${on?'on':''}" data-act="prize" data-id="${x.id}" data-prize="${x.id}" aria-pressed="${!!on}">${bossArt(x.id, 48)}<span>${x.prize}</span><small>${on ? 'In use' : KIND[x.kind]}</small></button>`; }, hint = `<p class="hint" style="margin:0;text-align:center">${won.length ? 'One of each kind at a time.' : 'Beat a boss to win its trophy.'} The bosses still waiting are in the book, on the bounty board.</p>`;
  return `<div class="rule" id="bosstrophies">Boss trophies · ${won.length}/${BOSSES.length}</div>${won.length ? `<div class="finds trophies newest">${latest(won, x=>day[x.id]||'', 3).map(tile).join('')}</div>` : ''}
    ${won.length>3 ? `<div class="folds">${foldHTML('all-boss', 'skull', 'All boss trophies', '', ()=>`${hint}${Object.keys(KIND).map(k=>{ const L = won.filter(x=>x.kind===k); return L.length ? `<div class="label">${(KIND[k]+'s').replace('ys','ies')} · ${L.length}</div><div class="finds trophies">${L.map(tile).join('')}</div>` : ''; }).join('')}`)}</div>` : hint}`;
}
function usePrize(id){ const x = bossById(id), B = state.boss; if(!x || !R.boss.wins[id]) return; B[x.kind] = B[x.kind]===x.gift ? '' : x.gift; save(); dataDirty = false; render(); }
/* ---- Choose the two who join. All three are of different kinds, so a pick takes the place of one of its own kind first. ---- */
function pickFighter(id){
  const cur = helpersNow().map(p=>p.id); if(cur.includes(id)) return; const same = cur.findIndex(x=>allyKind(x)===allyKind(id));
  if(same>=0) cur[same] = id; else { if(cur.length>1) cur.shift(); cur.push(id); } state.boss.want = cur; save(); R = compute(); dataDirty = false; render(); }
function partySheet(){
  const lead = currentCompanion(); if(!lead) return; const mine = allyKind(lead.id), all = ownedPets().filter(p=>p.id!==lead.id), kinds = Object.keys(ALLY).filter(k=>k!==mine && all.some(p=>allyKind(p.id)===k)), kindName = k => ABILITY_NAME[k] || 'Starters and hatched';
  openSheet(`<div class="label" style="color:var(--gold)">Your party</div><h2>Choose two friends</h2>
    <p class="hint" style="margin:0">${esc(fighterName(lead))} leads.</p>
    ${kinds.length ? kinds.map(k=>`<div class="field"><label>${kindName(k)} · ${ALLY[k].name}</label><div class="goers">${all.filter(p=>allyKind(p.id)===k).map(p=>{ const out = tripFor(p.id); return `<button type="button" data-fighter="${p.id}" ${out ? 'disabled' : ''}>${petArt(p, 56)}<span>${esc(fighterName(p))}</span>${out ? '<small>On a trip</small>' : ''}</button>`; }).join('')}</div></div>`).join('') : '<p style="margin:0">Nobody else is here yet. New companions come with skill levels, and they join by themselves.</p>'}
    ${how('The companion you travel with leads at full strength. The two others help at a third of theirs, each of a different kind.', `The party you end a day with is the one that fought that day. If it was a medal day, each of the two earns ${HELPER_POINT} loyalty point.`, { guide:'party' })}
    <div class="btnrow tight">${kinds.length ? '<button class="btn" id="f-auto">Let them decide</button>' : ''}<button class="btn primary" id="f-cancel">Done</button></div>`, root=>{
    const mark = ()=>{ const on = helpersNow().map(p=>p.id); root.querySelectorAll('[data-fighter]').forEach(x=>{ x.classList.toggle('sel', on.includes(x.dataset.fighter)); x.setAttribute('aria-pressed', on.includes(x.dataset.fighter)); }); }; mark();
    root.querySelector('#f-cancel').onclick = closeSheet; const auto = root.querySelector('#f-auto'); if(auto) auto.onclick = ()=>{ state.boss.want = []; save(); R = compute(); dataDirty = false; render(); mark(); };
    root.querySelectorAll('[data-fighter]').forEach(x=>x.onclick = ()=>{ pickFighter(x.dataset.fighter); mark(); }); });
}
