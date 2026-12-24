/* ============ The Boss tab: the fight, your party, the boss trophies and the forge ============ */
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
function fightRows(){
  const X = R.boss, team = partyNow(), n = v => `<b class="num" aria-label="${fmt(v)} damage in this fight">${fmt(v)}</b>`, others = Object.keys(X.pals).filter(id=>!team.some(p=>p.id===id)).reduce((a,id)=>a+X.pals[id], 0);
  return `<div class="fighters"><div class="fighter you"><span class="fsig">${svg('sword')}</span><span class="cm"><b>You</b><small>Every XP you earn is a hit. Weekly quests hit twice as hard.</small></span>${n(X.dmg-X.help-X.crit-X.flow)}</div>
    ${X.flow ? `<div class="fighter you"><span class="fsig">${svg('flame')}</span><span class="cm"><b>Your streaks</b><small>Longer streaks hit harder, up to ${Math.round(BOSS.edgeMax*100)}% more</small></span>${n(X.flow)}</div>` : ''}
    ${X.crit ? `<div class="fighter you"><span class="fsig">${svg('star')}</span><span class="cm"><b>Kept oaths</b><small>Critical hits</small></span>${n(X.crit)}</div>` : ''}
    ${team.map((p,i)=>{ const k = allyKind(p.id); return `<button class="fighter" style="--c:${ALLY_SHOT[k][0]}" data-act="pet" data-id="${p.id}">${petArt(p, 48)}<span class="cm"><b>${esc(fighterName(p))}</b><small><i>${ALLY[k].name}</i>${i ? '' : ' · leads'}</small><small>${ALLY[k].plain}</small></span>${n(X.pals[p.id]||0)}</button>`; }).join('')}
    ${others ? `<div class="fighter you"><span class="fsig">${svg('paw')}</span><span class="cm"><b>Others</b><small>Companions who fought earlier</small></span>${n(others)}</div>` : ''}</div>`;
}
function viewBoss(){
  const X = R.boss, b = X.def;
  if(X.quiet) return `<section class="frame gold arenabox"><div class="in"><div class="arenahead"><span class="label">${onRoad() ? `There ${whenArrive(onRoad())}` : cleared(state.trail.at) ? 'At peace' : 'Resting'}</span><h2>${placeName()}</h2></div>${stopPic(campAt())}</div></section><div class="bosswords"><p>${restHint()}</p><p class="hint">Resting is fine too. Your quests count for everything else as always.</p></div><button class="btn primary block" data-act="trail">Open the war table</button>${boardBannerHTML()}${prizesHTML()}${gearBannerHTML()}`;
  if(!b){ const L = lurking(); return `<section class="frame gold arenabox"><div class="in"><div class="arenahead"><span class="label">${placeName()}</span><h2>No boss yet</h2></div>${stopPic(campAt())}</div></section><div class="bosswords">${L ? `<p><b>${L.name}</b> is waiting nearby.</p>` : ''}<p>${lurkText}</p></div><button class="btn primary block" data-act="ideas">Pick a quest</button><button class="btn block" data-act="new-daily">Write your own</button>${prizesHTML()}${gearBannerHTML()}`; }
  Arena.play(newHits()); const left = Arena.left(), team = partyNow(), prize = !X.wins[b.id], top = Object.entries(X.by).sort((p,q)=>q[1]-p[1]).slice(0,3).map(([id,n])=>[state.tasks.find(t=>t.id===id), n]).filter(x=>x[0]);
  if(left !== X.left) barMem['arena-'+X.wk] = left/X.hp*100;
  return `<section class="frame gold arenabox"><div class="in"><div class="arenahead"><span class="label">${X.dead ? 'Beaten' : bossDays(X.days)}</span><h2>${esc(b.name)}</h2>
      ${X.dead ? '' : `<div class="arenahp">${bar('arena-'+X.wk, left/X.hp*100, 'hpfill')}<b class="num"><span id="arenahp">${fmt(left)}</span> / ${fmt(X.hp)}</b></div>`}</div>
    <div class="arenaslot" id="arenaslot" role="img" aria-label="${esc(X.dead ? `${b.name} is asleep, beaten` : `${b.name} against ${team.length ? team.map(fighterName).join(', ') : 'you'}`)}"></div></div></section>
  ${X.dead ? hoardHTML() : ''}
  <div class="bosswords"><p>${b.say}</p>${X.dead ? '' : foeHTML(b, X)+`<p class="hint">${b.soft} ${b.hard}</p>`}${X.dead ? `<p class="hint">${restHint() || `The next boss arrives ${whenDay(X.nextDay)}.`}</p>${X.restNext===state.trail.at ? '<button class="btn block" data-act="trail">Open the war table</button>' : ''}` : `<p class="hint"><b>Reward:</b> ${bossPay()} embers${prize ? `, a ${KIND[b.kind].toLowerCase()} (${b.prize})` : ''} and 1 ${gearById(famOf(b)).ore} for your forge. If the seven days run out, it just leaves and you lose nothing.</p>`}</div>
  ${boardBannerHTML()}
  <div class="rule">Your party</div>
  ${fightRows()}
  ${team.length ? `<button class="btn block" data-act="party">Choose who joins</button>` : `<p class="hint" style="margin:0;text-align:center">Travel with a companion and it will help you fight, with two friends from camp. Pick one on the Hero tab.</p>`}
  ${top.length ? `<div class="rule">Hardest hits in this fight</div><div class="list">${top.map(([t,n])=>`<div><span>${esc(t.name)}</span><b class="num" style="color:var(--red-hi)">${fmt(n)}</b></div>`).join('')}</div>` : ''}
  ${prizesHTML()}${gearBannerHTML()}`;
}
function prizesHTML(){
  const X = R.boss, won = BOSSES.filter(x=>X.wins[x.id]);
  return `<div class="rule">Boss trophies · ${won.length}/${BOSSES.length}</div>${won.length ? `<div class="finds">${won.map(x=>{ const on = bossUse(x.kind)===x.gift;
    return `<button type="button" class="got ${on?'on':''}" data-act="prize" data-id="${x.id}" data-prize="${x.id}" aria-pressed="${!!on}">${bossArt(x.id, 48)}<span>${x.prize}</span><small>${on ? 'In use' : KIND[x.kind]}</small></button>`; }).join('')}</div>` : ''}
    <p class="hint" style="margin:0;text-align:center">${won.length ? 'Tap one to use it or put it away. You can use one of each kind at a time.' : 'Beat a boss to win its trophy.'} The bosses still waiting are in the book, on the bounty board.</p>`;
}
function usePrize(id){ const x = bossById(id), B = state.boss; if(!x || !R.boss.wins[id]) return; B[x.kind] = B[x.kind]===x.gift ? '' : x.gift; save(); dataDirty = false; render(); }
/* ---- Choose the two who join. All three are of different kinds, so a pick takes the place of one of its own kind first. ---- */
function pickFighter(id){
  const cur = helpersNow().map(p=>p.id); if(cur.includes(id)) return; const same = cur.findIndex(x=>allyKind(x)===allyKind(id));
  if(same>=0) cur[same] = id; else { if(cur.length>1) cur.shift(); cur.push(id); } state.boss.want = cur; save(); R = compute(); dataDirty = false; render(); }
function partySheet(){
  const lead = currentCompanion(); if(!lead) return; const mine = allyKind(lead.id), all = ownedPets().filter(p=>p.id!==lead.id), kinds = Object.keys(ALLY).filter(k=>k!==mine && all.some(p=>allyKind(p.id)===k)), kindName = k => ABILITY_NAME[k] || 'Starters and hatched';
  openSheet(`<div class="label" style="color:var(--gold)">Your party</div><h2>Who joins the fight?</h2>
    <p class="hint" style="margin:0">${esc(fighterName(lead))} leads. Pick two friends to help.</p>
    ${kinds.length ? kinds.map(k=>`<div class="field"><label>${kindName(k)} · ${ALLY[k].name}</label><div class="goers">${all.filter(p=>allyKind(p.id)===k).map(p=>{ const out = tripFor(p.id); return `<button type="button" data-fighter="${p.id}" ${out ? 'disabled' : ''}>${petArt(p, 56)}<span>${esc(fighterName(p))}</span>${out ? '<small>On a trip</small>' : ''}</button>`; }).join('')}</div></div>`).join('') : '<p style="margin:0">Nobody else is here yet. New companions come with skill levels, and they join by themselves.</p>'}
    ${how('The companion you travel with leads at full strength. The two others help at a third of theirs, each of a different kind, so just take the ones you like.', 'The party you end a day with is the one that fought that day.')}
    <div class="btnrow tight">${kinds.length ? '<button class="btn" id="f-auto">Let them decide</button>' : ''}<button class="btn primary" id="f-cancel">Done</button></div>`, root=>{
    const mark = ()=>{ const on = helpersNow().map(p=>p.id); root.querySelectorAll('[data-fighter]').forEach(x=>{ x.classList.toggle('sel', on.includes(x.dataset.fighter)); x.setAttribute('aria-pressed', on.includes(x.dataset.fighter)); }); }; mark();
    root.querySelector('#f-cancel').onclick = closeSheet; const auto = root.querySelector('#f-auto'); if(auto) auto.onclick = ()=>{ state.boss.want = []; save(); R = compute(); dataDirty = false; render(); mark(); };
    root.querySelectorAll('[data-fighter]').forEach(x=>x.onclick = ()=>{ pickFighter(x.dataset.fighter); mark(); }); });
}
