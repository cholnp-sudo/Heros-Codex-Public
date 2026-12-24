/* ============ Quest ideas: a list to pick from, by skill ============ */
// The owner approved this list on 2026-12-23 and the longer one on 2026-12-24. Ask before adding or removing anything.
// Each idea is [name, size, extra fields]. Quests people already have never change when this list does.
const IDEAS = (()=>{
  const ex = { oneOf:'exercise' }, mins = { type:'tiers', unit:'min', tiers:TIME_TIERS() }, pages = { type:'tiers', unit:'pages', tiers:PAGE_TIERS() }, again = { repeat:true };
  const steps = { ...ex, type:'tiers', unit:'steps', tiers:[{amt:5000},{amt:7000},{amt:10000}] };   // most of the benefit comes by 7,000, so every bubble counts
  return {
    exercise: {
      daily:[['Cardio','big',ex],['Strength training','big',ex],['Go for a walk','medium',ex],['10,000 steps','big',steps],['Play a sport','big',ex],['Two quick stair climbs','quick'],['Dance to three songs','quick']],
      weekly:[['Long run, ride or hike','big'],['Full-body strength','big',{ perWeek:2 }],['Try a new sport or class','big']],
      side:[['Finish a race','big'],['Walk 10 km in one go','medium'],['Do your first pull-up','big'],['Walk 100,000 steps in two weeks','big']] },
    pliability: {
      daily:[['Stretch','quick'],['Yoga','medium'],['Mobility work','quick'],['Balance practice','quick'],['Loosen your neck and shoulders','quick'],['Stretch your tightest spot for 4 minutes','quick']],
      weekly:[['Foam roll','quick'],['Take a yoga, Pilates or tai chi class','big']],
      side:[['Learn to touch your toes','big'],['Finish a 30-day yoga or stretching plan','big'],['Learn a short tai chi routine','big']] },
    creativity: {
      daily:[['Creative practice','',mins],['Practice an instrument','',mins],['Write or sketch','medium'],['Make something with your hands','medium'],['Take a photo you like','quick'],['Sing or play a song','quick']],
      weekly:[['Share something you made','quick'],['Follow a tutorial','medium'],['Work on a long project','big']],
      side:[['Finish a creative project','big'],['Make a gift by hand','medium'],['Learn a whole song','big'],['Fill a sketchbook or notebook','big']] },
    hygiene: {
      daily:[['Brush and floss','quick'],['Take medication','quick'],['Shower','quick'],['Skincare','quick'],['Put on sunscreen','quick'],['Make the bed','quick'],['Wash the dishes','quick'],['Tidy up for 10 minutes','quick']],
      weekly:[['Deep clean your space','big'],['Do the laundry','medium'],['Clean the bathroom','medium'],['Change the sheets','quick'],['Clear out the fridge','quick'],['Water the plants','quick']],
      side:[['Book a dentist visit','quick'],['Swap your toothbrush','quick',again],['Clear out one messy drawer','quick',again],['Sort out your wardrobe','medium']] },
    health: {
      daily:[['Drink enough water','quick'],['Eat fruit and vegetables','quick'],['Eat beans or whole grains','quick'],['No caffeine after lunch','quick'],['Get outside for 15 minutes','medium'],['Wind down for 30 minutes before bed','medium'],['Go to bed on time','quick'],['Get up at your usual time','quick']],
      weekly:[['Cook a healthy meal','big'],['Prepare meals for the week','big'],['Spend two hours in nature','big']],
      side:[['Book a check-up','quick'],['Book an eye test','quick'],['Get your vaccines up to date','quick'],['Learn three healthy recipes','big']] },
    intellect: {
      daily:[['Read','',pages],['Study','',mins],['Practice a language','medium'],['Do one lesson of a course','medium'],['Quiz yourself on what you learned','quick'],['Do a puzzle','quick']],
      weekly:[['Watch a documentary or talk','big'],['Visit the library','medium']],
      side:[['Finish a book','big'],['Finish a course','big'],['Learn a poem by heart','medium'],['Hold a conversation in a new language','big']] },
    selfconcept: {
      daily:[['Journal or reflect','quick'],['Meditate','quick'],['Name three good things','quick'],['Write tomorrow\u2019s to-do list','quick'],['Do something you\u2019ve been putting off','medium']],
      weekly:[['Plan the week','medium'],['Go over your money','quick'],['Spend time on your own','medium'],['Take a walk and look for wonders','medium'],['Three hours without your phone','big']],
      side:[['Write a letter to your future self','quick'],['Write down what matters most to you','quick'],['Write your bucket list','quick'],['Make a budget','medium']] },
    culture: {
      daily:[['Listen to a new album','medium'],['Read a poem','quick'],['Learn about one place in the world','quick'],['Read about a moment in history','quick']],
      weekly:[['Experience something new','big'],['Watch a film you chose on purpose','big'],['Cook a dish from another culture','big'],['Try a food you\u2019ve never had','quick'],['Read a short story','medium']],
      side:[['Visit a museum or gallery','big'],['See a live show','big'],['Explore a town you don\u2019t know','big'],['Read a book from another country','big']] },
    connection: {
      daily:[['Check in with someone','quick'],['Do something kind','quick'],['Thank someone','quick'],['Chat with someone you don\u2019t know well','quick'],['Share a phone-free meal','medium'],['Play with a child or a pet','medium']],
      weekly:[['Reach out to a friend','quick'],['Call family','quick'],['Play a game together','medium'],['Spend time with friends','big']],
      side:[['Meet someone new','big',again],['Reconnect with an old friend','quick'],['Host a dinner','medium'],['Start a regular get-together','medium'],['Volunteer','medium'],['Plan a trip with people you love','big']] },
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
  let open = '';   // the one skill that is unfolded, kept as well
  openSheet(`<h2>Quest ideas</h2><p class="hint" style="margin:0">Tap a skill to see its ideas and tick the ones you like. Three or four is plenty to begin with, and you can add more any day.</p>
    <div class="seg seg3">${IDEA_KINDS.map(([k,l])=>`<button type="button" data-kind="${k}">${l}</button>`).join('')}</div>
    <div class="ideas" id="f-ideas"></div>
    <div class="ideabar"><button class="btn primary block" id="f-addideas"></button><button class="btn block" id="f-own">Write my own</button></div>`, root=>{
    const q = x=>root.querySelector(x), key = t => kind+'|'+t.name;
    const count = ()=>{ const n = picked.size; q('#f-addideas').disabled = !n; q('#f-addideas').textContent = n ? `Add ${n} quest${n===1?'':'s'}` : 'Pick a quest'; };
    const draw = ()=>{
      root.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.kind===kind));
      const L = ideasFor(kind), all = L.flatMap(x=>x.list);
      if(L.length===1) open = L[0].s.id;
      const note = t => t.repeat ? 'Repeatable' : perWeek(t)>1 && t.cadence==='weekly' ? `${perWeek(t)} times a week` : '';
      const label = list => { const n = list.filter(t=>picked.has(key(t))).length; return n ? `<span class="num on">${n} picked</span>` : `<span class="num">${list.length} idea${list.length===1?'':'s'}</span>`; };
      q('#f-ideas').innerHTML = L.map(({ s, list })=>`<details data-skill="${esc(s.id)}" style="${abVar(s.ability)}" ${s.id===open?'open':''}><summary><div class="sigil">${svg(s.icon)}</div><b>${esc(s.name)}</b>${label(list)}${svg('right')}</summary><div class="idealist">${list.map(t=>`<button type="button" class="idea" data-idea="${all.indexOf(t)}" aria-pressed="${picked.has(key(t))}"><i>${svg('check')}</i><span>${esc(t.name)}${note(t) ? `<small>${note(t)}</small>` : ''}</span><b class="num">${t.type==='tiers'?'up to ':''}${possibleXP(t)} XP</b></button>`).join('')}</div></details>`).join('') || '<p class="hint" style="margin:0">Everything on this list is already on your board.</p>';
      root.querySelectorAll('#f-ideas summary').forEach(b=>b.onclick = e=>{ e.preventDefault(); const mine = b.parentNode, top = b.getBoundingClientRect().top; open = mine.open ? '' : mine.dataset.skill;
        root.querySelectorAll('#f-ideas details').forEach(x=>{ x.open = x.dataset.skill===open; });
        // The row you tapped stays under your finger, or moves up when its ideas would not fit below it.
        const box = root.closest('.sheet') || root, now = b.getBoundingClientRect().top, low = mine.getBoundingClientRect().bottom-now+top - (q('.ideabar').getBoundingClientRect().top-8);
        box.scrollTop += now-top + (mine.open && low>0 ? Math.min(low, Math.max(0, top-box.getBoundingClientRect().top-12)) : 0); });
      root.querySelectorAll('[data-idea]').forEach(b=>b.onclick = ()=>{ const t = all[+b.dataset.idea], k = key(t); picked.has(k) ? picked.delete(k) : picked.set(k, t); b.setAttribute('aria-pressed', picked.has(k));
        const d = b.closest('details'); d.querySelector('summary .num').outerHTML = label(L.find(x=>x.s.id===d.dataset.skill).list); count(); });
      count(); };
    root.querySelectorAll('[data-kind]').forEach(b=>b.onclick = ()=>{ kind = b.dataset.kind; draw(); });
    q('#f-own').onclick = ()=>taskSheet(null, kind);
    q('#f-addideas').onclick = ()=>{ const L = [...picked.values()]; if(!L.length) return; closeSheet();
      mutate(()=>L.forEach(t=>state.tasks.push(Object.assign({ id:uid('t'), created:todayKey() }, t))));
      toast(L.length===1 ? 'Quest added' : `${L.length} quests added`, L.slice(0,3).map(t=>t.name).join(' \u00b7 ')+(L.length>3 ? ` and ${L.length-3} more` : ''), 'quests'); };
    draw();
  });
}
