/* ============ The weekly boss ============ */
// A boss stands behind the trees from Monday to Sunday. Every XP you earn is a point of damage, and weekly quests count double.
// Its health is settled when it arrives, from the quests you have then. If the week runs out, it just leaves.
// The steady boss: health is a fixed share of a normal week. A win never raises it, a loss eases it for good. A new quest adds nothing to it for its first weeks,
// and beyond a full day (dayCap XP, about eight medium quests) more quests never do. After an early win, what is left of the plan fills the hoard with embers.
const BOSS = { weekly:2, sideCap:.25, share:.6, down:.05, least:.45, dayCap:160, newDays:14, hoard:10, minHp:30, embers:80, more:10 };
const BOSSES = [
  { id:'toad',    name:'Bogbelly',        kind:'scene', gift:'caps',   prize:'Glowcap Hollow',   say:'He promises you’ll start tomorrow. He has been promising that for three hundred years.' },
  { id:'bramble', name:'Bramblehide',     kind:'frame', gift:'briar',  prize:'Briar frame',      say:'Every excuse it hears grows another thorn.' },
  { id:'yeti',    name:'Rimehowl',        kind:'scene', gift:'aurora', prize:'Northern Lights',  say:'It howls at dawn so that nobody wants to leave their blankets.' },
  { id:'golem',   name:'Gravelgut',       kind:'frame', gift:'rune',   prize:'Runestone frame',  say:'It sat down for just a minute, an age ago, and never got up.' },
  { id:'dragon',  name:'Cinderjaw',       kind:'scene', gift:'cinder', prize:'Cinder Peak',      say:'It hoards half-finished things and breathes on anyone who tries to finish one.' },
  { id:'king',    name:'The Hollow King', kind:'frame', gift:'hollow', prize:'Hollow Crown frame', say:'He had great plans. He is still having them.' },
];
const bossById = id => BOSSES.find(b=>b.id===id);
const bossArt = (id, width, locked) => sprSVG('boss_'+id, { width, locked, n: width<100 ? 48 : 64 });
// Sets the big picture on the boss screen moving, at the same size and place. It stops when the screen closes.
function bossAlive(box, id){
  const name = 'boss_'+id, still = box && box.querySelector('svg'); if(!still || STILL.matches) return;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), frames = [], from = performance.now(); let at = 0; cv.width = cv.height = 64; cv.style.cssText = `width:${still.getAttribute('width')}px;height:${still.getAttribute('width')}px`; cv.setAttribute('aria-hidden','true');
  const paint = i => { const c = document.createElement('canvas'), q = c.getContext('2d'), P = modelPixels(name, {}, i); c.width = c.height = 64; q.fillStyle = 'rgba(0,0,0,.38)'; q.beginPath(); q.ellipse(32,62.2,24,1.6,0,0,6.3); q.fill(); for(const [x,y,col] of P.out.concat(P.open)){ q.fillStyle = col; q.fillRect(x,y,1,1); } return c; };
  frames[0] = paint(0); g.drawImage(frames[0],0,0); still.replaceWith(cv);
  (function step(t){ if(!cv.isConnected) return; const i = Math.floor(Math.max(0,t-from)/MODELS[name].ms*MOD_FRAMES)%MOD_FRAMES; if(i!==at){ at = i; frames[i] = frames[i] || paint(i); g.clearRect(0,0,64,64); g.drawImage(frames[i],0,0); } requestAnimationFrame(step); })(from);
}
function newBoss(){ state.boss = { from: todayKey(), weeks:{}, scene:'', frame:'', seen:'', ally: todayKey() }; }   // ally: companions help from this day on, so older weeks keep their result
function cleanBoss(b){ for(const k in b.weeks){ const w = b.weeks[k]; if(!isObj(w) || !bossById(w.id) || !(w.hp>0) || typeof w.hp!=='number' || typeof w.at!=='string') delete b.weeks[k]; else if('plan' in w && !(typeof w.plan==='number' && w.plan>0)) delete w.plan; } }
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
// Quests that are still a bonus on day k: added in the last two weeks, and after the day you started (or the day your oldest quest did).
function bonusQuests(k){
  const L = state.tasks.filter(t=>isActive(t,k) && !isSide(t)), born = t => t.created||'0000', first = L.reduce((a,t)=>born(t) < a ? born(t) : a, k), base = first > (state.created||'') ? first : state.created, from = addDays(k,-BOSS.newDays);
  return new Set(L.filter(t=>born(t) > base && born(t) > from));
}
// What your quests could do to a boss from day k to the end of its week, with weekly quests done about half as often as planned.
function bossPlan(k){
  const end = addDays(weekStart(k), 6), sum = skip => {
    let p = 0, n = 0; const wk = state.tasks.filter(t=>isWeekly(t) && isActive(t,k) && !skip.has(t)).reduce((a,t)=>a+possibleXP(t)*perWeek(t),0);
    for(let d = k; d <= end; d = addDays(d,1)){ p += dayPossible(d, skip); n++; }
    return Math.min(BOSS.dayCap*n, p + wk*BOSS.weekly/2*n/7); };
  return sum(bonusQuests(k)) || sum(new Set());
}
// Embers in the hoard of a beaten boss: 1 for every 10 damage past its health, up to what you had planned. Bosses from before the hoard have no plan saved.
const hoardMax = w => w && w.plan ? Math.max(0, Math.floor((w.plan-w.hp)/BOSS.hoard)) : 0;
const hoardOf = (w, dmg) => Math.max(0, Math.min(hoardMax(w), Math.floor((dmg-w.hp)/BOSS.hoard)));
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
      const share = Math.max(BOSS.least, BOSS.share - BOSS.down*past.filter(k=>!beat(k)).length);   // easier after one gets away, never tougher after a win
      w.hp = Math.max(BOSS.minHp, Math.round(plan*share/5)*5); w.plan = Math.round(plan);
    }
  }
  const due = Object.keys(B.weeks).filter(k=>k<=wk && !B.weeks[k].won && beat(k)), lastK = past[past.length-1], last = lastK === addDays(wk,-7) ? Object.assign({ beat:beat(lastK), dmg:bossHits(lastK, B.weeks[lastK], days).sum }, B.weeks[lastK]) : null;
  const hoards = Object.keys(B.weeks).filter(k=>k<=wk && B.weeks[k].won && hoardMax(B.weeks[k])).reduce((a,k)=>a+hoardOf(B.weeks[k], bossHits(k, B.weeks[k], days).sum), 0);   // every hoard so far, part of the embers you earned
  if(!w) return { wk, hoards, hoard:0, hoardMax:0, def:null, dmg:0, help:0, crit:0, hp:0, left:0, dead:false, by:{}, due, last, wins, total };
  const h = bossHits(wk, w, days);
  return { wk, hoards, hoard: w.won ? hoardOf(w, h.sum) : 0, hoardMax: hoardMax(w), def: bossById(w.id), dmg: h.sum, help: h.help, crit: h.crit, hp: w.hp, left: w.won ? 0 : Math.max(0, w.hp-h.sum), dead: !!w.won || h.sum >= w.hp, by: h.by, due, last, wins, total, days: Math.round((parseKey(addDays(wk,6))-parseKey(today))/864e5)+1 };
}
const bossScene = () => { const b = BOSSES.find(b=>b.kind==='scene' && b.gift===state.boss.scene); return b && R.boss.wins[b.id] ? b.gift : ''; };
const bossFrame = () => { const b = BOSSES.find(b=>b.kind==='frame' && b.gift===state.boss.frame); return b && R.boss.wins[b.id] ? b.gift : ''; };
const bossPay = () => Math.round((BOSS.embers + BOSS.more*Math.min(8, R.boss.total))*(skyOn('phoenix', R.today) ? 1.5 : 1));
// A beaten boss pays out once, right away. The win stays even if a quest is un-ticked later.
function claimBoss(){
  const k = R.boss.due[0]; if(!k) return false;
  const w = state.boss.weeks[k], b = bossById(w.id), first = !R.boss.wins[b.id], e = bossPay(), now = k===R.boss.wk, h = now ? hoardMax(w) : hoardOf(w, bossHits(k, w, R.days).sum);
  showCelebration({ kind:'gold', kicker:'Boss defeated', art:`<div class="bosswon">${bossArt(b.id, 192)}</div>`, what:`${b.name} is beaten`, more:[`+${e} embers for your camp`, ...(first ? [`${b.kind==='scene' ? 'New camp scene' : 'New portrait frame'}: ${b.prize}`, 'Tap the boss bar on the Quests tab to use it.'] : []), `+1 ${gearById(b.id).relic}, a relic for your forge`, ...(h ? [now ? `Its hoard lies open: up to ${h} more embers by Sunday.` : `+${h} embers from its hoard`] : [])] });
  mutate(()=>{ w.won = todayKey(); w.e = e; state.camp.got += e; }); return true;
}
// Says once who has arrived.
function bossNews(){
  const X = R.boss; if(DEMO || !X.def || X.dead || state.boss.seen===X.wk || $('#sheet')) return;
  state.boss.seen = X.wk; storeQuietly();
  toast(`${X.def.name} approaches`, `${X.last && !X.last.beat ? 'Last week’s boss slipped away. ' : ''}Your quests deal damage until Sunday.`, 'skull');
}
// The hoard: an open chest where the boss stood, in the same format as FINDS (24). It fills up in four steps.
function hoardChest(){
  const X = R.boss, l = X.hoard >= X.hoardMax ? 4 : 1+Math.floor(3*X.hoard/X.hoardMax), W1 = [140,88,48], W2 = [92,56,34], IN = [38,22,18], G = [222,178,86], G2 = [255,228,140], G3 = [168,116,48], E = [240,122,44], E2 = [255,206,110];
  const px = [[-6,-13,13,1,W2],[-7,-12,15,4,W1],[-7,-9,15,1,W2],[-6,-11,13,3,IN],[-4,-13,1,2,G],[4,-13,1,2,G],[-6,-8,13,2,IN],[-6,-8,1,2,W2],[6,-8,1,2,W2]];
  if(l===1) px.push([-4,-7,3,1,G3],[1,-7,4,1,G3],[-3,-7,1,1,G2,1]);
  if(l>1) px.push([-5,-7,11,1,G,1],[-3,-8,6,1,G,1],[-1,-8,1,1,G2,1],[3,-7,1,1,G2,1]);
  if(l>2) px.push([-4,-8,9,1,G,1],[-2,-10,5,2,G,1],[-1,-10,1,1,G2,1],[2,-9,1,1,G2,1],[-4,-9,1,1,E,1],[4,-9,1,1,E,1]);
  if(l>3) px.push([-4,-9,9,1,G,1],[-3,-10,7,1,G,1],[-1,-12,3,1,G,1],[-2,-11,5,1,G,1],[0,-14,1,1,E,1],[-1,-13,3,2,E,1],[0,-13,1,1,E2,1],[0,-11,1,1,E,1],[-4,-10,1,1,G2,1],[3,-11,1,1,G2,1],[-10,-1,2,1,G],[-9,-2,1,1,G2,1],[9,-1,2,1,G],[8,-2,2,1,G3]);
  px.push([-6,-6,13,6,W1],[-6,-6,13,1,G],[-6,-3,13,1,W2],[-6,-1,13,1,W2],[-4,-6,1,6,G3],[4,-6,1,6,G3],[-1,-6,3,3,G],[0,-5,1,1,IN]);
  return { id:'hoard'+l, at:[.635,66], px };
}
const hoardShown = () => R.boss.dead && R.boss.hoardMax ? [hoardChest()] : [];
function hoardHTML(){
  const X = R.boss; if(!X.hoardMax) return ''; const full = X.hoard >= X.hoardMax;
  return `<div class="hoard">${findArt(hoardChest(), 72)}<div class="field"><div class="worth"><span class="label">The hoard</span><b class="num">+${X.hoard} of ${X.hoardMax}</b></div>${bar('hoard-'+X.wk, X.hoard/X.hoardMax*100)}
    <span class="hint">${full ? 'Every ember is yours. The rest of the week is just for you.' : `Every ${BOSS.hoard} damage until Sunday adds 1 ember. Resting is fine too.`}</span></div></div>`;
}
const bossDays = n => n===1 ? 'Last day' : `${n} days left`;
function bossBarHTML(){
  const X = R.boss; if(!X.def) return '';
  return X.dead ? `<button class="campbar bossbar" data-act="boss" aria-label="${esc(X.def.name)} is beaten. ${X.hoardMax ? `${X.hoard} of ${X.hoardMax} embers in its hoard` : 'See your trophies'}"><span class="di">${svg('trophy')}</span><b>Beaten</b><em>${X.hoardMax ? `Hoard +${X.hoard}` : 'Trophies'}</em></button>`
    : `<button class="campbar bossbar" data-act="boss" aria-label="Weekly boss: ${esc(X.def.name)}, ${fmt(X.left)} of ${fmt(X.hp)} health left"><span class="di">${svg('skull')}</span><span class="hpslot">${bar('boss-'+X.wk, X.left/X.hp*100, 'hpfill')}</span><em class="num">${fmt(X.left)} HP</em></button>`;
}
function bossSheet(){
  const X = R.boss, b = X.def; if(!b) return;
  const top = Object.entries(X.by).sort((p,q)=>q[1]-p[1]).slice(0,3).map(([id,n])=>[state.tasks.find(t=>t.id===id), n]).filter(x=>x[0]), got = BOSSES.filter(x=>X.wins[x.id]).length, prize = !X.wins[b.id];
  openSheet(`<div class="label" style="color:var(--gold)">${X.dead ? 'Beaten this week' : `This week’s boss · ${bossDays(X.days)}`}</div><h2>${esc(b.name)}</h2>
    <div class="bossbig ${X.dead?'dead':''}">${bossArt(b.id, 192)}</div>
    <p style="margin:0;text-align:center">${b.say}</p>
    ${X.dead ? `<p class="hint" style="margin:0;text-align:center">The next boss arrives on Monday, and winning never makes it tougher.</p>${hoardHTML()}` : `<div class="field"><div class="worth"><span class="label">Health</span><b class="num">${fmt(X.left)} of ${fmt(X.hp)}</b></div>${bar('bs-'+X.wk, X.left/X.hp*100, 'hpfill')}
      <span class="hint">Every XP you earn deals 1 damage. Weekly quests hit twice as hard. If the week runs out, it just leaves and you lose nothing.</span>
      <span class="hint">Winning never makes the next boss tougher, and a new quest is all bonus for its first two weeks.</span></div>
    <p class="hint" style="margin:0"><b style="color:var(--gold)">Reward:</b> ${bossPay()} embers${prize ? `, a ${b.kind==='scene' ? 'camp scene' : 'portrait frame'} (${b.prize})` : ''} and a relic for your forge (${gearById(b.id).relic}).</p>`}
    ${allyRowHTML()}
    ${top.length ? `<div class="field"><label>Hardest hits this week</label><div class="list">${top.map(([t,n])=>`<div><span>${esc(t.name)}</span><b class="num" style="color:var(--red-hi)">${fmt(n)}</b></div>`).join('')}${X.crit ? `<div><span>Critical hits from kept vows</span><b class="num" style="color:var(--gold)">${fmt(X.crit)}</b></div>` : ''}</div></div>` : ''}
    <div class="field"><label>Trophies · ${got} of ${BOSSES.length}</label><div class="finds">${BOSSES.map(x=>{ const n = X.wins[x.id], on = n && (x.kind==='scene' ? bossScene() : bossFrame())===x.gift;
      return n ? `<button type="button" class="got ${on?'on':''}" data-prize="${x.id}" aria-pressed="${!!on}">${bossArt(x.id, 48)}<span>${x.prize}</span><small>${on ? 'In use' : x.kind==='scene' ? 'Camp scene' : 'Portrait frame'}</small></button>` : `<div>${bossArt(x.id, 48, true)}<span>Not beaten</span><small>${x.kind==='scene' ? 'Camp scene' : 'Portrait frame'}</small></div>`; }).join('')}</div>
      <span class="hint">${got ? 'Tap one to use it or put it away.' : 'Beat a boss to win its trophy.'} You can use one scene and one frame at a time.</span></div>
    ${gearBannerHTML()}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; settleBars(); if(!X.dead) bossAlive(root.querySelector('.bossbig'), b.id);
    root.querySelectorAll('[data-prize]').forEach(el=>el.onclick = ()=>{ const x = bossById(el.dataset.prize), B = state.boss; B[x.kind] = B[x.kind]===x.gift ? '' : x.gift; save(); dataDirty = false; render();
      root.querySelectorAll('[data-prize]').forEach(o=>{ const y = bossById(o.dataset.prize), on = B[y.kind]===y.gift; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); o.querySelector('small').textContent = on ? 'In use' : y.kind==='scene' ? 'Camp scene' : 'Portrait frame'; }); });
  });
}
