/* ============ The trail: nine places, and the camp that moves between them ============ */
// Each silver or gold week finds the next place, the Monday after, and the camp moves there. A quieter week changes nothing.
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
// from: weeks that end before this day don't count. at: where the camp is, or last was. found: the day each place was found. went: which place each good week led to.
// Bosses never leave their place. Once you arrive, or land your first hit, you stay until the boss is beaten or the week ends (held()). next: where you planned to go after that.
// on: the day you last arrived by yourself, '' after a good week moved the camp. chose: the day you last set out yourself. trip: { to, start, days, t } while the camp is on the road. seen: the day you last looked at the map.
function newTrail(){ const t = todayKey(); state.trail = { from:t, at:'wood', found:{ wood:t }, went:{}, on:'', chose:'', next:'', trip:{}, seen:'' }; }
function cleanTrail(T){
  for(const k in T.found) if(!stopById(k) || typeof T.found[k]!=='string') delete T.found[k]; for(const k in T.went) if(!stopById(T.went[k])) delete T.went[k];
  if(!T.found.wood) T.found.wood = T.from; if(!T.found[T.at]) T.at = 'wood'; const P = T.trip; if(P.to && !(T.found[P.to] && P.to!==T.at && typeof P.start==='string' && P.days>0 && P.days<4)) T.trip = {}; if(T.next && (!T.found[T.next] || T.next===T.at)) T.next = ''; }
const onRoad = () => state.trail.trip.to ? state.trail.trip : null, campAt = () => onRoad() ? 'road' : state.trail.at, foundStops = () => STOPS.filter(p=>state.trail.found[p.id]), nextStop = () => STOPS.find(p=>!state.trail.found[p.id]) || STOPS[(STOPS.findIndex(p=>p.id===state.trail.at)+1)%STOPS.length];
const inText = id => stopById(id).name.replace(/^The/,'the');   // for the middle of a sentence
const placeName = () => onRoad() ? 'On the road' : stopById(state.trail.at).name, localsOf = id => BOSSES.filter(b=>b.place===id);
// The stops you pass from one place to another. The road follows the trail; once every place is found it is a ring, and the shorter way round is taken.
function routeTo(from, to){
  const n = STOPS.length, a = STOPS.findIndex(p=>p.id===from), b = STOPS.findIndex(p=>p.id===to), way = d => { const out = [a]; while(out[out.length-1]!==b) out.push((out[out.length-1]+d+n)%n); return out; }, straight = way(b>a ? 1 : -1), round = way(b>a ? -1 : 1);
  return (foundStops().length===n && round.length<straight.length ? round : straight).map(i=>STOPS[i].id); }
const tripDays = (from, to) => Math.min(2, routeTo(from, to).length-1), arriveDay = P => addDays(P.start, P.days);
const whenArrive = P => { const k = arriveDay(P); return k<=R.today ? 'today' : k===addDays(R.today,1) ? 'tomorrow' : 'on '+parseKey(k).toLocaleDateString('en', { weekday:'long' }); };
// How far along the road the camp is, from 0 to 1, by the clock.
const tripShare = P => { const end = parseKey(arriveDay(P)).getTime(), t0 = Math.min(+P.t||0, Date.now()); return Math.max(.08, Math.min(.92, (Date.now()-t0)/Math.max(1, end-t0))); };
// This week so far, rated the way a week is.
function weekNow(){ const ws = weekStart(R.today); let e = 0, p = 0; for(let i=0;i<7;i++){ const k = addDays(ws,i), d = R.days[k]; if(d){ e += d.earned; p += d.possible; } else if(k>R.today) p += dayPossible(k); } const ratio = p ? e/p : 0; return { e, p, ratio, medal:medalFor(ratio) }; }

// The fight that keeps you where you are.
const held = () => { const X = R.boss; return !!X.def && !X.dead && (!X.open || state.trail.on>=X.wk); };
function leaveBoss(){ const X = R.boss; if(X.open) delete state.boss.weeks[X.wk]; state.boss.next = {}; state.boss.scene = ''; }   // a scene won from a boss is rolled up, so the new place can be seen
function setOut(id){
  const T = state.trail; if(!T.found[id] || onRoad() || id===T.at || held()) return false; depart(id, R.today); return true; }
function depart(id, day){ const T = state.trail; mutate(()=>{ leaveBoss(); T.trip = { to:id, start:day, days:tripDays(T.at, id), t:day===R.today ? Date.now() : parseKey(day).getTime() }; T.chose = R.today; T.next = ''; }); }
function planTrip(id){ const T = state.trail; if(id && (!T.found[id] || id===T.at || onRoad())) return; T.next = id; save(); dataDirty = false; render(); }
// The fight is over: off to the place you planned. After a win the camp leaves the same day, otherwise it left on Monday.
function claimNext(){
  const T = state.trail, id = T.next; if(!id || onRoad() || held()) return false; const X = R.boss; depart(id, X.def && X.open ? X.wk : R.today); claimTrip(); if(onRoad()) toast('The camp sets out', `You reach ${inText(id)} ${whenArrive(onRoad())}.`, 'mountain'); return true; }   // a trip that began on Monday can be over already
function turnBack(){ if(!onRoad()) return; mutate(()=>{ state.trail.trip = {}; state.trail.on = R.today; }); }   // you are back by the evening
function claimTrip(){
  const P = onRoad(), T = state.trail; if(!P || R.today < arriveDay(P)) return false; const from = T.at;
  mutate(()=>{ T.at = P.to; T.trip = {}; T.on = R.today; }); arrive([from, T.at], { kicker:'You have arrived' }); return true; }
// Good weeks that have not led anywhere yet. Filling in a day later counts, and nothing is ever taken back.
const goodWeeks = () => Object.keys(R.weeks).filter(k=>k<weekStart(R.today) && addDays(k,6)>=state.trail.from && ['silver','gold'].includes(R.weeks[k].medal) && !state.trail.went[k]).sort();
function claimTrail(){
  if(claimTrip() || claimNext()) return true; const L = goodWeeks(), T = state.trail; if(!L.length) return false; const from = T.at, medal = R.weeks[L[L.length-1]].medal, news = []; let moved = false;
  mutate(()=>{ for(const k of L){ const p = nextStop(), isNew = !T.found[p.id]; T.went[k] = p.id;
    if(isNew){ T.found[p.id] = R.today; news.push(p.id); }
    if(onRoad() || held() || R.boss.sure || (!isNew && T.chose>=k)) continue;   // on the road, in a fight or with a boss you chose, the map grows and the camp keeps its course
    if(!moved) leaveBoss(); T.at = p.id; T.on = ''; moved = true;
  } });
  if(moved) arrive([from, T.at], { kicker:`A ${medal} week`, news:news.length>0, passed:news.slice(0,-1) }); else if(news.length) arrive([news[news.length-1]], { kicker:`A ${medal} week`, news:true, far:true }); return moved || news.length>0; }

/* ---- Which places have a boss ---- */
// 'here': its boss is fighting you. 'won': beaten this week, so it rests next week too. 'rest': beaten last week. 'awake': someone is waiting.
const stopState = id => { const X = R.boss; return X.def && X.place===id ? X.dead ? 'won' : 'here' : X.restful===id ? 'rest' : 'awake'; };
// Who you would meet in a place now, or '' while it rests. The same poster hangs on top when you get there.
const bossIn = id => { const s = stopState(id); return s==='here' ? R.boss.def.id : s==='awake' ? boardFor(R.boss.wk, R.days, id).find(b=>!R.boss.def || R.boss.dead || b!==R.boss.def.id) || '' : ''; };
const restHint = () => { const X = R.boss, P = onRoad(), n = placeName(); return P ? `The camp is on its way to ${inText(P.to)} and gets there ${whenArrive(P)}. ${X.dead ? 'The boss there waits for Monday.' : 'The boss there will only have health for the days left in the week.'}` : X.quiet ? `You won here last week, so ${inText(state.trail.at)} is quiet until Monday. Bosses are awake in the other places you have found.` : X.restNext===state.trail.at ? `${n} will be quiet next week. Travel, or let a silver or gold week move the camp, to find the next boss.` : ''; };
const trailNews = () => !state.trail.seen || (R.boss.quiet && !onRoad() && state.trail.seen < R.boss.wk);
// A picture of a place for a page, kept for ten minutes.
const picMemo = {}; const stopPic = id => { const k = id+Math.floor(Date.now()/6e5); return `<img class="stoppic" alt="" src="${picMemo[k] = picMemo[k] || Camp.view(id, 268).toDataURL()}">`; };
