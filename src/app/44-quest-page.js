/* ============ One quest and its year ============ */
// Every day of a year as a square, in two rows of half a year. A day you did it is lit, brighter for a bigger bubble. Nothing is said about the others.
let questYear = '';
function questGrid(t, y){
  const a = weekStart(y+'-01-01'), z = y+'-12-31', out = [], rgb = AB_RGB[abilityOf(t.skill)], top = Math.max(1, ...Object.values(R.days).map(d=>(d.items[t.id]||{}).base||0)); let i = 0, n = 0, m = '';
  for(let k=a; k<=z; k=addDays(k,1), i++){ if(k<y+'-01-01') continue; const x = Math.floor(i/7)%27*6, row = i<189 ? 0 : 1, it = ((R.days[k]||{}).items||{})[t.id], on = it && it.val>0; if(on) n++;
    if(k.slice(5,7)!==m && (k.slice(8)==='01')){ m = k.slice(5,7); const at = weekday(k)===1 ? x : x+6, over = at>=162; out.push(`<text x="${over ? 0 : at}" y="${(over ? 1 : row)*56+6}">${MON[m-1]}</text>`); }
    out.push(`<rect x="${x}" y="${i%7*6+9+row*56}" width="5" height="5" fill="${on ? `rgba(${rgb},${(.45+.55*it.base/top).toFixed(2)})` : k>R.today ? '#1d1715' : '#312824'}"${k===R.today ? ' stroke="#f2cd78" stroke-width="1"' : ''}/>`); }
  return `<svg class="qgrid" viewBox="-1 0 163 108" shape-rendering="crispEdges" role="img" aria-label="${n} day${n===1?'':'s'} in ${y}">${out.join('')}</svg>`; }
// What a quest asks for and gives, in one line.
const questWhat = t => [t.retired ? `Retired on ${niceDate(t.retired).split(', ')[1]}` : isWeekly(t) ? (perWeek(t)===1 ? 'Once a week' : perWeek(t)+' times a week') : isSide(t) ? (t.repeat ? 'Repeatable side quest' : 'Side quest') : daysAt(t, R.today) ? daysLabel(daysAt(t, R.today)) : 'Every day', `${t.type==='once' ? '' : 'up to '}${fmt(possibleXP(t))} XP`].join(' · ');
function questSheet(id, year){
  const t = state.tasks.find(x=>x.id===id && !x.deleted); if(!t) return; const L = Object.keys(R.days).filter(k=>((R.days[k].items[id]||{}).val||0)>0).sort(), now = R.today.slice(0,4), first = (L[0]||R.today).slice(0,4), y = year || now, s = skillById(t.skill), u = unitOf(t);
  const sum = L.reduce((a,k)=>a+(R.days[k].items[id].qty||0),0), xp = L.reduce((a,k)=>a+R.days[k].items[id].xp,0), stat = (v, l) => `<div class="stat"><b class="num">${v}</b><span>${l}</span></div>`, day = k => `${MON[k.slice(5,7)-1]} ${+k.slice(8)}, ${k.slice(0,4)}`, inYear = L.filter(k=>k.startsWith(y)).length, cur = R.cur[id]||0;
  const facts = [stat(fmt(L.length), L.length===1 ? 'Time done' : 'Times done'), stat(fmt(xp), 'XP earned'), ...(noMedal(t) || !cur ? [] : [stat(fmt(cur), 'Current streak')]), ...(noMedal(t) || !L.length ? [] : [stat(fmt(R.best[id]||0), 'Best streak')]), ...(isWeekly(t) && L.length ? [stat(fmt((R.weekly[id]||{}).run||0), 'Weeks in a row'), stat(fmt((R.weekly[id]||{}).best||0), 'Best run of weeks')] : []), ...(u && sum ? [stat(u==='min' ? fmtMin(Math.round(sum)) : fmtQ(sum), esc(unitTitle(u)))] : []), ...(L.length ? [stat(esc(day(L[0])), 'First time'), stat(esc(day(L[L.length-1])), 'Last time')] : [])];
  openSheet(`<div class="label" style="${abVar(s.ability)};color:rgb(var(--abr))">${esc(s.name)}</div><h2>${esc(t.name)}</h2><p class="hint qwhat">${questWhat(t)}</p>
    <div class="pageturn ${L.length ? '' : 'fresh'}"><button type="button" class="iconbtn" id="f-prev" aria-label="The year before" ${y>first?'':'disabled'}>${svg('left')}</button><span class="qyear"><b>${y}</b>${L.length ? `<span class="num">${inYear} day${inYear===1?'':'s'}</span>` : ''}</span><button type="button" class="iconbtn" id="f-next" aria-label="The year after" ${y<now?'':'disabled'}>${svg('right')}</button></div>
    ${questGrid(t, y)}
    ${L.length ? `<div class="stats">${facts.slice(0, facts.length-facts.length%2).join('')}</div>` : ''}
    ${isWeekly(t) ? how(weeklyHow(), 'A good week of weekly goals lights a star.', 'A week that is at least half done keeps the streak waiting.', { guide:'weekly-streaks' }) : ''}
    <div class="btnrow"><button class="btn gold" data-act="edit-task" data-id="${esc(id)}">Edit</button><button class="btn ${t.retired ? '' : 'danger'}" data-act="remove" data-id="${esc(id)}">${t.retired ? removeWord(t) : 'Remove'}</button></div><button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-prev').onclick = ()=>questSheet(id, String(y-1)); root.querySelector('#f-next').onclick = ()=>questSheet(id, String(+y+1));
  }, { same:'quest|'+id, calm:true });
}
// The quests of a skill, on its page.
function skillQuestsHTML(tasks){ const L = tasks.filter(t=>!t.deleted && (!t.retired || R.best[t.id]>0)); return L.length ? `<div class="rule">Quests</div><div class="list">${L.map(t=>`<button type="button" class="qline" data-act="quest-page" data-id="${esc(t.id)}"><span>${esc(t.name)}${t.retired ? ' <span class="muted">(retired)</span>' : ''}</span>${svg('right')}</button>`).join('')}</div>` : ''; }
