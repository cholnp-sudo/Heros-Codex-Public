/* ============ The bounty board: choose the boss you fight ============ */
// Three posters for each fight. The top one is already waiting at the camp, and you can swap it for another until your first hit, so no damage is ever lost.
// All three have the same health. When only one place is found, the next posters go up as soon as this boss is beaten.
// Every boss is fought until you beat it, once. After that it keeps a page in the book and never comes back, and a place where all are beaten has no more fights (cleared).
const KIND = { scene:'Camp scene', frame:'Portrait frame', mount:'Camp trophy' };
const famOf = b => b.fam || b.id;   // whose crafting material it leaves: one of the six in GEAR (26)
const famWins = id => BOSSES.reduce((a,b)=>a+(famOf(b)===id ? R.boss.wins[b.id]||0 : 0), 0);
const livesAt = (board, at) => board.every(id=>bossById(id).place===at);
// The posters for a fight: up to three who live where the camp is and are not beaten yet, because bosses never leave their place. New ones first, then the ones you met longest ago, and never the same one twice in a row unless nobody else is left.
// The one that just got away gets a poster too. Nothing here is random, so they never change on their own. past: the weeks before it, oldest first.
function makeBoard(past, beat, weeks, at = state.trail.at){
  const met = {}, won = new Set(); past.forEach((k,i)=>{ met[weeks[k].id] = i; if(beat(k)) won.add(weeks[k].id); }); const age = b => b.id in met ? met[b.id] : -1, lastK = past[past.length-1], prev = lastK ? weeks[lastK].id : '';
  const L = localsOf(at).filter(b=>!won.has(b.id)).sort((a,b)=>age(a)-age(b)), top = L.find(b=>b.id!==prev) || L[0], again = L.find(b=>b.id===prev && b!==top); if(!top) return [];
  const out = [top, ...(again ? [again] : []), ...L.filter(b=>b!==top && b!==again)].slice(0,3); return [top, ...out.slice(1).sort((a,b)=>(a.id===prev)-(b.id===prev))].map(b=>b.id);
}
const boardFor = (wk, days, at) => { const W = state.boss.weeks; return makeBoard(Object.keys(W).filter(k=>k<wk).sort(), k=>!!W[k].won || bossHits(k, W[k], days).sum >= W[k].hp, W, at); };
// How tough a place has become, and what answers it.
const toughText = id => { const n = winsAt(id), t = Math.round((toughAt(id)-1)*100); return `${n ? `You have won here ${n===1 ? 'once' : n+' times'}, so its bosses are ${t}% tougher${n>=BOSS.toughMax ? ', as tough as they get' : ''}.` : 'You have not won here yet. Each win makes the next boss here a little tougher.'} Streaks answer that: a quest hits up to ${Math.round(BOSS.edgeMax*100)}% harder the longer its streak.`; };
const boardOk = L => Array.isArray(L) && L.length>0 && L.length<4 && L.every(bossById);
// What you can choose right now: this boss until the first hit, the next one once this one is beaten, or nothing.
function bountyNow(){
  const X = R.boss; if(!X.def) return null; if(X.open) return { board:X.board, id:X.sure ? X.def.id : '', next:false };
  const N = state.boss.next; return X.dead && boardOk(N.board) ? { board:N.board, id:N.id||'', next:true } : null;
}
const canChoose = id => { const c = bountyNow(); return !!c && c.board.includes(id); };
function chooseBoss(id){
  const c = bountyNow(); if(!c || !canChoose(id)) return; const b = bossById(id); closeSheet();
  mutate(()=>{ if(c.next) state.boss.next.id = id; else { const w = state.boss.weeks[R.boss.wk]; w.id = id; w.sure = true; state.boss.seen = R.boss.wk; } });   // seen: the notice below says who comes, bossNews() needn't
  sfx('medal'); toast(c.next ? 'Bounty taken' : `${b.name} approaches`, c.next ? `${b.name} comes to your camp ${whenDay(R.boss.nextDay)}.` : 'Your first quest is your first hit.', 'skull');
}
function posterHTML(id, c){
  const b = bossById(id), was = Object.keys(state.boss.weeks).some(k=>k<R.boss.wk && state.boss.weeks[k].id===id), on = c.id===id;
  return `<div class="poster ${on?'on':''}"><div class="posterart" data-alive="${id}">${bossArt(id, 96)}</div><div class="cm"><small class="ptag">${was ? 'It got away' : 'New'} · Lives here</small><b>${b.name}</b><p>“${b.excuse}”</p>${foeHTML(b)}
    <p class="ploot">${matArt(famOf(b), 51)}<span>${gearById(famOf(b)).ore}<br>${KIND[b.kind]}: ${b.prize}</span></p></div><button class="btn block ${on?'gold':'primary'}" data-fight="${id}" ${on?'disabled':''} aria-label="${on ? `${b.name} is chosen` : `Fight ${b.name}`}">${on ? 'Chosen' : 'Fight this one'}</button></div>`;
}
const beatenText = id => R.boss.wins[id]>1 ? `Beaten ${R.boss.wins[id]} times` : 'Beaten';   // more than once only in saves from when bosses came back
// The book of bosses, place by place: the ones you beat, then the shapes of those still waiting. Places you have not found keep their secrets.
function bookHTML(X){
  const at = state.trail.at, known = STOPS.filter(p=>state.trail.found[p.id]).sort((a,b)=>(b.id===at)-(a.id===at)), far = BOSSES.filter(b=>!state.trail.found[b.place]);
  const tile = b => `<button type="button" class="got" data-page="${b.id}">${bossArt(b.id, 48)}<span>${b.name}</span><small>${beatenText(b.id)}</small></button>`;
  const group = (name, L, shapes, open) => { const won = L.filter(b=>X.wins[b.id]), rest = L.filter(b=>!X.wins[b.id]); return `<details class="unfold bookplace" ${open?'open':''}><summary><b>${name}</b><span class="num">${won.length} of ${L.length}</span>${svg('right')}</summary><div class="unfolded">${won.length ? `<div class="finds">${won.map(tile).join('')}</div>` : ''}${shapes && rest.length ? `<div class="shapes" role="img" aria-label="${rest.length} not beaten yet">${rest.map(b=>bossArt(b.id, 48, true)).join('')}</div>` : ''}${won.length || shapes ? '' : '<p class="hint">None beaten yet.</p>'}</div></details>`; };
  return known.map(p=>group(p.name, BOSSES.filter(b=>b.place===p.id), true, p.id===at && !bountyNow())).join('') + (far.length ? group('Further along the trail', far) : '');
}
function boardSheet(){
  const X = R.boss, c = bountyNow(), got = BOSSES.filter(b=>X.wins[b.id]).length;
  openSheet(`<div class="label" style="color:var(--gold)">${placeName()}</div><h2>${c ? c.next ? `The next boss comes ${whenDay(X.nextDay)}` : 'Your next boss' : onRoad() ? 'Nobody out here' : cleared(state.trail.at) ? 'Peace and quiet' : R.boss.quiet ? 'All quiet here' : 'New posters are on their way'}</h2>
    <p class="hint" style="margin:0">${c ? c.board.length>1 ? 'Pick one whose weakness suits your quests.' : 'This is the last one left in this place.' : restHint() || 'They go up once this fight is over.'}</p>
    ${restHint() ? '<button class="btn primary block" data-act="trail">Open the war table</button>' : ''}
    ${c ? `<div class="posters">${c.board.map(id=>posterHTML(id,c)).join('')}</div>` : ''}
    <div class="field book120">${lrow('Book of bosses', '', `${got} of ${BOSSES.length} beaten`)}${bookHTML(X)}</div>
    ${how('A boss’s health fits the quests you have. If you did less in your last fights, it comes down to match.', c ? `Every boss on the board would have the same health. ${c.next ? 'If you don’t choose, the top one comes by itself.' : 'You can change your mind until your first hit. If you finish a quest without choosing, the top one steps up.'}` : '', onRoad() || cleared(state.trail.at) ? '' : toughText(state.trail.at), { guide:'bounties' })}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-alive]').forEach(el=>bossAlive(el, el.dataset.alive));
    root.querySelectorAll('[data-fight]').forEach(el=>el.onclick = ()=>chooseBoss(el.dataset.fight));
    root.querySelectorAll('[data-page]').forEach(el=>el.onclick = ()=>bossPage(el.dataset.page)); });
}
// One page of the book: a boss you have beaten, awake again.
function bossPage(id){
  const b = bossById(id); if(!R.boss.wins[id]) return;
  openSheet(`<div class="label" style="color:var(--gold)">${beatenText(id)}</div><h2>${b.name}</h2><div class="bossbig">${bossArt(id, 192)}</div>
    <p style="margin:0;text-align:center">${b.say}</p><p class="hint" style="margin:0;text-align:center">“${b.excuse}”</p>
    <p class="ploot" style="justify-content:center">${matArt(famOf(b), 51)}<span>Left you ${gearById(famOf(b)).ore}</span></p>
    <p class="hint" style="margin:0;text-align:center">Lives in ${inText(b.place)}.</p>
    <button class="btn block" id="f-back">Back to the board</button>`, root=>{ bossAlive(root.querySelector('.bossbig'), id); root.querySelector('#f-back').onclick = boardSheet; });
}
const boardPic = () => findArt({ id:'board' }, 56);
function boardBannerHTML(){
  const c = bountyNow(), N = c && c.id && bossById(c.id);
  return `<button class="vow boardbanner" data-act="board">${boardPic()}<span class="vm"><b>Bounty board</b><small>${!c ? onRoad() ? 'The camp is on the road' : cleared(state.trail.at) ? 'Everyone here is beaten' : R.boss.quiet || R.boss.restNext===state.trail.at ? 'This place is resting' : 'Posters and the book of bosses' : c.next ? N ? `${N.name} comes ${whenDay(R.boss.nextDay)}` : 'The next posters are up' : N ? 'You can still change your mind' : 'Choose who you fight next'}</small></span><em>${c && !c.id ? 'Choose' : 'Open'}${svg('right')}</em></button>`;
}
/* ---- Trophies on a pole beside the tent, drawn in 55-items ---- */
const mountPole = gift => ({ id:'mount-'+gift, at:[.965,92] });
const bossMount = () => bossUse('mount');
const mountShown = () => bossMount() ? [mountPole(bossMount())] : [];
