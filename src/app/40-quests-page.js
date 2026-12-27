/* ============ UI state ============ */
let R = null;   // everything worked out from the save: see compute()
let view = 'today', viewDate = todayKey(), skillView = null;
try{ const v = sessionStorage.getItem('hcp-view'); if(v && ['today','camp','boss','trophies','friends','hero','settings'].includes(v)) view = v; }catch(e){}
const barMem = {};

function bar(id, pct, cls){
  pct = Math.max(0, Math.min(100, pct));
  const from = barMem[id]!=null ? barMem[id] : pct;
  return `<div class="bar ${cls||''}"><i data-bar="${id}" data-w="${pct}" style="width:${from}%"></i></div>`;
}
function fitNames(){
  document.querySelectorAll('.namerow h1').forEach(el=>{ let fs = 20; el.style.fontSize = ''; el.classList.remove('two'); while(el.scrollWidth > el.clientWidth && fs > 14){ fs -= .5; el.style.fontSize = fs+'px'; } if(el.scrollWidth > el.clientWidth){ el.classList.add('two'); while((el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight+1) && fs > 10){ fs -= .5; el.style.fontSize = fs+'px'; } } });   // a long name makes room for the signs beside it
  document.querySelectorAll('.skillname').forEach(el=>{ let fs = 15; el.style.fontSize = ''; while(el.scrollWidth > el.clientWidth + 0.5 && fs > 9){ fs -= 0.5; el.style.fontSize = fs + 'px'; } });
}
if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitNames);   // the lettering arrives just after the first picture, and is wider: measure again
function settleBars(){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    document.querySelectorAll('[data-bar]').forEach(el=>{ el.style.width = el.dataset.w + '%'; barMem[el.dataset.bar] = +el.dataset.w; });
  }));
}
function portraitHTML(){
  const p = state.profile;
  const init = esc((p.name||'?').trim().charAt(0).toUpperCase() || '?');
  const fr = bossFrame(), open = `<div class="portrait ${fr?'framed':''}">`, ring = fr ? ringArt(fr) : '';
  return p.portrait ? `${open}<div style="background-image:url('${p.portrait}')" role="img" aria-label="Portrait"></div>${ring}</div>` : `${open}<div aria-hidden="true">${heroHead(state.hero, heroGear())}</div>${ring}</div>`;
}
function currentCompanion(){ const id = state.profile.pet; if(!id || !R.pets[id]) return null; return petDefs().find(p=>p.id===id) || null; }
function topbarHTML(camp){
  const ch = R.char;
  return `<div class="topbar"><button class="pbtn" data-act="tab" data-id="hero" aria-label="Open your hero page">${portraitHTML()}</button>
    <div style="min-width:0"><div class="namerow"><h1>${esc(state.profile.name || 'Unnamed Hero')}</h1>${camp && opensOn(2) ? journalBtnHTML(viewDate) : ''}</div><div class="sub num"><b>${esc(currentTitle(R))}</b>${camp ? opensOn(2) ? shieldsHTML() : '' : `<span>${fmt(ch.need-ch.into)} XP to level ${ch.level+1}</span>`}</div>${bar('char', ch.into/ch.need*100, 'thin')}</div>
    <div class="lvl-shield sm" aria-label="Level ${ch.level}"><span><span class="l">LEVEL</span><span class="n num">${ch.level}</span></span></div></div>`;
}
function campHTML(){
  return `<div class="campwrap">${sceneHTML()}${bossTagHTML()}<button class="firebtn" data-act="gather" aria-label="Campfire: gather embers"><span id="firepile" class="num" hidden></span></button></div>${R.camp.lit || guideStep() ? '' : '<p class="docknote">Finish a quest to light the fire</p>'}`;
}
// Your embers, in the corner of the camp. It says Build when you can afford something.
let lastEmbers = null;
function emberTagHTML(){
  const n = Math.max(0, embers()), can = CAMP.some(b=>{ const c = b.cost[campLv(b.id)]; return c && c<=n; }) || canBuildTown(state.trail.at), up = lastEmbers!=null && n>lastEmbers; lastEmbers = n;
  return `<button class="embertag" data-act="camp" aria-label="Embers and buildings: ${fmt(n)} embers${R.camp.lit ? `, +${rateText()} an hour` : ''}${can?'. Something can be built':''}"><span class="tag2"><i class="ember" id="emberico"></i><b class="num ${up?'bump':''}">${fmt(n)}</b>${can?'<em>Build</em>':''}</span></button>`;
}
// Streak shields, next to your title.
function shieldsHTML(){ const n = R.shield.n; return `<span class="badges"><button data-act="shields" aria-label="Streak shields: ${n} of ${R.shield.max}">${svg('shield')}<b>${n}</b></button></span>`; }
const rateText = () => fmtQ(R.camp.rate);
function showPile(){ const el = $('#firepile'); if(!el) return; const n = campSync(); if(el.dataset.name){ el.textContent = n<1 ? el.dataset.name : `Gather ${fmt(n)}`; el.parentNode.classList.toggle('new', n>=1); } else { el.hidden = n<1; el.textContent = '+' + fmt(n); } }
function gather(){
  const n = campSync(); if(n<1) return openCamp('fire');
  const from = Camp.firePoint(), ico = $('#emberico'), r = ico && ico.getBoundingClientRect(), c = state.camp; c.got += n; c.pile -= n; c.hours = 0; save(); dataDirty = false;
  if(from){ Fx.burst(from.x, from.y, ['#f7a531','#ffe9a0','#ec6a22'], 14, 160); if(r) Fx.flyTo(from.x, from.y, { x:r.left+r.width/2, y:r.top+r.height/2 }, ['#f7a531','#ffe9a0'], Math.min(16, 5+Math.floor(n/12))); }
  if(from && !r){ const el = document.createElement('div'); el.className = 'floatxp num'; el.setAttribute('role','status'); el.innerHTML = `<i class="ember"></i> +${fmt(n)}`; el.style.left = from.x+'px'; el.style.top = from.y-24+'px'; document.body.appendChild(el); setTimeout(()=>el.remove(), 1200); }   // on the Quests page your embers aren't in sight
  sfx('check'); setTimeout(()=>{ if(onScene()) render(); }, STILL.matches ? 0 : 520);
}
function buildCamp(id){
  const b = CAMP.find(x=>x.id===id), l = campLv(id)+1, c = b.cost[l-1]; if(!c || c > embers()) return; newDay();   // the screen may have been open past midnight
  const had = townsOpen(); closeSheet(); view = 'camp'; atPlace = id; skillView = null; mutate(()=>{ state.camp.built.push({ id, l, k:todayKey(), c }); }); window.scrollTo(0,0);
  const p = Camp.pointOf(id); if(p) Fx.burst(p.x, p.y, ['#d9ad55','#ffe9a0','#b98a5a','#ffffff'], 40, 300); Camp.cheer(); sfx('level');
  toast(l===1 ? `${b.name} built` : `${b.name} upgraded`, b.eff(l), b.icon); if(!had && townsOpen()) toast('Room for a town', 'Every building stands. Someone would like to live here.', 'home');
}
function sceneHTML(){
  const def = currentCompanion(), slot = '<span class="campslot" id="campslot"></span>';
  return `<button class="camp-scene" data-act="tab" data-id="camp" aria-label="Your camp${def ? `, with ${esc(petTitle(def))} resting by the campfire` : ''}">${slot}</button>`;
}

/* ============ Views ============ */
// A small medal on a ribbon, for the bar of the day.
const MEDAL_PX = ['.rrr...rrr.','.rRr...rRr.','..rRr.rRr..','...rRrRr...','...ooooo...','..olllmmo..','.ollmmmmdo.','.olmmwmmdo.','.olmwwwmdo.','.ommmwmmdo.','.ommmmmddo.','..omddddo..','...ooooo...'], MEDAL_TONES = { bronze:['#ffd0a6','#c47b45','#8a4f28','#ffe9d2','#3a1d0e'], silver:['#ffffff','#b9c1c9','#7c868f','#ffffff','#262c33'], gold:['#fff0b8','#f0c24c','#ad7d18','#fffbe6','#45300a'] };
const medalMemo = {}, medalArt = m => medalMemo[m] = medalMemo[m] || (()=>{ const [l,mid,d,w,o] = MEDAL_TONES[m], C = { r:'#8e2417', R:'#e5452e', l, m:mid, d, w, o }; return `<svg viewBox="0 0 11 13" width="24" height="28" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(MEDAL_PX.flatMap((r,y)=>[...r].flatMap((c,x)=>c==='.' ? [] : [[x,y,C[c]]])))}</svg>`; })();
const plusHTML = kind => `<button type="button" class="plusbtn" data-act="ideas" data-id="${kind}" aria-label="Add a ${kind} quest"><i></i></button>`;
function viewToday(){
  const k = viewDate, d = R.days[k] || {earned:0, possible:0, xp:0, ratio:0, medal:'', items:{}};
  const isToday = k === R.today;
  const pct = d.possible ? Math.min(100, d.ratio*100) : 0;
  const m = RULES.medals;
  const to = (medal, name) => `${fmt(Math.ceil(medal*d.possible - d.earned))} to ${name}`;
  const next = !d.possible ? '' : d.ratio < m.bronze ? to(m.bronze, 'Bronze') : d.ratio < m.silver ? to(m.silver, 'Silver') : d.ratio < m.gold ? to(m.gold, 'Gold') : d.full ? 'Flawless day' : 'Gold secured';
  const T = state.tasks.map(t=>shownAt(t,k)), all = T.filter(t=>isActive(t,k));
  const off = awayOn(k), idle = off, tasks = all.filter(t=>!noMedal(t) && dueOn(t,k) && !idle), resting = all.filter(t=>!noMedal(t) && (idle || !dueOn(t,k))), weekly = all.filter(t=>isWeekly(t));
  const sides = T.filter(t=>isSide(t) && !t.retired && (t.repeat || !R.sideDone[t.id] || R.sideDone[t.id]===k));
  const sidesDone = state.tasks.filter(t=>isSide(t) && !t.repeat && !t.deleted && R.sideDone[t.id] && R.sideDone[t.id]!==k).sort((a,b)=>R.sideDone[b.id].localeCompare(R.sideDone[a.id]));
  const e0 = state.log[k] || {};
  const groupDone = {}; tasks.forEach(t=>{ if(t.oneOf && e0[t.id]) groupDone[t.oneOf] = true; });
  const wk = weekStart(k), weekCount = id => { let n=0; for(let i=0;i<7;i++){ const kk = addDays(wk,i); if(kk<=R.today && (state.log[kk]||{})[id]) n++; } return n; };
  const slots = {}; tasks.forEach(t=>{ const g = t.oneOf || t.id; slots[g] = slots[g] || !!e0[t.id]; });   // quests that share a slot (exercise) count once
  const slotN = Object.keys(slots).length, doneN = Object.values(slots).filter(Boolean).length;
  const away = isToday ? foldedNow(tasks) : new Set(), one = t=>questRow(t, k, d, {dim: t.oneOf && groupDone[t.oneOf] && !e0[t.id]}), folded = inOrder(tasks).filter(t=>away.has(t.id));
  const rows = dailyHTML(tasks, k, one, away) + (folded.length ? `<details class="abgroup donefold" data-g="done" ${openGroups.has('done')?'open':''}><summary><span class="abname">Done today</span><span class="abcount">${folded.length} quest${folded.length>1?'s':''}</span>${svg('chevron','chev')}</summary><div class="quests">${folded.map(one).join('')}</div></details>` : '');
  return `
  ${DEMO ? `<div class="banner"><span>You’re viewing <b>sample progress</b>.</span><button class="linkbtn" data-act="reset-ask">Start fresh</button></div>` : ''}
  <section class="frame gold hero camp ${d.medal ? 'm-'+d.medal : ''}"><div class="in">
    ${topbarHTML(true)}
    ${campHTML()}
    <div class="daybar">
      <button class="iconbtn" data-act="day" data-n="-1" aria-label="Previous day">${svg('left')}</button>
      <div><h2>${isToday ? 'Today' : `${esc(niceDate(k).split(',')[0])} <span>${esc(niceDate(k).split(', ')[1])}</span>`}</h2>
        <div class="dnext num">${d.possible ? `<b>${fmt(d.earned)}</b> of ${fmt(d.possible)} XP \u00b7 ${esc(next)}` : off && !restDay(k) ? 'Time away, nothing due' : resting.length ? 'Rest day, nothing due' : 'No daily quests yet'}</div></div>
      <button class="iconbtn" data-act="day" data-n="1" aria-label="Next day" ${isToday?'disabled':''}>${svg('right')}</button>
      <div class="track">${bar('day-'+k, pct, 'goldfill')}${['bronze','silver','gold'].map(x=>`<span class="pin ${d.ratio>=m[x]?'hit':''}" style="left:${m[x]*100}%" role="img" aria-label="${x}${d.ratio>=m[x]?', earned':''}">${medalArt(x)}</span>`).join('')}</div>
    </div>
  </div></section>
  <div class="daylists">
  ${isToday ? '' : `<div class="pastbar"><span>Viewing <b>${esc(niceDate(k))}</b></span><button class="btn primary" data-act="today">Back to today</button></div>`}
  ${d.shielded ? `<div class="shieldbar">${svg('shield')}<span>A shield protected your streaks on this day.</span></div>` : ''}
  ${isToday ? awayHTML() + lookCardHTML() + guideHTML() + roadHTML() + recapBannerHTML() + letterHTML() + backupNoteHTML() + (!opensOn(3) || firstHour() || idle && !vowTask(k) ? '' : vowHTML()) : ''}
  <div class="qhead"><h2>Daily quests</h2><span class="num">${slotN ? `${doneN} of ${slotN} done` : ''}${d.xp ? `${slotN ? ' \u00b7 ' : ''}<b>+${fmt(d.xp)} XP</b>` : ''}</span>${orderBtn(tasks.length+resting.length)}${rows||resting.length ? plusHTML('daily') : ''}</div>
  ${rows ? rows : resting.length ? `<p class="hint" style="margin:0">Nothing is due ${isToday?'today':'on this day'}.</p>` : `<p class="hint" style="margin:0">Daily quests feed the campfire and count toward your bronze, silver and gold days.</p>`}
  ${resting.length ? `<details class="abgroup" data-g="resting" ${openGroups.has('resting')?'open':''}><summary><span class="abname">${isToday?'Not today':'Not on this day'}</span><span class="abcount">${resting.length} quest${resting.length>1?'s':''}${resting.some(t=>e0[t.id]) ? ` \u00b7 <b>${resting.filter(t=>e0[t.id]).length} done</b>` : ''}</span>${svg('chevron','chev')}</summary><p class="hint" style="margin:0;padding:0 12px 10px">Resting doesn’t break a streak. Do one anyway for bonus XP.</p><div class="quests">${resting.map(t=>questRow(t, k, d, {off:!dueOn(t,k)})).join('')}</div></details>` : ''}
  ${rows||resting.length ? '' : '<button class="btn primary block" data-act="ideas" data-id="daily">Add a daily quest</button>'}
  <div class="qhead"><h2>Weekly quests</h2>${weekly.length ? `<span class="num">${weekly.filter(t=>weekCount(t.id)>=perWeek(t)).length} of ${weekly.length} done</span>` : ''}${plusHTML('weekly')}</div>
  ${weeklyHTML(weekly, weekCount, k, d) || `<p class="hint" style="margin:0">Things to do a few times a week. They earn XP, supplies and loyalty, but don\u2019t count toward day medals.</p>`}
  <div class="qhead"><h2>Side quests</h2>${plusHTML('side')}</div>
  ${sidesHTML(sides, k, d) || `<p class="hint" style="margin:0">Adventures with no schedule, done once or repeated whenever you like. They earn XP but don\u2019t count toward day medals.</p>`}
  ${sidesDone.length ? `<details class="sidedone" data-g="side-done" ${openGroups.has('side-done')?'open':''}><summary><span class="label">Completed side quests \u00b7 ${sidesDone.length}</span>${svg('chevron','chev')}</summary>
    <div class="list">${sidesDone.map(t=>`<div><span>${esc(t.name)}<br><span class="muted" style="font-size:13px">${esc(skillById(t.skill).name)} \u00b7 ${esc(niceDate(R.sideDone[t.id]))}</span></span><span style="display:flex;align-items:center;gap:12px"><b class="num" style="color:var(--gold)">+${fmt(t.xp)}</b><button class="linkbtn" data-act="side-undo" data-id="${t.id}">Undo</button></span></div>`).join('')}</div></details>` : ''}</div>`;
}
// Weekly quests, ready to tick. One that has reached its number for the week folds away, but never on the day you tick it.
// Finished daily quests wait in a fold under the others. A tick never moves a quest while you look: one goes there when the page is opened anew (render) or you come back to the app.
let foldSet = null, foldDay = '';
function foldedNow(tasks){ const e = state.log[R.today]||{}; if(!foldSet || foldDay!==R.today){ foldDay = R.today; foldSet = new Set(tasks.filter(t=>e[t.id]).map(t=>t.id)); } return new Set([...foldSet].filter(id=>e[id])); }
function weeklyHTML(list, count, k, d){
  const e = state.log[k] || {}, L = ABILITIES.flatMap(([ab])=>list.filter(t=>abilityOf(t.skill)===ab)), rested = t => !e[t.id] && count(t.id)>=perWeek(t), met = L.filter(rested), open = L.filter(t=>!rested(t)), rows = X => `<div class="quests">${X.map(t=>questRow(t, k, d, {week:count(t.id)})).join('')}</div>`;
  return (open.length ? rows(open) : '') + (met.length ? `<details class="abgroup" data-g="weekly-met" ${openGroups.has('weekly-met')?'open':''}><summary><span class="abname">Done for ${weekStart(k)===weekStart(R.today) ? 'this' : 'that'} week</span><span class="abcount">${met.length} quest${met.length>1?'s':''}</span>${svg('chevron','chev')}</summary>${rows(met)}</details>` : ''); }
// How often you did it this week: one small gem for each time you planned.
const weekGems = (n, goal) => `<span class="wkgems ${n>=goal?'met':''}" role="img" aria-label="${n} of ${goal} this week">${Array.from({ length:goal }, (_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}${n>goal ? `<b class="num">+${n-goal}</b>` : ''}</span>`;
const openGroups = new Set();   // folds that stay open when the page is drawn again
// Side quests, ready to tick. With a long list only the newest show, and the rest wait in one group. A tick never moves a quest.
const SIDE_SHOWN = 5;
function sidesHTML(list, k, d){
  const L = ABILITIES.flatMap(([ab])=>list.filter(t=>abilityOf(t.skill)===ab)), at = t => state.tasks.indexOf(t), newest = new Set(L.length<=SIDE_SHOWN+1 ? L : L.slice().sort((a,b)=>(b.created||'').localeCompare(a.created||'') || at(b)-at(a)).slice(0,SIDE_SHOWN)), more = L.filter(t=>!newest.has(t)), done = more.filter(t=>(state.log[k]||{})[t.id]).length, rows = X => `<div class="quests">${X.map(t=>questRow(t, k, d, {side:true})).join('')}</div>`;
  return (L.length ? rows(L.filter(t=>newest.has(t))) : '') + (more.length ? `<details class="abgroup" data-g="side-more" ${openGroups.has('side-more')?'open':''}><summary><span class="abname">More side quests</span><span class="abcount">${more.length} quests${done ? ` \u00b7 <b>${done} done</b>` : ''}</span>${svg('chevron','chev')}</summary>${rows(more)}</details>` : ''); }
// The left part of a row opens the page of its quest (.qopen lies over it). Right after a celebration or a sitting it doesn't: that tap was meant for what just went away.
let rowsFrom = 0;
const rowsRest = () => { rowsFrom = performance.now()+600; };
// Up to three short amounts stand in the row itself, as plain numbers. Longer ones (names of your own, large numbers) get a line below, as big bubbles.
const shortAmt = x => x.name || fmtQ(x.amt), fitsRow = t => t.tiers.length<4 && t.tiers.reduce((n,x)=>n+Math.max(2, shortAmt(x).length), 0)<=9;
function questRow(t, k, d, opt){
  opt = opt || {};
  const it = d.items[t.id] || {val:0, xp:0, streak:0, mult:1};
  const s = skillById(t.skill), done = it.val>0;
  const isToday = k===R.today;
  const streakN = isToday ? R.cur[t.id] : it.streak;
  const mult = isToday ? (done ? it.mult : R.nextMult[t.id]) : it.mult;
  const bonusPct = Math.round((mult-1)*100);
  const run = isWeekly(t) ? (weekStart(k)===weekStart(R.today) ? (R.weekly[t.id]||{}).run||0 : 0) : -1;   // weekly quests count in weeks
  const streakHTML = run>=0 ? (run ? `<span class="streak ${run>=7?'hot':''}">${svg('flame')}<span class="num">${run}-week</span></span>` : '') : streakN>0 ? `<span class="streak ${streakN>=7?'hot':''}">${svg('flame')}<span class="num">${daysAt(t,k) ? streakN+' in a row' : streakN+'-day'}</span></span>` : '';
  const bonusHTML = bonusPct && (done || isToday) ? `<span class="bonus">+${bonusPct}%</span>` : '';
  const shownXP = done ? it.xp : Math.round((t.type==='once'?t.xp:t.xp)*mult);
  let ctrl; const sit = sitButton(t, k), short = t.type==='tiers' && fitsRow(t);
  if(t.type==='tiers'){
    const sel = tierFor(t, it.val);
    ctrl = short ? `<div class="ctrlcol amts${sit ? ' withsit' : ''}">${sit}<div class="bubbles">${t.tiers.map(tr=>{ const on = sel && sel.amt===tr.amt, under = sel && tr.amt<sel.amt, name = tierLabel(t,tr.amt); return `<button class="bubble ${on?'on':''} ${under?'under':''}" data-act="tier" data-id="${t.id}" data-amt="${tr.amt}" aria-pressed="${!!on}" aria-label="${esc(name)}, ${fmt(Math.round(tr.xp*mult))} XP"><span>${esc(shortAmt(tr))}</span></button>`; }).join('')}</div></div>` : sit + `<div class="bubbles" style="grid-template-columns:repeat(${t.tiers.length},minmax(0,1fr))">${t.tiers.map(tr=>{
      const on = sel && sel.amt===tr.amt, under = sel && tr.amt < sel.amt;
      return `<button class="bubble ${on?'on':''} ${under?'under':''}" data-act="tier" data-id="${t.id}" data-amt="${tr.amt}" aria-pressed="${!!on}"><span>${esc(tierLabel(t,tr.amt))}</span><small class="num">${fmt(Math.round(tr.xp*mult))} XP</small></button>`;
    }).join('')}</div>`;
  } else if(t.type==='once'){
    ctrl = `<div class="ctrlcol${sit ? ' withsit' : ''}">${sit}<button class="check" data-act="toggle" data-id="${t.id}" aria-pressed="${done}" aria-label="${esc(t.name)}: ${done?'done':'not done'}">${svg('check')}</button></div>`;
  } else {
    ctrl = `<div class="ctrlcol"><div class="stepper">
      <button data-act="step" data-id="${t.id}" data-n="-1" aria-label="Less time" ${it.val?'':'disabled'}>−</button>
      <output class="num">${fmtMin(it.val)}</output>
      <button data-act="step" data-id="${t.id}" data-n="1" aria-label="More time">+</button></div>${sit}</div>`;
  }
  const meta = t.type==='tiers'
    ? `<span class="xpchip num">${done ? fmt(it.xp) : short && t.tiers.length>1 ? `${fmt(Math.round(Math.min(...t.tiers.map(x=>x.xp))*mult))} to ${fmt(Math.round(possibleXP(t)*mult))}` : 'up to '+fmt(Math.round(possibleXP(t)*mult))}<small> XP</small></span>`
    : t.type==='once'
    ? `<span class="xpchip num">${fmt(shownXP)}<small> XP</small></span>`
    : `<span class="xpchip num">${done ? fmt(it.xp) : fmt(Math.round(t.xp*mult))}<small> XP${done?'':' / '+t.unit+'m'}</small></span>`;
  const goal = t.type==='timed' ? `<span>Goal ${fmtMin(t.target)}</span>` : '';
  let logTag = '';
  if(t.log && done && unitOf(t)){
    const amt = t.type==='once' ? loggedAmt(k, t.id) : (t.type==='tiers' && it.val >= topTier(t) ? it.val : 0);
    if(t.type==='once' || amt) logTag = `<button class="tag logtag" data-act="log-amt" data-id="${t.id}">${amt ? 'Logged '+qtyText(unitOf(t), amt) : 'Log '+(unitOf(t)==='min'?'minutes':esc(unitOf(t)))}</button>`;
  }
  return `<article class="frame quest ${done?'done is-done':''} ${opt.dim?'dim':''} ${justDone===t.id?'pop':''}" style="${abVar(abilityOf(t.skill))}"><div class="in ${t.type==='tiers' && !short ? 'tiered' : ''} ${sit?'withsit':''}">
    <button type="button" class="qopen" data-act="quest-page" data-id="${esc(t.id)}" aria-label="${esc(t.name)}: its page"></button>
    <div class="sigil">${svg(s.icon)}</div>
    <div class="qmain"><div class="qname">${esc(t.name)}</div>
      <div class="qmeta">${meta}${state.vows.days[k]===t.id ? '<span class="tag vowtag">Oath</span>' : ''}${isToday && state.tales.now.quest===t.id ? '<span class="tag taletag">Story</span>' : ''}<span>${short && !t.tiers.some(x=>x.name) ? unitOf(t)==='min' ? 'minutes' : esc(unitOf(t)) : esc(s.name)}</span>${goal}${t.oneOf && !opt.dim && (GROUP_NAME[t.oneOf]||t.oneOf)!==s.name ? `<span class="tag">${esc(GROUP_NAME[t.oneOf]||t.oneOf)}</span>` : ''}${opt.dim ? `<span class="tag">Bonus only</span>` : isToday && (d.fresh||[]).includes(t.id) ? '<span class="tag">Bonus today</span>' : ''}${keptTag(t,k)}${t.waits ? '<span class="tag">Changes tomorrow</span>' : ''}${opt.off ? `<span class="tag">Due ${nextDue(t,k)}</span>` : !noMedal(t) && daysAt(t,k) ? `<span class="tag">${daysLabel(daysAt(t,k))}</span>` : ''}${isWeekly(t) ? weekGems(opt.week||0, perWeek(t)) : ''}${opt.side && t.repeat ? `<span class="tag">Repeatable${sideTimes(t.id) ? ' \u00b7 done '+sideTimes(t.id)+'\u00d7' : ''}</span>` : ''}${logTag}${opt.side || !(streakHTML+bonusHTML) ? '' : `<span class="runs">${streakHTML+bonusHTML}</span>`}</div></div>
    ${ctrl}</div></article>`;
}

