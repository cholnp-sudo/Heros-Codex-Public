/* ============ Engine ============ */
// What compute() has worked out already while it goes through the days: a quest as it was at the time, its XP, and each fight. Nothing in the save changes these during one run. Empty in between.
let CALC = null;
// Levels are measured in "full days": a day where every daily quest for that skill, ability or
// character is done (weekly quests count as often as you plan to do them each week). Days per level: 4, 6, 10, 13, 16, 19, 21, 23, ...
function daysForLevel(L){ return L<=1 ? 4 : L===2 ? 6 : L<=6 ? 10 + 3*(L-3) : 21 + 2*(L-7); }
function levelFromDays(u){ let lvl = 1, start = 0; while(u >= start + daysForLevel(lvl) - 1e-9){ start += daysForLevel(lvl); lvl++; } return { level:lvl, start, span:daysForLevel(lvl) }; }
// Shown in XP: progress into the level and what the level needs, at today's full-day value.
function levelView(units, pot, total){ const L = levelFromDays(units); return { level:L.level, into:Math.round((units-L.start)*pot), need:Math.max(1, Math.round(L.span*pot)), total, units }; }
// XP in one full day for the quests matching pred, as they stood on day k. Exercise counts once.
// Quests on chosen days count as an average over the week, so light days don't level you faster than busy ones.
// A quest done on one of its off days counts in full that day (not when plain, which is for showing levels).
const countsOn = (t, k) => isActive(t,k) && !isSide(t,k) && !(t.created && t.created >= k && k !== state.created && t.created !== '2000-01-01');   // new quests count from the next day
// key: a name for pred, so the same sum is made once for each stretch of days.
function fullDay(k, pred, plain, key){
  const Q = questsOn(k), e = state.log[k] || {}; plain = plain || !Q.picked.some(c=>e[c.id]>0 && !c.days.includes(weekday(k)));
  if(!key || !plain) return fullOf(Q.counted, k, pred, plain) || RULES.minFullDay;
  let v = Q.full.get(key); if(v===undefined) Q.full.set(key, v = fullOf(Q.counted, k, pred, true) || RULES.minFullDay); return v; }
function fullOf(L, k, pred, plain){
  let p = 0; const g = {}, e = state.log[k] || {}, wd = weekday(k);
  for(const tc of L){
    if(!pred(tc)) continue;
    const v = possibleXP(tc);
    if(isWeekly(tc)){ p += v*perWeek(tc)/7; continue; }
    const D = tc.days, all = !D || (!plain && e[tc.id]>0 && !D.includes(wd));
    if(tc.oneOf){ const a = g[tc.oneOf] = g[tc.oneOf] || [0,0,0,0,0,0,0]; for(let d=0;d<7;d++) if(all || D.includes(d)) a[d] = Math.max(a[d], v); }
    else p += all ? v : v*D.length/7;
  }
  for(const x in g) p += g[x].reduce((a,b)=>a+b,0)/7;
  return p;
}
const inFullDay = c => possibleXP(c)*(isWeekly(c) ? perWeek(c) : c.days ? c.days.length : 7)/7;   // what a quest adds to a full day
function levelInfo(xp){ return levelView(xp / RULES.minFullDay, RULES.minFullDay, xp); }
function multFor(streak){ if(streak>=RULES.streakLong.days) return 1+RULES.streakLong.bonus; if(streak>=RULES.streakShort.days) return 1+RULES.streakShort.bonus; return 1; }
function tierFor(t, val){ let hit = null; for(const tr of t.tiers) if(val >= tr.amt && (!hit || tr.amt > hit.amt)) hit = tr; return hit; }
function baseXP(t, val){ if(!val) return 0; if(t.type==='once') return t.xp; if(t.type==='tiers'){ const tr = tierFor(t,val); return tr ? tr.xp : 0; } return Math.floor(val/t.unit)*t.xp; }
function possibleXP(t){ if(!CALC) return possibleOf(t); let v = CALC.xp.get(t); if(v===undefined) CALC.xp.set(t, v = possibleOf(t)); return v; }
function possibleOf(t){ if(t.type==='once') return t.xp; if(t.type==='tiers') return Math.max(0, ...t.tiers.map(x=>x.xp)); return Math.floor((t.target||t.unit)/t.unit)*t.xp; }
const unitAt = c => c.u !== undefined ? c.u : unitOf(c);   // for a quest as it was on some day
function unitOf(t){ return t.type==='timed' ? 'min' : t.type==='tiers' ? t.unit : t.log && t.logUnit ? t.logUnit : null; }
const fmtQ = n => comma(Math.round(n*10)/10);
const loggedAmt = (k, id) => ((state.amounts||{})[k]||{})[id] || 0;   // extra amount logged on a checkbox quest, for the Tome only
function tierLabel(t, amt){
  const named = (t.tiers||[]).find(x=>x.amt===amt && x.name); if(named) return named.name;
  if(t.unit==='min'){ if(amt<60) return `${amt} min`; if(amt%30) return fmtMin(amt); const h = amt/60; return h===1 ? '1 hour' : Number.isInteger(h) ? `${h} hours` : `${Math.floor(h)}\u00bd hours`; }
  return `${fmtQ(amt)} ${t.unit}`;
}
function qtyText(u, n){ return u==='min' ? fmtMin(Math.round(n)) : `${fmtQ(n)} ${esc(u)}`; }
const UNIT_PRESETS = [['min','Minutes'],['pages','Pages'],['reps','Reps'],['miles','Miles'],['km','Kilometers'],['sets','Sets']];
const unitTitle = u => u==='min' ? 'Time trained' : (UNIT_PRESETS.find(x=>x[0]===u)||[])[1] || (u.charAt(0).toUpperCase()+u.slice(1));
const abilityOf = (sid, k, am) => { const s = state.skills.find(s=>s.id===sid); if(k && s && s.hist) for(const h of s.hist) if(k < h.until || am && k===h.until && !h.done) return h.ability; return (s||{}).ability || (state.goneSkills||{})[sid] || 'WIS'; };   // with a day: what it was then. am: on the morning of it
function pastCfg(t, h){ if(!CALC) return Object.assign({}, t, h); let v = CALC.was.get(h); if(!v) CALC.was.set(h, v = Object.assign({}, t, h)); return v; }
function cfgAt(t, k){ if(t.hist) for(const h of t.hist) if(k < h.until) return pastCfg(t, h); return t; }   // the quest as it was on day k
function isActive(t, k){ return (t.created||'0000') <= k && (!t.retired || k < t.retired) && !(t.paused && t.paused.some(p=>p[0] <= k && k < p[1])); }
// The weekdays a daily quest runs on (0 is Sunday), as they stood on day k. Nothing means every day.
const daysAt = (t, k) => cfgAt(t,k).days;
const dueOn = (t, k) => dueBy(cfgAt(t,k), weekday(k)), dueBy = (c, wd) => !c.days || noMedal(c) || c.days.includes(wd);
const WEEK = [1,2,3,4,5,6,0], DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const daysLabel = D => { const L = WEEK.filter(d=>D.includes(d)), j = L.join(''); return j==='12345' ? 'Weekdays' : j==='60' ? 'Weekends' : L.map(d=>L.length===1 ? DAY_NAMES[d]+'s' : DAY_NAMES[d].slice(0,3)).join(', '); };
function nextDue(t, k){ for(let i=1;i<8;i++) if(dueOn(t, addDays(k,i))) return i===1 && k===R.today ? 'tomorrow' : DAY_NAMES[weekday(addDays(k,i))]; return ''; }
const isWeekly = (t, k) => (k ? cfgAt(t,k) : t).cadence === 'weekly';   // with a day: what it was then
const perWeek = t => Math.min(7, Math.max(1, Math.round(t.perWeek || 3)));   // how often you plan to do a weekly quest
const isSide = (t, k) => (k ? cfgAt(t,k) : t).cadence === 'side';
const sideTimes = id => { let n = 0; for(const k in state.log) if(((state.log[k]||{})[id]||0) > 0) n++; return n; };
const noMedal = (t, k) => { const c = (k ? cfgAt(t,k) : t).cadence; return c === 'weekly' || c === 'side'; };   // weekly & side quests never count toward day medals
// XP a day can count toward its medal: weekly quests never count; a group (exercise) counts once: it asks for its best quest, and any of them fills it (filled())
function dayPossible(k, skip){
  const wd = weekday(k), Q = questsOn(k); if(!skip && Q.possible[wd] !== undefined) return Q.possible[wd]; let p = 0; const g = {};
  for(let i=0;i<Q.cfg.length;i++){ const c = Q.cfg[i]; if(!Q.on[i] || noMedal(c) || !dueBy(c,wd) || skip && skip.has(state.tasks[i])) continue; if(c.oneOf) g[c.oneOf] = Math.max(g[c.oneOf]||0, possibleXP(c)); else p += possibleXP(c); }
  p += Object.values(g).reduce((a,b)=>a+b,0); if(!skip) Q.possible[wd] = p; return p;
}
// What a day asks for: the whole list up to RULES.dayCap, and from state.fair.goals on part of what goes beyond, for each medal its own (before that, nothing of it). askOf() is what gold is measured by. fair.from: the day the limit came, so days before it keep the medals and embers they had. raw: what the whole list was worth, when that is more.
const dayAfterUse = today => addDays(Object.keys(state.log||{}).reduce((a,k)=>realDay(k) && k > a && k <= addDays(today,366) ? k : a, today), 1);   // a phone whose clock is behind has used later days already. A day years ahead is a slip
function newFair(){ state.fair = { from:todayKey(), fresh:todayKey(), best:{}, pals:todayKey(), goals:Object.values(state.log||{}).some(e=>e && Object.keys(e).length) ? dayAfterUse(todayKey()) : todayKey() }; }   // fresh: since when a new quest fills the bar on its first day. best: see bestOfDay(). pals: since when the two helpers of the party grow loyal too. goals: since when long lists and new quests ask for more, and gold for RULES.goldLeast. That is the day after the update, so nobody loses the medal of that day, and at once for someone who starts today
const asksMore = k => k >= state.fair.goals && !inGap(k), weeklyXP = k => { const e = state.log[k]||{}; let n = 0; for(const t of state.tasks) if(e[t.id]>0){ const c = cfgAt(t,k); if(isWeekly(c) && !(isEdit(k) && asksOn(thatMorning(t,k), k))) n += baseXP(c, e[t.id]); } return n; };   // one that was daily this morning counts in the list
// The XP of the daily list that gold takes. More than the list is worth: gold can't be reached without weekly quests.
const goldNeed = (k, ask) => ask >= RULES.goldLeast || !asksMore(k) ? RULES.medals.gold*ask : Math.max(RULES.medals.gold*ask, RULES.medals.gold*RULES.goldLeast - Math.min(RULES.goldLeast-ask, weeklyXP(k)));
// How much of a day is done, 1 at most. A list worth less than RULES.goldLeast stays short of gold until weekly quests fill the gap.
function dayShare(k, e, p){
  if(isLongList(k, p)) return longShare(k, e, p); const ask = askOf(k, p), m = RULES.medals, r = ask ? Math.min(1, e/ask) : 0; if(r <= m.silver || ask >= RULES.goldLeast || !asksMore(k)) return r;
  const got = (Math.min(e, ask) + Math.min(RULES.goldLeast-ask, weeklyXP(k))) / (RULES.goldLeast*m.gold); return got >= 1 ? r : Math.min(r, m.silver + (m.gold-m.silver)*got); }
// A list worth more than RULES.dayCap: the XP each medal takes, and how far along a day is between those marks, so half the bar is always bronze.
const isLongList = (k, p) => p > RULES.dayCap && asksMore(k), upToPart = (p, part) => Math.round(p <= RULES.dayCap ? p : RULES.dayCap + (p-RULES.dayCap)*part);
const dayMarks = p => Object.fromEntries(Object.keys(RULES.medals).map(m=>[m, Math.ceil(RULES.medals[m]*upToPart(p, RULES.dayMore[m]) - 1e-9)]));
function longShare(k, e, p){
  const M = dayMarks(p), S = [[0,0], ...['bronze','silver','gold'].map(m=>[M[m], RULES.medals[m]]), [askOf(k,p), 1]]; let i = S.length-1; if(e >= S[i][0]) return 1; while(e < S[i][0]) i--;
  return S[i][1] + (S[i+1][1]-S[i][1])*(e-S[i][0])/(S[i+1][0]-S[i][0]); }
// Such a day in its week: as far along as its medal says, so seven bronze days are a bronze week. RULES.weekMore keeps its weight as it was before each medal had its own part, so no week got worse by that.
const inWeek = (k, e, p) => { const w = upToPart(p, RULES.weekMore); return [dayShare(k, e, p)*w, w]; };
const askOf = (k, p) => asksMore(k) ? upToPart(p, RULES.dayMore.gold) : k >= state.fair.from ? Math.min(RULES.dayCap, p) : p, goalOf = k => { const p = dayPossible(k), q = askOf(k, p); return { possible:q, ...(p>q ? { raw:[0,p] } : {}), ...(isLongList(k,p) ? { week:inWeek(k,0,p) } : {}) }; };
function medalFor(r){ const m=RULES.medals; return r>=m.gold?'gold':r>=m.silver?'silver':r>=m.bronze?'bronze':''; }
const skillById = id => state.skills.find(s=>s.id===id) || {id, name:'Unknown', icon:'star', titles:[]};

const SKILL_LADDER = [[10,'Novice','bronze'],[50,'Apprentice','bronze'],[100,'Adept','silver'],[250,'Expert','silver'],[500,'Master','gold'],[1000,'Grandmaster','red']];
function achDefs(){
  const L = [
    {id:'first',     name:'First Steps',       desc:'Complete your first quest',          icon:'star',   tier:'bronze', test:c=>c.quests>=1},
    {id:'streak3',   name:'Kindling',          desc:'Any streak reaches 3 days',          icon:'flame',  tier:'bronze', test:c=>c.bestStreak>=3},
    {id:'streak7',   name:'Steady Flame',      desc:'Any streak reaches 7 days',          icon:'flame',  tier:'silver', test:c=>c.bestStreak>=7},
    {id:'streak14',  name:'Hearthfire',        desc:'Any streak reaches 14 days',         icon:'flame',  tier:'silver', test:c=>c.bestStreak>=14},
    {id:'streak30',  name:'The Unbroken',      desc:'Any streak reaches 30 days',         icon:'flame',  tier:'gold',   test:c=>c.bestStreak>=30},
    {id:'streak100', name:'Eternal Flame',     desc:'Any streak reaches 100 days',        icon:'flame',  tier:'red',    test:c=>c.bestStreak>=100},
    {id:'bronze1',   name:'Bronze Day',        desc:'Earn your first bronze day',         icon:'shield', tier:'bronze', test:c=>c.medals.bronze+c.medals.silver+c.medals.gold>=1},
    {id:'silver1',   name:'Silver Day',        desc:'Earn your first silver day',         icon:'shield', tier:'silver', test:c=>c.medals.silver+c.medals.gold>=1},
    {id:'gold1',     name:'Golden Hour',       desc:'Earn your first gold day',           icon:'shield', tier:'gold',   test:c=>c.medals.gold>=1},
    {id:'gold7',     name:'Seven Suns',        desc:'Earn 7 gold days',                   icon:'star',   tier:'gold',   test:c=>c.medals.gold>=7},
    {id:'gold30',    name:'The Gilded',        desc:'Earn 30 gold days',                  icon:'crown',  tier:'red',    test:c=>c.medals.gold>=30},
    {id:'perfect',   name:'Flawless',          desc:'Finish every daily quest of a day',       icon:'star',   tier:'gold',   test:c=>c.perfect>=1},
    {id:'weekgold',  name:'Week of Legends',   desc:'Earn a gold week',                   icon:'crown',  tier:'gold',   test:c=>c.weekMedals.gold>=1},
    {id:'weeksilver',name:'Silver Week',       desc:'Earn a silver week or better',       icon:'crown',  tier:'silver', test:c=>c.weekMedals.gold+c.weekMedals.silver>=1},
    {id:'allskills', name:'Of Many Talents',   desc:'Train 5 different skills in one day',     icon:'skills', tier:'silver', test:c=>c.allSkillsDay},
    {id:'lvl5',      name:'Rising Star',       desc:'Reach character level 5',            icon:'hero',   tier:'bronze', test:c=>c.level>=5},
    {id:'lvl10',     name:'Seasoned',          desc:'Reach character level 10',           icon:'hero',   tier:'silver', test:c=>c.level>=10},
    {id:'lvl15',     name:'Paragon',           desc:'Reach character level 15',           icon:'hero',   tier:'gold',   test:c=>c.level>=15},
    {id:'xp1k',      name:'Thousandfold',      desc:'Earn 1,000 total XP',                icon:'potion', tier:'bronze', test:c=>c.total>=1000},
    {id:'side1',     name:'Off the Beaten Path', desc:'Complete your first side quest',   icon:'quests', tier:'bronze', test:c=>c.sideDone>=1},
    {id:'side5',     name:'Errand Runner',     desc:'Complete 5 side quests',             icon:'quests', tier:'bronze', test:c=>c.sideDone>=5},
    {id:'side10',    name:'Tavern Board Regular', desc:'Complete 10 side quests',         icon:'quests', tier:'silver', test:c=>c.sideDone>=10},
    {id:'side25',    name:'Wandering Hero',    desc:'Complete 25 side quests',            icon:'sword',  tier:'gold',   test:c=>c.sideDone>=25},
    {id:'side50',    name:'Hero of a Hundred Tales', desc:'Complete 50 side quests',      icon:'crown',  tier:'red',    test:c=>c.sideDone>=50},
    {id:'days7',     name:'Steady Start',      desc:'Complete a quest 7 days in a row',   icon:'flame',  tier:'bronze', test:c=>c.bestDayRun>=7},
    {id:'days30',    name:'Unwavering',        desc:'Complete a quest 30 days in a row',  icon:'flame',  tier:'silver', test:c=>c.bestDayRun>=30},
    {id:'days100',   name:'Centurion',         desc:'Complete a quest 100 days in a row', icon:'flame',  tier:'gold',   test:c=>c.bestDayRun>=100},
    {id:'days365',   name:'Year of the Hero',  desc:'Complete a quest every day for a year', icon:'crown', tier:'red',  test:c=>c.bestDayRun>=365},
    {id:'lvlday2',   name:'Growth Spurt',      desc:'Level up 2 skills in one day',       icon:'star',   tier:'silver', test:c=>c.maxLevelUps>=2},
    {id:'lvlday3',   name:'Renaissance Day',   desc:'Level up 3 skills in one day',       icon:'star',   tier:'gold',   test:c=>c.maxLevelUps>=3},
    {id:'ws3',       name:'Errand Day',        desc:'Complete 3 weekly or side quests in one day', icon:'quests', tier:'bronze', test:c=>c.maxWS>=3},
    {id:'ws5',       name:'Grand Tour',        desc:'Complete 5 weekly or side quests in one day', icon:'quests', tier:'silver', test:c=>c.maxWS>=5},
    {id:'xp10k',     name:'Hoard of Ages',     desc:'Earn 10,000 total XP',               icon:'potion', tier:'gold',   test:c=>c.total>=10000},
  ];
  // Every skill, including ones added later, gets a ladder for quests completed.
  for(const s of state.skills) SKILL_LADDER.forEach(([n,rank,tier])=>L.push({ id:`q_${s.id}_${n}`, name:`${s.name} ${rank}`, desc:`Complete ${fmt(n)} ${s.name.toLowerCase()} quests`, icon:s.icon, tier, test:c=>(c.skillCount[s.id]||0)>=n }));
  // Achievements about things outside your quest history; checked once the rest is worked out.
  L.push(
    {id:'pets5',   name:'Companion Collector', desc:'Collect 5 companions',              icon:'paw',    tier:'bronze', meta:true, test:m=>m.pets>=5},
    {id:'pets10',  name:'Menagerie',           desc:'Collect 10 companions',             icon:'paw',    tier:'silver', meta:true, test:m=>m.pets>=10},
    {id:'pets25',  name:'Beastmaster',         desc:'Collect 25 companions',             icon:'paw',    tier:'gold',   meta:true, test:m=>m.pets>=25},
    {id:'pets50',  name:'Keeper of Legends',   desc:'Collect 50 companions',             icon:'crown',  tier:'red',    meta:true, test:m=>m.pets>=50},
    {id:'bond10',  name:'Trusted Companion',   desc:'Travel with the same companion for 10 days', icon:'heart', tier:'bronze', meta:true, test:m=>m.bond>=10},
    {id:'bond20',  name:'Inseparable',         desc:'Travel with the same companion for 20 days', icon:'heart', tier:'silver', meta:true, test:m=>m.bond>=20},
    {id:'bond50',  name:'Bonded for Life',     desc:'Travel with the same companion for 50 days', icon:'heart', tier:'gold',   meta:true, test:m=>m.bond>=50},
    {id:'named1',  name:'What\u2019s in a Name', desc:'Give a companion a name',          icon:'quill',  tier:'bronze', meta:true, test:m=>m.named>=1},
    {id:'friend1', name:'Fellowship',          desc:'Add a friend',                      icon:'users',  tier:'bronze', meta:true, test:m=>m.friends>=1},
    {id:'friend5', name:'Adventuring Party',   desc:'Add 5 friends',                     icon:'users',  tier:'silver', meta:true, test:m=>m.friends>=5},
    {id:'camp1',   name:'Home Fires',          desc:'Build something at your camp',      icon:'home',   tier:'bronze', meta:true, test:m=>m.camp>=1},
    {id:'camp9',   name:'Homesteader',         desc:'Build 9 camp upgrades',             icon:'home',   tier:'silver', meta:true, test:m=>m.camp>=9},
    {id:'campall', name:'A Place to Belong',   desc:'Build every camp upgrade',          icon:'crown',  tier:'gold',   meta:true, test:m=>m.camp>=CAMP_TOTAL},
    {id:'town1',   name:'Someone Moved In',    desc:'Build the first house of a town',   icon:'home',   tier:'bronze', meta:true, test:m=>m.towns>=1},
    {id:'town5',   name:'On the Map',          desc:'Finish a town',                     icon:'globe',  tier:'gold',   meta:true, test:m=>m.townsDone>=1},
    {id:'townall', name:'Nine Lights',         desc:'Finish all nine towns',             icon:'crown',  tier:'gold',   meta:true, test:m=>m.townsDone>=9},
    {id:'trip1',   name:'Beyond the Firelight',desc:'Welcome a companion home from a trip', icon:'paw', tier:'bronze', meta:true, test:m=>m.trips>=1},
    {id:'trip25',  name:'Trailblazer',         desc:'Finish 25 expeditions',             icon:'mountain', tier:'silver', meta:true, test:m=>m.trips>=25},
    {id:'findall', name:'Curator',             desc:'Find all nine decorations of the woods, ruins and peaks', icon:'crown', tier:'gold', meta:true, test:m=>m.finds>=9},
    {id:'boss1',   name:'Giant Slayer',        desc:'Beat a weekly boss',                icon:'sword',  tier:'bronze', meta:true, test:m=>m.bosses>=1},
    {id:'boss10',  name:'Bane of Beasts',      desc:'Beat 10 weekly bosses',             icon:'skull',  tier:'silver', meta:true, test:m=>m.bosses>=10},
    {id:'bossall', name:'Trophy Hall',         desc:'Beat six different bosses',         icon:'crown',  tier:'gold',   meta:true, test:m=>m.bossKinds>=6},
    {id:'gear1',   name:'Hammer and Anvil',    desc:'Forge a piece of relic gear',       icon:'shield', tier:'silver', meta:true, test:m=>m.gear>=1},
    {id:'gearall', name:'Dressed for Legend',  desc:'Forge all six pieces of relic gear', icon:'crown', tier:'gold',   meta:true, test:m=>m.gear>=GEAR.length},
    {id:'gearmax', name:'Master Smith',        desc:'Make every piece of relic gear a masterwork', icon:'crown', tier:'red', meta:true, test:m=>m.masters>=GEAR.length},
    {id:'vow1',    name:'Word of Honor',       desc:'Keep a morning oath',                icon:'quill',  tier:'bronze', meta:true, test:m=>m.vows>=1},
    {id:'vow10',   name:'Oathkeeper',          desc:'Keep 10 morning oaths',              icon:'quill',  tier:'silver', meta:true, test:m=>m.vows>=10},
    {id:'vow50',   name:'Unbreakable Oath',     desc:'Keep 50 morning oaths',              icon:'crown',  tier:'gold',   meta:true, test:m=>m.vows>=50},
    {id:'sky1',    name:'Stargazer',           desc:'Finish a constellation',            icon:'star',   tier:'silver', meta:true, test:m=>m.sky>=1},
    {id:'skyall',  name:'Keeper of the Sky',   desc:'Finish every constellation',        icon:'crown',  tier:'red',    meta:true, test:m=>m.sky>=SKY.length},
    {id:'tale1',   name:'The End',             desc:'Finish a story',                    icon:'book',   tier:'silver', meta:true, test:m=>m.tales>=1},
    {id:'taleall', name:'Every Ending',        desc:'Find all six story endings',        icon:'crown',  tier:'gold',   meta:true, test:m=>m.tales>=KEEPS.length},
    {id:'road1',   name:'The Way Home',        desc:'Light all three lanterns on the road back', icon:'flame', tier:'silver', meta:true, test:m=>m.roads>=1},
    {id:'trail1',  name:'On the Move',         desc:'Find a new place on the trail',     icon:'mountain', tier:'bronze', meta:true, test:m=>m.places>=2},
    {id:'trail5',  name:'Wayfarer',            desc:'Find five places on the trail',     icon:'mountain', tier:'silver', meta:true, test:m=>m.places>=5},
    {id:'trailall',name:'The Whole Map',       desc:'Find every place on the trail',     icon:'globe',  tier:'gold',   meta:true, test:m=>m.places>=STOPS.length},
    {id:'titles5', name:'Titled',              desc:'Earn 5 titles',                     icon:'crown',  tier:'bronze', meta:true, test:m=>m.titles>=5},
    {id:'titles10',name:'Renowned',            desc:'Earn 10 titles',                    icon:'crown',  tier:'silver', meta:true, test:m=>m.titles>=10},
    {id:'titles15',name:'Legend of Many Names',desc:'Earn 15 titles',                    icon:'crown',  tier:'gold',   meta:true, test:m=>m.titles>=15},
  );
  return L;
}

function compute(){ CALC = { xp:new Map(), was:new Map(), hits:new Map(), edits:new Set(), turns:[], spans:new Map(), span:null }; try{ return replay(); } finally{ CALC = null; } }
function replay(){
  const today = todayKey(); if(!state.egg) newEgg(); if(!state.shields) newShields(); if(!state.camp) newCamp(); if(!state.gear) newGear(); if(!state.trips) newTrips(); if(!state.boss) newBoss(); if(!state.vows) newVows(); if(!state.sky) newSky(); if(!state.road) newRoad(); if(!state.tales) newTales(); if(!state.trail) newTrail(); if(!state.displays) newDisplays(); if(!state.feats) newFeats(); if(!state.health) newHealth(); if(!state.away) newAway(); if(!state.fair) newFair(); if(!state.shine) newShine(); if(!state.towns) newTowns(); if(!state.hatch) newHatch(); if(state.hatch.from > today) state.hatch.from = today; if(state.trips.paid > today) state.trips.paid = today; if(state.fair.from > today) state.fair.from = today;
  if(state.sky.from > today) state.sky.from = today; if(state.trail.from > today) state.trail.from = today; if(!state.recaps) newRecaps(); if(!state.edits) newEdits(); if(!(state.fair.fresh <= today)) state.fair.fresh = today; if(!isObj(state.fair.best)) state.fair.best = {}; if(!realDay(state.fair.pals) || state.fair.pals > today && !laterDays(today)) state.fair.pals = today; if(!realDay(state.fair.goals) || state.fair.goals > addDays(today,1) && !laterDays(today)) state.fair.goals = dayAfterUse(today); noFuture(today); olderWasHere(today); Object.assign(CALC, { edits:editDays(), turns:turnDays(), spans:new Map(), span:null });
  const goldDays = [], skyP = skyPlan(); skyDone = {}; for(const p of skyP) if(p.b <= state.sky.extra) skyDone[p.id] = SKY_OLD;
  const eggs = [{ id:'p_egg', ...state.egg }, ...state.trips.eggs.map((e,i)=>({ ...e, id:'p_trail_'+i }))].map(e=>Object.assign(e, { warm:0 })); let packs = 0;   // the supplies of days before state.trips.paid
  let start = state.created || today; const balFrom = (state.balance||{}).from || '9999';
  for(const k in state.log) if(k < start) start = k;
  for(const L of [state.journal, state.conditions]) for(const k in (L||{})) if(k < start && !(k < state.since)) start = k;      // days with a journal entry or conditions count as history too, but not those from before a reset (since)
  if(start > today) start = today;   // the clock went back
  const tasks = state.tasks, defs = achDefs(); let open = defs.filter(d=>!d.meta);   // open: achievements still to earn
  const streak = {}, best = {}, prevStreak = {};
  tasks.forEach(t=>{ streak[t.id]=0; best[t.id]=0; });
  const skillXP = {}, skillQty = {}, skillCount = {}, skillBest = {}, skillStreak = {};
  state.skills.forEach(s=>{ skillXP[s.id]=0; skillQty[s.id]={}; skillCount[s.id]=0; skillBest[s.id]=0; skillStreak[s.id]=0; });
  const SH = RULES.shields; let shN = SH.start, shPts = 0; const shUsed = [];   // streak shields
  let earnedE = 0, vows = state.vows.old;   // embers from quests, and vows kept
  const days = {}, ach = {}, petDates = {}, sideDone = {};
  let uChar = 0; const uSkill = {}, uAb = {}, abXP = {}, featLv = {};   // progress in full days, earned day by day
  const c = { quests:0, bestStreak:0, medals:{bronze:0,silver:0,gold:0}, weekMedals:{bronze:0,silver:0,gold:0}, perfect:0, sideDone:0, dayRun:0, bestDayRun:0, maxLevelUps:0, maxWS:0, allSkillsDay:false, level:1, total:0, skillQty, skillCount };
  let wkL = []; const weeks = {}, WB = weekBook(), light = k => { goldDays.push(k); const p = skyP.find(p=>p.b===goldDays.length+state.sky.extra); if(p) skyDone[p.id] = k; };
  const skillRests = (sid, Q, wd) => { const key = sid+wd; let v = Q.rests[key]; if(v===undefined){ const L = Q.daily.filter(c=>c.skill===sid); v = Q.rests[key] = L.length > 0 && !L.some(c=>dueBy(c,wd)); } return v; };
  const { floor, ahead } = floorsAt(today), fromFloor = F => { uChar = Math.max(uChar, F.char||0); for(const sk of state.skills) uSkill[sk.id] = Math.max(uSkill[sk.id]||0, (F.skills||{})[sk.id]||0); for(const [ab] of ABILITIES) uAb[ab] = Math.max(uAb[ab]||0, (F.abilities||{})[ab]||0); for(const id in F.pets||{}) if(!petDates[id]) petDates[id] = F.pets[id]; c.maxLevelUps = Math.max(c.maxLevelUps, F.ups||0); };
  const floorDay = !floor ? '' : !floor.day ? today : floor.day < start ? start : floor.day;
  for(let k = start; k <= today; k = addDays(k,1)){
    if(weekday(k)===1){ wkL = []; WB.monday(k); }
    if(k === floorDay) fromFloor(floor); if(ahead && k === ahead.day) fromFloor(ahead);   // progress earned before today never goes down, even if quests are changed later
    if(k === today){ state.levelFloor = newFloor(uChar, uSkill, uAb, petDates, c.maxLevelUps); if(ahead && ahead.day > today) state.levelFloor.ahead = ahead; }
    const e = state.log[k] || {}, wd = weekday(k), Q = questsOn(k), cfg = Q.cfg, on = Q.on, edit = isEdit(k);   // cfg: every quest as it was that day
    // A finished day that would break a long streak uses a shield: every streak then waits instead of ending.
    const off = awayOn(k); let shielded = false;   // off: a day away or a rest day (28-away.js)
    if(!off && k < today && k >= state.shields.from && shN > 0){
      const long = tasks.filter((t,i)=>streak[t.id] >= SH.guard && !(e[t.id]>0) && on[i] && !noMedal(cfg[i]) && dueBy(cfg[i],wd) && !(edit && !asksOn(thatMorning(t,k), k))), didGroup = new Set(long.length ? cfg.filter(c=>c.oneOf && e[c.id]>0 && !fromHealth(c.id, k)).map(c=>c.oneOf) : []);
      const saved = long.filter(t=>!didGroup.has(cfgAt(t,k).oneOf));
      if(saved.length){ shielded = true; shN--; shUsed.push({ k, saved: saved.map(t=>[t.name, streak[t.id]]), e:15*gearLv('golem',k) }); if(k >= state.camp.from) earnedE += 15*gearLv('golem',k); }
    }
    if(vowKept(k, e)){ vows++; if(k >= state.camp.from) earnedE += vowPay(k); }
    const rest = Q.daily.length > 0 && !Q.daily.some(c=>dueBy(c,wd));   // nothing due all day
    let earned=0, possible=dayPossible(k), or=null, xp=0; const items = {}; const hit = new Set(); const gEarn = {}, gCap = {}, gPart = {}, dayX = {}, sideX = {}; let wsToday = 0, wkPts = 0; const ups = [];
    for(let i=0;i<tasks.length;i++){
      const t = tasks[i], tc = cfg[i], val = e[t.id] || 0, active = on[i], due = dueBy(tc,wd), counts = active && due && !noMedal(tc), sid = tc.skill;
      if(counts && tc.oneOf) gCap[tc.oneOf] = Math.max(gCap[tc.oneOf]||0, possibleXP(tc));
      prevStreak[t.id] = streak[t.id];
      streak[t.id] = val>0 ? streak[t.id]+1 : shielded || off || (active && !due) ? streak[t.id] : 0;   // a rest day neither grows nor breaks a streak
      best[t.id] = Math.max(best[t.id], streak[t.id]);
      const W = val>0 ? isWeekly(tc) ? WB.done(t,k) : WB.also(t) : null; if(W && W.counts) wkPts++;
      const b = baseXP(tc,val), m = val>0 ? Math.max(multFor(streak[t.id]), W ? W.mult : 1) : 1, x = Math.round(b*m);
      items[t.id] = {val, base:b, xp:x, streak:streak[t.id], mult:m, qty: (tc.hand !== undefined ? tc.hand : tc.type==='once') ? loggedAmt(k, t.id) : val};
      if(val>0){
        if(counts){ const got = Math.min(b, possibleXP(tc)); if(tc.oneOf){ gEarn[tc.oneOf] = Math.max(gEarn[tc.oneOf]||0, got); gPart[tc.oneOf] = Math.max(gPart[tc.oneOf]||0, got/(possibleXP(tc)||1)); } else earned += got; }
        xp += x; c.total += x; c.quests++;
        if(skillXP[sid]==null){ skillXP[sid]=0; skillQty[sid]={}; skillCount[sid]=0; }
        skillXP[sid] += x; skillCount[sid]++; dayX[sid] = (dayX[sid]||0) + x; if(isSide(tc) && k >= balFrom) sideX[sid] = (sideX[sid]||0) + x;
        const u = unitAt(tc); if(u) skillQty[sid][u] = (skillQty[sid][u]||0) + items[t.id].qty;
        hit.add(sid);
        if(isSide(tc)){ c.sideDone++; sideDone[t.id] = k; }
        if(noMedal(tc)) wsToday++;
      }
    }
    if(!edit) ({ earned, possible, or } = bestFill(k, earned, possible, Object.keys(gEarn).map(g=>({ e:gEarn[g], p:gCap[g]||0, part:gPart[g], was:placeWas(k) }))));
    let fresh = null, alone = null, full = possible>0 && earned>=possible; if(edit) ({ earned, possible, or, alone, full, fresh } = changedDay(k, e));   // fresh: new quests the medal asks for from the next day on
    const all = earned, plan = possible; possible = askOf(k, plan); earned = Math.min(all, possible);   // full: every daily quest done, also those past the limit
    if(state.petPets && state.petPets[k]){ xp += 1; c.total += 1; }   // daily pet: 1 XP to your character
    // Each day's XP becomes progress measured against that day's own quests, so earned levels never drop.
    let fuel = 0;   // how much of a full day was done, 1 at most: what the fire burns on
    if(xp > 0){
      const grow = (x, side, pot) => (x-side)/pot + Math.min(side/pot, RULES.sideCapDays), abS = {};
      const part = (x, side, pred, key) => edit ? changedGrowth(k, items, x, side, pred, grow) : grow(x, side, fullDay(k, pred, false, key));
      const gain = part(xp, Object.values(sideX).reduce((a,b)=>a+b,0), ()=>true, ' all'); uChar += gain; fuel = Math.min(1, gain);
      if(k >= state.camp.from) earnedE += Math.round((k >= state.fair.from ? EMBERS.fullDay : EMBERS.oldDay) * Math.min(EMBERS.dayCap, gain) * (1+.1*campLv('garden',k)+(skyOn('elk',k) ? .1 : 0)));
      const abX = {};
      for(const sid in dayX){ const lvBefore = levelFromDays(uSkill[sid]||0).level; uSkill[sid] = (uSkill[sid]||0) + part(dayX[sid], sideX[sid]||0, t=>t.skill===sid, sid); { const lv = levelFromDays(uSkill[sid]).level; if(lv > lvBefore) ups.push([sid, lv]); } const ab = abilityOf(sid,k); if(sid in skillBest) abXP[ab] = (abXP[ab]||0) + dayX[sid]; abX[ab] = (abX[ab]||0) + dayX[sid]; abS[ab] = (abS[ab]||0) + (sideX[sid]||0); }
      for(const ab in abX) uAb[ab] = (uAb[ab]||0) + part(abX[ab], abS[ab]||0, (t,am)=>abilityOf(t.skill,k,am)===ab, ' '+ab);
    }
    { const abHit = new Set([...hit].map(x=>abilityOf(x,k)));
      for(const ab of abHit){ const lv = levelFromDays(uAb[ab]||0).level;
        for(const L of [5,10,15]) if(lv>=L && !petDates[`p_ab_${ab}_${L}`]) petDates[`p_ab_${ab}_${L}`] = k; } }
    for(const sid of hit){ const lv = levelFromDays(uSkill[sid]||0).level; if(lv>=5 && !petDates[`p_${sid}_5`]) petDates[`p_${sid}_5`] = k; if(lv>=10 && !petDates[`p_${sid}_10`]) petDates[`p_${sid}_10`] = k; if(lv>=15 && !petDates[`p_${sid}_15`]) petDates[`p_${sid}_15`] = k; }
    if(hit.size) for(const g of eggs) if(k >= g.from && ++g.warm >= eggDays(g,k) && !petDates[g.id]) petDates[g.id] = k;   // a day with any finished quest keeps the egg warm
    // skill-level streaks (any quest of that skill)
    for(const s of state.skills){ skillStreak[s.id] = hit.has(s.id) ? (skillStreak[s.id]||0)+1 : (k===today || shielded || off || skillRests(s.id, Q, wd) ? skillStreak[s.id] : 0); skillBest[s.id] = Math.max(skillBest[s.id]||0, skillStreak[s.id]); }
    c.bestStreak = Math.max(c.bestStreak, ...tasks.map(t=>best[t.id]), 0);
    let ratio = dayShare(k, all, plan); const medal = medalFor(ratio), idle = off && !medal, asked = possible, long = isLongList(k, plan), week = long && inWeek(k, all, plan); if(idle) possible = ratio = 0;   // nothing was asked of a day away that earned no medal
    days[k] = {earned, possible, xp, ratio, medal, items, shielded, rest:rest||off, fuel, full:full && !idle}; if(possible && plan<RULES.goldLeast && asksMore(k)) days[k].need = goldNeed(k, plan); if(fresh && fresh.length) days[k].fresh = fresh; if(plan>asked) days[k].raw = [all, plan]; if(long) Object.assign(days[k], { marks:dayMarks(plan), week }); if(or && or.length) days[k].or = or.map(([e,p])=>{ const q = askOf(k,p); return { earned:Math.min(e,q), possible:q, raw:p>q ? [e,p] : null, week:isLongList(k,p) ? inWeek(k,e,p) : null }; }); if(off) days[k].away = true; if(off && medal && (asksMore(k) || alone!==null && !medalFor(alone))) days[k].spare = true;   // need: what gold takes on a short list. marks: what each medal takes on a long one, week: what such a day adds to its week. or: the same for the other size of a shared place (bestFill()). spare: a day away with a medal, which counts in its week only when that helps (before state.fair.goals only one that new quests brought)
     if(idle) days[k].asked = long ? week[1] : asked;
    if(medal && k >= state.shields.from && shN < shieldMax(k) && ++shPts >= shieldEvery(k)){ shPts = 0; shN++; }
    if(k !== today && medal) c.medals[medal]++;
    if(k === today && medal) c.medals[medal]++; // today's medal counts as soon as it's earned
    const pts = days[k].pts = k >= state.fair.from ? Math.min(WEEKLY.most, (MEDAL_POINTS[medal]||0) + wkPts) : MEDAL_POINTS[medal]||0;   // what the day brings in loyalty, and in embers (EMBERS.point each)
    if(k===today && !state.trips.paid){ state.camp.got += EMBERS.point*Math.max(0, packs+(state.trips.extra||0)-(state.trips.used||0)); state.trips.paid = today; }   // what was left of the supplies there used to be
    if(state.trips.paid && k >= state.trips.paid) earnedE += pts*EMBERS.point; else if(k >= state.trips.from && k < today) packs += pts;
    if(medal==='gold') light(k); if(wsToday && WB.star(k)) light(k);
    if(days[k].full) c.perfect++;
    if(hit.size >= 5) c.allSkillsDay = true;
    wkL.push(days[k]);
    if(weekday(k)===0){ const W = weekBest(weekOf(wkL), k), wr = W.p ? W.e/W.p : 0, wm = medalFor(wr); weeks[weekStart(k)] = {ratio:wr, medal:wm}; if(wm) c.weekMedals[wm]++; }
    c.level = days[k].lv = levelFromDays(uChar).level; days[k].ups = ups; if(!featLv.char && c.level>=FEAT.level) featLv.char = k; if(!featLv.skill && state.skills.some(s=>levelFromDays(uSkill[s.id]||0).level>=FEAT.skill)) featLv.skill = k; if(!featLv.many && state.skills.filter(s=>levelFromDays(uSkill[s.id]||0).level>=FEAT.manyLv).length>=FEAT.many) featLv.many = k;
    c.dayRun = xp > 0 ? c.dayRun + 1 : (k === today || shielded || rest || off ? c.dayRun : 0); c.bestDayRun = Math.max(c.bestDayRun, c.dayRun);
    c.maxLevelUps = Math.max(c.maxLevelUps, ups.length); c.maxWS = Math.max(c.maxWS, wsToday);
    let won = false; for(const d of open) if(!ach[d.id] && d.test(c)){ ach[d.id] = k; won = true; } if(won) open = open.filter(d=>!ach[d.id]);
  }
  if(!floor && ahead && ahead.day > today){   // the clock went back: that floor was for a later morning, so only what is missing now is added to this one
    const F = state.levelFloor, up = (a, b) => Math.max(0, (a||0)-(b||0)); F.char += up(ahead.char, uChar); for(const id in F.skills) F.skills[id] += up((ahead.skills||{})[id], uSkill[id]); for(const ab in F.abilities) F.abilities[ab] += up((ahead.abilities||{})[ab], uAb[ab]);
    F.pets = { ...ahead.pets, ...F.pets }; F.ups = Math.max(F.ups, ahead.ups||0); return replay(); }
  if(state.sky.keep != null){ state.sky.extra = state.sky.keep - goldDays.length; delete state.sky.keep; return replay(); }   // deleting a quest never puts out a star
  // current streaks: alive if done today or yesterday
  const cur = {}, nextMult = {}, weekly = WB.result(today);
  const todayDone = id => (state.log[today]||{})[id] > 0;
  for(const t of tasks){
    const wk = weekly[t.id], s = todayDone(t.id) ? streak[t.id] : prevStreak[t.id] || 0;
    cur[t.id] = s;
    nextMult[t.id] = todayDone(t.id) ? days[today].items[t.id].mult : Math.max(multFor((prevStreak[t.id]||0)+1), wk ? wk.next : 1);
  }
  const skills = {};
  for(const s of state.skills) skills[s.id] = Object.assign(levelView(uSkill[s.id]||0, fullDay(today, t=>t.skill===s.id, true), skillXP[s.id]||0), {qty:skillQty[s.id]||{}, minutes:(skillQty[s.id]||{}).min||0, count:skillCount[s.id]||0, best:skillBest[s.id]||0, streak:skillStreak[s.id]||0});
  const abilities = {};
  for(const [ab] of ABILITIES) abilities[ab] = levelView(uAb[ab]||0, fullDay(today, t=>abilityOf(t.skill)===ab, true), abXP[ab]||0);
  petDates[state.profile.starter || 'p_cat'] = start;
  for(const id in state.pets) if(!petDates[id]) petDates[id] = state.pets[id].date || today;
  if(!state.travelLog) state.travelLog = [{ pet: state.profile.pet || '', from: today }];
  const loyalty = {}, TL = state.travelLog;
  for(const k in days){ let who = ''; for(const seg of TL) if(seg.from <= k) who = seg.pet; if(k===today) setParty(petDates[who] ? who : '', petDates, loyalty, today); if(!who) continue;
    if(petDates[who]){ const as = id => ({ id, lv:loyaltyLevel(loyalty[id]||0) }); days[k].ally = as(who); days[k].pals = partyOn(k).filter(id=>id!==who && petDates[id]).map(as); }   // who fought beside you, as loyal as they were that morning
    const pts = days[k].pts, grew = days[k].grew = pts ? { [who]:pts } : {}; if(days[k].medal && k >= state.fair.pals) for(const id of partyOn(k)) if(id!==who && petDates[id]) grew[id] = HELPER_POINT;   // grew: the loyalty this day brings, once it is over, also when the one who led is gone by now
    if(k < today) for(const id in grew) loyalty[id] = (loyalty[id]||0) + grew[id]; }
  const res = { loyalty, weekly, vows, sky: skyState(goldDays), today, start, days, weeks, char: levelView(uChar, fullDay(today, ()=>true, true), c.total), skills, abilities, cur, best, nextMult, ach, defs, c, pets: petDates, sideDone, shield: { n: shN, pts: shPts, used: shUsed, max: shieldMax(today), every: shieldEvery(today) }, eggs: eggs.map(g=>({ id:g.id, sprite:g.sprite, kind:g.kind||'spotted', warm:g.warm, need:g.kind ? eggDays(g) : petDates[g.id] ? EGG_WAS : Math.max(EGGS[0].days, g.warm+1), hatched:!!petDates[g.id], today:Object.keys(state.log[today]||{}).length > 0 })) };
  res.boss = bossState(days, today); { const F = featDates(days, weeks, start, today, Object.assign(featLv, { hero:uChar, skills:state.skills.map(s=>uSkill[s.id]||0), stars:res.sky.lit }), res.sky.n===SKY.length ? Object.values(skyDone).sort().pop().replace(SKY_OLD, today) : ''); res.feats = F.dates; res.far = F.far; res.backFrom = F.back; } res.camp = campState(days, earnedE + res.boss.hoards, today);
  res.egg = res.eggs.find(g=>!g.hatched) || res.eggs[res.eggs.length-1];   // the egg by the fire: one at a time
  for(const g of res.eggs) g.warm = Math.min(g.need, g.warm);
  // Collection, companionship, friends and titles. The first day each is earned is remembered.
  const since = state.profile.petSince || today, bond = state.profile.pet && res.pets[state.profile.pet] ? Math.round((parseKey(today) - parseKey(since)) / 864e5) : 0;
  const meta = { pets: Object.keys(res.pets).length, bond, named: Object.keys(state.petNames||{}).length, friends: ((state.social||{}).friends||[]).length, titles: 0, camp: state.camp.built.length, towns: townSteps().length, townsDone: STOPS.filter(p=>townDone(p.id)).length, trips: state.trips.done, finds: FINDS.filter(f=>f.trip && state.trips.finds[f.id]).length, bosses: res.boss.total, bossKinds: Object.keys(res.boss.wins).length, gear: gearCount(), masters: GEAR.filter(g=>gearLv(g.id)===3).length, vows, sky: res.sky.n, tales: Object.keys(state.tales.done).length, roads: state.road.n, places: Object.keys(state.trail.found).length };
  meta.titles = titleDefs(res).filter(t=>t.ok && !t.feat && !t.town && !t.year).length;   // titles from feats, towns and a tree don't count: those achievements stay as hard as they were
  state.achSeen = state.achSeen || {};
  // Once a day has passed it is yours for good, also when you travel with someone else or a friend leaves. On the day itself it goes again if you take back what earned it.
  for(const d of defs) if(d.meta && !ach[d.id]){ const since = state.achSeen[d.id]; if(d.test(meta) || since < today) state.achSeen[d.id] = ach[d.id] = since || today; else if(since===today) delete state.achSeen[d.id]; }
  return res;
}

// How hot the fire burns: how much of a full day you did today or yesterday, whichever is more. Days off and days a shield covered are passed over.
function campState(days, earned, today){
  const did = k => days[k] && (days[k].shielded || Object.values(days[k].items).some(i=>i.val>0)), last = ()=>{ let k = addDays(today,-1); while(days[k] && days[k].rest && !did(k)) k = addDays(k,-1); return k; }, lit = !!(did(today) || did(last()));
  let y = addDays(today,-1); while(days[y] && !days[y].fuel && (days[y].rest || days[y].shielded)) y = addDays(y,-1); const heat = Math.max((days[today]||{}).fuel||0, (days[y]||{}).fuel||0);
  const c = state.camp; if(c.keep != null){ c.got += c.keep - (earned + c.got - emberSpent()); delete c.keep; }   // deleting a quest never takes embers away
  return { earned, heat, lit, rate: lit ? (EMBERS.base + EMBERS.heat*heat) * (1+.5*campLv('fire')) * (skyOn('cat',today) ? 1.1 : 1) * (1+.1*gearLv('dragon')) : 0 };
}
function titleDefs(R){
  const T = [
    {id:'L1', name:'Wanderer', how:'Level 1', ok:R.char.level>=1},
    {id:'L3', name:'Adventurer', how:'Level 3', ok:R.char.level>=3},
    {id:'L5', name:'Pathfinder', how:'Level 5', ok:R.char.level>=5},
    {id:'L7', name:'Wayfarer of Renown', how:'Level 7', ok:R.char.level>=7},
    {id:'L10', name:'Champion', how:'Level 10', ok:R.char.level>=10},
    {id:'L13', name:'Hero of the Realm', how:'Level 13', ok:R.char.level>=13},
    {id:'L16', name:'Legend', how:'Level 16', ok:R.char.level>=16},
    {id:'L20', name:'Mythic', how:'Level 20', ok:R.char.level>=20},
  ];
  for(const s of state.skills){
    const lv = (R.skills[s.id]||{level:1}).level;
    const [a,b] = s.titles && s.titles.length ? s.titles : [`Adept of ${s.name}`, `Master of ${s.name}`];
    T.push({id:`S5_${s.id}`, name:a, how:`${s.name} level 5`, ok:lv>=5, skill:s.id});
    T.push({id:`S10_${s.id}`, name:b, how:`${s.name} level 10`, ok:lv>=10, skill:s.id});
  }
  T.push({id:'A_streak30', name:'the Unbroken', how:'30-day streak', ok:!!R.ach.streak30});
  T.push({id:'A_gold30', name:'the Gilded', how:'30 gold days', ok:!!R.ach.gold30});
  T.push({id:'A_perfect', name:'the Flawless', how:'A day with every daily quest finished', ok:!!R.ach.perfect});
  T.push({id:'A_all', name:'of Many Talents', how:'5 skills in one day', ok:!!R.ach.allskills});
  for(const p of STOPS) T.push({id:'town_'+p.id, name:townTitle(p.id), how:`Finish ${TOWNS[p.id].name}`, ok:townDone(p.id), town:p.id});
  T.push({id:'Y_tree', name:YEAR_TITLE, how:'Reach the goal of a quest for the year', ok:yearWon(), year:1});
  for(const f of FEATS) T.push({id:featTitle(f), name:f.title, how:f.feat, ok:!!(state.feats.won[f.id] && state.feats.open[f.id]), feat:f});   // a chest that is still closed keeps its title secret
  return T;
}
function currentTitle(R){
  const T = titleDefs(R);
  const chosen = T.find(t=>t.id===state.profile.title && t.ok);
  if(chosen) return chosen.name;
  return T.filter(t=>t.id[0]==='L' && t.ok).pop().name;
}

