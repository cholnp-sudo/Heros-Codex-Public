/* ============ The trail: nine places in a web of roads, and the camp that moves between them ============ */
// Any of the nine places can be chosen on the map at any time, found or not. Each road takes ROAD_H hours by the clock, or GATE_H when the town at either end has a gate (29-towns), so the far end of the map is four roads away. The camp follows the quickest roads through the places in between without stopping there, and every place it reaches or passes is found.
// From the war table in the tent (59-war-table.js) you set out. On the way the camp stands in the old pine valley ('road'). Leaving in the middle of a fight ends it without a reward, and that boss waits with full health.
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
// The roads, each both ways, with how far it bends on the map. Every place can be reached from every other (a test checks).
const LINKS = [['wood','shore',12],['shore','dunes',12],['dunes','ember',-9],['ember','peaks',9],['peaks','frost',-10],['frost','deep',-10],['deep','keep',-8],['keep','wood',9],['city','shore',5],['city','keep',-5],['city','ember',5],['city','frost',-5]];
const nextTo = id => LINKS.filter(l=>l[0]===id || l[1]===id).map(l=>l[0]===id ? l[1] : l[0]);
const stopById = id => STOPS.find(p=>p.id===id);
// from: the day the trail began. at: where the camp is, or last was. found: the day each place was found.
// went, freed and owed belong to the rules before 2026-12-26, when places had to be earned. Nothing reads them any more, but an older version does, so they stay.
// next: where you planned to go once the boss is beaten or its seven days are over (held()).
// on: the day you last arrived. trip: { to, start, days, t, h, legs, way, fight } while the camp is on the road. t: when it left, h: how many hours it takes, legs: the hours of each road, fixed when it left, so a gate built later changes nothing, way: every place from the first to the last, fight: the one you left behind, in case you turn back. days: the same in days, 3 at most, for older versions; a trip that began in one has no h. seen: the day you last looked at the map.
const ROAD_H = 23, GATE_H = 12;
function newTrail(){ const t = todayKey(); state.trail = { from:t, at:'wood', found:{ wood:t }, went:{}, freed:{}, owed:{}, on:'', next:'', trip:{}, seen:'' }; }
function cleanTrail(T){
  for(const k in T.found) if(!stopById(k) || typeof T.found[k]!=='string') delete T.found[k];
  if(!T.found.wood) T.found.wood = T.from; if(!T.found[T.at]) T.at = 'wood'; if(T.next && (!stopById(T.next) || T.next===T.at)) T.next = '';
  const P = T.trip; if(P.to && !(stopById(P.to) && P.to!==T.at && typeof P.start==='string' && P.days>0 && P.days<4)) T.trip = {}; else if(P.to){
    if(!(P.h>0 && P.h<1000 && Number.isFinite(P.t) && Array.isArray(P.way) && P.way[0]===T.at && P.way[P.way.length-1]===P.to && P.way.slice(1).every((id,i)=>nextTo(P.way[i]).includes(id)))){ delete P.h; delete P.way; }
    if('legs' in P && !(P.h && Array.isArray(P.legs) && P.legs.length===P.way.length-1 && P.legs.every(n=>n>0) && P.legs.reduce((a,n)=>a+n, 0)===P.h)) delete P.legs;
    if('fight' in P && !(isObj(P.fight) && isObj(P.fight.w) && bossById(P.fight.w.id) && P.fight.w.hp>0 && typeof P.fight.w.at==='string' && /^\d{4}-\d\d-\d\d$/.test(P.fight.k))) delete P.fight; } }
const onRoad = () => state.trail.trip.to ? state.trail.trip : null, campAt = () => onRoad() ? 'road' : state.trail.at, foundStops = () => STOPS.filter(p=>state.trail.found[p.id]), unfound = () => STOPS.some(p=>!state.trail.found[p.id]);   // unfound: is there anything left to find?
// Places not found yet with a road from one you have found: the map draws their outline, the others are only a question mark.
const onHorizon = id => !state.trail.found[id] && nextTo(id).some(q=>state.trail.found[q]);
const inText = id => stopById(id).name.replace(/^The/,'the');   // for the middle of a sentence
const placeName = () => onRoad() ? 'On the road' : stopById(state.trail.at).name, localsOf = id => BOSSES.filter(b=>b.place===id);
// How long a road takes today, and the roads of a way one by one.
const hasGate = id => townLv(id)>=TOWN.gate, roadHours = (a, b) => hasGate(a) || hasGate(b) ? GATE_H : ROAD_H, legsOn = (way, hours=roadHours) => way.slice(1).map((id,i)=>hours(way[i], id)), sumOf = L => L.reduce((a,n)=>a+n, 0);
// The places from one to another: the quickest way, among equal ones the fewest roads, then the most places you have found.
function routeTo(from, to, hours=roadHours){
  const L = [], walk = w => { const at = w[w.length-1]; if(at===to) L.push([sumOf(legsOn(w, hours)), w.length, -w.filter(id=>state.trail.found[id]).length, w]); else nextTo(at).forEach(id=>{ if(!w.includes(id)) walk([...w,id]); }); }; walk([from]);
  return L.reduce((a,b)=>(b[0]-a[0] || b[1]-a[1] || b[2]-a[2])<0 ? b : a)[3]; }
const roadText = way => `${many(way.length-1,'road')}, ${sumOf(legsOn(way))} hours`, wayOf = P => P.way || routeTo(state.trail.at, P.to, ()=>ROAD_H);   // a trip from an older version knows no gates
// The hours of each road of a trip, and when the camp reaches the place after n of them.
const legsOf = P => P.legs || wayOf(P).slice(1).map((_,i,L)=>P.h/L.length), passAt = (P, n) => P.t+sumOf(legsOf(P).slice(0,n))*36e5;
// When the camp gets there, in milliseconds. A trip from an older version arrives as the day begins, as it would have there.
const arriveAt = P => P.h ? P.t+P.h*36e5 : parseKey(addDays(P.start, P.days)).getTime(), arriveDay = P => keyOf(new Date(arriveAt(P)));
// Days in words: when something happens, until when, and by when.
const dayName = k => parseKey(k).toLocaleDateString('en', { weekday:'long' }), whenDay = k => !k || k<=R.today ? 'today' : k===addDays(R.today,1) ? 'tomorrow' : k<addDays(R.today,7) ? 'on '+dayName(k) : k===addDays(R.today,7) ? 'in a week' : 'on '+shortDay(k), untilDay = k => whenDay(k)==='in a week' ? 'for a week' : 'until '+whenDay(k).replace('on ',''), byDay = k => k<=R.today ? 'today' : 'by '+(k===addDays(R.today,1) ? 'tomorrow' : k<addDays(R.today,7) ? dayName(k) : shortDay(k));
const whenTime = ms => ms<=Date.now() ? 'any moment now' : `${whenDay(keyOf(new Date(ms)))} at ${new Date(ms).toLocaleTimeString('en', { hour:'numeric', minute:'2-digit' }).replace(/\s/,' ')}`, whenArrive = P => P.h ? whenTime(arriveAt(P)) : whenDay(arriveDay(P));
// How many roads lie behind the camp, by the clock: 1.5 is halfway along the second.
const roadsDone = P => { if(P.h){ let left = Math.max(0, (Date.now()-P.t)/36e5), n = 0; for(const h of legsOf(P)){ if(left<h) return n+left/h; left -= h; n++; } return n; } const n = wayOf(P).length-1, end = arriveAt(P), t0 = Math.min(+P.t||0, Date.now()); return n*Math.max(0, Math.min(1, (Date.now()-t0)/Math.max(1, end-t0))); };
// The places still ahead before the last one, where the camp could stop.
const stopsAhead = P => P.h ? wayOf(P).slice(Math.floor(roadsDone(P))+1, -1) : [];
// This week so far, rated the way a week is.
function weekNow(){ const ws = weekStart(R.today); const L = []; for(let i=0;i<7;i++){ const k = addDays(ws,i), d = R.days[k]; if(d) L.push(d); else if(k>R.today) L.push(awayOn(k) ? { earned:0, asked:upToPart(dayPossible(k), RULES.weekMore) } : { earned:0, ...goalOf(k) }); } const { e, p } = weekBest(weekOf(L), R.today), ratio = p ? e/p : 0; return { e, p, ratio, long:L.some(d=>d.week), medal:medalFor(ratio) }; }

// A fight that has begun, or that you came here for: a plan waits until it is over.
const held = () => { const X = R.boss; return !!X.def && !X.dead && (!X.open || state.trail.on>=addDays(X.wk,-1)); };   // -1: it may have come the day after you
// An unbeaten fight is taken off the list: it counts neither as a win nor as one that got away. It comes along on the trip, so turning back is as if you never left.
function leaveBoss(){ const X = R.boss, w = X.def && !X.dead && state.boss.weeks[X.wk]; if(w) delete state.boss.weeks[X.wk]; state.boss.next = {}; state.boss.scene = ''; return w ? { k:X.wk, w } : null; }   // a scene won from a boss is rolled up, so the new place can be seen
function setOut(id){ newDay(); if(!stopById(id) || onRoad() || id===state.trail.at) return false; depart(id, R.today); return true; }   // newDay: the map may have been open past midnight
const daysFor = h => Math.min(3, Math.ceil(h/24));
function depart(id, day){
  const T = state.trail, way = routeTo(T.at, id), legs = legsOn(way), h = sumOf(legs);
  mutate(()=>{ const fight = leaveBoss(); T.trip = { to:id, start:day, days:daysFor(h), t:day===R.today ? Date.now() : parseKey(day).getTime(), h, legs, way, ...(fight ? { fight } : {}) }; T.next = ''; }); }
// Stop earlier, at a place on the way.
function stopAt(id){ const P = onRoad(); if(!P || !stopsAhead(P).includes(id)) return false; const n = P.way.indexOf(id), legs = legsOf(P).slice(0,n), h = sumOf(legs); mutate(()=>{ Object.assign(P, { to:id, way:P.way.slice(0,n+1), h, legs, days:daysFor(h) }); }); return true; }
function planTrip(id){ const T = state.trail; if(id && (!stopById(id) || id===T.at || onRoad())) return; T.next = id; save(); dataDirty = false; render(); }
// The fight is over: off to the place you planned. After a win the camp leaves the same day, otherwise it left the day after the last one.
function claimNext(){
  const T = state.trail, id = T.next; if(!id || onRoad() || held()) return false; const X = R.boss; const free = X.open && X.last ? addDays(X.last.till,1) : R.today; depart(id, free<R.today ? free : R.today); claimTrip(); if(onRoad()) toast('The camp sets out', `You reach ${inText(id)} ${whenArrive(onRoad())}.`, 'mountain'); return true; }   // a trip that began while you were away can be over already
function turnBack(){
  const P = onRoad(), T = state.trail, B = state.boss; if(!P) return; mutate(()=>{ T.trip = {}; if(P.fight && !B.weeks[P.fight.k]){ B.weeks[P.fight.k] = P.fight.w; cleanBoss(B); } else T.on = R.today; }); }
// A new place means a new fight, so the hoard of the last one closes with what is in it. Today is part of it once you have done a quest today, and the new fight begins tomorrow (late in bossState()).
function closeFight(){ const X = R.boss, w = X.def && state.boss.weeks[X.wk]; if(w && w.won){ w.keep = X.dmg; w.end = [(R.days[R.today]||{}).xp>0 ? R.today : addDays(R.today,-1), X.wk].sort().pop(); } }
// Runs every few seconds while the app is open. Finds what the camp has passed, and arrives when it is time.
function claimTrip(){
  const P = onRoad(), T = state.trail, now = Date.now(); if(!P) return false; if(P.h && P.t>now){ P.t = now; P.start = todayKey(); storeQuietly(); }   // the clock went back: the trip begins again
  const there = now>=arriveAt(P), way = wayOf(P), from = T.at, news = way.slice(1).filter((id,i)=>!T.found[id] && (there || P.h && now>=passAt(P, i+1))); if(!there && !news.length) return false;
  const find = () => { for(const id of news){ const k = P.h ? keyOf(new Date(passAt(P, way.indexOf(id)))) : R.today; T.found[id] = k<R.today ? k : R.today; } };
  if(!there){ mutate(find); toast(news.map(id=>stopById(id).name).join(', '), `You pass through. ${news.length>1 ? 'They are' : 'It is'} on your map now.`, 'globe'); return false; }
  mutate(()=>{ closeFight(); find(); T.at = P.to; T.trip = {}; T.on = R.today; }); arrive([from, T.at], { kicker:'You have arrived', news:news.includes(T.at), passed:news.filter(id=>id!==T.at) }); return true; }
const claimTrail = () => claimTrip() || claimNext();
/* ---- Which places have a boss ---- */
// 'here': its boss is fighting you. 'won': you just beat it. 'done': everyone there is beaten. 'rest': beaten less than a week ago. 'awake': someone is waiting.
const cleared = id => R.boss.cleared.includes(id);
const stopState = id => { const X = R.boss; return X.def && X.place===id ? X.dead ? 'won' : 'here' : cleared(id) ? 'done' : X.rests[id] ? 'rest' : 'awake'; };
// Who you would meet in a place now, or '' while it rests. The same poster hangs on top when you get there.
const bossIn = id => { const s = stopState(id); return s==='here' ? R.boss.def.id : s==='awake' ? boardFor(R.boss.dead ? addDays(R.today,1) : R.boss.wk, R.days, id).find(b=>!R.boss.def || R.boss.dead || b!==R.boss.def.id) || '' : ''; };
// Everyone here is beaten: what now?
const clearText = () => { const L = foundStops().filter(p=>!cleared(p.id)), X = R.boss, id = state.trail.at; return `You have beaten all ${localsOf(id).length} bosses of ${inText(id)}. ${L.some(p=>!X.rests[p.id]) ? 'Bosses are awake in other places you have found.' : unfound() ? 'More places wait to be found.' : L.length ? 'The other places are resting.' : 'Nobody is left to fight, anywhere. The whole trail is at peace.'}`; };
const restHint = () => { const X = R.boss, P = onRoad(), n = placeName(); return P ? `The camp is on its way to ${inText(P.to)} and gets there ${whenArrive(P)}. ${cleared(P.to) ? 'Everyone there is beaten, so it is peaceful.' : X.rests[P.to] > arriveDay(P) ? `It is still quiet there ${untilDay(X.rests[P.to])}.` : 'Then you have seven days to beat the boss there.'}` : cleared(state.trail.at) && (X.quiet || X.dead) ? clearText() : X.quiet && !X.rests[state.trail.at] ? `The next boss comes to ${inText(state.trail.at)} tomorrow.` : X.quiet ? `You won here, so ${inText(state.trail.at)} is quiet ${untilDay(X.nextDay)}. ${foundStops().some(p=>!X.rests[p.id] && !cleared(p.id)) ? 'Bosses are awake in other places you have found.' : unfound() ? 'More places wait to be found.' : 'Every place is resting.'}` : X.restNext===state.trail.at ? `${n} is quiet ${untilDay(X.nextDay)}. Set out from the war table to find another boss sooner.` : ''; };
const trailNews = () => (!state.trail.seen && opensOn(2)) || (R.boss.quiet && !onRoad() && (cleared(state.trail.at) || !!R.boss.rests[state.trail.at]) && state.trail.seen < R.boss.since);
// A picture of a place for a page, kept for ten minutes.
const picMemo = {}; const stopPic = id => { const k = [id, townLv(id), Math.floor(Date.now()/6e5)].join(); return `<img class="stoppic" alt="" src="${picMemo[k] = picMemo[k] || Camp.view(id, 268).toDataURL()}">`; };
