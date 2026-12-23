/* ============ Quest ideas: a list to pick from, by skill ============ */
// The owner approved this list on 2026-12-23. Ask before adding or removing anything.
// Each idea is [name, size, extra fields]. Quests people already have never change when this list does.
const IDEAS = (()=>{
  const ex = { oneOf:'exercise' }, mins = { type:'tiers', unit:'min', tiers:TIME_TIERS() }, pages = { type:'tiers', unit:'pages', tiers:PAGE_TIERS() }, again = { repeat:true };
  return {
    exercise:    { daily:[['Cardio','big',ex],['Strength training','big',ex],['Go for a walk','medium',ex],['Play a sport','big',ex]], weekly:[['Long run, ride or hike','big']], side:[['Finish a race','big']] },
    pliability:  { daily:[['Stretch','quick'],['Yoga','medium'],['Mobility work','quick'],['Balance practice','quick']], weekly:[['Foam roll','quick']], side:[['Learn to touch your toes','big']] },
    creativity:  { daily:[['Creative practice','',mins],['Practice an instrument','',mins],['Write or sketch','medium']], weekly:[['Share something you made','quick']], side:[['Finish a creative project','big']] },
    hygiene:     { daily:[['Brush and floss','quick'],['Take medication','quick'],['Shower','quick'],['Skincare','quick'],['Tidy up for 10 minutes','quick']], weekly:[['Deep clean your space','big'],['Do the laundry','medium'],['Change the sheets','quick']], side:[['Book a dentist visit','quick']] },
    health:      { daily:[['Drink enough water','quick'],['Eat fruit and vegetables','quick'],['Go to bed on time','quick'],['Get outside for 15 minutes','medium']], weekly:[['Cook a healthy meal','big']], side:[['Book a check-up','quick']] },
    intellect:   { daily:[['Read','',pages],['Study','',mins],['Practice a language','medium']], weekly:[['Watch a documentary or talk','big']], side:[['Finish a book','big'],['Finish a course','big']] },
    selfconcept: { daily:[['Journal or reflect','quick'],['Meditate','quick'],['Name three good things','quick']], weekly:[['Plan the week','medium'],['Spend time on your own','medium']], side:[['Write a letter to your future self','quick']] },
    culture:     { daily:[['Listen to a new album','medium']], weekly:[['Experience something new','big'],['Watch a film you chose on purpose','big'],['Cook a dish from another culture','big']], side:[['Visit a museum or gallery','big'],['See a live show','big']] },
    connection:  { daily:[['Check in with someone','quick'],['Share a phone-free meal','medium']], weekly:[['Reach out to a friend','quick'],['Call family','quick'],['Spend time with friends','big']], side:[['Meet someone new','big',again],['Host a dinner','medium'],['Volunteer','medium']] },
  };
})();
const IDEA_KINDS = [['daily','Daily'],['weekly','Weekly'],['side','Side quest']];
const sameName = (a, b) => String(a).trim().toLowerCase()===String(b).trim().toLowerCase();
function ideaQuest(skill, kind, [name, size, extra]){
  const t = JSON.parse(JSON.stringify(Object.assign({ name, skill, type:'once' }, size ? { size } : {}, kind==='daily' ? {} : { cadence:kind }, kind==='weekly' ? { perWeek:1 } : {}, extra)));
  return Object.assign(t, balanced(t));
}
// Ideas for the skills this person still has, minus quests already on their board.
function ideasFor(kind){
  const have = state.tasks.filter(t=>!t.retired && !t.deleted);
  return state.skills.map(s=>({ s, list:((IDEAS[s.id]||{})[kind]||[]).filter(x=>!have.some(t=>sameName(t.name, x[0]))).map(x=>ideaQuest(s.id, kind, x)) })).filter(x=>x.list.length);
}
function ideasSheet(kind){
  kind = kind || 'daily'; const picked = new Map();   // name and kind to quest, kept while switching between the three lists
  openSheet(`<h2>Quest ideas</h2><p class="hint" style="margin:0">Tick the ones you like. Three or four is plenty to begin with, and you can edit or add more any day.</p>
    <div class="seg seg3">${IDEA_KINDS.map(([k,l])=>`<button type="button" data-kind="${k}">${l}</button>`).join('')}</div>
    <div class="ideas" id="f-ideas"></div>
    <div class="ideabar"><button class="btn primary block" id="f-addideas"></button><button class="btn block" id="f-own">Write my own</button></div>`, root=>{
    const q = x=>root.querySelector(x), key = t => kind+'|'+t.name;
    const count = ()=>{ const n = picked.size; q('#f-addideas').disabled = !n; q('#f-addideas').textContent = n ? `Add ${n} quest${n===1?'':'s'}` : 'Pick a quest'; };
    const draw = ()=>{
      root.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.kind===kind));
      const L = ideasFor(kind), all = L.flatMap(x=>x.list);
      q('#f-ideas').innerHTML = L.map(({ s, list })=>`<section style="${abVar(s.ability)}"><h3><span class="sigil">${svg(s.icon)}</span>${esc(s.name)}</h3>${list.map(t=>`<button type="button" class="idea" data-idea="${all.indexOf(t)}" aria-pressed="${picked.has(key(t))}"><i>${svg('check')}</i><span>${esc(t.name)}${t.repeat ? '<small>Repeatable</small>' : ''}</span><b class="num">${t.type==='tiers'?'up to ':''}${possibleXP(t)} XP</b></button>`).join('')}</section>`).join('') || '<p class="hint" style="margin:0">Everything on this list is already on your board.</p>';
      root.querySelectorAll('[data-idea]').forEach(b=>b.onclick = ()=>{ const t = all[+b.dataset.idea], k = key(t); picked.has(k) ? picked.delete(k) : picked.set(k, t); b.setAttribute('aria-pressed', picked.has(k)); count(); });
      count(); };
    root.querySelectorAll('[data-kind]').forEach(b=>b.onclick = ()=>{ kind = b.dataset.kind; draw(); });
    q('#f-own').onclick = ()=>taskSheet(null, kind);
    q('#f-addideas').onclick = ()=>{ const L = [...picked.values()]; if(!L.length) return; closeSheet();
      mutate(()=>L.forEach(t=>state.tasks.push(Object.assign({ id:uid('t'), created:todayKey() }, t))));
      toast(L.length===1 ? 'Quest added' : `${L.length} quests added`, L.slice(0,3).map(t=>t.name).join(' \u00b7 ')+(L.length>3 ? ` and ${L.length-3} more` : ''), 'quests'); };
    draw();
  });
}
