/* ============ The trail: nine places, and the camp that moves between them ============ */
// Each silver or gold week (Monday to Sunday, like the medals) finds the next place, the Monday after. A quieter week changes nothing. Beating every boss in a place finds the next one too, right away, so nobody runs out of bosses (freed). The camp only moves when you set out.
// From the war table in the tent (59-war-table.js) you can set out for any place you have found: a day to the next one along, two days further than that. On the way the camp stands in the old pine valley ('road').
// Every boss lives in one place (place in BOSSES), and the bounty board shows who lives where the camp stands. The places are painted in 54-trail-lands and 54-trail-lands2.
// at: where the camp and the boss stand on the map, in its art pixels (MAPW by MAPH).
const MAPW = 262, MAPH = 306;
const STOPS = [
  { id:'wood',  name:'The Wildwood',      at:[46,252],  say:'The trees were old when the mountains were young. They lean in to hear who is passing.', live:'Beasts, roots, mushrooms and mud' },
  { id:'shore', name:'The Long Shore',    at:[131,276],  say:'The lighthouse keeper left long ago. The light still comes on every evening.', live:'Crabs, sea monsters and wrecks' },
  { id:'dunes', name:'The Amber Dunes',   at:[216,250], say:'Something enormous lay down here once. The wind has been telling the story ever since.', live:'Bones, ruins and running sand' },
  { id:'ember', name:'The Cinderlands',   at:[218,178], say:'The ground is warm even at midnight. Best not to ask what keeps it that way.', live:'Fire, forges and lava' },
  { id:'peaks', name:'The Thunder Peaks', at:[214,106],  say:'Every storm in the world is born up here, and a few of them come home to rest.', live:'Lightning, and most of the dragons' },
  { id:'frost', name:'The Frostgate',     at:[130,64],   say:'An old gate with no wall beside it. Everyone walks through it anyway.', live:'White beasts and northern riders' },
  { id:'deep',  name:'The Glowing Deep',  at:[46,96],   say:'There are no stars down here, so the glowworms made their own.', live:'Eyes, webs, tentacles and jelly' },
  { id:'keep',  name:'The Hollow Keep',   at:[44,174],  say:'Someone still lights the windows each night. Nobody has lived here for three hundred years.', live:'The dead, knights and cursed royals' },
  { id:'city',  name:'The Restless City', at:[131,172],  say:'The clock is always right, the fair is always open, and nobody can remember sitting down.', live:'Masks, machines and tricksters' },
];
const stopById = id => STOPS.find(p=>p.id===id);
// from: weeks that end before this day don't count. at: where the camp is, or last was. found: the day each place was found. went: which place each good week led to. freed: which place each cleared one led to.
// Bosses never leave their place. Once you arrive, or land your first hit, you stay until the boss is beaten or its seven days are over (held()). next: where you planned to go after that.
// on: the day you last arrived. trip: { to, start, days, t } while the camp is on the road. seen: the day you last looked at the map.
function newTrail(){ const t = todayKey(); state.trail = { from:t, at:'wood', found:{ wood:t }, went:{}, freed:{}, on:'', next:'', trip:{}, seen:'' }; }
function cleanTrail(T){
  for(const k in T.found) if(!stopById(k) || typeof T.found[k]!=='string') delete T.found[k]; for(const k in T.went) if(!stopById(T.went[k])) delete T.went[k]; for(const k in T.freed) if(!stopById(k) || !stopById(T.freed[k])) delete T.freed[k];
  if(!T.found.wood) T.found.wood = T.from; if(!T.found[T.at]) T.at = 'wood'; const P = T.trip; if(P.to && !(T.found[P.to] && P.to!==T.at && typeof P.start==='string' && P.days>0 && P.days<4)) T.trip = {}; if(T.next && (!T.found[T.next] || T.next===T.at)) T.next = ''; }
const onRoad = () => state.trail.trip.to ? state.trail.trip : null, campAt = () => onRoad() ? 'road' : state.trail.at, foundStops = () => STOPS.filter(p=>state.trail.found[p.id]), unfound = () => STOPS.find(p=>!state.trail.found[p.id]);   // unfound: the next place on the trail
const inText = id => stopById(id).name.replace(/^The/,'the');   // for the middle of a sentence
const placeName = () => onRoad() ? 'On the road' : stopById(state.trail.at).name, localsOf = id => BOSSES.filter(b=>b.place===id);
// The stops you pass from one place to another. The road follows the trail; once every place is found it is a ring, and the shorter way round is taken.
function routeTo(from, to){
  const n = STOPS.length, a = STOPS.findIndex(p=>p.id===from), b = STOPS.findIndex(p=>p.id===to), way = d => { const out = [a]; while(out[out.length-1]!==b) out.push((out[out.length-1]+d+n)%n); return out; }, straight = way(b>a ? 1 : -1), round = way(b>a ? -1 : 1);
  return (foundStops().length===n && round.length<straight.length ? round : straight).map(i=>STOPS[i].id); }
const tripDays = (from, to) => Math.min(2, routeTo(from, to).length-1), arriveDay = P => addDays(P.start, P.days);
// Days in words: when something happens, until when, and by when.
const dayName = k => parseKey(k).toLocaleDateString('en', { weekday:'long' }), whenDay = k => !k || k<=R.today ? 'today' : k===addDays(R.today,1) ? 'tomorrow' : k<addDays(R.today,7) ? 'on '+dayName(k) : 'in a week', untilDay = k => whenDay(k)==='in a week' ? 'for a week' : 'until '+whenDay(k).replace('on ',''), byDay = k => k<=R.today ? 'today' : 'by '+(k===addDays(R.today,1) ? 'tomorrow' : dayName(k));
const whenArrive = P => whenDay(arriveDay(P));
// How far along the road the camp is, from 0 to 1, by the clock.
const tripShare = P => { const end = parseKey(arriveDay(P)).getTime(), t0 = Math.min(+P.t||0, Date.now()); return Math.max(.08, Math.min(.92, (Date.now()-t0)/Math.max(1, end-t0))); };
// This week so far, rated the way a week is.
function weekNow(){ const ws = weekStart(R.today); let e = 0, p = 0; for(let i=0;i<7;i++){ const k = addDays(ws,i), d = R.days[k]; if(d){ e += d.earned; p += d.possible; } else if(k>R.today) p += dayPossible(k); } const ratio = p ? e/p : 0; return { e, p, ratio, medal:medalFor(ratio) }; }

// The fight that keeps you where you are.
const held = () => { const X = R.boss; return !!X.def && !X.dead && (!X.open || state.trail.on>=X.wk); };
function leaveBoss(){ const X = R.boss; if(X.open) delete state.boss.weeks[X.wk]; state.boss.next = {}; state.boss.scene = ''; }   // a scene won from a boss is rolled up, so the new place can be seen
function setOut(id){
  const T = state.trail; if(!T.found[id] || onRoad() || id===T.at || held()) return false; depart(id, R.today); return true; }
function depart(id, day){ const T = state.trail; mutate(()=>{ leaveBoss(); T.trip = { to:id, start:day, days:tripDays(T.at, id), t:day===R.today ? Date.now() : parseKey(day).getTime() }; T.next = ''; }); }
function planTrip(id){ const T = state.trail; if(id && (!T.found[id] || id===T.at || onRoad())) return; T.next = id; save(); dataDirty = false; render(); }
// The fight is over: off to the place you planned. After a win the camp leaves the same day, otherwise it left the day after the last one.
function claimNext(){
  const T = state.trail, id = T.next; if(!id || onRoad() || held()) return false; const X = R.boss; const free = X.open && X.last ? addDays(X.last.till,1) : R.today; depart(id, free<R.today ? free : R.today); claimTrip(); if(onRoad()) toast('The camp sets out', `You reach ${inText(id)} ${whenArrive(onRoad())}.`, 'mountain'); return true; }   // a trip that began while you were away can be over already
function turnBack(){ if(!onRoad()) return; mutate(()=>{ state.trail.trip = {}; state.trail.on = R.today; }); }   // you are back by the evening
// A new place means a new fight, so the hoard of the last one closes with what is in it.
function closeFight(){ const X = R.boss, w = X.def && state.boss.weeks[X.wk]; if(w && w.won){ w.keep = X.dmg; w.end = [addDays(R.today,-1), X.wk].sort().pop(); } }
function claimTrip(){
  const P = onRoad(), T = state.trail; if(!P || R.today < arriveDay(P)) return false; const from = T.at;
  mutate(()=>{ closeFight(); T.at = P.to; T.trip = {}; T.on = R.today; }); arrive([from, T.at], { kicker:'You have arrived' }); return true; }
// Good weeks that have not led anywhere yet. Filling in a day later counts, and nothing is ever taken back.
const goodWeeks = () => Object.keys(R.weeks).filter(k=>k<weekStart(R.today) && addDays(k,6)>=state.trail.from && ['silver','gold'].includes(R.weeks[k].medal) && !state.trail.went[k]).sort();
// Places where everyone is beaten that have not led anywhere yet. One that was cleared before this rule came counts too.
const freeing = () => R.boss.cleared.filter(id=>state.trail.found[id] && !state.trail.freed[id]);
function claimTrail(){
  if(claimTrip() || claimNext()) return true; const L = goodWeeks(), C = freeing(), T = state.trail, news = []; if(!(L.length || C.length) || !unfound()) return false; const last = C[C.length-1], kicker = last ? `${stopById(last).name} is at peace` : `A ${R.weeks[L[L.length-1]].medal} week`;
  mutate(()=>{ for(const k of L){ const p = unfound(); if(!p) break; T.found[p.id] = R.today; T.went[k] = p.id; news.push(p.id); } for(const id of C){ const p = unfound(); if(!p) break; T.found[p.id] = R.today; T.freed[id] = p.id; news.push(p.id); } T.seen = ''; });
  arrive([news[news.length-1]], { kicker, news:true, far:true, passed:news.slice(0,-1) }); return true; }

/* ---- Which places have a boss ---- */
// 'here': its boss is fighting you. 'won': you just beat it. 'done': everyone there is beaten. 'rest': beaten less than a week ago. 'awake': someone is waiting.
const cleared = id => R.boss.cleared.includes(id);
const stopState = id => { const X = R.boss; return X.def && X.place===id ? X.dead ? 'won' : 'here' : cleared(id) ? 'done' : X.rests[id] ? 'rest' : 'awake'; };
// Who you would meet in a place now, or '' while it rests. The same poster hangs on top when you get there.
const bossIn = id => { const s = stopState(id); return s==='here' ? R.boss.def.id : s==='awake' ? boardFor(R.boss.dead ? addDays(R.today,1) : R.boss.wk, R.days, id).find(b=>!R.boss.def || R.boss.dead || b!==R.boss.def.id) || '' : ''; };
// Everyone here is beaten: what now?
const clearText = () => { const L = foundStops().filter(p=>!cleared(p.id)), X = R.boss, id = state.trail.at; return `You have beaten all ${localsOf(id).length} bosses of ${inText(id)}. ${L.some(p=>!X.rests[p.id]) ? 'Bosses are awake in other places you have found.' : L.length ? 'The other places you have found are resting.' : 'Nobody is left to fight, anywhere. The whole trail is at peace.'}`; };
const restHint = () => { const X = R.boss, P = onRoad(), n = placeName(); return P ? `The camp is on its way to ${inText(P.to)} and gets there ${whenArrive(P)}. ${cleared(P.to) ? 'Everyone there is beaten, so it is peaceful.' : X.rests[P.to] > arriveDay(P) ? `It is still quiet there ${untilDay(X.rests[P.to])}.` : 'Then you have seven days to beat the boss there.'}` : cleared(state.trail.at) && (X.quiet || X.dead) ? clearText() : X.quiet ? `You won here, so ${inText(state.trail.at)} is quiet ${untilDay(X.nextDay)}. ${foundStops().some(p=>!X.rests[p.id] && !cleared(p.id)) ? 'Bosses are awake in other places you have found.' : 'Every place you have found is resting.'}` : X.restNext===state.trail.at ? `${n} is quiet ${untilDay(X.nextDay)}. Set out from the war table to find another boss sooner.` : ''; };
const trailNews = () => !state.trail.seen || (R.boss.quiet && !onRoad() && state.trail.seen < R.boss.since);
// A picture of a place for a page, kept for ten minutes.
const picMemo = {}; const stopPic = id => { const k = id+Math.floor(Date.now()/6e5); return `<img class="stoppic" alt="" src="${picMemo[k] = picMemo[k] || Camp.view(id, 268).toDataURL()}">`; };
