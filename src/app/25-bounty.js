/* ============ The bounty board: choose the boss you fight ============ */
// Three posters each week. The top one is already waiting at the camp, and you can swap it for another until your first hit, so no damage is ever lost.
// All three have the same health. Next week's posters go up as soon as this week's boss is beaten. A beaten boss can be called back from the book.
const KIND = { scene:'Camp scene', frame:'Portrait frame', mount:'Camp trophy' };
const famOf = b => b.fam || b.id;   // whose relic it leaves: one of the six in GEAR (26)
const famWins = id => BOSSES.reduce((a,b)=>a+(famOf(b)===id ? R.boss.wins[b.id]||0 : 0), 0);
// The posters for a week. Nothing here is random, so they never change on their own. past: the weeks before it, oldest first.
function makeBoard(past, beat, weeks){
  const met = {}, won = new Set(); past.forEach((k,i)=>{ met[weeks[k].id] = i; if(beat(k)) won.add(weeks[k].id); });
  const lastK = past[past.length-1], prev = lastK ? weeks[lastK].id : '', left = BOSSES.filter(b=>!won.has(b.id)), byAge = L => L.slice().sort((a,b)=>met[a.id]-met[b.id]);
  const top = left.find(b=>b.id!==prev) || left[0] || byAge(BOSSES).find(b=>b.id!==prev), out = [top];
  const fresh = left.filter(b=>!(b.id in met)), pool = [...fresh.filter(b=>b.kind==='mount'), ...fresh.filter(b=>b.kind!=='mount'), ...byAge(left.filter(b=>b.id in met)), ...byAge(BOSSES.filter(b=>won.has(b.id)))].filter(b=>b!==top);
  if(lastK && !won.has(prev) && top.id!==prev) out.push(bossById(prev));   // the one that got away last week wants another try
  while(out.length<3){ const rest = pool.filter(b=>!out.includes(b)); out.push(rest.find(b=>!out.some(o=>famOf(o)===famOf(b))) || rest[0]); }
  return [top, ...out.slice(1).sort((a,b)=>(a.id===prev)-(b.id===prev))].map(b=>b.id);
}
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
  const b = bossById(id), n = R.boss.wins[id]||0, was = Object.keys(state.boss.weeks).some(k=>k<R.boss.wk && state.boss.weeks[k].id===id), on = c.id===id;
  return `<div class="poster ${on?'on':''}"><div class="posterart" data-alive="${id}">${bossArt(id, 96)}</div><div class="cm"><small class="ptag">${n ? `Beaten ${n===1 ? 'once' : n+' times'}` : was ? 'It got away' : 'New'}</small><b>${b.name}</b><p>“${b.excuse}”</p>
    <p class="ploot">${relicArt(famOf(b), 24)}<span>${gearById(famOf(b)).relic}${n ? '' : `<br>${KIND[b.kind]}: ${b.prize}`}</span></p></div><button class="btn block ${on?'gold':'primary'}" data-fight="${id}" ${on?'disabled':''} aria-label="${on ? `${b.name} is chosen` : `Fight ${b.name}`}">${on ? 'Chosen' : 'Fight this one'}</button></div>`;
}
function boardSheet(){
  const X = R.boss, c = bountyNow(), got = BOSSES.filter(b=>X.wins[b.id]).length;
  openSheet(`<div class="label" style="color:var(--gold)">Bounty board</div><h2>${c ? c.next ? 'Who comes on Monday?' : 'Who will you fight this week?' : 'New posters are on their way'}</h2>
    <p class="hint" style="margin:0">${c ? `Every boss here would have the same health, so pick the one that sounds most like your week. ${c.next ? 'If you don’t choose, the top one comes by itself.' : 'You can change your mind until your first hit. If you finish a quest without choosing, the top one steps up.'}` : 'They go up as soon as this week’s boss is beaten, or on Monday.'}</p>
    ${c ? `<div class="posters">${c.board.map(id=>posterHTML(id,c)).join('')}</div>` : ''}
    <div class="field"><label>Book of bosses · ${got} of ${BOSSES.length}</label><div class="finds">${BOSSES.map(b=>X.wins[b.id] ? `<button type="button" class="got ${c && c.id===b.id?'on':''}" data-page="${b.id}">${bossArt(b.id, 48)}<span>${b.name}</span><small>Beaten ${X.wins[b.id]===1 ? 'once' : X.wins[b.id]+' times'}</small></button>` : `<div>${bossArt(b.id, 48, true)}<span>Not beaten</span></div>`).join('')}</div>
      <span class="hint">${got ? `Tap a boss to visit it${c ? ', or to call it back for another fight' : ''}.` : 'Every boss you beat gets a page here.'}</span></div>
    <button class="btn block" data-act="boss">Trophies and relic gear</button>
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
const boardPic = () => findArt({ px:[[-7,-9,15,11,[92,56,34]],[-6,-8,13,9,[140,88,48]],[-6,2,2,4,[92,56,34]],[5,2,2,4,[92,56,34]],[-5,-7,3,5,[232,220,196]],[-1,-6,3,5,[232,220,196]],[3,-7,3,5,[232,220,196]],[-4,-6,1,1,[196,58,44]],[-4,-4,1,1,[120,110,96]],[0,-5,1,1,[196,58,44]],[0,-3,1,1,[120,110,96]],[4,-6,1,1,[196,58,44]],[4,-4,1,1,[120,110,96]]] }, 56);
function boardBannerHTML(){
  const c = bountyNow(), N = c && c.id && bossById(c.id);
  return `<button class="vow boardbanner" data-act="board">${boardPic()}<span class="vm"><b>Bounty board</b><small>${!c ? 'The posters, and your book of bosses' : c.next ? N ? `${N.name} comes on Monday` : 'Next week’s posters are up' : N ? 'You can still change your mind' : 'Choose who you fight this week'}</small></span><em>${c && !c.id ? 'Choose' : 'Open'}${svg('right')}</em></button>`;
}
/* ---- Trophies on a pole beside the tent, in the same format as FINDS (24) ---- */
const MOUNTS = {
  helm:{ a:[86,86,104], b:[56,54,72], c:[132,132,150], g:[255,190,90], rows:['.b.b.b.b.','.a.a.a.a.','.aaaaaaa.','cacccccaa','ca.gc.gab','cabbcbbab','.aabcbab.','.ababab..','..b.b.b..'] },
  hand:{ a:[206,196,168], b:[150,138,112], c:[236,230,206], g:[214,140,255], rows:['.a..a....','.a.ca.a..','.a.ca.a.a','.accccc.a','.accgcca.','..ccccca.','..baaaa..','...baa...','...baa...'] },
  storm:{ a:[232,196,84], b:[164,122,46], c:[255,238,150], g:[255,255,255], rows:['b.......b','.a.....a.','.aa...aa.','..acccaa.','..gccgab.','..aacaab.','...aaab..','...babb..','....b....'] },
  spine:{ a:[222,86,66], b:[150,46,44], c:[255,150,110], g:[150,255,226], rows:['....g....','...cg....','..ccgb...','..cagb.g.','g.cagab..','.ccagabb.','.caagaab.','..aagab..','...bbb...'] },
};
function mountPole(gift){
  const M = MOUNTS[gift], W1 = [124,82,48], W2 = [88,56,34], px = [[0,-15,1,15,W1],[1,-15,1,15,W2],[-1,-1,4,1,W2],[-3,-16,8,1,W2]];
  M.rows.forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch!=='.') px.push([i-4,j-25,1,1,M[ch],...(ch==='g' ? [1] : [])]); }));
  return { id:'mount-'+gift, at:[.955,66], px };
}
const bossMount = () => bossUse('mount');
const mountShown = () => bossMount() ? [mountPole(bossMount())] : [];
