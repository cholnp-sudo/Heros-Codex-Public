/* ============ Companion skills: the traveling companion fights the weekly boss ============ */
// The skill comes from the companion's ability. Starters and hatched companions share one of their own.
// p: how strong it is at each loyalty level (new, Pal, Friend, Bonded). hit(day, p) turns a day's fighting into extra damage.
// day: base (damage from quests), top (hardest hit), small (from quests worth 10 XP or less), steady (from streaks of 3 or more), kinds (different skills), medal (0 to 3), fought (earlier days this week).
const ALLY = {
  STR:  { name:'Heavy Blow',    p:[35,45,55,70], say:p=>`Strikes after your hardest hit of the day, for ${p}% of its damage.`, hit:(d,p)=>d.top*p },
  DEX:  { name:'Quick Claws',   p:[40,55,70,85], say:p=>`Quests worth 10 XP or less hit ${p}% harder.`, hit:(d,p)=>d.small*p },
  CON:  { name:'Unshaken',      p:[12,16,20,25], say:p=>`Quests on a streak of 3 days or more hit ${p}% harder.`, hit:(d,p)=>d.steady*p },
  INT:  { name:'Weak Spot',     p:[3,4,5,6],     say:p=>`Studies the boss. Your hits get ${p}% harder for each day you have already fought it this week.`, hit:(d,p)=>d.base*p*d.fought },
  WIS:  { name:'Medal Light',   p:[4,5,6,7],     say:p=>`Adds ${p}% damage on a bronze day, ${p*2}% on silver and ${p*3}% on gold.`, hit:(d,p)=>d.base*p*d.medal },
  CHA:  { name:'Rallying Call', p:[2,3,4,5],     say:p=>`Adds ${p}% damage for every different skill you train that day, up to 5 skills.`, hit:(d,p)=>d.base*p*Math.min(5,d.kinds) },
  HEARTH:{ name:'By Your Side', p:[8,11,14,18],  say:p=>`Joins every fight. All your quests hit ${p}% harder.`, hit:(d,p)=>d.base*p },
};
function allyKind(id){
  const ab = /^p_ab_([A-Z]{3})_/.exec(id), sk = /^p_(.+)_(?:5|10|15|rare)$/.exec(id), k = ab ? ab[1] : id==='p_egg' || id.startsWith('p_trail_') || !sk ? 'HEARTH' : abilityOf(sk[1]);
  return ALLY[k] ? k : 'HEARTH';
}
const allyHit = (ally, day) => { if(!ally || !day.base) return 0; const A = ALLY[allyKind(ally.id)]; return Math.round(A.hit(day, A.p[ally.lv]/100)); };
const loyaltyLevel = pts => LOYALTY.filter(([n])=>pts>=n).length;
// On a companion's own page.
function allyHTML(p){
  const A = ALLY[allyKind(p.id)], lv = bondLevel(p.id), next = LOYALTY[lv];
  return `<div class="loyal"><div class="loyaltop"><span class="label">Boss skill</span><b>${A.name}</b></div><span>${A.say(A.p[lv])}</span>
    <span class="hint">${next ? `<b style="color:var(--gold)">As a ${next[1].toLowerCase()}${lv===2?' companion':''}:</b> ${A.p[lv]}% becomes ${A.p[lv+1]}%. ` : 'As strong as it gets. '}${state.profile.pet===p.id ? 'It helps you fight the weekly boss.' : 'Travel together to use it.'}</span></div>`;
}
// On the boss's page: who is helping, and how much they have done this week.
function allyRowHTML(){
  const def = currentCompanion(), X = R.boss;
  if(!def) return `<p class="hint" style="margin:0">Travel with a companion and it will help you fight. Pick one on the Hero tab.</p>`;
  const A = ALLY[allyKind(def.id)];
  return `<div class="field"><label>Fighting beside you</label><div class="triprow">${petArt(def, 52)}<div class="cm"><b>${esc(petNick(def)||def.name)} · ${A.name}</b><p>${A.say(A.p[bondLevel(def.id)])}</p></div><b class="num" style="color:var(--gold)" aria-label="${fmt(X.help)} damage from companions this week">+${fmt(X.help)}</b></div>
    <span class="hint">More loyalty makes the skill stronger. The companion you end a day with is the one that helped that day.</span></div>`;
}
// What it throws at the boss in the camp scene: [colour, highlight, pixels].
const ALLY_SHOT = {
  STR: ['#8a8a92','#c9c9d2',['.xxx.','xoxxx','xxxxx','xxxxx','.xxx.']], DEX: ['#68ba70','#d8ffd0',['x..x.','ox.ox','.ox.o','..x.x','...x.']], CON: ['#e49640','#ffe0b0',['xxxxx','xoxxx','xoxxx','.xxx.','..x..']],
  INT: ['#64a2e6','#e0f2ff',['..x..','..o..','xooox','..o..','..x..']], WIS: ['#ae86e6','#fff6b0',['x...x','.xox.','.ooo.','.xox.','x...x']], CHA: ['#e676a6','#ffd6e8',['.x.x.','xoxxx','xxxxx','.xxx.','..x..']], HEARTH: ['#f7a531','#ffe9a0',['x.x.x','.....','.xxx.','xooox','.xxx.']],
};
