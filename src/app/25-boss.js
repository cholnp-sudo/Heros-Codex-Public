/* ============ The weekly boss ============ */
// A boss stands behind the trees from Monday to Sunday. Every XP you earn is a point of damage, and weekly quests count double.
// Its health is settled when it arrives, from the quests you have then. If the week runs out, it just leaves.
// Health is a share of a normal week. Each win in a place makes that place's next boss a little tougher (tough, up to toughMax wins), and each loss eases every boss for good.
// Streaks answer that: from three days on, a quest hits harder for every day of its streak (edge, up to edgeMax). A beaten place rests for a week (quiet). A new quest adds nothing to health for its first weeks,
// and beyond a full day (dayCap XP, about eight medium quests) more quests never do. After an early win, what is left of the plan fills the hoard with embers.
const BOSS = { weekly:2, sideCap:.25, share:.6, down:.05, least:.45, dayCap:160, newDays:14, hoard:10, minHp:30, embers:80, more:10, tough:.05, toughMax:6, edge:.015, edgeFrom:3, edgeMax:.3, weak:.2, firm:.1 };
const streakEdge = n => n<BOSS.edgeFrom ? 0 : Math.min(BOSS.edgeMax, n*BOSS.edge);   // the extra damage of a quest on a streak of n days
const winsAt = (id, before) => Object.keys(state.boss.weeks).filter(k=>state.boss.weeks[k].won && state.boss.weeks[k].place===id && (!before || k<before)).length, toughAt = (id, before) => 1+BOSS.tough*Math.min(BOSS.toughMax, winsAt(id, before));
// place: where it lives (STOPS in 29-trail). weak and firm: the attribute that hits it harder and the one it resists, with soft and hard to say why (all 120 are in BOSSES.md). kind and gift: the trophy a first win gives. fam: the boss whose relic it leaves (the first six leave their own). excuse: what it stands for, on its poster (25-bounty.js).
const BOSSES = [
  { id:'toad',    place:'wood', weak:'STR', firm:'CHA', soft:'A body on the move never waits for tomorrow.', hard:'His promises are smoother than yours.', name:'Bogbelly',        kind:'scene', gift:'caps',   prize:'Glowcap Hollow',   excuse:'I’ll start tomorrow.', say:'He promises you’ll start tomorrow. He has been promising that for three hundred years.' },
  { id:'bramble', place:'wood', weak:'INT', firm:'DEX', soft:'Think an excuse through and it falls apart.', hard:'Thorns catch quick fingers.', name:'Bramblehide',     kind:'frame', gift:'briar',  prize:'Briar frame',      excuse:'I would, but...', say:'Every excuse it hears grows another thorn.' },
  { id:'yeti',    place:'frost', weak:'CON', firm:'STR', soft:'A good night’s sleep is stronger than any howl.', hard:'Fur as thick as a wall.', name:'Rimehowl',        kind:'scene', gift:'aurora', prize:'Northern Lights',  excuse:'It’s too early and too cold.', say:'It howls at dawn so that nobody wants to leave their blankets.' },
  { id:'golem',   place:'deep', weak:'STR', firm:'CON', soft:'Stand up, that is all it takes.', hard:'It can sit for an age.', name:'Gravelgut',       kind:'frame', gift:'rune',   prize:'Runestone frame',  excuse:'I’ll just sit down for a minute.', say:'It sat down for just a minute, an age ago, and never got up.' },
  { id:'dragon',  place:'ember', weak:'DEX', firm:'STR', soft:'Hands that finish things empty its hoard.', hard:'Its scales have seen hammers before.', name:'Cinderjaw',       kind:'scene', gift:'cinder', prize:'Cinder Peak',      excuse:'I’ll finish it some other time.', say:'It hoards half-finished things and breathes on anyone who tries to finish one.' },
  { id:'king',    place:'keep', weak:'DEX', firm:'INT', soft:'Make one thing, however small.', hard:'He has better plans than you.', name:'The Hollow King', kind:'frame', gift:'hollow', prize:'Hollow Crown frame', excuse:'I’m still planning it.', say:'He had great plans. He is still having them.' },
  { id:'tower',   place:'ember', weak:'STR', firm:'INT', soft:'He has no defence against somebody who sets off.', hard:'He has watched every plan being made.', name:'The Lord of the Lidless Tower', fam:'golem', kind:'mount', gift:'helm',  prize:'Spiked helm', excuse:'I need to watch everything before I begin.', say:'He has watched the road for a thousand years, just to be sure. Nobody has ever seen him take a step.' },
  { id:'lich',    place:'keep', weak:'CHA', firm:'INT', soft:'A shared secret loses its power.', hard:'He has read everything.', name:'The Whispering Lich',           fam:'king',  kind:'mount', gift:'hand',  prize:'Withered hand', excuse:'I’ll do it once I know every secret.', say:'He has read every book about beginning. He has never begun.' },
  { id:'storms',  place:'peaks', weak:'WIS', firm:'CHA', soft:'One thing at a time, and she has four heads too many.', hard:'Five heads, all talking over you.', name:'The Queen of Five Storms',      fam:'dragon', kind:'mount', gift:'storm', prize:'Storm head', excuse:'I have five things to do, so I’ll do none.', say:'Five heads, five plans, and not one of them will let another go first.' },
  { id:'deep',    place:'shore', weak:'CON', firm:'STR', soft:'Small steady waves wear down any mountain.', hard:'He is the size of an island.', name:'The Old King of the Deep',      fam:'toad',  kind:'mount', gift:'spine', prize:'Glowing spine', excuse:'One small step won’t matter.', say:'He laughs at small steps. Every wave that wore his mountain down was a small one.' },
  { id:'ape', place:'wood', weak:'CON', firm:'STR', soft:'Get up one more time than he does.', hard:'He has been knocked down by better.', name:'The Ape That Got Up Again', fam:'golem', kind:'mount', gift:'sign', prize:'Snapped signpost', excuse:'I already did this once.', say:'He has been beaten a hundred times. Every single time, he got up and asked what was next.' },
  { id:'crab', place:'shore', weak:'DEX', firm:'CON', soft:'Slip in between two tides.', hard:'It has all the time in the world.', name:'The Crab Under the Pier', fam:'golem', kind:'mount', gift:'claw', prize:'Claw with a parking ticket', excuse:'Some other day, when the tide is right.', say:'It is waiting for the perfect tide. Twelve thousand of them have gone by.' },
  { id:'lure', place:'shore', weak:'WIS', firm:'CHA', soft:'Notice the hook and the light is just a light.', hard:'It looks so friendly.', name:'The Light in the Fog', fam:'bramble', kind:'mount', gift:'lamp', prize:'Friendly light', excuse:'Just one quick look at my phone.', say:'Such a small, warm light. Nobody has ever looked at it for only a minute.' },
  { id:'worm', place:'dunes', weak:'STR', firm:'INT', soft:'Climb: the sand only slides so fast.', hard:'The longer you think, the deeper you sink.', name:'The Bottomless Worm', fam:'toad', kind:'mount', gift:'jar', prize:'Jar of moving sand', excuse:'I’ve already sunk too far.', say:'The sand only ever slides one way, it says. It has never watched anyone climb.' },
  { id:'bones', place:'dunes', weak:'CON', firm:'DEX', soft:'Outlast the spin.', hard:'It turns faster than you do.', name:'The Spinning Skeleton', fam:'golem', kind:'mount', gift:'top', prize:'Spinning top of bone', excuse:'I thought I had finished this.', say:'You beat it last spring. It put itself back together, and it remembers your name.' },
  { id:'hours', place:'dunes', weak:'INT', firm:'CON', soft:'He can’t steal an hour that has a plan.', hard:'He can wait forever.', name:'The Thief of Time', fam:'king', kind:'mount', gift:'watch', prize:'Stopped watch', excuse:'I don’t have time.', say:'He never takes a whole day. Just the ten minutes you were about to use.' },
  { id:'gale', place:'ember', weak:'CON', firm:'DEX', soft:'A steady pace beats a rush at the end.', hard:'It lives in a hurry.', name:'The Wind over the Volcano', fam:'bramble', kind:'mount', gift:'wing', prize:'Singed wing claw', excuse:'I’ll do it in a rush at the end.', say:'It sleeps on the crater until the last hour. Then everything has to happen at once.' },
  { id:'bear', place:'frost', weak:'STR', firm:'CON', soft:'Throw off the blankets.', hard:'He sleeps all winter.', name:'The Old Bear of the North', fam:'yeti', kind:'mount', gift:'cap', prize:'Starry nightcap', excuse:'It’s warm in bed.', say:'He took the whole quilt with him. Twelve hunters asked nicely for a corner of it.' },
  { id:'coal', place:'frost', weak:'CHA', firm:'CON', soft:'He only ever needed company.', hard:'He has kept going for an age.', name:'The Last Giant of the Snow', fam:'dragon', kind:'mount', gift:'ember', prize:'Coal that never cools', excuse:'I’m the only one still doing this.', say:'He has kept the fire alone since the others left. Nobody told him he could ask for help.' },
  { id:'crowns', place:'peaks', weak:'CON', firm:'INT', soft:'Rest answers all three heads.', hard:'Each head has an argument ready.', name:'The Three-Crowned Storm', fam:'dragon', kind:'mount', gift:'scale', prize:'Golden scale crown', excuse:'I’m too tired, too busy and too late.', say:'One head yawns, one checks the hour, one sighs. Between them they have an answer for everything.' },
  { id:'thunder', place:'peaks', weak:'CHA', firm:'STR', soft:'He would rather be heard than hit.', hard:'That hammer is not for show.', name:'The Tired Thunderer', fam:'bramble', kind:'mount', gift:'mug', prize:'Dented mug', excuse:'I’ll just be angry about it instead.', say:'He has been cross since the last age of the world. It has not moved a single mountain.' },
  { id:'wall', place:'deep', weak:'INT', firm:'STR', soft:'Count back from the deadline.', hard:'It is a wall.', name:'The Wall That Walks', fam:'toad', kind:'mount', gift:'brick', prize:'Brick that blinks', excuse:'The deadline is still far away.', say:'It only moves when you look away. It was much further off yesterday.' },
  { id:'court', place:'deep', weak:'CHA', firm:'INT', soft:'Ask them nicely to take a vote.', hard:'It has seen every side already.', name:'The Court of Eyes', fam:'dragon', kind:'mount', gift:'stalk', prize:'Eye on a stalk', excuse:'I need to look at it from every side.', say:'Seven eyes, seven opinions, one gavel. The first session has not closed yet.' },
  { id:'armor', place:'keep', weak:'WIS', firm:'STR', soft:'Know your worth and the suit falls open.', hard:'It is a very thick suit.', name:'The Borrowed Armor', fam:'bramble', kind:'mount', gift:'visor', prize:'Cracked visor', excuse:'I’m only pretending to be good at this.', say:'Somebody very small is pulling the levers, hoping nobody asks. He is doing rather well.' },
  { id:'mask', place:'city', weak:'WIS', firm:'CHA', soft:'One honest look in the mirror.', hard:'He could sell you your own shoes.', name:'The Man in the Mask', fam:'king', kind:'mount', gift:'face', prize:'Golden mask', excuse:'I’m already perfect.', say:'He asked the mirror for advice. The mirror said nothing, and he took it as a compliment.' },
  { id:'chess', place:'city', weak:'STR', firm:'INT', soft:'Stand your ground.', hard:'He is six moves ahead.', name:'The Polite Conqueror', fam:'yeti', kind:'mount', gift:'cup', prize:'Courteous cup', excuse:'It’s easier to surrender.', say:'He pours you a cup and says there is no shame in stopping here. He says it to everyone.' },
  { id:'cling', place:'city', weak:'INT', firm:'STR', soft:'Learn what wakes it and it loses its grip.', hard:'Pulling makes it cling.', name:'The Clinging Shadow', fam:'toad', kind:'mount', gift:'scrap', prize:'Scrap that still moves', excuse:'The bad habit feels good.', say:'It feels wonderful for a minute. Then you notice which of you is holding on.' },
];
const bossById = id => BOSSES.find(b=>b.id===id);
// The two attributes that matter against a boss, as chips.
const foeHTML = (b, X) => `<div class="foe"><span class="weak" style="${abVar(b.weak)}"><b>Weak to ${ABILITY_NAME[b.weak]}</b><small>+${Math.round(BOSS.weak*100)}% damage${X && X.weak ? `, ${fmt(X.weak)} extra so far` : ''}</small></span><span class="firm" style="${abVar(b.firm)}"><b>Resists ${ABILITY_NAME[b.firm]}</b><small>-${Math.round(BOSS.firm*100)}% damage${X && X.firm ? `, ${fmt(X.firm)} lost so far` : ''}</small></span></div>`;
const bossArt = (id, width, locked) => sprSVG('boss_'+id, { width, locked, n: width<100 ? 48 : 64 });
// What drifts around each boss: colours, and which way (1 falls, -1 rises).
const MOTES = { toad:[-1,'#b8e07a','#7fd8c8'], bramble:[1,'#7fb84e','#e0607a'], yeti:[1,'#ffffff','#bfe4ff'], golem:[-1,'#5ff5e0','#a8fff2'], dragon:[-1,'#ff9a3c','#ffd76a'], king:[-1,'#7dffa0','#c8ffd4'], tower:[-1,'#ffc864','#ff9640'], lich:[-1,'#d68cff','#f4d8ff'], storms:[1,'#9fd0ff','#e8f4ff'], deep:[-1,'#a8f0e0','#ffffff'], ape:[1,'#b8d47a','#e8d8b0'], crab:[-1,'#c8f0ff','#ffffff'], lure:[-1,'#ffe9a0','#a8f0e0'], worm:[1,'#f0c878','#d8a058'], bones:[1,'#f0d8a0','#8af0b8'], hours:[1,'#ffd76a','#fff2c0'],
  gale:[-1,'#ff9a3c','#ffe08a'], bear:[1,'#ffffff','#cfe4ff'], coal:[1,'#ffffff','#ffb066'], crowns:[1,'#a8f4ff','#ffe28a'], thunder:[1,'#a8d4ff','#ffe28a'], wall:[-1,'#5ff5e0','#d88ca0'], court:[-1,'#e0a8ff','#ffd76a'],
  armor:[-1,'#c8e07a','#ffd76a'], mask:[1,'#f2cd78','#d68cff'], chess:[1,'#ffffff','#ff9a9a'], cling:[-1,'#c45cff','#ffe9a0'] };
// Sets a boss picture moving, at the same size and place: it breathes, blinks and flinches when tapped. A beaten one sleeps. It stops when the screen closes.
function bossAlive(box, id, asleep){
  const name = 'boss_'+id, still = box && box.querySelector('svg'); if(!still || STILL.matches) return;
  const width = +still.getAttribute('width'), N = width<100 ? 48 : 64, k = N/64, M = MODELS[name], cv = document.createElement('canvas'), g = cv.getContext('2d'), frames = {}, from = performance.now(), [way,c1,c2] = MOTES[id];
  let tapAt = -9e9, was = ''; cv.width = cv.height = N; cv.style.cssText = `width:${width}px;height:${width}px`; cv.setAttribute('aria-hidden','true');
  const paint = (i, shut) => { const c = document.createElement('canvas'), q = c.getContext('2d'), P = modelPixels(name, { n:N }, i); c.width = c.height = N; for(const [x,y,col] of P.out.concat(shut ? P.shut : P.open)){ q.fillStyle = col; q.fillRect(x,y,1,1); } return c; };
  const draw = t => {
    const s = Math.max(0, t-from)/1000, d = t-tapAt, hurt = d<700, i = Math.floor(s*1000/M.ms*(asleep ? .5 : 1)*MOD_FRAMES)%MOD_FRAMES, shut = asleep || hurt && d<260 || (s+id.length*.7)%4.6 < .16, dx = hurt ? Math.round(Math.sin(d/30)*3*k*(1-d/700)) : 0, dy = hurt ? -Math.round(Math.sin(Math.min(1,d/420)*Math.PI)*4*k) : 0, tick = Math.floor(s*12), key = [i,shut,dx,dy,tick].join(); if(key===was) return; was = key;
    const F = frames[i+'|'+shut] = frames[i+'|'+shut] || paint(i, shut); g.clearRect(0,0,N,N); g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(N/2, N-1.8, 24*k, 1.6, 0, 0, 6.3); g.fill(); g.drawImage(F, dx, dy);
    if(asleep){ for(let j=0;j<2;j++){ const p = (s/3.2+j/2)%1, x = Math.round((44+p*9+j*2)*k), y = Math.round((20-p*16)*k); g.globalAlpha = Math.min(1,p*5,(1-p)*3); g.fillStyle = '#f2ead6'; g.fillRect(x,y,4,1); g.fillRect(x+2,y+1,1,1); g.fillRect(x+1,y+2,1,1); g.fillRect(x,y+3,4,1); } }
    else for(let j=0;j<9;j++){ const p = (s/(3.4+j%3)+j*.37)%1, x = Math.round(((j*23+5)%60+2+Math.sin(s*1.3+j*2)*2.4)*k), y = Math.round((way>0 ? p : 1-p)*(N-2)); g.globalAlpha = Math.min(1,p*6,(1-p)*4)*.85; g.fillStyle = j%2 ? c1 : c2; g.fillRect(x,y,1,1); }
    g.globalAlpha = 1; };
  draw(from); still.replaceWith(cv); if(!asleep) cv.onclick = ()=>{ tapAt = performance.now(); sfx('undo'); };
  (function step(t){ if(!cv.isConnected) return; draw(t); requestAnimationFrame(step); })(from);
}
function newBoss(){ state.boss = { from: todayKey(), weeks:{}, scene:'', frame:'', mount:'', next:{}, seen:'', ally: todayKey(), band: todayKey(), edge: todayKey(), want:[], party:[], saw:{} }; }   // next: next week's posters (25-bounty.js), and the one you chose (id)
   // ally: companions help from this day on, so older weeks keep their result. band: three of them do, with the balanced skills (26). edge: streaks add damage. saw: the damage you have watched on the Boss tab
function cleanBoss(b){ for(const k in b.weeks){ const w = b.weeks[k]; if(!isObj(w) || !bossById(w.id) || !(w.hp>0) || typeof w.hp!=='number' || typeof w.at!=='string') delete b.weeks[k]; else { if('board' in w && !boardOk(w.board)) delete w.board; if('plan' in w && !(typeof w.plan==='number' && w.plan>0)) delete w.plan; } }
  b.want = b.want.filter(x=>typeof x==='string'); b.party = b.party.filter(p=>isObj(p) && typeof p.from==='string' && Array.isArray(p.pets) && p.pets.every(x=>typeof x==='string'));
  if(!boardOk(b.next.board) || typeof b.next.wk!=='string') b.next = {}; else if(!bossById(b.next.id)) b.next.id = ''; }
// Damage done to a week's boss, quest by quest, then what the companions (help, and each one in pals) and kept vows (crit) add to it.
function bossHits(k0, w, days){
  const by = {}, pals = {}; let sum = 0, help = 0, crit = 0, flow = 0, weak = 0, firm = 0, fought = 0; const foe = w.place ? bossById(w.id) : null;   // weeks from before the trail have no place, and keep their old damage
  for(let i=0;i<7;i++){ const k = addDays(k0,i), d = days[k]; if(!d || k < w.at) continue;
    const D = { base:0, top:0, small:0, steady:0, medal: MEDAL_POINTS[d.medal]||0, fought }, kinds = new Set();
    for(const t of state.tasks){ const it = d.items[t.id]; if(!it || !(it.val>0)) continue;
      const n = isWeekly(t) ? it.xp*BOSS.weekly : isSide(t) ? Math.min(it.xp, Math.round(w.hp*BOSS.sideCap)) : it.xp; by[t.id] = (by[t.id]||0) + n; sum += n;
      D.base += n; D.top = Math.max(D.top, n); if(it.base <= 10) D.small += n; if(it.streak >= 3) D.steady += n; kinds.add(t.skill);
      if(k >= state.boss.edge) flow += n*streakEdge(it.streak);
      if(foe){ const ab = abilityOf(t.skill); if(ab===foe.weak) weak += n*BOSS.weak; else if(ab===foe.firm) firm += n*BOSS.firm; }
      if(state.vows.days[k]===t.id) crit += vowCrit(n, w.hp, k); }
    D.kinds = kinds.size; const join = (a, n) => { if(n) pals[a.id] = (pals[a.id]||0)+n; help += n; };
    if(k >= state.boss.ally) join(d.ally, allyHit(d.ally, D, k)); if(k >= state.boss.band) for(const a of d.pals||[]) join(a, Math.round(allyHit(a, D, k)*ALLY_FAIR.part));
    sum += Math.round(D.base*((skyOn('dragon',k) ? .1 : 0) + .04*gearLv('bramble',k))); if(D.base) fought++; }
  flow = Math.round(flow); weak = Math.round(weak); firm = Math.round(firm); sum += help + crit + flow + weak - firm;
  if(w.keep != null){ w.extra = Math.max(0, w.keep - sum); delete w.keep; }   // deleting a quest never heals a boss
  return { sum: sum + (w.extra||0), by, help, crit, flow, weak, firm, pals };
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
  const B = state.boss, T = state.trail, wk = weekStart(today); if(B.from > today) B.from = today; if(B.ally > today) B.ally = today; if(B.band > today) B.band = today; if(B.edge > today) B.edge = today; if(T.on > today) T.on = today; if(T.chose > today) T.chose = today; if(T.trip.to && T.trip.start > today) T.trip.start = today;
  const past = Object.keys(B.weeks).filter(k=>k<wk).sort(), beat = k => !!B.weeks[k].won || bossHits(k, B.weeks[k], days).sum >= B.weeks[k].hp;
  const wins = {}; let total = 0; for(const k in B.weeks) if(B.weeks[k].won){ wins[B.weeks[k].id] = (wins[B.weeks[k].id]||0)+1; total++; }
  // A place where you won last week rests this week, unless there is nowhere else to go.
  const lastWk = addDays(wk,-7), roam = foundStops().length>1, restful = roam && B.weeks[lastWk] && B.weeks[lastWk].place && beat(lastWk) ? B.weeks[lastWk].place : '';
  let w = B.weeks[wk]; const quiet = !w && (!!T.trip.to || restful===T.at), at = w ? w.at : [B.from, wk, T.on||''].sort().pop(), plan = !w || !w.hp || (!w.won && w.at===today) ? bossPlan(at) : 0;
  if(quiet) B.next = {};
  else if(!w && !plan) B.from = today;   // nobody to fight until there are quests
  else {
    if(!w){
      const N = B.next.wk <= wk && livesAt(B.next.board, T.at) ? B.next : { board: boardFor(wk, days) };
      w = B.weeks[wk] = { id: N.id || N.board[0], at, hp: 0, board: N.board, sure: !!N.id, place: T.at }; B.next = {};
    }
    // Health may still change on the day it arrives, while you are setting up quests. After that it is fixed.
    if(!w.hp || (plan && bossHits(wk, w, days).sum < w.hp)){
      const share = Math.max(BOSS.least, BOSS.share - BOSS.down*past.filter(k=>!beat(k)).length)*(w.place ? toughAt(w.place, wk) : 1);   // easier after one gets away, a little tougher for each win in this place
      w.hp = Math.max(BOSS.minHp, Math.round(plan*share/5)*5); w.plan = Math.round(plan);
    }
  }
  const restNext = !!w && !!w.won && roam && !T.trip.to && w.place===T.at; if(restNext) B.next = {};   // beaten here: next week this place is quiet
  else if(w && w.won && !T.trip.to && (B.next.wk !== addDays(wk,7) || !livesAt(B.next.board, T.at))) B.next = { wk: addDays(wk,7), board: boardFor(addDays(wk,7), days), id:'' };   // beaten early: next week's posters go up
  const due = Object.keys(B.weeks).filter(k=>k<=wk && !B.weeks[k].won && beat(k)), lastK = past[past.length-1], last = lastK === addDays(wk,-7) ? Object.assign({ beat:beat(lastK), dmg:bossHits(lastK, B.weeks[lastK], days).sum }, B.weeks[lastK]) : null;
  const hoards = Object.keys(B.weeks).filter(k=>k<=wk && B.weeks[k].won && hoardMax(B.weeks[k])).reduce((a,k)=>a+hoardOf(B.weeks[k], bossHits(k, B.weeks[k], days).sum), 0);   // every hoard so far, part of the embers you earned
  if(!w) return { wk, quiet, restful, restNext:'', flow:0, weak:0, firm:0, hoards, hoard:0, hoardMax:0, def:null, dmg:0, help:0, crit:0, pals:{}, hp:0, left:0, dead:false, by:{}, due, last, wins, total };
  const h = bossHits(wk, w, days);
  return { wk, quiet, restful, restNext: w.won && roam && w.place || '', place: w.place||'', flow: h.flow, weak: h.weak, firm: h.firm, open: !!w.board && !w.won && !h.sum, sure: !!w.sure, board: w.board||[], hoards, hoard: w.won ? hoardOf(w, h.sum) : 0, hoardMax: hoardMax(w), def: bossById(w.id), dmg: h.sum, help: h.help, crit: h.crit, pals: h.pals, hp: w.hp, left: w.won ? 0 : Math.max(0, w.hp-h.sum), dead: !!w.won || h.sum >= w.hp, by: h.by, due, last, wins, total, days: Math.round((parseKey(addDays(wk,6))-parseKey(today))/864e5)+1 };
}
const bossUse = kind => { const b = BOSSES.find(b=>b.kind===kind && b.gift===state.boss[kind]); return b && R.boss.wins[b.id] ? b.gift : ''; }, bossScene = () => bossUse('scene'), bossFrame = () => bossUse('frame');
const bossPay = () => Math.round((BOSS.embers + BOSS.more*Math.min(8, R.boss.total))*(skyOn('phoenix', R.today) ? 1.5 : 1));
// A beaten boss pays out once, right away. The win stays even if a quest is un-ticked later.
function claimBoss(){
  const k = R.boss.due[0]; if(!k) return false;
  const w = state.boss.weeks[k], b = bossById(w.id), first = !R.boss.wins[b.id], e = bossPay(), now = k===R.boss.wk, h = now ? hoardMax(w) : hoardOf(w, bossHits(k, w, R.days).sum);
  showCelebration({ kind:'gold', kicker:'Boss defeated', art:`<div class="bosswon">${bossArt(b.id, 192)}</div>`, what:`${b.name} is beaten`, more:[`+${e} embers for your camp`, ...(first ? [`New ${KIND[b.kind].toLowerCase()}: ${b.prize}`, b.kind==='mount' && !state.boss.mount ? 'It stands beside your tent.' : 'Put it to use on the Boss tab.'] : []), `+1 ${gearById(famOf(b)).relic}, a relic for your forge`, ...(h ? [now ? `Its hoard lies open: up to ${h} more embers by Sunday.` : `+${h} embers from its hoard`] : [])] });
  mutate(()=>{ w.won = todayKey(); w.e = e; if(first && b.kind==='mount' && !state.boss.mount) state.boss.mount = b.gift; state.camp.got += e; }); return true;
}
// Says once who has arrived.
function bossNews(){
  const X = R.boss; if(DEMO || !X.def || X.dead || state.boss.seen===X.wk || $('#sheet')) return;
  state.boss.seen = X.wk; storeQuietly();
  if(X.open && !X.sure) return toast('New bounties are up', `${X.last && !X.last.beat ? 'Last week’s boss slipped away. ' : ''}Choose who you fight this week.`, 'skull');
  toast(`${X.def.name} approaches`, `${X.last && !X.last.beat ? 'Last week’s boss slipped away. ' : ''}Your quests deal damage until Sunday.`, 'skull');
}
// The hoard: an open chest where the boss stood, filling up in four steps. Drawn in 55-items.
const hoardChest = () => ({ id:'hoard'+(R.boss.hoard >= R.boss.hoardMax ? 4 : 1+Math.floor(3*R.boss.hoard/R.boss.hoardMax)), at:[.62,98] });
const hoardShown = () => R.boss.dead && R.boss.hoardMax ? [hoardChest()] : [];
function hoardHTML(){
  const X = R.boss; if(!X.hoardMax) return ''; const full = X.hoard >= X.hoardMax;
  return `<div class="hoard">${findArt(hoardChest(), 72)}<div class="field"><div class="worth"><span class="label">The hoard</span><b class="num">+${X.hoard} of ${X.hoardMax}</b></div>${bar('hoard-'+X.wk, X.hoard/X.hoardMax*100)}
    <span class="hint">${full ? 'Every ember is yours. The rest of the week is just for you.' : `Every ${BOSS.hoard} damage until Sunday adds 1 ember. Resting is fine too.`}</span></div></div>`;
}
const bossDays = n => n===1 ? 'Last day' : `${n} days left`;
function bossBarHTML(){
  const X = R.boss; if(X.quiet) return `<button class="campbar bossbar can" data-act="trail" aria-label="${esc(restHint())}"><span class="di">${svg('mountain')}</span><b>${onRoad() ? 'On the road' : 'Quiet'}</b><em>${onRoad() ? 'Map' : 'Travel'}</em></button>`; if(!X.def) return '';
  if(X.open && !X.sure) return `<button class="campbar bossbar can" data-act="board" aria-label="Choose the boss you fight this week"><span class="di">${svg('skull')}</span><b>Bounties</b><em>Choose</em></button>`;
  return X.dead ? `<button class="campbar bossbar" data-act="boss" aria-label="${esc(X.def.name)} is beaten. ${X.hoardMax ? `${X.hoard} of ${X.hoardMax} embers in its hoard` : 'See your trophies'}"><span class="di">${svg('trophy')}</span><b>Beaten</b><em>${X.hoardMax ? `Hoard +${X.hoard}` : 'Trophies'}</em></button>`
    : `<button class="campbar bossbar" data-act="boss" aria-label="Weekly boss: ${esc(X.def.name)}, ${fmt(X.left)} of ${fmt(X.hp)} health left"><span class="di">${svg('skull')}</span><span class="hpslot">${bar('boss-'+X.wk, X.left/X.hp*100, 'hpfill')}</span><em class="num">${fmt(X.left)} HP</em></button>`;
}
