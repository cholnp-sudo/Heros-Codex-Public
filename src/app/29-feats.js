/* ============ Feats of strength ============ */
// Something truly impressive, done once, earns a one of a kind item. A chest drops into the camp and waits there until you tap it. The item then stays in the tent, with the day the feat was done.
// Everything is worked out from the log in featDates(), so what you did before this existed counts too. FEATS.md holds the ideas for more: a new feat needs a line in FEATS, its day in featDates() and a drawing in 55-feat-items.
// Shields and rest days make a run wait: they never end it and never count for it. Before you earn one you see its dark shape, exactly what to do for it (how) and how far you are.
// rank: 1 uncommon (weeks), 2 rare (a month or three), 3 exquisite (a season), 4 legendary (half a year or more), 5 artifact (a year or longer). Their colours are in 06.
const FEAT = { perfect:7, best:2, known:14, away:7, skill:12, days:100, bosses:25, weeks:10, level:30,   // known: days with something done before a best day can be doubled
  busy:10, after:3, fast:3, banners:3, summer:10, gold:33, streak:60, gone:14, back:30, lost:21, climb:3, climbFrom:4, row:10, peaks:3, friends:3, trips:50, oaths:50, laurel:10, many:5, manyLv:10, hours:50, active:200, craft:100, learn:100, kin:50, cook:33, quests:1000, newYears:2, same:365, year:365, goodWeeks:40 };   // climbFrom: weeks with something done before beating your best one counts
const RANKS = ['', 'Uncommon', 'Rare', 'Exquisite', 'Legendary', 'Artifact'];
const FEATS = [
  { id:'card', rank:1, name:'The Laughing Card', title:'Wild Card', feat:'Doubled your best day ever', how:`Earn twice as much XP in one day as on your best day so far. It counts once you have ${FEAT.known} days behind you.`, story:'It was not in the deck when you sat down. It turned up on the day you doubled everything, and it has been laughing since.' },
  { id:'goggles', rank:1, name:'The Homemade Mask', title:'Local Hero', feat:`${FEAT.busy} quests in one day`, how:`Finish ${FEAT.busy} quests in one day.`, story:'Sewn at the kitchen table by lamplight, and a little crooked over one eye. Nobody asked who was under it. They only saw how much got done.' },
  { id:'giraffe', rank:1, name:'The Quiet Giraffe', title:'the Undaunted', feat:`${FEAT.after} perfect days, right after a day with nothing done`, how:`After a day with nothing done, have ${FEAT.after} perfect days in a row. A perfect day is every daily quest finished.`, story:'It put its head through the trees the morning after a bad day, looked at you for a while, and went on eating leaves.' },
  { id:'hook', rank:1, name:'The Grappling Hook', title:'First Over the Wall', feat:`Beat a boss within ${FEAT.fast} days`, how:`Beat a boss by the third day of its fight.`, story:'One throw and it holds. The boss was still unpacking when you came over the wall.' },
  { id:'roast', rank:1, name:'The Perfect Roast', title:'Roast Master', feat:`${FEAT.perfect} perfect days in a row`, how:`Have ${FEAT.perfect} perfect days in a row. A perfect day is every daily quest finished.`, story:'Turned by hand over a low fire, night after night, and lifted off at exactly the right moment. Nobody has ever managed it by accident.' },
  { id:'mask', rank:1, name:'The Stormwalker’s Mask', title:'Stormwalker', feat:'Came back after a week away, then earned a gold week', how:`Come back after ${FEAT.away} days or more away, then earn a gold week.`, story:'The one who wore it left by the front gate and came home over the mountain, in the rain, by a way nobody else knew.' },
  { id:'banners', rank:1, name:'The Three Banners', title:'Head of All Houses', feat:`${FEAT.banners} gold weeks in a row`, how:`Earn ${FEAT.banners} gold weeks in a row.`, story:'Three houses that never agreed on anything. They still argue about whose banner hangs in the middle.' },
  { id:'flamingo', rank:1, name:'The Pink Flamingo', title:'Sunchaser', feat:`${FEAT.summer} gold days between June and August`, how:`Earn ${FEAT.summer} gold days in one summer, between June and August.`, story:'It was standing by the fire one hot morning, on one leg, as if it had always lived here. Nobody has had the heart to ask.' },

  { id:'armband', rank:2, name:'The Painter’s Armband', title:'First on the Road', feat:`${FEAT.gold} gold days`, how:`Earn ${FEAT.gold} gold days. They don’t have to be in a row.`, story:'A strip of dark cloth that everyone who set out before you wore. They knew the road was long, and they left it easier to follow.' },
  { id:'katana', rank:2, name:'The Patient Blade', title:'the Patient', feat:`One quest on a ${FEAT.streak}-day streak`, how:`Keep any one quest on a streak for ${FEAT.streak} days.`, story:'It leaves its sheath without a sound, and only when the moment is exactly right. It waited sixty days for this one.' },
  { id:'candle', rank:2, name:'The Stubborn Flame', title:'the Rekindled', feat:`Came back after two weeks away, then a quest ${FEAT.back} days in a row`, how:`Come back after two weeks or more away, then finish a quest ${FEAT.back} days in a row.`, story:'Blow it out and it comes back. Blow it out again and it comes back brighter.' },
  { id:'serpent', rank:2, name:'The Coiled Ring', title:'Ever Upward', feat:`Beat your best week ever, ${FEAT.climb} weeks in a row`, how:`Beat your best week ever by XP, ${FEAT.climb} weeks in a row. It counts once you have ${FEAT.climbFrom} weeks behind you.`, story:'A small green snake with a high opinion of itself. Every week you outgrew the last one, it grew along with you.' },
  { id:'horns', rank:2, name:'The Horned Helm', title:'Voice of the Peaks', feat:`Beat ${FEAT.peaks} bosses of the Thunder Peaks`, how:`Beat ${FEAT.peaks} bosses in the Thunder Peaks.`, story:'Iron, ram’s horn, and a dent from something very large. Up in the peaks, the storms now knock before they come in.' },
  { id:'duskhelm', rank:2, name:'The Helm of Dusk', title:'Leader of the Pack', feat:`${FEAT.friends} companions with the highest loyalty`, how:`Have ${FEAT.friends} companions at the highest loyalty. They grow loyal on medal days, by traveling with you or helping in your party.`, story:'Cracked stone, older than the camp, with one bright eye. It only ever fits someone who is never alone.' },
  { id:'bread', rank:2, name:'The Battle Bread', title:'Breadwinner', feat:`${FEAT.cook} quests in the kitchen`, how:`Finish ${FEAT.cook} quests about cooking or meals.`, story:'Crisp, golden and alarmingly well balanced. In the right hands it is lunch.' },
  { id:'key', rank:2, name:'The Key to Everywhere', title:'Walker of Nine Lands', feat:'Found all nine places on the trail', how:`Find all nine places on the trail. The ones the camp passes through count too.`, story:'Nobody has ever found the door it belongs to. You have tried it on everything, including a cow.' },
  { id:'teacup', rank:2, name:'The Good Teacup', title:'Keeper of the Kettle', feat:`${FEAT.kin} quests for friends or family`, how:`Finish ${FEAT.kin} quests with friends or family, or any quest in your Connection skill.`, story:'It only comes out for company. Fifty times somebody sat down across from you, and the tea went cold because you were talking.' },
  { id:'prism', rank:2, name:'The Riddle Stone', title:'Teller of Tales', feat:'Finished every story', how:`Finish every story, with either ending.`, story:'It has more sides than you can count, and it whispers when you aren’t listening. You carried it through every story before it let you in.' },

  { id:'marshmallow', rank:3, name:'The Last Marshmallow', title:'Last by the Fire', feat:`A quest on ${FEAT.days} days in a row`, how:`Finish at least one quest on ${FEAT.days} days in a row.`, story:'Every long journey has a fire at the start of it. You came back to this one a hundred times, and saved the last one for today.' },
  { id:'halo', rank:3, name:'The Broken Halo', title:'Feller of Giants', feat:`Beat ${FEAT.row} bosses in a row`, how:`Beat ${FEAT.row} bosses in a row. A boss you never fought doesn’t count against you.`, story:'Nobody knows who broke it, or why the pieces still shine. Ten giants each carried a shard. Now the circle closes.' },
  { id:'staff', rank:3, name:'The Moonlit Staff', title:'Moonsworn', feat:`Kept ${FEAT.oaths} morning oaths`, how:`Keep ${FEAT.oaths} morning oaths.`, story:'An old branch with a crescent of silver at the tip. It only lights for people who do what they said they would.' },
  { id:'laurel', rank:3, name:'The Victor’s Laurel', title:'the Laureled', feat:`${FEAT.laurel} gold weeks`, how:`Earn ${FEAT.laurel} gold weeks. They don’t have to be in a row.`, story:'Gold leaves on a red ribbon, still warm from the arena. After the tenth week they stopped looking for anyone else to give it to.' },
  { id:'starcore', rank:3, name:'The Star in the Cage', title:'Lighter of Stars', feat:'Finished every constellation', how:`Finish every constellation on the star map. Every gold day lights a star.`, story:'A very small star in a cage of brass. Hold it to your ear and you can hear something enormous, about to begin.' },
  { id:'guitar', rank:3, name:'The Old Guitar', title:'Maker by Heart', feat:`${FEAT.craft} creative quests`, how:`Finish ${FEAT.craft} creative quests: music, drawing, writing, or any quest in your Creativity skill.`, story:'Scratched, retuned a thousand times, with a swallow carved on the neck. One string is always slightly flat.' },
  { id:'scroll', rank:3, name:'The Unreadable Scroll', title:'the Well-Read', feat:`${FEAT.learn} quests about reading or learning`, how:`Finish ${FEAT.learn} quests about reading, studying or learning.`, story:'Everyone who opens it sees something different, and most of them have to sit down afterwards. You read it in one go.' },
  { id:'jar', rank:3, name:'The Jar of Glowflies', title:'Expedition Captain', feat:`${FEAT.trips} expeditions brought home`, how:`Bring companions home from ${FEAT.trips} expeditions.`, story:'They lean against the glass towards wherever your companions have gone. Fifty trips, and they haven’t been wrong once.' },
  { id:'axe', rank:3, name:'The Axe That Comes Back', title:'the Comeback', feat:`Lost a streak of ${FEAT.lost} days or more, then beat it`, how:`Lose a streak of ${FEAT.lost} days or more, then build a longer one on the same quest.`, story:'Throw it as far as you like. Then hold out your hand, wait a moment, and stand well clear.' },
  { id:'hourglass', rank:3, name:'The Sunken Hourglass', title:'Timekeeper', feat:`${FEAT.hours} hours on quests counted in minutes`, how:`Spend ${FEAT.hours} hours on quests that are counted in minutes.`, story:'Found at the bottom of the sea, still running. The sand is still damp.' },

  { id:'journal', rank:4, name:'The Traveler’s Journal', title:'Old Hand', feat:`A quest on ${FEAT.active} different days`, how:`Finish at least one quest on ${FEAT.active} different days. They don’t have to be in a row.`, story:'A pressed flower, half a map, a drawing of a horse that looks more like a dog. Two hundred days, and each one left a mark.' },
  { id:'seed', rank:4, name:'The Thousandth Seed', title:'Finder of Small Things', feat:`${fmt(FEAT.quests)} quests done`, how:`Finish ${fmt(FEAT.quests)} quests. Every tick counts.`, story:'It is tiny, and it smells a bit odd. You found it under a thousand little things you could easily have walked past.' },
  { id:'slate', rank:4, name:'The Old Slate', title:'Raiser of Roofs', feat:'Built everything there is to build in the camp', how:`Build every upgrade in the camp.`, story:'Cold stone until you touch it, then a map of pale blue light. Every roof on it is one you put there.' },
  { id:'blade', rank:4, name:'The First Blade', title:'the Self-Made', feat:`Took one skill from level 1 to ${FEAT.skill}`, how:`Take any one skill to level ${FEAT.skill}.`, story:'Plain, notched and far too heavy on the first day. The notches are still there. The weight seems to have gone.' },
  { id:'manyblades', rank:4, name:'The Blade of Many Blades', title:'Blade of All Trades', feat:`${FEAT.many} skills at level ${FEAT.manyLv}`, how:`Take ${FEAT.many} different skills to level ${FEAT.manyLv}.`, story:'Five good swords went into the fire and one came out. Swing it, and you can see every one of them go past.' },
  { id:'medallion', rank:4, name:'The Humming Medallion', title:'What Monsters Fear', feat:`Beat ${FEAT.bosses} bosses`, how:`Beat ${FEAT.bosses} bosses in total.`, story:'It trembles when something large is near. After twenty-five of them it only hums, quietly, like an old friend.' },
  { id:'needle', rank:4, name:'Needle and Silver Thread', title:'Weaver of Weeks', feat:`Met every goal for ${FEAT.weeks} weeks straight`, how:`Meet every goal, daily and weekly, for ${FEAT.weeks} weeks in a row.`, story:'As long as a sword and twice as sharp. The thread was spun one day at a time, and there is not a knot in it.' },

  { id:'sword', rank:5, name:'The Sword That Waited', title:'the Long-Awaited', feat:`Reached level ${FEAT.level}`, how:`Reach level ${FEAT.level}.`, story:'Kings pulled at it. Giants pulled at it. It stayed in its stone and waited for someone who had put in the years.' },
  { id:'crown', rank:5, name:'The Paper Crown', title:'Monarch of January', feat:'A quest on New Year’s Day, two years running', how:`Finish a quest on New Year’s Day, two years running.`, story:'Thin violet paper, a little torn. Kings have offered castles for one. You got yours by turning up on the first of January, twice.' },
  { id:'spear', rank:5, name:'The Spear of Many Rings', title:'True to One Thing', feat:`The same quest, ${FEAT.same} times`, how:`Finish the same quest ${FEAT.same} times.`, story:'Each time you threw it, another was already in your hand. Three hundred and sixty-five of them, all the same, all of them yours.' },
  { id:'ring', rank:5, name:'The Long Road Ring', title:'Bearer of Four Seasons', feat:'A quest every day for a year', how:`Finish at least one quest every day for a year.`, story:'Plain gold, no stone, and heavier than it looks. You carried it through all four seasons and never once put it down.' },
  { id:'amulet', rank:5, name:'The Amulet of the First Day', title:'Here Since Day One', feat:`A year since your first quest, with ${FEAT.goodWeeks} silver or gold weeks`, how:`Reach a full year since your first quest, with ${FEAT.goodWeeks} silver or gold weeks along the way.`, story:'A red stone on a gold chain, handed to you with your very first quest. It took a whole year to begin to glow.' },
];
const featById = id => FEATS.find(f=>f.id===id);
/* ---- The title that comes with each ---- */
// Yours once the chest is open, and for good. titleDefs() in 35 adds them to the others.
const featTitle = f => 'F_'+f.id, wearing = f => state.profile.title===featTitle(f) && !!state.feats.open[f.id];
function wearTitle(f){ state.profile.title = featTitle(f); save(); }
function newFeats(){ state.feats = { won:{}, open:{} }; }   // won: feat id -> the day it was done. open: the chests you have opened
function cleanFeats(F){ for(const id in F.won) if(!featById(id) || !/^\d{4}-\d\d-\d\d$/.test(F.won[id])) delete F.won[id]; for(const id in F.open) if(!F.won[id]) delete F.open[id]; }
const chestsWaiting = () => FEATS.filter(f=>state.feats.won[f.id] && !state.feats.open[f.id]).sort((a,b)=>state.feats.won[a.id].localeCompare(state.feats.won[b.id])), featsOwned = () => FEATS.filter(f=>state.feats.won[f.id] && state.feats.open[f.id]);

/* ---- When each feat was done ---- */
// A goal is a quest done, a timed quest up to its target, or any step of a quest with steps.
const goalMet = (t, k) => { const v = (state.log[k]||{})[t.id]||0, c = cfgAt(t,k); return c.type==='timed' ? v >= (c.target||c.unit) : baseXP(c,v) > 0; };
// Every daily quest due that day, one of each group. A quest asks nothing yet on the day it is made.
function goalsOf(k){ const G = {}, Q = questsOn(k); for(let i=0;i<Q.cfg.length;i++){ const t = state.tasks[i], c = Q.cfg[i], g = c.oneOf||t.id; if(!Q.on[i] || t.created===k) continue; if(noMedal(c) || !dueBy(c,weekday(k)) || isEdit(k) && !asksOn(thatMorning(t,k), k)) continue; (G[g] = G[g]||[]).push(t); }
  Q.cfg.forEach((c,i)=>{ const t = state.tasks[i]; if(c.oneOf && G[c.oneOf] && !G[c.oneOf].includes(t) && !noMedal(c) && dueBy(c,weekday(k)) && goalMet(t,k)) G[c.oneOf].push(t); });   // any exercise meets that goal, also one made or retired that day
  return Object.values(G); }
// 'met', 'missed', or 'wait' when a shield covered a miss. A week counts when it is over, or on its Sunday once everything is done.
function weekGoals(ws, days, today){
  const L = Array.from({ length:7 }, (_,i)=>addDays(ws,i)); if(L[6]>today || !days[ws]) return ''; let any = false, wait = false;
  for(const k of L) for(const g of goalsOf(k)){ if(g.some(t=>goalMet(t,k))) any = true; else if(days[k].shielded || days[k].away) wait = true; else return k===today || L[6]===today ? '' : 'missed'; }
  for(const t of state.tasks) if(isWeekly(t,ws) && isWeekly(t,L[6]) && isActive(t,ws) && t.created!==ws && isActive(t,L[6])){ any = true; if(L.filter(k=>goalMet(t,k)).length < perWeek(cfgAt(t,L[6]))){ if(L.some(k=>days[k].away)) wait = true; else return L[6]===today ? '' : 'missed'; } }
  return wait ? 'wait' : any ? 'met' : 'missed'; }
// Quests that belong together, told by their name and the name of their skill.
const FEAT_KINDS = {
  craft: /\b(creativ\w*|music\w*|guitar|piano|violin|drums?|bass|ukulele|instruments?|sing|singing|songs?|draw|drawing|sketch\w*|paint|painting|writ(e|ing)|poems?|poetry|photo\w*|crafts?|knit\w*|crochet\w*|sew|sewing|pottery|danc(e|ing))\b/,
  learn: /\b(read|reading|books?|pages?|stud(y|ying)|learn|learning|languages?|lessons?|courses?|lectures?|homework|intellect\w*|duolingo|spanish|french|german|italian|japanese|chinese|korean|latin)\b/,
  kin: /\b(friends?|friendship|family|connection|mom|mum|dad|parents?|grand(ma|pa|parents?)|brother|sister|partner|wife|husband|girlfriend|boyfriend|kids?|children|son|daughter|date night)\b/,
  cook: /\b(cook|cooking|bak(e|ing)|meals?|recipes?|kitchen|dinner)\b/ };
const kindsOf = (c, k) => { const s = skillById(c.skill), n = `${c.name||''} ${((s.hist||[]).find(h=>k < h.until)||s).name}`.toLowerCase(); return Object.keys(FEAT_KINDS).filter(k=>FEAT_KINDS[k].test(n)); };
// lv: the first day a skill reached its level, five of them theirs, and your hero theirs, noted by compute(). sky: the day the last constellation was finished.
// Returns the days (days) and how far along each one is (far): [now, goal, what is counted, or the words to show instead].
function featDates(days, weeks, start, today, lv, sky){
  const D = {}, give = (id, k) => { if(k && !D[id]) D[id] = k; }; let perfect = 0, run = 0, best = 0, best0 = 0, active = 0, gone = 0, back = '', stitches = 0;
  let quests = 0, minutes = 0, golds = 0, summer = 0, oaths = state.vows.old, first = '', after = -1, home = false, homeRun = 0, goldWeeks = 0, goldRow = 0, goodWeeks = 0, weekXP = 0, topWeek = 0, usedWeeks = 0, climb = 0, newYears = 0;
  const T = state.tasks, byKind = { craft:0, learn:0, kin:0, cook:0 }, count = {}, hot = {}, lost = {}, bond = {};
  for(let k = start; k <= today; k = addDays(k,1)){
    const d = days[k]; if(!d) continue; const did = Object.values(d.items).some(i=>i.val>0), waits = d.shielded || d.rest || k===today;
    perfect = d.full ? perfect+1 : waits ? perfect : 0; if(perfect>=FEAT.perfect) give('roast', k);
    run = did ? run+1 : waits ? run : 0; if(run>=FEAT.days) give('marshmallow', k);
    if(active>=FEAT.known && best>=RULES.minFullDay && d.xp>=best*FEAT.best) give('card', k); if(k!==today) best0 = best = Math.max(best, d.xp); else best = Math.max(best, d.xp);
    const next = did && active && gone>=FEAT.gone; if(did){ if(active && gone>=FEAT.away && !back) back = k; gone = 0; active++; first = first || k; } else if(d.possible>0 || d.away) gone++;
    // One day.
    let done = 0; const Q = questsOn(k), kinds = Q.kinds = Q.kinds || Q.cfg.map(c=>kindsOf(c,k)); for(let j=0;j<T.length;j++){ const t = T[j], i = d.items[t.id]; if(!i) continue; if(!(i.val>0)){ if(k!==today && !i.streak){ if(hot[t.id]>=FEAT.lost) lost[t.id] = Math.max(lost[t.id]||0, hot[t.id]); hot[t.id] = 0; } continue; }
      done++; quests++; count[t.id] = (count[t.id]||0)+1; if(count[t.id]>=FEAT.same) give('spear', k); if(quests>=FEAT.quests) give('seed', k); if(unitAt(Q.cfg[j])==='min') minutes += i.qty; for(const x of kinds[j]) byKind[x]++;
      hot[t.id] = i.streak; if(i.streak>=FEAT.streak) give('katana', k); if(lost[t.id] && i.streak>lost[t.id]) give('axe', k); }
    if(done>=FEAT.busy) give('goggles', k); if(minutes>=FEAT.hours*60) give('hourglass', k); if(active>=FEAT.active) give('journal', k); if(run>=FEAT.year) give('ring', k);
    if(byKind.craft>=FEAT.craft) give('guitar', k); if(byKind.learn>=FEAT.learn) give('scroll', k); if(byKind.kin>=FEAT.kin) give('teacup', k); if(byKind.cook>=FEAT.cook) give('bread', k);
    if(vowKept(k, state.log[k]) && ++oaths>=FEAT.oaths) give('staff', k);
    if(d.medal==='gold' && ++golds>=FEAT.gold) give('armband', k); if(!'678'.includes(+k.slice(5,7))) summer = 0; else if(d.medal==='gold' && ++summer>=FEAT.summer) give('flamingo', k);
    // Coming back: a day with something due and nothing done, then what follows it. Two weeks away, then a run of days.
    if(!did && !waits && d.possible>0 && active) after = 0; else if(d.full){ if(after>=0 && ++after>=FEAT.after) give('giraffe', k); } else if(!waits) after = -1;
    if(next){ home = true; homeRun = 0; } if(home){ homeRun = did ? homeRun+1 : waits ? homeRun : 0; if(homeRun>=FEAT.back) give('candle', k); }
    if(k.slice(5)==='01-01' && (did || k!==today)) newYears = did ? newYears+1 : 0; if(newYears>=FEAT.newYears) give('crown', k);
    if(d.grew && k!==today){ for(const id in d.grew) bond[id] = (bond[id]||0)+d.grew[id]; if(Object.values(bond).filter(n=>n>=LOYALTY[LOYALTY.length-1][0]).length>=FEAT.friends) give('duskhelm', k); }
    weekXP += d.xp;
    if(weekday(k)===0){ const ws = weekStart(k); if(back && ws>=weekStart(back) && (weeks[ws]||{}).medal==='gold') give('mask', k);
      const g = weekGoals(ws, days, today); stitches = g==='met' ? stitches+1 : g==='missed' ? 0 : stitches; if(stitches>=FEAT.weeks) give('needle', k);
      const m = (weeks[ws]||{}).medal; if(m==='gold'){ if(++goldWeeks>=FEAT.laurel) give('laurel', k); if(++goldRow>=FEAT.banners) give('banners', k); } else goldRow = 0; if(m==='gold' || m==='silver') goodWeeks++;
      if(usedWeeks>=FEAT.climbFrom && weekXP>topWeek){ if(++climb>=FEAT.climb) give('serpent', k); } else climb = 0; if(weekXP) usedWeeks++; topWeek = Math.max(topWeek, weekXP); weekXP = 0; }
    if(first && goodWeeks>=FEAT.goodWeeks && k>=addDays(first,FEAT.year)) give('amulet', k); }
  give('blade', lv.skill); give('sword', lv.char); give('medallion', Object.values(state.boss.weeks).map(w=>w.won).filter(Boolean).sort()[FEAT.bosses-1]);
  if(state.vows.old>=FEAT.oaths) give('staff', today); give('manyblades', lv.many); give('starcore', sky);
  // Things that are kept with the day they happened.
  const last = L => L.length ? L.sort()[L.length-1] : '', real = k => k && k>=start && k<=today ? k : today, W = state.boss.weeks; let row = 0, peaks = 0;
  for(const k of Object.keys(W).sort()){ const w = W[k]; if(w.won){ if(w.won<=addDays(w.at,FEAT.fast-1)) give('hook', real(w.won)); if(++row>=FEAT.row) give('halo', real(w.won)); if(bossById(w.id).place==='peaks' && ++peaks>=FEAT.peaks) give('horns', real(w.won)); }
    else if(fightEnd(k)<today){ const h = bossHits(k, w, days).sum; if(h && h<w.hp) row = 0; } }   // a boss you never fought doesn't break the run
  if(STOPS.every(p=>state.trail.found[p.id])) give('key', real(last(Object.values(state.trail.found)))); if(state.camp.built.length>=CAMP_TOTAL) give('slate', real(last(state.camp.built.map(b=>b.k))));
  if(TALES.every(t=>t.ends.some(e=>state.tales.done[e.id]))) give('prism', real(last(TALES.map(t=>t.ends.map(e=>state.tales.done[e.id]).filter(Boolean).sort()[0])))); if(state.trips.done>=FEAT.trips) give('jar', today);
  // How far along each feat is right now. Nothing for the ones that wait for you to come back from somewhere.
  const now = days[today] || { items:{}, xp:0 }, top = L => Math.max(0, ...L), axe = Object.keys(lost).map(id=>[hot[id]||0, lost[id]+1]).sort((a,b)=>b[0]/b[1]-a[0]/a[1])[0], since = first ? Math.round((parseKey(today)-parseKey(first))/864e5) : 0, need = L => Array.from({ length:L-1 }, (_,i)=>daysForLevel(i+1)).reduce((a,b)=>a+b,0), levels = (u, L) => [u, need(L), `Level ${levelFromDays(u).level} of ${L}`];
  const far = { roast:[perfect, FEAT.perfect, 'days'], card: active<FEAT.known ? [active, FEAT.known, 'days until it counts'] : [now.xp, Math.max(best0, RULES.minFullDay)*FEAT.best, 'XP today'], goggles:[Object.values(now.items).filter(i=>i.val>0).length, FEAT.busy, 'quests today'], giraffe:[Math.max(0,after), FEAT.after, 'days'], banners:[goldRow, FEAT.banners, 'weeks'], flamingo:[summer, FEAT.summer, 'gold days this summer'],
    armband:[golds, FEAT.gold, 'gold days'], katana:[top(Object.values(hot)), FEAT.streak, 'days'], candle: home ? [homeRun, FEAT.back, 'days'] : null, serpent: usedWeeks<FEAT.climbFrom ? [usedWeeks, FEAT.climbFrom, 'weeks until it counts'] : [climb, FEAT.climb, 'weeks'], horns:[peaks, FEAT.peaks, 'bosses'], duskhelm:[Object.values(bond).filter(n=>n>=LOYALTY[LOYALTY.length-1][0]).length, FEAT.friends, 'companions'], bread:[byKind.cook, FEAT.cook, 'quests'], key:[Object.keys(state.trail.found).length, STOPS.length, 'places'], teacup:[byKind.kin, FEAT.kin, 'quests'], prism:[TALES.filter(t=>t.ends.some(e=>state.tales.done[e.id])).length, TALES.length, 'stories'],
    marshmallow:[run, FEAT.days, 'days'], halo:[row, FEAT.row, 'bosses'], staff:[oaths, FEAT.oaths, 'oaths'], laurel:[goldWeeks, FEAT.laurel, 'gold weeks'], starcore:[Math.min(lv.stars, SKY_TOTAL), SKY_TOTAL, 'stars'], guitar:[byKind.craft, FEAT.craft, 'quests'], scroll:[byKind.learn, FEAT.learn, 'quests'], jar:[state.trips.done, FEAT.trips, 'expeditions'], axe: axe ? [...axe, 'days'] : null, hourglass:[Math.floor(minutes/60), FEAT.hours, 'hours'],
    journal:[active, FEAT.active, 'days'], seed:[quests, FEAT.quests, 'quests'], slate:[state.camp.built.length, CAMP_TOTAL, 'upgrades'], blade:levels(top(lv.skills), FEAT.skill), manyblades:[lv.skills.filter(u=>levelFromDays(u).level>=FEAT.manyLv).length, FEAT.many, 'skills'], medallion:[Object.values(W).filter(w=>w.won).length, FEAT.bosses, 'bosses'], needle:[stitches, FEAT.weeks, 'weeks'],
    sword:levels(lv.hero, FEAT.level), crown:[newYears, FEAT.newYears, 'New Year’s Days'], spear:[top(Object.values(count)), FEAT.same, 'times'], ring:[run, FEAT.year, 'days'], amulet: since/FEAT.year<goodWeeks/FEAT.goodWeeks ? [since, FEAT.year, 'days'] : [goodWeeks, FEAT.goodWeeks, 'silver or gold weeks'] };
  return { dates:D, far, back }; }

/* ---- A chest lands ---- */
let falling = 0;   // chests that have been earned but not seen landing yet
// Keeps every new feat for good, even if a quest is un-ticked later. True when a chest came down.
function claimFeats(){
  const N = FEATS.filter(f=>R.feats[f.id] && !state.feats.won[f.id]); if(!N.length) return false;
  for(const f of N) state.feats.won[f.id] = R.feats[f.id]; falling += N.length; storeQuietly(); if(view==='today' || view==='trophies') render(); else dropChests();
  toast(N.length>1 ? `${N.length} chests have landed` : 'A chest has landed', N.length>1 ? 'They are waiting in your camp.' : 'It is waiting in your camp.', 'trophy'); return true; }
function dropChests(){ if(!falling || view!=='today') return; if(celebOpen){ afterCeleb.push(dropChests); return; } falling = 0; Camp.drop(); }

/* ---- Opening it ---- */
const CHEST_W = 108, CHEST_H = 122;
function openChest(){
  const f = chestsWaiting()[0]; if(!f || celebOpen) return; closeSheet(); celebOpen = true;
  const el = document.createElement('div'); el.className = 'celebrate k-feat rar'+f.rank; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','A chest'); el.tabIndex = -1; holdPage(el);
  el.innerHTML = `<div class="flash"></div><div class="box"><div class="kicker">Feat of strength</div><div class="stage"><div class="rays"></div><canvas width="${CHEST_W}" height="${CHEST_H}" aria-hidden="true"></canvas></div>
    <div class="closed">Tap the chest</div><div class="tail"><div class="rarity">${RANKS[f.rank]}</div><div class="what">${esc(f.name)}</div><div class="featdid">${esc(f.feat)}</div><div class="featday">${esc(featDay(f.id))}</div><p class="petdesc">${esc(f.story)}</p><div class="newtitle"><span>New title<b>${esc(f.title)}</b></span><button type="button" class="btn">Wear it</button></div><div class="tap">Tap to continue</div></div></div>`;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), shut = picOf('feat-bigchest'), wide = picOf('feat-bigopen'), item = picOf('feat-'+f.id), cx = CHEST_W/2, base = CHEST_H-16, born = performance.now(), motes = Array.from({ length:16 }, (_,i)=>[(i*37%97)/97, (i*53%89)/89, 1+i%3]);
  let step = 0, at = born, timer = 0;   // 0 waiting, 1 shaking, 2 open
  const put = (p, x, y, z=1) => g.drawImage(p.c, 0, 0, p.w, p.h, Math.round(x-p.w*z/2), Math.round(y-p.h*z), Math.round(p.w*z), Math.round(p.h*z));
  const draw = t => { const q = (t-at)/1000, still = STILL.matches; g.imageSmoothingEnabled = false; g.clearRect(0,0,CHEST_W,CHEST_H);
    if(step<2){ const k = step ? Math.min(1,q/SHAKE) : 0, fall = still ? 1 : Math.min(1,(t-born)/300), hop = step ? -Math.abs(Math.sin(q*(14+k*16)))*k*4 : 0, dx = step ? Math.round(Math.sin(q*(40+k*30))*(1+k*2.4)) : 0;
      Scenery.glowing(g, cx, base-20, 31+k*5+(still?0:Math.sin(t/400)*2), [120,190,255], .2+k*.35); g.globalAlpha = .45; g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx, base, 26, 4, 0, 0, 6.3); g.fill(); g.globalAlpha = 1;
      put(shut, cx+dx, base-(1-fall*fall)*70+hop); if(k>.25){ g.globalAlpha = k; g.fillStyle = '#fff6c8'; g.fillRect(cx-21+dx, base-21+hop, 42, 1+Math.round(k*2)); g.globalAlpha = 1; } }
    else { const up = still ? 1 : 1-(1-Math.min(1,q/.95))**3, sink = still ? 1 : Math.max(0,Math.min(1,(q-.75)/.6)), z = item.h*2>70 ? 1.75 : 2, bob = still ? 0 : Math.round(Math.sin(t/620)*1.5);
      const beam = (1-sink*.55)*(still ? 1 : Math.min(1,q*5)); g.globalAlpha = .2*beam; for(let y=0;y<base-22;y++){ const v = y/(base-22), a = Math.sin(Math.min(1,v*1.7)*1.57)*(1-sink*v); for(let i=0;i<4;i++){ const w = (20-i*4)+(1-v)*(30-i*5); g.fillStyle = `rgba(255,228,140,${(a*.7).toFixed(2)})`; g.fillRect(Math.round(cx-w), y, Math.round(w*2), 1); } } g.globalAlpha = 1;   // light that fades towards the top
      if(sink<1){ g.globalAlpha = 1-sink; put(wide, cx, base+sink*26); g.globalAlpha = 1; } Scenery.glowing(g, cx, 52, 48, [255,214,130], .4*up);
      put(item, cx, (base-24)+(56+item.h*z/2-(base-24))*up+(up===1?bob:0), .4+(z-.4)*up);
      if(!still) for(const [a,b,v] of motes){ const y = (1-((t/1000*v*.09+b)%1))*CHEST_H; g.globalAlpha = .75*Math.sin(y/CHEST_H*3.14); g.fillStyle = v>2 ? '#fff6d0' : '#ffd76a'; g.fillRect(Math.round(8+a*(CHEST_W-16)+Math.sin(t/700+b*9)*3), Math.round(y), 1, 1); } g.globalAlpha = 1; } };
  const loop = t => { if(!el.isConnected) return; draw(t); if(!STILL.matches) requestAnimationFrame(loop); };
  const mid = () => { const r = cv.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height*.6]; };
  const reveal = () => { if(step===2) return; step = 2; at = performance.now(); clearTimeout(timer); state.feats.open[f.id] = 1; storeQuietly(); el.classList.add('open'); el.setAttribute('aria-label', f.name); const [x,y] = mid(); sfx('treasure'); Fx.burst(x, y, ['#ffe9a0','#f2cd78','#9fe0ff','#ffffff'], 70, 520); setTimeout(()=>{ if(el.isConnected) Fx.burst(x, y-90, GOLD_SPARKS, 34, 300); }, 620); if(f.rank>3 && !STILL.matches) for(let i=1;i<(f.rank>4?10:6);i++) setTimeout(()=>{ if(el.isConnected) Fx.burst(innerWidth*(.12+.76*((i*41)%97)/97), innerHeight*(.14+.3*((i*29)%53)/53), GOLD_SPARKS, 40, 420); }, 620+i*260); if(STILL.matches) draw(at); };
  const tap = () => { const now = performance.now(); if(step===2){ if(now-at < 700) return; el.remove(); render(); nextCelebration(); if(!celebOpen && chestsWaiting().length) openChest(); return; } if(step===1 || STILL.matches) return reveal(); if(now-born < 250) return; step = 1; at = now; el.classList.add('shaking'); sfx('rattle'); timer = setTimeout(reveal, SHAKE*1000); };
  const wear = el.querySelector('.newtitle button'); wear.addEventListener('keydown', e=>{ if(e.key!=='Escape') e.stopPropagation(); });
  wear.addEventListener('click', e=>{ e.stopPropagation(); if(step!==2) return; wearTitle(f); sfx('check'); wear.outerHTML = '<em>You wear it now</em>'; el.focus({ preventScroll:true }); });
  el.addEventListener('click', tap); el.addEventListener('keydown', e=>{ if(['Enter','Escape',' '].includes(e.key)){ e.preventDefault(); if(e.key==='Escape' && !step){ el.remove(); nextCelebration(); } else tap(); } });
  document.body.appendChild(el); el.focus({ preventScroll:true }); draw(born); requestAnimationFrame(loop); if(!STILL.matches) setTimeout(()=>sfx('thump'), 260);
}
const SHAKE = 1.35;
// One item as a small canvas of its own.
function picOf(id){ const A = ITEMS({ id }), X = A.px.map(p=>p[0]), Y = A.px.map(p=>p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), c = document.createElement('canvas'); c.width = Math.max(...X)-x0+1; c.height = Math.max(...Y)-y0+1; const q = c.getContext('2d'); for(const [x,y,k] of A.px){ q.fillStyle = Scenery.css(k); q.fillRect(x-x0,y-y0,1,1); } return { c, w:c.width, h:c.height }; }

/* ---- The trophy haul in the tent ---- */
const featDay = id => { const k = state.feats.won[id]; return `${niceDate(k)}, ${parseKey(k).getFullYear()}`; };
// Before you earn it, it stands in the dark: the same drawing, dim and nearly without colour.
const inDark = k => { const g = k[0]*.3+k[1]*.59+k[2]*.11; return k.slice(0,3).map((v,i)=>Math.round((g*.7+v*.3)*.3+[20,17,20][i])); };
// Finished pictures are kept: there are many of them on one page.
const featPics = {}, featArt = (id, width, dark) => { const key = id+width+(dark?'d':''); if(featPics[key]) return featPics[key]; const A = ITEMS({ id:'feat-'+id }); return featPics[key] = artSVG(dark ? { px:A.px.map(([x,y,k])=>[x,y,inDark(k)]) } : A, width); };
function featsHTML(){
  const own = new Set(featsOwned().map(f=>f.id)), n = chestsWaiting().length, got = FEATS.filter(f=>own.has(f.id)).sort((a,b)=>state.feats.won[b.id].localeCompare(state.feats.won[a.id]));
  return `<div class="rule">Feats of strength · ${own.size}/${FEATS.length}</div>${n ? `<button class="vow chestbar" data-act="feat-open">${findArt({ id:'feat-chest' }, 44)}<span class="vm"><b>${n>1 ? n+' chests are' : 'A chest is'} waiting</b><small>From ${n>1 ? 'your feats' : 'a feat'} of strength</small></span><em>Open${svg('right')}</em></button>` : ''}
  ${got.length ? `<div class="haul newest">${got.slice(0,3).map(f=>`<button type="button" class="got rar${f.rank}" data-act="feat" data-id="${f.id}">${featArt(f.id, 88)}<b>${f.name}</b><small>${RANKS[f.rank]}</small></button>`).join('')}</div>` : ''}
  <div class="folds">${foldHTML('all-feats', 'trophy', 'All feats', '', ()=>`${got.length>3 ? `<div class="haul">${got.map(f=>`<button type="button" class="got rar${f.rank}" data-act="feat" data-id="${f.id}">${featArt(f.id, 88)}<b>${f.name}</b><small>${RANKS[f.rank]} · ${featShort(f.id)}</small></button>`).join('')}</div>` : ''}
  ${got.length<FEATS.length ? `<p class="hint toearn">Still to earn</p>${RANKS.map((name,k)=>{ const L = FEATS.filter(f=>f.rank===k), left = L.filter(f=>!own.has(f.id)); return left.length ? foldHTML('feat-'+k, 'trophy', `<span class="rarity rar${k}">${name}</span>`, `${L.length-left.length} of ${L.length}`, ()=>`<div class="shades"><div class="rar${k}">${left.map(f=>`<button type="button" data-act="feat" data-id="${f.id}" aria-label="${f.name}, ${name}, not earned yet">${featArt(f.id, 56, true)}<i style="--far:${Math.round(farOf(f.id).part*100)}%"></i></button>`).join('')}</div></div>`) : ''; }).join('')}` : ''}`)}</div>`; }
// How far along a feat is, for its bar: part from 0 to 1, and the words. No words means there is nothing to count yet.
function farOf(id){
  if(state.feats.won[id]) return { part:1, text:'Done' };
  let q = R.far[id]; const X = R.boss, w = X.def && state.boss.weeks[X.wk];
  if(id==='hook' && w && !X.open && !X.dead && R.today<=addDays(w.at,FEAT.fast-1)) q = [Math.min(X.dmg, X.hp), X.hp, `damage to ${X.def.name}`];
  if(id==='mask' && R.backFrom){ const r = weekNow().ratio; q = [Math.min(r, RULES.medals.gold), RULES.medals.gold, `${Math.round(r*100)}% this week, gold at ${Math.round(RULES.medals.gold*100)}%`]; }
  if(!q) return { part:0, text:'' }; const [n, goal, what] = q, own = /\d/.test(what) && id!=='hook'; return { part:Math.max(0, Math.min(1, n/goal)), text: own ? what : `${fmt(n)} of ${fmt(goal)} ${what}` }; }
const FAR_WAIT = { hook:'Starts with your next boss.', mask:'Starts when you come back.', candle:'Starts when you come back.', axe:'Starts when you begin again.' };
const featShort = id => { const d = parseKey(state.feats.won[id]); return `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };
function featSheet(id){
  const f = featById(id); if(!f) return; if(!state.feats.won[id] || !state.feats.open[id]) return shadeSheet(f); const now = onDisplay(), at = SLOTS.find(q=>now[q.id] && now[q.id].id==='feat-'+id), free = SLOTS.find(q=>!now[q.id] && fitsSlot(q,'feat-'+id)) || SLOTS.find(q=>fitsSlot(q,'feat-'+id));
  openSheet(`<div class="label rarity rar${f.rank}">${RANKS[f.rank]}</div><h2 class="rarity rar${f.rank}">${f.name}</h2><div class="featbig rar${f.rank}">${featArt(id, 224)}</div><div class="worth"><span class="label">The feat</span><b>${f.feat}</b></div><div class="worth"><span class="label">Done on</span><b>${featDay(id)}</b></div><div class="worth"><span class="label">${wearing(f) ? 'Title you wear' : 'Title'}</span><b>${f.title}</b></div>
    <p style="margin:0">${f.story}</p>${at ? `<p class="hint" style="margin:0">On show in your tent: ${at.name.toLowerCase()}.</p>` : ''}<button class="btn block" id="f-show">${at ? 'Move it' : 'Put it on show'}</button>${wearing(f) ? '' : '<button class="btn block" id="f-wear">Wear the title</button>'}<button class="btn primary block" id="f-cancel">Done</button>`, root=>{
    const wear = root.querySelector('#f-wear'); if(wear) wear.onclick = ()=>{ wearTitle(f); render(); featSheet(id); };
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-show').onclick = ()=>{ if(at) displaySheet(at.id); else putOnShow(free.id, 'feat-'+id); }; }); }
// A feat you have not done yet: its dark shape, what to do for it, and how far you are.
function shadeSheet(f){
  const chest = !!state.feats.won[f.id], q = farOf(f.id);
  openSheet(`<div class="label rarity rar${f.rank}">${RANKS[f.rank]}</div><h2 class="rarity rar${f.rank}">${f.name}</h2><div class="featbig shade rar${f.rank}">${featArt(f.id, 224, true)}</div>
    <div class="field"><div class="label">How to earn it</div><p style="margin:0;font-size:17px">${f.how}</p></div><div class="worth"><span class="label">Comes with the title</span><b>${f.title}</b></div>
    ${chest ? '<p class="hint" style="margin:0">You have done it. The chest is waiting in your camp.</p>' : q.text ? `<div class="field farbar rar${f.rank}"><div class="worth"><span class="label">So far</span><b class="num">${esc(q.text)}</b></div>${bar('feat-'+f.id, q.part*100)}</div>` : `<p class="hint" style="margin:0">${FAR_WAIT[f.id]||''}</p>`}
    ${chest ? '<button class="btn gold block" data-act="feat-open">Open the chest</button>' : ''}<button class="btn primary block" id="f-cancel">Close</button>`, root=>{ settleBars(); root.querySelector('#f-cancel').onclick = closeSheet; }); }
