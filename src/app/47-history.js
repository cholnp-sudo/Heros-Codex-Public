/* ============ Everything you did, as a text to read ============ */
// historyText() writes the whole log as plain text: a summary, the quests, the months and every day. It is for reading, by a person or an assistant that gives advice, and can't be restored: that is what a backup is for.
// Left out: letters, the friend code and its key. The journal and how days felt are only in it if asked for (parts).
const HISTORY = { recent:30 };   // the days of "lately" in the list of quests
const oneLine = x => String(x==null ? '' : x).replace(/\s+/g,' ').trim();
function historyText(parts = { feel:true, journal:false }){
  const T = state.tasks.filter(t=>!t.deleted), end = R.today, days = [], S = {}, M = {}, felt = {}, out = [], say = (...L) => out.push(...L), many = (n, w) => `${comma(n)} ${w}${n===1 ? '' : 's'}`;
  let start = R.start; for(const L of [state.log, ...(parts.journal ? [state.journal] : []), ...(parts.feel ? [state.conditions] : [])]) for(const k in L||{}) if(realDay(k) && k < start && Object.keys(L[k]||{}).length) start = k;
  for(let k=start; k<=end; k=addDays(k,1)) days.push(k);
  const lately = addDays(end, -HISTORY.recent), stat = id => S[id] = S[id] || { done:0, due:0, met:0, late:[0,0], sum:{} };
  const byHand = c => c.hand !== undefined ? c.hand : c.type==='once' || !c.type, amount = (c, k, t, v) => byHand(c) ? loggedAmt(k, t.id) : v, units = L => Object.entries(L).map(([u,n])=>`${fmtQ(n)} ${oneLine(u)}`).join(', ');   // as it was measured on that day
  const howMuch = (c, n) => !n ? '' : byHand(c) ? `${fmtQ(n)} ${oneLine(unitAt(c)||'')}`.trim() : oneLine(tierLabel({ tiers:c.tiers, unit:unitAt(c)||'' }, n));
  const lines = days.map(k=>{
    const known = !!R.days[k], e = known && state.log[k] || {}, d = R.days[k]||{}, off = awayOn(k), did = [], left = [], p = k.slice(0,7), m = known ? M[p] = M[p] || { days:0, on:0, xp:0, gold:0, silver:0, bronze:0, done:0 } : {}; let any = 0;   // known: not before a reset. Of those days only the journal and how they felt are left
    const group = (c, t) => c.oneOf || t.id, had = new Set(T.filter(t=>e[t.id]>0 && !noMedal(cfgAt(t,k)) && isActive(t,k) && dueOn(t,k)).map(t=>group(cfgAt(t,k), t)));   // of quests that share a slot, such as exercise, one is enough
    for(const t of T){ const v = e[t.id]||0, c = cfgAt(t,k), daily = !noMedal(c), asked = known && daily && !off && isActive(t,k) && dueOn(t,k) && (v>0 || !had.has(group(c,t)) && (k===end || !(d.fresh||[]).includes(t.id))), s = v>0 || asked ? stat(t.id) : null;
      if(v>0){ any++; s.done++; const n = amount(c, k, t, v), a = howMuch(c, n), u = unitAt(c); did.push(oneLine(t.name) + (a ? ` (${a})` : '') + (daily ? '' : isSide(c) ? ' [side]' : ' [weekly]')); if(u && n) s.sum[u] = (s.sum[u]||0) + n; }
      if(asked && (v>0 || k<end)){ s.due++; if(v>0) s.met++; if(k > lately){ s.late[1]++; if(v>0) s.late[0]++; } }
      if(asked && !(v>0)) left.push(oneLine(t.name)); }
    if(known) m.days++; if(any) m.on++; m.done += any; m.xp += d.xp||0; if(d.medal) m[d.medal]++;
    const feel = !parts.feel || !Array.isArray(state.conditions[k]) ? [] : state.conditions[k].filter(id=>id!==REST).map(id=>{ const c = state.conditionDefs.find(c=>c.id===id)||{}, n = oneLine(c.name); if(n) felt[n] = oneLine(c.desc); return n; }).filter(Boolean), away = awayAt(k), text = parts.journal ? oneLine((state.journal||{})[k]) : '';
    const head = [`${k} ${DAY_NAMES[weekday(k)].slice(0,3)}`, k===end ? 'today, not over yet' : '', d.medal || (d.possible && k<end ? 'no medal' : ''), d.possible ? `${comma(d.earned)} of ${comma(d.possible)} XP for the medal` : '', d.xp ? `${comma(d.xp)} XP in all` : '', restDay(k) ? 'rest day' : away ? 'time away' + (parts.feel && oneLine(away.why) ? ': '+oneLine(away.why) : '') : '', d.shielded ? 'a shield kept the streaks' : ''].filter(Boolean).join(' | ');
    return [head, did.length ? '  Done: '+did.join('; ') : '', left.length ? `  ${k===end ? 'Still open' : 'Not done'}: `+left.join('; ') : '', feel.length ? '  Felt: '+feel.join('; ') : '', text ? '  Journal: '+text : ''].filter(Boolean).join('\n'); });
  const asOf = days.filter(k=>R.days[k]), on = Object.values(M).reduce((a,m)=>a+m.on, 0), week = t => t.days && t.days.length<7 ? WEEK.filter(d=>t.days.includes(d)).map(d=>DAY_NAMES[d].slice(0,3)).join(' ') : 'every day';
  say('My history from Hero\u2019s Codex, a habit tracker', `Made ${end}. ${R.start===end ? 'One day' : `${R.start} to ${end}, ${many(asOf.length, 'day')}`}.${start < R.start ? ` Of the days before ${R.start} only ${[parts.journal && 'the journal', parts.feel && 'how they felt'].filter(Boolean).join(' and ')} is left.` : ''}`, '',
    'HOW TO READ IT', `Daily quests are habits. Each is worth XP. A day earns bronze, silver or gold for ${['bronze','silver','gold'].map(m=>Math.round(RULES.medals[m]*100)+'%').join(', ')} of the XP it asks for. A long list isn\u2019t asked for in full: bronze never takes more than ${RULES.medals.bronze*RULES.dayCap} XP, and silver and gold ask for only a part of what goes beyond ${RULES.dayCap} XP. Gold also takes at least ${RULES.goldLeast} XP a day, and weekly quests done that day fill what a short list is missing, so a full day with a very short list can be silver.`, 'A smaller amount of a quest brings less XP. XP in all also counts streak bonuses, weekly and side quests.', 'A shield keeps streaks alive on a day that was missed.', 'Weekly quests have a goal for the week. Side quests are done when there is time. Neither is listed as not done. Quests that count as exercise share one place in a day, worth as much as the biggest: any one of them fills it.', 'On rest days and during time away nothing is asked.', '',
    'SUMMARY', `Level ${R.char.level}, ${comma(R.char.total)} XP`, `Something done on ${comma(on)} of ${many(asOf.length, 'day')}`, `Medals: ${['gold','silver','bronze'].map(m=>`${comma(R.c.medals[m])} ${m}`).join(', ')}`, `Longest streak of one quest: ${many(R.c.bestStreak||0, 'time')} in a row`, '',
    ...(Object.keys(felt).length ? ['HOW DAYS FELT', ...Object.entries(felt).map(([n,d])=>d ? `${n}: ${d}` : n), ''] : []),
    'SKILLS', ...state.skills.map(s=>{ const x = R.skills[s.id]||{}; return `${oneLine(s.name)} (${ABILITY_NAME[s.ability]||s.ability}): level ${x.level||1}, ${comma(x.total||0)} XP`; }), '',
    'QUESTS');
  for(const [title, pick] of [['Daily', t=>!noMedal(t) && !t.retired],['Weekly', t=>isWeekly(t) && !t.retired],['Side quests', t=>isSide(t) && !t.retired],['Retired', t=>!!t.retired]]){ const L = T.filter(pick); if(!L.length) continue; say(title+':');
    for(const t of L){ const s = S[t.id] || { done:0, due:0, met:0, late:[0,0], sum:{} }, W = isWeekly(t) && (R.weekly||{})[t.id];
      say('- '+[oneLine(t.name), oneLine(skillById(t.skill).name), t.retired ? `retired ${t.retired}` : isWeekly(t) ? `goal ${perWeek(t)} a week` : isSide(t) ? '' : week(t), t.oneOf && !noMedal(t) ? 'counts as exercise' : '', `${t.type!=='once' && (t.tiers||[]).length ? 'up to ' : ''}${comma(possibleXP(t))} XP`, t.type!=='once' && (t.tiers||[]).length ? 'amounts '+t.tiers.map(x=>oneLine(tierLabel(t, x.amt))).join(' / ') : '', realDay(t.created) && t.created > '2001' ? `since ${t.created}` : '', `done ${many(s.done, 'time')}`,
        s.due ? `${s.met} of ${s.due} days it was asked for` : '', s.late[1] && !t.retired && !noMedal(t) ? `last ${HISTORY.recent} days: ${s.late[0]} of ${s.late[1]}` : '', Object.keys(s.sum).length ? `${units(s.sum)} in all` : '', W && W.run ? `goal met ${many(W.run, 'week')} in a row` : ''].filter(Boolean).join(' | ')); } }
  say('', 'MONTHS', ...Object.entries(M).map(([p,m])=>`${p} | something done on ${m.on} of ${many(m.days, 'day')} | ${many(m.done, 'quest')} | ${comma(m.xp)} XP | ${m.gold} gold, ${m.silver} silver, ${m.bronze} bronze`), '', 'EVERY DAY', ...lines, '');
  return out.join('\n');
}
function historySheet(){
  openSheet(`<h2>Your history as a text</h2>
    <p class="hint" style="margin:0">A text file with every day so far: quests done and left, amounts, medals and XP. It names all your quests, also the ones your friends can\u2019t see. Read it yourself, or upload it to an assistant for advice.</p>
    ${switchRow('f-feel', true, 'How you felt', 'Conditions, and the reason for time away.')}
    ${switchRow('f-jour', false, 'Journal', 'Everything you wrote, day by day.')}
    <div class="btnrow"><button class="btn primary" id="f-share">Save file</button><button class="btn gold" id="f-copy">Copy text</button></div>
    <details class="unfold"><summary><b>See the text</b>${svg('right')}</summary><div class="unfolded"><div class="field"><textarea id="f-data" aria-label="Your history" readonly></textarea></div></div></details>
    <p class="hint" id="f-msg" role="status" hidden></p>
    <p class="hint" style="margin:0">The file can\u2019t be restored. For a new phone, save a backup.</p>
    <button class="btn block" id="f-cancel">Done</button>`, root=>{
    const q = x => root.querySelector(x), ta = q('#f-data'), fold = q('details'), text = () => historyText({ feel:q('#f-feel').checked, journal:q('#f-jour').checked }), msg = t => { const m = q('#f-msg'); m.textContent = t; m.hidden = false; };
    const show = () => { ta.value = fold.open ? text() : ''; }; fold.addEventListener('toggle', show); q('#f-feel').onchange = q('#f-jour').onchange = ()=>{ q('#f-msg').hidden = true; show(); };
    q('#f-cancel').onclick = closeSheet;
    q('#f-copy').onclick = ()=>{ const data = text(); (navigator.clipboard ? navigator.clipboard.writeText(data) : Promise.reject()).then(()=>msg('Copied.')).catch(()=>{ fold.open = true; ta.value = data; ta.focus(); ta.select(); msg('Text selected. Use Copy from the menu.'); }); };
    q('#f-share').onclick = async ()=>{ q('#f-msg').hidden = true;
      try{ const name = `heros-codex-history-${todayKey()}.txt`, file = new File([text()], name, { type:'text/plain' });
        if(navigator.canShare && navigator.canShare({ files:[file] })){ await navigator.share({ files:[file] }); msg('History saved.'); return; }
        const a = document.createElement('a'), url = URL.createObjectURL(file); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url), 6e4); msg('If nothing downloaded, use Copy text instead.');
      }catch(e){ if(e && e.name==='AbortError') return; msg('This browser can\u2019t save files here. Use Copy text instead.'); } };
  });
}
