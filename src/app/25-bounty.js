/* ============ The bounty board: choose the boss you fight ============ */
// Three posters each week. The top one is already waiting at the camp, and you can swap it for another until your first hit, so no damage is ever lost.
// All three have the same health. Next week's posters go up as soon as this week's boss is beaten. A beaten boss can be called back from the book.
const KIND = { scene:'Camp scene', frame:'Portrait frame', mount:'Camp trophy' };
const famOf = b => b.fam || b.id;   // whose relic it leaves: one of the six in GEAR (26)
const famWins = id => BOSSES.reduce((a,b)=>a+(famOf(b)===id ? R.boss.wins[b.id]||0 : 0), 0);
// The posters for a week, for where the camp is: those who live here first, then visitors from places you have found, then strangers from further along.
// Nothing here is random, so they never change on their own. past: the weeks before it, oldest first.
function makeBoard(past, beat, weeks, at = state.trail.at){
  const met = {}, won = new Set(), T = state.trail; past.forEach((k,i)=>{ met[weeks[k].id] = i; if(beat(k)) won.add(weeks[k].id); });
  const lastK = past[past.length-1], prev = lastK ? weeks[lastK].id : '', near = b => b.place===at ? 0 : T.found[b.place] ? 1 : 2, far = b => STOPS.findIndex(p=>p.id===b.place), age = b => b.id in met ? met[b.id] : -1;
  // A place with nobody of its own drawn yet borrows someone who is not already waiting in another place.
  const busy = new Set(); if(!localsOf(at).length) for(const p of foundStops()) if(p.id!==at && (localsOf(p.id).length || STOPS.indexOf(p)<STOPS.indexOf(stopById(at)))) busy.add(makeBoard(past, beat, weeks, p.id)[0]);
  const all = BOSSES.slice().sort((a,b)=>near(a)-near(b) || busy.has(a.id)-busy.has(b.id) || age(a)-age(b) || (near(a)===2 ? far(a)-far(b) : 0)), left = all.filter(b=>!won.has(b.id)), old = all.filter(b=>won.has(b.id)), here = L => L.filter(b=>!near(b));
  const fresh = L => L.find(b=>b.id!==prev), top = foundStops().length>1 && (fresh(here(left)) || fresh(here(old)) || busy.size && (fresh(left.filter(b=>!busy.has(b.id))) || fresh(old.filter(b=>!busy.has(b.id))))) || left.find(b=>b.id!==prev) || left[0] || here(old).find(b=>b.id!==prev) || old.find(b=>b.id!==prev), out = [top], add = b => { if(b && out.length<3 && !out.includes(b)) out.push(b); };
  if(lastK && !won.has(prev)) add(bossById(prev));   // the one that got away last week wants another try
  here(left).forEach(add); if(foundStops().length>1 && !out.some(b=>!near(b))) add(here(old)[0]); for(const L of [left, here(old), old]) while(out.length<3){ const rest = L.filter(b=>!out.includes(b)); if(!rest.length) break; add(rest.find(b=>near(b)===near(rest[0]) && !out.some(o=>famOf(o)===famOf(b))) || rest[0]); }
  return [top, ...out.slice(1).sort((a,b)=>(a.id===prev)-(b.id===prev))].map(b=>b.id);
}
const boardFor = (wk, days, at) => { const W = state.boss.weeks; return makeBoard(Object.keys(W).filter(k=>k<wk).sort(), k=>!!W[k].won || bossHits(k, W[k], days).sum >= W[k].hp, W, at); };
// How tough a place has become, and what answers it.
const toughText = id => { const n = winsAt(id), t = Math.round((toughAt(id)-1)*100); return `${n ? `You have won here ${n===1 ? 'once' : n+' times'}, so its bosses are ${t}% tougher${n>=BOSS.toughMax ? ', as tough as they get' : ''}.` : 'You have not won here yet. Each win makes the next boss here a little tougher.'} Streaks answer that: a quest hits up to ${Math.round(BOSS.edgeMax*100)}% harder the longer its streak.`; };
const boardOk = L => Array.isArray(L) && L.length===3 && L.every(bossById);
// What you can choose right now: this week's boss until the first hit, next week's once this one is beaten, or nothing.
function bountyNow(){
  const X = R.boss; if(!X.def) return null; if(X.open) return { board:X.board, id:X.sure ? X.def.id : '', next:false };
  const N = state.boss.next; return X.dead && boardOk(N.board) ? { board:N.board, id:N.id||'', next:true } : null;
}
const canChoose = id => { const c = bountyNow(); return !!c && (c.board.includes(id) || !!R.boss.wins[id]); };
function chooseBoss(id){
  const c = bountyNow(); if(!c || !canChoose(id)) return; const b = bossById(id); closeSheet();
  mutate(()=>{ if(c.next) state.boss.next.id = id; else { const w = state.boss.weeks[R.boss.wk]; w.id = id; w.sure = true; } });
  sfx('medal'); toast(c.next ? 'Bounty taken' : `${b.name} approaches`, c.next ? `${b.name} comes to your camp on Monday.` : 'Your first quest is your first hit.', 'skull');
}
function posterHTML(id, c){
  const b = bossById(id), n = R.boss.wins[id]||0, was = Object.keys(state.boss.weeks).some(k=>k<R.boss.wk && state.boss.weeks[k].id===id), on = c.id===id, from = b.place===state.trail.at ? 'Lives here' : state.trail.found[b.place] ? `From ${stopById(b.place).name}` : 'From further along the trail';
  return `<div class="poster ${on?'on':''}"><div class="posterart" data-alive="${id}">${bossArt(id, 96)}</div><div class="cm"><small class="ptag">${n ? `Beaten ${n===1 ? 'once' : n+' times'}` : was ? 'It got away' : 'New'} · ${from}</small><b>${b.name}</b><p>“${b.excuse}”</p>${foeHTML(b)}
    <p class="ploot">${relicArt(famOf(b), 24)}<span>${gearById(famOf(b)).relic}${n ? '' : `<br>${KIND[b.kind]}: ${b.prize}`}</span></p></div><button class="btn block ${on?'gold':'primary'}" data-fight="${id}" ${on?'disabled':''} aria-label="${on ? `${b.name} is chosen` : `Fight ${b.name}`}">${on ? 'Chosen' : 'Fight this one'}</button></div>`;
}
function boardSheet(){
  const X = R.boss, c = bountyNow(), got = BOSSES.filter(b=>X.wins[b.id]).length;
  openSheet(`<div class="label" style="color:var(--gold)">${placeName()}</div><h2>${c ? c.next ? 'Who comes on Monday?' : 'Who will you fight this week?' : onRoad() ? 'Nobody out here' : R.boss.quiet ? 'All quiet here' : 'New posters are on their way'}</h2>
    <p class="hint" style="margin:0">${c ? `Every boss here would have the same health, so pick one whose weakness suits your quests. ${c.next ? 'If you don’t choose, the top one comes by itself.' : 'You can change your mind until your first hit. If you finish a quest without choosing, the top one steps up.'}` : restHint() || 'They go up as soon as this week’s boss is beaten, or on Monday.'}</p>
    <p class="hint" style="margin:0">${onRoad() ? '' : toughText(state.trail.at)}</p>${restHint() ? '<button class="btn primary block" data-act="trail">Open the war table</button>' : ''}
    ${c ? `<div class="posters">${c.board.map(id=>posterHTML(id,c)).join('')}</div>` : ''}
    <div class="field"><label>Book of bosses · ${got} of ${BOSSES.length}</label><div class="finds">${BOSSES.map(b=>X.wins[b.id] ? `<button type="button" class="got ${c && c.id===b.id?'on':''}" data-page="${b.id}">${bossArt(b.id, 48)}<span>${b.name}</span><small>Beaten ${X.wins[b.id]===1 ? 'once' : X.wins[b.id]+' times'}</small></button>` : `<div>${bossArt(b.id, 48, true)}<span>Not beaten</span></div>`).join('')}</div>
      <span class="hint">${got ? `Tap a boss to visit it${c ? ', or to call it back for another fight' : ''}.` : 'Every boss you beat gets a page here.'}</span></div>
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-alive]').forEach(el=>bossAlive(el, el.dataset.alive));
    root.querySelectorAll('[data-fight]').forEach(el=>el.onclick = ()=>chooseBoss(el.dataset.fight));
    root.querySelectorAll('[data-page]').forEach(el=>el.onclick = ()=>bossPage(el.dataset.page)); });
}
// One page of the book: a boss you have beaten, awake again.
function bossPage(id){
  const b = bossById(id), c = bountyNow(), n = R.boss.wins[id]||0; if(!n) return;
  openSheet(`<div class="label" style="color:var(--gold)">Beaten ${n===1 ? 'once' : n+' times'}</div><h2>${b.name}</h2><div class="bossbig">${bossArt(id, 192)}</div>
    <p style="margin:0;text-align:center">${b.say}</p><p class="hint" style="margin:0;text-align:center">“${b.excuse}”</p>
    <p class="ploot" style="justify-content:center">${relicArt(famOf(b), 24)}<span>Leaves ${gearById(famOf(b)).relic}</span></p>
    ${c && c.id!==id ? `<button class="btn primary block" id="f-again">${c.next ? 'Fight again on Monday' : 'Fight again this week'}</button>` : ''}
    <button class="btn block" id="f-back">Back to the board</button>`, root=>{ bossAlive(root.querySelector('.bossbig'), id); root.querySelector('#f-back').onclick = boardSheet; const again = root.querySelector('#f-again'); if(again) again.onclick = ()=>chooseBoss(id); });
}
const boardPic = () => findArt({ id:'board' }, 56);
function boardBannerHTML(){
  const c = bountyNow(), N = c && c.id && bossById(c.id);
  return `<button class="vow boardbanner" data-act="board">${boardPic()}<span class="vm"><b>Bounty board</b><small>${!c ? onRoad() ? 'The camp is on the road' : R.boss.quiet || R.boss.restNext===state.trail.at ? 'This place is resting' : 'The posters, and your book of bosses' : c.next ? N ? `${N.name} comes on Monday` : 'Next week’s posters are up' : N ? 'You can still change your mind' : 'Choose who you fight this week'}</small></span><em>${c && !c.id ? 'Choose' : 'Open'}${svg('right')}</em></button>`;
}
/* ---- Trophies on a pole beside the tent, drawn in 55-items ---- */
const mountPole = gift => ({ id:'mount-'+gift, at:[.965,92] });
const bossMount = () => bossUse('mount');
const mountShown = () => bossMount() ? [mountPole(bossMount())] : [];
