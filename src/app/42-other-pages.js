function viewSkills(){
  if(skillView) return viewSkill(skillView);
  const card = s=>{
    const L = R.skills[s.id];
    return `<button class="frame skillcard" style="${abVar(s.ability)}" data-act="skill" data-id="${s.id}"><div class="in">
      <div class="sigil">${svg(s.icon)}</div>
      <div class="skillmid"><div class="skillname">${esc(s.name)}</div>${bar('sk-'+s.id, L.into/L.need*100, 'thin abfill')}
        <div class="xp-row num" style="font-size:12px"><span>${fmt(L.into)} / ${fmt(L.need)}</span><span>${fmt(L.total)} total</span></div></div>
      <div class="skilllvl"><span class="label">Level</span><b class="num">${L.level}</b></div>
    </div></button>`;
  };
  const boxes = ABILITIES.map(([ab,name])=>{ const A = R.abilities[ab]; return `<a class="abox" style="${abVar(ab)}" href="#ab-${ab}" data-act="ability" data-id="${ab}"><span class="an">${name}</span><b class="num">${A.level}</b><span class="ax num">${fmt(A.total)} XP</span>${bar('ab-'+ab, A.into/A.need*100, 'thin abfill')}</a>`; }).join('');
  const groups = ABILITIES.map(([ab,name])=>{
    const list = state.skills.filter(s=>s.ability===ab);
    if(!list.length) return '';
    return `<div class="rule" id="ab-${ab}">${name}</div><div class="grid2">${list.map(card).join('')}</div>`;
  }).join('');
  return `<section class="frame gold hero"><div class="in">${topbarHTML()}</div></section><div class="rule">Abilities</div><div class="aboxes">${boxes}</div>${groups}
  <p class="hint" style="text-align:center">Skill XP counts toward its ability and your character level.</p>`;
}
function viewSkill(id){
  const s = skillById(id), L = R.skills[id] || levelInfo(0);
  const tasks = state.tasks.filter(t=>t.skill===id);
  const unitsHere = [...new Set(tasks.map(unitOf).filter(Boolean))];
  // last 28 days heat, aligned to weeks
  const end = R.today, startK = addDays(weekStart(end), -21);
  const cells = []; let maxXP = 1;
  for(let k=startK; k<=addDays(weekStart(end),6); k=addDays(k,1)){
    const d = R.days[k]; let x = 0;
    if(d) for(const t of tasks) x += (d.items[t.id]||{}).xp||0;
    maxXP = Math.max(maxXP, x); cells.push([k,x]);
  }
  const heat = cells.map(([k,x])=>{
    const fut = k > end, a = x ? .25 + .75*(x/maxXP) : 0;
    return `<i class="${k===end?'today':''}" title="${k}: ${x} XP" style="${x?`background:rgba(${AB_RGB[s.ability]},${a.toFixed(2)});border-color:rgba(${AB_RGB[s.ability]},${a.toFixed(2)})`:''}${fut?';opacity:.3':''}"></i>`;
  }).join('');
  const recent = [];
  for(let k=R.today; k>=R.start && recent.length<8; k=addDays(k,-1)){
    const d = R.days[k]; if(!d) continue;
    for(const t of tasks){ const it=d.items[t.id]; if(it && it.val) recent.push(`<div><span>${esc(niceDate(k))}<br><span class="muted" style="font-size:13px">${esc(t.name)}${unitOf(t) && it.qty ?' · '+qtyText(unitOf(t), it.qty):''}</span></span><b class="num" style="color:var(--gold)">+${it.xp}</b></div>`); }
  }
  const titles = titleDefs(R).filter(t=>t.skill===id);
  return `<button class="back" data-act="skills-back">${svg('left')}All skills</button>
  <section class="frame gold detailhead" style="${abVar(s.ability)}"><div class="in">
    <div class="top"><div class="sigil">${svg(s.icon)}</div><div style="flex:1;min-width:0"><div class="label">${esc(ABILITY_NAME[s.ability]||'')} skill</div><h1>${esc(s.name)}</h1></div>
      <div class="lvl-shield"><span><span class="l">LEVEL</span><span class="n num">${L.level}</span></span></div></div>
    ${bar('skd-'+id, L.into/L.need*100, 'abfill')}
    <div class="xp-row num"><span><b>${fmt(L.into)}</b> / ${fmt(L.need)} XP</span><span>${fmt(L.need-L.into)} to Level ${L.level+1}</span></div>
  </div></section>
  <div class="stats">
    <div class="stat"><b class="num">${fmt(L.total)}</b><span>Total XP</span></div>
    <div class="stat"><b class="num">${unitsHere.length ? qtyText(unitsHere[0], L.qty[unitsHere[0]]||0) : fmt(L.count)}</b><span>${!unitsHere.length ? 'Sessions' : unitsHere[0]==='min' ? 'Time logged' : 'Total '+esc(unitsHere[0])}</span></div>
    <div class="stat"><b class="num">${L.streak}</b><span>Current streak</span></div>
    <div class="stat"><b class="num">${L.best}</b><span>Best streak</span></div>
  </div>
  <div class="rule">Last 4 weeks</div>
  <div style="display:flex;flex-direction:column;gap:6px"><div class="heatlabels">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="heat">${heat}</div></div>
  <div class="rule">Titles</div>
  <div class="titlechips">${titles.map(t=>`<span class="tchip ${t.ok?'got':''}">${esc(t.name)} <span class="muted" style="font-weight:400">· ${esc(t.how)}</span></span>`).join('')}</div>
  <div class="rule">Recent</div>
  <div class="list">${recent.join('') || '<div><span class="muted">Nothing logged yet.</span></div>'}</div>`;
}

function viewTrophies(){
  const c = R.c;
  // current week
  const ws = weekStart(R.today), { e, p, ratio:wr, medal:wm } = weekNow();
  // calendar: 5 weeks
  const calStart = addDays(ws, -28 - calPage*35);
  let cal = ['M','T','W','T','F','S','S',''].map(x=>`<span class="h">${x}</span>`).join('');
  for(let w=0; w<5; w++){
    const wk = addDays(calStart, w*7);
    for(let i=0;i<7;i++){
      const k = addDays(wk,i), d = R.days[k], fut = k>R.today;
      const cls = fut ? 'future' : d && d.medal ? d.medal : d && d.earned ? 'some' : d && d.rest ? 'rest' : '';
      cal += (!fut && k >= R.start) ? `<button class="d ${cls} ${k===R.today?'today':''} ${(R.days[k]||{}).shielded?'shielded':''}" data-act="calday" data-id="${k}" aria-label="${esc(niceDate(k))}${(R.days[k]||{}).shielded?', shield used':''}${(R.days[k]||{}).rest?', rest day':''}">${parseKey(k).getDate()}</button>` : `<span class="d ${cls} ${k===R.today?'today':''}">${parseKey(k).getDate()}</span>`;
    }
    const W = R.weeks[wk];
    cal += `<span class="w">${W && W.medal ? `<span class="coin ${W.medal}" title="${W.medal} week">W</span>` : `<span class="none" title="${W?'No medal':'In progress'}"></span>`}</span>`;
  }
  const defs = R.defs;
  const got = defs.filter(d=>R.ach[d.id]).length;
  const achs = defs.map(d=>{
    const k = R.ach[d.id];
    const inner = `<div class="badge">${svg(d.icon)}</div><div class="an">${esc(d.name)}</div><div class="ad">${esc(d.desc)}</div>`;
    return k ? `<button type="button" class="ach t-${d.tier} got" data-act="ach-info" data-id="${esc(d.id)}" aria-label="${esc(d.name)}: earned">${inner}</button>` : `<div class="ach t-${d.tier}">${inner}</div>`;
  }).join('');
  const pets = petDefs().filter(p=>!p.needs || R.pets[p.needs]); const ownedN = pets.filter(p=>R.pets[p.id]).length;   // ability shinies stay hidden until their normal form is found
  const petCardHTML = p=>{ const got = !!R.pets[p.id];
    return `<button class="pet ${got?'got':''} ${p.form}" data-act="pet" data-id="${p.id}"><div class="petart">${p.group==='egg' && !got ? eggArt(50, (R.eggs.find(x=>x.id===p.id)||{}).warm||0, p.sprite) : petArt(p, 80, !got)}</div><div class="pn">${got ? esc(petTitle(p)) : '???'}</div><div class="ph">${got ? esc(petOrigin(p)) : esc(p.how)}</div></button>`; };
  return `${tentTopHTML()}${recapShelfHTML()}${featsHTML()}<div class="rule">Medals</div>
  <div class="medalcount">
    ${['bronze','silver','gold'].map(m=>`<div class="frame mc"><div class="in"><span class="coin ${m}">${m[0].toUpperCase()}</span><b class="num">${c.medals[m]}</b><span class="label">${m} days</span></div></div>`).join('')}
  </div>
  ${skyBannerHTML()}
  <section class="frame week"><div class="in">
    <div class="medal-line"><span><span class="label">This week</span><br><b class="num">${fmt(e)}</b> <span class="muted">of ${fmt(p)} XP possible</span></span>${wm?`<span class="chip ${wm}"><span class="dot"></span>${wm} pace</span>`:`<span class="chip"><span class="dot"></span>${Math.round(wr*100)}%</span>`}</div>
    ${bar('week', wr*100, 'goldfill')}
    <div class="calnav"><button class="iconbtn" data-act="calpage" data-n="1" aria-label="Earlier weeks" ${addDays(calStart,-1) < R.start ? 'disabled' : ''}>${svg('left')}</button>
      <span class="label">${esc(MON[parseKey(calStart).getMonth()]+' '+parseKey(calStart).getDate())} \u2013 ${esc(MON[parseKey(addDays(calStart,34)).getMonth()]+' '+parseKey(addDays(calStart,34)).getDate())}</span>
      <button class="iconbtn" data-act="calpage" data-n="-1" aria-label="Later weeks" ${calPage===0?'disabled':''}>${svg('right')}</button></div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px"><div class="cal">${cal}</div></div>
    <p class="hint" style="margin:0;text-align:center">Tap a day to see how it went.</p>
    <p class="hint" style="margin:0">Days earn Bronze at 50%, Silver at 75% and Gold at 90% of the XP available that day, before streak bonuses. Weeks are rated the same way, Monday to Sunday. A dashed gold ring means a shield protected your streaks.</p>
  </div></section>
  ${prizesHTML()}
  <div class="rule">Companions · ${ownedN}/${pets.length}</div>
  <p class="hint" style="margin:-8px 0 0;text-align:center">Each skill has companions at levels 5, 10 and 15, plus an elusive shiny that may appear when you complete its quests. Each ability has its own companions at levels 5, 10 and 15, and some say rarer things follow once you find them.</p>
  ${[['starter','Starter and egg'],['skill','Skill companions'],['ability','Ability companions']].map(([g,label])=>`<div class="label" style="text-align:center">${label}</div><div class="pets ${g==='skill'?'pets4':''}">${pets.map((p,i)=>[p,i]).filter(([p])=>(p.group==='egg' ? 'starter' : p.group)===g).map(([p])=>petCardHTML(p)).join('')}</div>`).join('')}
  <div class="rule">Achievements · ${got}/${defs.length}</div>
  <div class="achs">${achs}</div>`;
}

let tomeOpen = false; const tomeSkills = new Set();
function tomeHTML(){
  const qs = {}; let activeDays = 0, best = ['', 0];
  for(const k in R.days){ const d = R.days[k]; if(d.xp > 0){ activeDays++; if(d.xp > best[1]) best = [k, d.xp]; }
    for(const id in d.items){ const it = d.items[id]; if(!it.val) continue;
      const q = qs[id] || (qs[id] = {n:0, amt:0, xp:0, first:k, last:k, top:0, days:new Set()});
      q.n++; q.amt += it.qty||0; q.xp += it.xp; if(k < q.first) q.first = k; if(k > q.last) q.last = k; q.top = Math.max(q.top, it.qty||0); } }
  const units = {};
  for(const t of state.tasks){ const u = unitOf(t), q = qs[t.id]; if(u && q) units[u] = (units[u]||0) + q.amt; }
  const amtText = (u, n)=> u==='min' ? fmtMin(Math.round(n)) : fmtQ(n);
  const stat = (v, l)=>`<div class="stat"><b class="num">${v}</b><span>${l}</span></div>`;
  const shortDate = k => k ? `${MON[parseKey(k).getMonth()]} ${parseKey(k).getDate()}, ${parseKey(k).getFullYear()}` : '—';
  const unitRows = Object.keys(units).sort((a,b)=>a==='min'?-1:b==='min'?1:0).map(u=>stat(amtText(u, units[u]), esc(unitTitle(u)))).join('');
  const skillBlock = s=>{
    const L = R.skills[s.id] || levelInfo(0), tasks = state.tasks.filter(t=>t.skill===s.id && !t.deleted);
    const days = new Set(); let first = '', last = '';
    for(const t of tasks){ const q = qs[t.id]; if(!q) continue; if(!first || q.first < first) first = q.first; if(q.last > last) last = q.last; }
    for(const k in R.days) if(tasks.some(t=>(R.days[k].items[t.id]||{}).val > 0)) days.add(k);
    const su = {}; for(const t of tasks){ const u = unitOf(t), q = qs[t.id]; if(u && q) su[u] = (su[u]||0) + q.amt; }
    const qrows = tasks.map(t=>{ const q = qs[t.id], u = unitOf(t);
      const detail = !q ? 'Not done yet' : `${q.n}×${u ? ' · '+qtyText(u, q.amt)+' total · best '+qtyText(u, q.top) : ''} · best streak ${R.best[t.id]||0} · last ${esc(shortDate(q.last))}`;
      return `<div><span>${esc(t.name)}${t.retired?' <span class="muted">(retired)</span>':''}<br><span class="muted" style="font-size:13px">${detail}</span></span><b class="num" style="color:var(--gold)">${fmt(q?q.xp:0)} XP</b></div>`; }).join('');
    const open = tomeSkills.has(s.id);
    return `<details class="tskill" data-sid="${esc(s.id)}" style="${abVar(s.ability)}" ${open?'open':''}><summary><div class="sigil">${svg(s.icon)}</div><div class="mm"><b>${esc(s.name)}</b><span>Level ${L.level} · completed ${fmt(L.count)} time${L.count===1?'':'s'}</span></div>${svg('chevron','chev')}</summary>
      <div class="tbody"><div class="stats">${stat(fmt(L.total), 'Total XP')}${stat(fmt(L.count), 'Times completed')}${stat(fmt(days.size), 'Days trained')}${Object.keys(su).map(u=>stat(amtText(u, su[u]), esc(unitTitle(u)))).join('')}${stat(L.streak, 'Current streak')}${stat(L.best, 'Best streak')}${stat(esc(shortDate(first)), 'First logged')}${stat(esc(shortDate(last)), 'Last logged')}</div>
      ${qrows ? `<div class="list">${qrows}</div>` : '<p class="hint" style="margin:0">No quests for this skill yet.</p>'}</div></details>`;
  };
  return `<details class="mycard tome" id="tome" ${tomeOpen?'open':''}><summary><span class="sectitle">Tome of Records</span><span class="seccount">${fmt(activeDays)} day${activeDays===1?'':'s'} recorded</span>${svg('chevron','chev')}</summary>
  <div class="mybody">
    <div class="label sub">Overall</div>
    <div class="stats">${stat(fmt(R.c.quests), 'Quests completed')}${stat(fmt(activeDays), 'Days active')}${stat(fmt(R.c.sideDone), 'Side quests done')}${stat(fmt(R.c.perfect), 'Perfect days')}${stat(fmt(R.c.medals.gold)+' · '+fmt(R.c.medals.silver)+' · '+fmt(R.c.medals.bronze), 'Gold · silver · bronze days')}${stat(fmt(R.c.bestDayRun), 'Most days in a row')}${stat(best[1] ? fmt(best[1])+' XP' : '0 XP', best[0] ? 'Best day · '+esc(shortDate(best[0])) : 'Best day')}${stat(activeDays ? fmt(Math.round(R.char.total/activeDays))+' XP' : '0 XP', 'Average active day')}</div>
    ${unitRows ? `<div class="label sub">Totals</div><div class="stats">${unitRows}</div>` : ''}
    <div class="label sub">Skills</div>
    <div>${state.skills.map(skillBlock).join('') || '<p class="hint">No skills yet.</p>'}</div>
    <p class="hint" style="margin:0;text-align:center">Tap a skill to see each of its quests.</p>
  </div></details>`;
}
function viewHero(){
  const p = state.profile, T = titleDefs(R), cur = currentTitle(R);
  const totalTime = Object.values(R.skills).reduce((a,s)=>a+s.minutes,0);
  const skillRows = state.skills.map(s=>`<div class="mrow" style="${abVar(s.ability)}"><div class="sigil">${svg(s.icon)}</div><div class="mm"><b>${esc(s.name)}</b><span>${esc(ABILITY_NAME[s.ability]||'')} · ${state.tasks.filter(t=>t.skill===s.id && !t.retired).length} active quest(s)</span></div><button class="btn" data-act="edit-skill" data-id="${s.id}">Edit</button></div>`).join('');
  const questRows = state.tasks.filter(t=>!t.deleted).map(t=>`<div class="mrow ${t.retired?'retired':''}" style="${abVar(abilityOf(t.skill))}"><div class="sigil">${svg(skillById(t.skill).icon)}</div><div class="mm"><b>${esc(t.name)}</b><span>${t.type==='once' ? `${t.xp} XP, once a day` : t.type==='tiers' ? t.tiers.map(x=>`${esc(tierLabel(t,x.amt))}: ${x.xp} XP`).join(' · ') : `${t.xp} XP per ${t.unit} min · goal ${fmtMin(t.target)}`}${isWeekly(t)?' · weekly, '+perWeek(t)+'× a week':''}${t.days && !noMedal(t)?' · '+daysLabel(t.days):''}${isSide(t)?' · side quest'+(R.sideDone[t.id]?' (done)':''):''}${t.oneOf?' · '+(GROUP_NAME[t.oneOf]||t.oneOf).toLowerCase():''}${t.retired?' · retired':''}</span></div><button class="btn" data-act="edit-task" data-id="${t.id}">Edit</button></div>`).join('');
  return `<section class="frame gold profile"><div class="in">
    ${portraitHTML()}
    <label class="btn gold" for="f-photo">Change portrait</label>
    <input type="file" id="f-photo" accept="image/*" hidden>
    <div class="field"><label for="f-heroname">Name</label><input id="f-heroname" value="${esc(p.name)}" placeholder="Your hero’s name" autocomplete="off"></div>
    <div class="field"><label>Title</label><div class="titlechips">${T.filter(t=>t.ok).map(t=>`<button class="tchip got ${t.name===cur?'sel':''}" data-act="title" data-id="${t.id}">${esc(t.name)}</button>`).join('')}</div>
      <span class="hint">${T.filter(t=>!t.ok).length} more titles to unlock through levels, skills and achievements.</span></div>
  </div></section>
  <div class="stats">
    <div class="stat"><b class="num">${R.char.level}</b><span>Level</span></div>
    <div class="stat"><b class="num">${fmt(R.char.total)}</b><span>Total XP</span></div>
    <div class="stat"><b class="num">${fmtMin(totalTime)}</b><span>Time trained</span></div>
    <div class="stat"><b class="num">${R.c.bestStreak}</b><span>Longest streak</span></div>
  </div>
  ${tentBannerHTML()}
  ${gearBannerHTML()}
  ${tomeHTML()}
  <div class="rule">Quests</div>
  <div class="mlist">${questRows}</div>
  <button class="btn primary block" data-act="ideas">Add a quest</button>
  <div class="rule">Skills</div>
  <div class="mlist">${skillRows}</div>
  <button class="btn block" data-act="new-skill">Add a skill</button>
  <div class="rule">Companion</div>
  ${(()=>{ const owned = ownedPets().filter(x=>!tripFor(x.id));
    if(!owned.length) return `<p class="hint" style="margin:0;text-align:center">No companions yet. Your next arrives when a skill or ability reaches level 5, or by a lucky shiny drop on any quest. Once you have one, choose it here to show it on your Quests page.</p>`;
    return `<div class="pickpets"><button class="pick ${!state.profile.pet?'sel':''}" data-act="pick-pet" data-id=""><span class="pickart muted">None</span><span>No companion</span></button>${owned.map(x=>`<button class="pick ${state.profile.pet===x.id?'sel':''}" data-act="pick-pet" data-id="${x.id}"><span class="pickart">${petArt(x, 72)}</span><span>${esc(x.name)}</span></button>`).join('')}</div>`; })()}
  <div class="rule">Friend card badges</div>
  ${(()=>{ const earned = R.defs.filter(d=>R.ach[d.id]), sel = (state.profile.showcase||[]).filter(id=>R.ach[id]);
    if(!earned.length) return `<p class="hint" style="margin:0;text-align:center">Earn achievements first (they’re in your tent at the camp), then choose up to 3 to show on your friend card.</p>`;
    return `<p class="hint" style="margin:0;text-align:center">Choose up to 3 achievements to show on your friend card. Friends see their names, so one about a skill also names the skill \u00b7 ${sel.length}/3 chosen</p>
    <div class="achs">${earned.map(d=>{ const on = sel.includes(d.id); return `<button class="ach got t-${d.tier} pickbadge ${on?'sel':''}" data-act="badge" data-id="${d.id}" aria-pressed="${on}"><div class="badge">${svg(d.icon)}</div><div class="an">${esc(d.name)}</div>${on?`<div class="ad">Showing #${sel.indexOf(d.id)+1}</div>`:''}</button>`; }).join('')}</div>`; })()}
  <div class="rule">Conditions</div>
  <div class="mlist">${state.conditionDefs.map(c=>`<div class="mrow"><div class="sigil cond-${c.kind}">${svg(c.icon)}</div><div class="mm"><b>${esc(c.name)}</b><span>${c.kind==='good'?'Positive':'Negative'}${c.desc?' · '+esc(c.desc):''}</span></div><button class="btn" data-act="edit-cond" data-id="${c.id}">Edit</button></div>`).join('') || '<div class="mrow"><span class="muted">No conditions yet.</span></div>'}</div>
  <button class="btn block" data-act="new-cond">Add a condition</button>
  <p class="hint" style="text-align:center;margin:0">Leveling is measured in full days: a day where you complete every daily quest for that skill, ability or your character (weekly quests count as often as you plan to do them). Level 2 takes 4 full days, then 6, 10, 13, 16, 19, then 2 more days each level. Partial days, streak bonuses, weekly and side quests all count, and adding quests raises what future levels need without taking away levels you have earned.</p>`;
}
function viewSettings(){
  return `<div class="rule">Sound</div>
  <div class="mlist"><div class="mrow"><div class="sigil">${svg('note')}</div><div class="mm"><b>Sound effects</b><span>Chimes for quests, medals, levels and new companions</span></div><button class="btn ${soundOn()?'gold':''}" data-act="sound" aria-pressed="${soundOn()}">${soundOn()?'On':'Off'}</button></div>
    <div class="mrow"><div class="sigil">${svg('flame')}</div><div class="mm"><b>Campfire music</b><span>${soundOn() ? 'A crackling fire and a quiet piano that follow you around the app, with drums in a boss fight' : 'Turn on sound effects first'}</span></div><button class="btn ${hearthOn()?'gold':''}" data-act="hearth" aria-pressed="${hearthOn()}" ${soundOn()?'':'disabled'}>${hearthOn()?'On':'Off'}</button></div></div>
  <div class="rule">Backup</div>
  <p class="hint" style="margin:0">Your progress is saved on this phone only. Save a backup now and then so you can restore it if you ever delete the app.</p>
  <div class="btnrow"><button class="btn gold" data-act="export">Save backup</button><button class="btn" data-act="import">Restore backup</button></div>
  ${damagedSave() ? `<button class="linkbtn" data-act="copy-damaged" style="align-self:center">Copy the damaged save that was set aside</button><button class="linkbtn" data-act="drop-damaged" style="align-self:center">Delete the damaged save</button>` : ''}
  ${privacyHTML()}
  <button class="btn danger block" data-act="reset-ask">${DEMO?'Clear sample data and start fresh':'Reset all progress'}</button>
  <div class="verrow"><span class="hint">App version ${esc(APP_VERSION)}</span><button class="linkbtn" data-act="check-update">Check for updates</button></div>`;
}
