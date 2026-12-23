/* ============ The weekly boss ============ */
// A boss stands behind the trees from Monday to Sunday. Every XP you earn is a point of damage, and weekly quests count double.
// Its health is settled when it arrives, from the quests you have then. If the week runs out, it just leaves.
const BOSS = { weekly:2, sideCap:.25, share:.6, up:.04, down:.05, most:.8, least:.45, minHp:30, embers:80, more:10 };
const BOSSES = [
  { id:'toad',    name:'Bogbelly',        kind:'scene', gift:'caps',   prize:'Glowcap Hollow',   say:'He promises you’ll start tomorrow. He has been promising that for three hundred years.' },
  { id:'bramble', name:'Bramblehide',     kind:'frame', gift:'briar',  prize:'Briar frame',      say:'Every excuse it hears grows another thorn.' },
  { id:'yeti',    name:'Rimehowl',        kind:'scene', gift:'aurora', prize:'Northern Lights',  say:'It howls at dawn so that nobody wants to leave their blankets.' },
  { id:'golem',   name:'Gravelgut',       kind:'frame', gift:'rune',   prize:'Runestone frame',  say:'It sat down for just a minute, an age ago, and never got up.' },
  { id:'dragon',  name:'Cinderjaw',       kind:'scene', gift:'cinder', prize:'Cinder Peak',      say:'It hoards half-finished things and breathes on anyone who tries to finish one.' },
  { id:'king',    name:'The Hollow King', kind:'frame', gift:'hollow', prize:'Hollow Crown frame', say:'He had great plans. He is still having them.' },
];
const bossById = id => BOSSES.find(b=>b.id===id);
const bossArt = (id, width, locked) => sprSVG('boss_'+id, { width, locked });
function newBoss(){ state.boss = { from: todayKey(), weeks:{}, scene:'', frame:'', seen:'', ally: todayKey() }; }   // ally: companions help from this day on, so older weeks keep their result
function cleanBoss(b){ for(const k in b.weeks){ const w = b.weeks[k]; if(!isObj(w) || !bossById(w.id) || !(w.hp>0) || typeof w.hp!=='number' || typeof w.at!=='string') delete b.weeks[k]; } }
// Damage done to a week's boss, quest by quest, then what the companion (help) and kept vows (crit) add to it.
function bossHits(k0, w, days){
  const by = {}; let sum = 0, help = 0, crit = 0, fought = 0;
  for(let i=0;i<7;i++){ const k = addDays(k0,i), d = days[k]; if(!d || k < w.at) continue;
    const D = { base:0, top:0, small:0, steady:0, medal: MEDAL_POINTS[d.medal]||0, fought }, kinds = new Set();
    for(const t of state.tasks){ const it = d.items[t.id]; if(!it || !(it.val>0)) continue;
      const n = isWeekly(t) ? it.xp*BOSS.weekly : isSide(t) ? Math.min(it.xp, Math.round(w.hp*BOSS.sideCap)) : it.xp; by[t.id] = (by[t.id]||0) + n; sum += n;
      D.base += n; D.top = Math.max(D.top, n); if(it.base <= 10) D.small += n; if(it.streak >= 3) D.steady += n; kinds.add(t.skill);
      if(state.vows.days[k]===t.id) crit += vowCrit(n, w.hp, k); }
    D.kinds = kinds.size; if(k >= state.boss.ally) help += allyHit(d.ally, D); sum += Math.round(D.base*((skyOn('dragon',k) ? .1 : 0) + .04*gearLv('bramble',k))); if(D.base) fought++; }
  sum += help + crit;
  if(w.keep != null){ w.extra = Math.max(0, w.keep - sum); delete w.keep; }   // deleting a quest never heals a boss
  return { sum: sum + (w.extra||0), by, help, crit };
}
// What your quests could do to a boss from day k to the end of its week, with weekly quests done about half as often as planned.
function bossPlan(k){
  let p = 0, n = 0; const end = addDays(weekStart(k), 6), wk = state.tasks.filter(t=>isWeekly(t) && isActive(t,k)).reduce((a,t)=>a+possibleXP(t)*perWeek(t),0);
  for(let d = k; d <= end; d = addDays(d,1)){ p += dayPossible(d); n++; }
  return p + wk*BOSS.weekly/2*n/7;
}
// Called at the end of compute(), so it may not use R.
function bossState(days, today){
  const B = state.boss, wk = weekStart(today); if(B.from > today) B.from = today; if(B.ally > today) B.ally = today;
  const past = Object.keys(B.weeks).filter(k=>k<wk).sort(), beat = k => !!B.weeks[k].won || bossHits(k, B.weeks[k], days).sum >= B.weeks[k].hp;
  const wins = {}; let total = 0; for(const k in B.weeks) if(B.weeks[k].won){ wins[B.weeks[k].id] = (wins[B.weeks[k].id]||0)+1; total++; }
  let w = B.weeks[wk]; const at = w ? w.at : B.from > wk ? B.from : wk, plan = !w || (!w.won && w.at===today) ? bossPlan(at) : 0;
  if(!w && !plan) B.from = today;   // nobody to fight until there are quests
  else {
    if(!w){
      const prev = past.length ? B.weeks[past[past.length-1]].id : '', won = new Set(past.filter(beat).map(k=>B.weeks[k].id)), left = BOSSES.filter(b=>!won.has(b.id));
      const pick = left.length ? left.find(b=>b.id!==prev) || left[0] : BOSSES[(BOSSES.findIndex(b=>b.id===prev)+1) % BOSSES.length];
      w = B.weeks[wk] = { id: pick.id, at, hp: 0 };
    }
    // Health may still change on the day it arrives, while you are setting up quests. After that it is fixed.
    if(!w.hp || (plan && bossHits(wk, w, days).sum < w.hp)){
      const share = past.reduce((s,k)=>beat(k) ? Math.min(BOSS.most, s+BOSS.up) : Math.max(BOSS.least, s-BOSS.down), BOSS.share);   // tougher after a win, easier after one gets away
      w.hp = Math.max(BOSS.minHp, Math.round(plan*share/5)*5);
    }
  }
  const due = Object.keys(B.weeks).filter(k=>k<=wk && !B.weeks[k].won && beat(k)), lastK = past[past.length-1], last = lastK === addDays(wk,-7) ? Object.assign({ beat:beat(lastK), dmg:bossHits(lastK, B.weeks[lastK], days).sum }, B.weeks[lastK]) : null;
  if(!w) return { wk, def:null, dmg:0, help:0, crit:0, hp:0, left:0, dead:false, by:{}, due, last, wins, total };
  const h = bossHits(wk, w, days);
  return { wk, def: bossById(w.id), dmg: h.sum, help: h.help, crit: h.crit, hp: w.hp, left: w.won ? 0 : Math.max(0, w.hp-h.sum), dead: !!w.won || h.sum >= w.hp, by: h.by, due, last, wins, total, days: Math.round((parseKey(addDays(wk,6))-parseKey(today))/864e5)+1 };
}
const bossScene = () => { const b = BOSSES.find(b=>b.kind==='scene' && b.gift===state.boss.scene); return b && R.boss.wins[b.id] ? b.gift : ''; };
const bossFrame = () => { const b = BOSSES.find(b=>b.kind==='frame' && b.gift===state.boss.frame); return b && R.boss.wins[b.id] ? b.gift : ''; };
const bossPay = () => Math.round((BOSS.embers + BOSS.more*Math.min(8, R.boss.total))*(skyOn('phoenix', R.today) ? 1.5 : 1));
// A beaten boss pays out once, right away. The win stays even if a quest is un-ticked later.
function claimBoss(){
  const k = R.boss.due[0]; if(!k) return false;
  const w = state.boss.weeks[k], b = bossById(w.id), first = !R.boss.wins[b.id], e = bossPay();
  showCelebration({ kind:'gold', kicker:'Boss defeated', art:`<div class="bosswon">${bossArt(b.id, 190)}</div>`, what:`${b.name} is beaten`, more:[`+${e} embers for your camp`, ...(first ? [`${b.kind==='scene' ? 'New camp scene' : 'New portrait frame'}: ${b.prize}`, 'Tap the boss bar on the Quests tab to use it.'] : []), `+1 ${gearById(b.id).relic}, a relic for your forge`] });
  mutate(()=>{ w.won = todayKey(); w.e = e; state.camp.got += e; }); return true;
}
// Says once who has arrived.
function bossNews(){
  const X = R.boss; if(DEMO || !X.def || X.dead || state.boss.seen===X.wk || $('#sheet')) return;
  state.boss.seen = X.wk; storeQuietly();
  toast(`${X.def.name} approaches`, `${X.last && !X.last.beat ? 'Last week’s boss slipped away. ' : ''}Your quests deal damage until Sunday.`, 'skull');
}
const bossDays = n => n===1 ? 'Last day' : `${n} days left`;
function bossBarHTML(){
  const X = R.boss; if(!X.def) return '';
  return X.dead ? `<button class="campbar bossbar" data-act="boss" aria-label="${esc(X.def.name)} is beaten. See your trophies"><span class="di">${svg('trophy')}</span><b>Beaten</b><em>Trophies</em></button>`
    : `<button class="campbar bossbar" data-act="boss" aria-label="Weekly boss: ${esc(X.def.name)}, ${fmt(X.left)} of ${fmt(X.hp)} health left"><span class="di">${svg('skull')}</span><span class="hpslot">${bar('boss-'+X.wk, X.left/X.hp*100, 'hpfill')}</span><em class="num">${fmt(X.left)} HP</em></button>`;
}
function bossSheet(){
  const X = R.boss, b = X.def; if(!b) return;
  const top = Object.entries(X.by).sort((p,q)=>q[1]-p[1]).slice(0,3).map(([id,n])=>[state.tasks.find(t=>t.id===id), n]).filter(x=>x[0]), got = BOSSES.filter(x=>X.wins[x.id]).length, prize = !X.wins[b.id];
  openSheet(`<div class="label" style="color:var(--gold)">${X.dead ? 'Beaten this week' : `This week’s boss · ${bossDays(X.days)}`}</div><h2>${esc(b.name)}</h2>
    <div class="bossbig ${X.dead?'dead':''}">${bossArt(b.id, 176)}</div>
    <p style="margin:0;text-align:center">${b.say}</p>
    ${X.dead ? `<p class="hint" style="margin:0;text-align:center">The next boss arrives on Monday.</p>` : `<div class="field"><div class="worth"><span class="label">Health</span><b class="num">${fmt(X.left)} of ${fmt(X.hp)}</b></div>${bar('bs-'+X.wk, X.left/X.hp*100, 'hpfill')}
      <span class="hint">Every XP you earn deals 1 damage. Weekly quests hit twice as hard. If the week runs out, it just leaves and you lose nothing.</span></div>
    <p class="hint" style="margin:0"><b style="color:var(--gold)">Reward:</b> ${bossPay()} embers${prize ? `, a ${b.kind==='scene' ? 'camp scene' : 'portrait frame'} (${b.prize})` : ''} and a relic for your forge (${gearById(b.id).relic}).</p>`}
    ${allyRowHTML()}
    ${top.length ? `<div class="field"><label>Hardest hits this week</label><div class="list">${top.map(([t,n])=>`<div><span>${esc(t.name)}</span><b class="num" style="color:var(--red-hi)">${fmt(n)}</b></div>`).join('')}${X.crit ? `<div><span>Critical hits from kept vows</span><b class="num" style="color:var(--gold)">${fmt(X.crit)}</b></div>` : ''}</div></div>` : ''}
    <div class="field"><label>Trophies · ${got} of ${BOSSES.length}</label><div class="finds">${BOSSES.map(x=>{ const n = X.wins[x.id], on = n && (x.kind==='scene' ? bossScene() : bossFrame())===x.gift;
      return n ? `<button type="button" class="got ${on?'on':''}" data-prize="${x.id}" aria-pressed="${!!on}">${bossArt(x.id, 56)}<span>${x.prize}</span><small>${on ? 'In use' : x.kind==='scene' ? 'Camp scene' : 'Portrait frame'}</small></button>` : `<div>${bossArt(x.id, 56, true)}<span>Not beaten</span><small>${x.kind==='scene' ? 'Camp scene' : 'Portrait frame'}</small></div>`; }).join('')}</div>
      <span class="hint">${got ? 'Tap one to use it or put it away.' : 'Beat a boss to win its trophy.'} You can use one scene and one frame at a time.</span></div>
    ${gearBannerHTML()}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; settleBars();
    root.querySelectorAll('[data-prize]').forEach(el=>el.onclick = ()=>{ const x = bossById(el.dataset.prize), B = state.boss; B[x.kind] = B[x.kind]===x.gift ? '' : x.gift; save(); dataDirty = false; render();
      root.querySelectorAll('[data-prize]').forEach(o=>{ const y = bossById(o.dataset.prize), on = B[y.kind]===y.gift; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); o.querySelector('small').textContent = on ? 'In use' : y.kind==='scene' ? 'Camp scene' : 'Portrait frame'; }); });
  });
}
