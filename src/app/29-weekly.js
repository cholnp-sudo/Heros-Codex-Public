/* ============ What weekly quests bring ============ */
// Each time you do a weekly quest, up to its goal for the week, brings one supply and one point of loyalty. With the day's medal that makes WEEKLY.most a day at most, as much as a gold day, so splitting one habit into many quests gains nothing.
// The goals of a week count toward its medal when that helps (weekBest), and reaching gold on them alone lights one star a week. Streaks run in weeks: a goal met adds one, a week at least half done waits. All of it from state.fair.from on; only the count of weeks looks further back.
const WEEKLY = { most:3, half:.5 };
// The goal of a quest in the week of day k, as far as it could be done: no more than the days left after days away and days before the quest was made, when at least AWAY.least are left.
function weekGoal(t, k){
  const ws = weekStart(k), want = perWeek(cfgAt(t,k)); let left = 0;
  for(let i=0;i<7;i++){ const d = addDays(ws,i); if(isActive(t,d) && !quietDay(d)) left++; }
  return left >= AWAY.least ? Math.min(want, left) : want; }
const weekTimes = (t, k) => { const ws = weekStart(k); let n = 0; for(let d = ws; d <= k; d = addDays(d,1)) if(((state.log[d]||{})[t.id]||0) > 0) n++; return n; };   // from Monday up to and with day k
// How much of the week's goals is done by day k, in XP. Times past a goal add nothing.
function weekShare(k){
  let e = 0, p = 0; for(const t of state.tasks) if(isWeekly(t) && isActive(t,k)){ const g = weekGoal(t,k), xp = possibleXP(cfgAt(t,k)); e += Math.min(g, weekTimes(t,k))*xp; p += g*xp; }
  return { e, p }; }
// A week by its daily quests, or with the weekly goals added, whichever is better.
function weekBest(W, k){ const S = weekShare(k); return S.p && k >= state.fair.from && (S.e+W.e)/(S.p+W.p) > (W.p ? W.e/W.p : 0) ? { e:W.e+S.e, p:W.p+S.p } : W; }
// Worked out day by day inside compute(). run: weeks in a row before this one, n: times this week.
function weekBook(){
  const B = {}; let lit = false;
  const of = t => B[t.id] = B[t.id] || { n:0, run:0, best:0 }, met = (t, k, n) => n >= weekGoal(t,k), now = (t, k) => { const b = of(t); return b.run + (met(t,k,b.n) ? 1 : 0); };
  return {
    // The week before is over: what it did to each run.
    monday(k){ lit = false; const y = addDays(k,-1); for(const t of state.tasks) if(isWeekly(t)){ const b = of(t); if(isActive(t,y)){ const g = weekGoal(t,y), ws = weekStart(y);
        if(b.n >= g) b.run++; else if(b.n < g*WEEKLY.half && isActive(t,ws) && !Array.from({ length:7 }, (_,i)=>addDays(ws,i)).some(quietDay)) b.run = 0; } b.n = 0; } },
    // A weekly quest was done: what its streak of weeks adds, and whether it still counted toward the goal.
    done(t, k){ const b = of(t); b.n++; const r = now(t,k); b.best = Math.max(b.best, r); return { mult: k >= state.fair.from ? multFor(r) : 1, counts: b.n <= perWeek(cfgAt(t,k)) }; },
    // The first day the week's goals reach gold.
    star(k){ if(lit || k < state.fair.from) return false; const S = weekShare(k); return lit = S.p > 0 && medalFor(S.e/S.p)==='gold'; },
    result(k){ const out = {}; for(const t of state.tasks) if(isWeekly(t)){ const b = of(t), goal = perWeek(cfgAt(t,k)); out[t.id] = { n:b.n, goal, run:now(t,k), best:b.best, next:multFor(b.run + (b.n+1 >= weekGoal(t,k) ? 1 : 0)) }; } return out; } }; }
// After a tick: the goal of the week, or the supply it brought.
function weeklyCheer(before){
  for(const t of state.tasks){ const w = R.weekly[t.id], b = before.weekly[t.id]; if(!w || !b || w.n <= b.n || w.n > w.goal) continue;
    if(w.n===w.goal) toast('Weekly goal met', w.run>1 ? `${t.name}, ${w.run} weeks in a row.` : `${t.name}, ${w.n===1 ? 'once' : w.n+' times'} this week.`, 'moon');
    else if(R.supplies > before.supplies) toast('+1 supply', `${t.name}, ${w.n} of ${w.goal} this week.`, 'briefcase'); } }
const weeklyHow = () => `Each time earns 1 supply and 1 loyalty point, up to your goal for the week. Medals and weekly quests together bring ${WEEKLY.most} a day at most.`;
