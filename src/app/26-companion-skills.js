/* ============ Companion skills: three companions fight the weekly boss ============ */
// The one you travel with leads and hits at full strength. Two others from camp join at a third of theirs. All three are of different kinds.
// The skill comes from the companion's ability. Starters and hatched companions share one of their own.
// p: how strong it is at each loyalty level (new, Pal, Friend, Bonded). hit(day, p) turns a day's fighting into extra damage.
// plain: the same in a few words, for the Boss tab.
// day: base (damage from quests), top (hardest hit), small (from quests worth 10 XP or less), steady (from streaks of 3 or more), kinds (different skills), medal (0 to 3), fought (earlier days this week).
const ALLY = {
  STR:  { name:'Heavy Blow',    plain:'Strikes hard after your biggest quest.',  p:[35,45,55,70], say:p=>`Strikes after your hardest hit of the day, for ${p}% of its damage.`, hit:(d,p)=>d.top*p },
  DEX:  { name:'Quick Claws',   plain:'Quick slashes for your small quests.',  p:[40,55,70,85], say:p=>`Quests worth 10 XP or less hit ${p}% harder.`, hit:(d,p)=>d.small*p },
  CON:  { name:'Unshaken',      plain:'Stronger when you keep your streaks.',  p:[12,16,20,25], say:p=>`Quests on a streak of 3 days or more hit ${p}% harder.`, hit:(d,p)=>d.steady*p },
  INT:  { name:'Weak Spot',     plain:'Stronger every day you fight this week.', p:[4,5,7,9],     say:p=>`Studies the boss. Your hits get ${p}% harder for each day you have already fought it this week.`, hit:(d,p)=>d.base*p*d.fought },
  WIS:  { name:'Medal Light',   plain:'Stronger on bronze, silver and gold days.',  p:[4,5,6,7],     say:p=>`Adds ${p}% damage on a bronze day, ${p*2}% on silver and ${p*3}% on gold.`, hit:(d,p)=>d.base*p*d.medal },
  CHA:  { name:'Rallying Call', plain:'Stronger the more skills you train.', p:[2,3,4,5],     say:p=>`Adds ${p}% damage for every different skill you train that day, up to 5 skills.`, hit:(d,p)=>d.base*p*Math.min(5,d.kinds) },
  HEARTH:{ name:'By Your Side', plain:'Joins in on everything you do.', p:[8,11,14,18],  say:p=>`Joins every fight. All your quests hit ${p}% harder.`, hit:(d,p)=>d.base*p },
};
function allyKind(id, day){
  const ab = /^p_ab_([A-Z]{3})_/.exec(id), sk = /^p_(.+)_(?:5|10|15|rare)$/.exec(id), k = ab ? ab[1] : id==='p_egg' || id.startsWith('p_trail_') || !sk ? 'HEARTH' : abilityOf(sk[1], day);
  return ALLY[k] ? k : 'HEARTH';
}
// Every skill adds at least low and at most high percent to a day's damage, by loyalty, so no kind is useless and none runs away with it.
const ALLY_FAIR = { low:[5,7,9,12], high:[15,18,21,25], part:1/3, oldINT:[3,4,5,6] };
// k: the day. Days before the party (state.boss.band) keep the old rules, and the day it started counts whichever is more, so no damage is ever taken back.
function allyHit(ally, day, k){
  if(!ally || !day.base) return 0; const kind = allyKind(ally.id, k), A = ALLY[kind], from = state.boss.band, F = ALLY_FAIR, l = ally.lv;
  const old = k > from ? 0 : A.hit(day, (kind==='INT' ? F.oldINT : A.p)[l]/100), now = k < from ? 0 : Math.max(day.base*F.low[l]/100, Math.min(day.base*F.high[l]/100, A.hit(day, A.p[l]/100)));
  return Math.round(Math.max(old, now));
}
/* ---- The party ---- */
// state.boss.party: who joined the leader, from which day (like travelLog). state.boss.want: the ones you picked. The app fills what is left with your most loyal companions.
// Works out today's two from who is at camp. Called inside compute(), so it may not use R.
const laterDays = today => Object.keys(state.log).some(k=>k > today);   // days that were used after today: the phone's clock is behind, and will be right again
function setParty(lead, found, loyalty, today){
  // Days that are over keep their party, and the loyalty it earned: with the clock days behind nothing is noted, and with a day after today in use (as when flying west) only today changes.
  const L = state.boss.party, next = addDays(today,1), keep = laterDays(today); if(Object.keys(state.log).filter(k=>k > next).length>1) return;
  const later = L.filter(p=>p.from > today), then = partyOn(next); while(L.length && L[L.length-1].from > today) L.pop();
  setPartyOn(lead, found, loyalty, today); if(!keep) return; if((later[0] || {}).from!==next && partyOn(next).join()!==then.join()) L.push({ from:next, pets:[...then] }); L.push(...later); }
function setPartyOn(lead, found, loyalty, today){
  const B = state.boss, L = B.party, away = new Set(state.trips.out.map(o=>o.pet)), used = new Set([allyKind(lead)]), pets = [];
  if(lead){ const real = new Set(petDefs().map(p=>p.id)), rest = Object.keys(found).sort((a,b)=>(loyalty[b]||0)-(loyalty[a]||0) || found[a].localeCompare(found[b]) || a.localeCompare(b));
    for(const id of [...B.want, ...rest]){ if(pets.length===2) break; if(id===lead || !found[id] || !real.has(id) || away.has(id) || used.has(allyKind(id))) continue; used.add(allyKind(id)); pets.push(id); } }
  const last = L[L.length-1]; if(last && last.pets.join()===pets.join()) return;
  if(last && last.from===today) last.pets = pets; else if(last || pets.length) L.push({ from:today, pets }); else return;
  if(R) setTimeout(storeQuietly, 0);   // compute() runs after the save, so keep this too
}
const partyOn = k => { let pets = []; for(const p of state.boss.party) if(p.from <= k) pets = p.pets; return pets; };
const helpersNow = () => partyOn(R.today).map(id=>petDefs().find(p=>p.id===id)).filter(p=>p && R.pets[p.id]);
const loyaltyLevel = pts => LOYALTY.filter(([n])=>pts>=n).length;
// On a companion's own page.
function allyHTML(p){
  const kind = allyKind(p.id), A = ALLY[kind], lv = bondLevel(p.id), next = LOYALTY[lv], F = ALLY_FAIR;
  return `<div class="loyal"><div class="loyaltop"><span class="label">Boss skill</span><b>${A.name}</b></div><span>${A.say(A.p[lv])}${kind==='HEARTH' ? '' : ` It always adds at least ${F.low[lv]}% to a day’s damage, and at most ${F.high[lv]}%.`}</span>
    <span class="hint">${next ? `<b style="color:var(--gold)">As a ${next[1].toLowerCase()}${lv===2?' companion':''}:</b> ${A.p[lv]}% becomes ${A.p[lv+1]}%. ` : 'As strong as it gets. '}${state.profile.pet===p.id ? 'It leads the fight against the weekly boss.' : partyOn(R.today).includes(p.id) ? 'It is helping against the weekly boss, at a third of its strength.' : 'Travel together to use it at full strength.'}</span></div>`;
}
// What it throws at the boss in the camp scene: [colour, highlight, pixels].
const ALLY_SHOT = {
  STR: ['#8a8a92','#c9c9d2',['.xxx.','xoxxx','xxxxx','xxxxx','.xxx.']], DEX: ['#68ba70','#d8ffd0',['x..x.','ox.ox','.ox.o','..x.x','...x.']], CON: ['#e49640','#ffe0b0',['xxxxx','xoxxx','xoxxx','.xxx.','..x..']],
  INT: ['#64a2e6','#e0f2ff',['..x..','..o..','xooox','..o..','..x..']], WIS: ['#ae86e6','#fff6b0',['x...x','.xox.','.ooo.','.xox.','x...x']], CHA: ['#e676a6','#ffd6e8',['.x.x.','xoxxx','xxxxx','.xxx.','..x..']], HEARTH: ['#f7a531','#ffe9a0',['x.x.x','.....','.xxx.','xooox','.xxx.']],
};
