/* ============ Quest ideas: a list to pick from, by skill ============ */
// The owner approved this list on 2026-12-23 and the longer one on 2026-12-24, and asked for more the same day (the last ones in each row). Ask before adding or removing anything.
// Sizes were weighed again on 2026-12-27, by time and effort: what can be done again uses the daily scale (45 minutes or more is big), what happens by itself, such as a film, is one size smaller.
// Each idea is [name, size, extra fields]. Quests people already have never change when this list does.
const IDEAS = (()=>{
  const ex = { oneOf:'exercise' }, mins = { type:'tiers', unit:'min', tiers:TIME_TIERS() }, pages = { type:'tiers', unit:'pages', tiers:PAGE_TIERS() }, again = { repeat:true };
  const steps = { ...ex, type:'tiers', unit:'steps', tiers:[{amt:5000},{amt:7000},{amt:10000}] };   // most of the benefit comes by 7,000, so every bubble counts
  return {
    exercise: {
      daily:[['Cardio','big',ex],['Strength training','big',ex],['Go for a walk','medium',ex],['10,000 steps','big',steps],['Play a sport','big',ex],['Two quick stair climbs','quick'],['Dance to three songs','quick'],['Swim','big',ex],['Bike ride','big',ex],['Ten push-ups','quick'],['Hold a plank','quick'],['Take the stairs','quick']],
      weekly:[['Long run, ride or hike','big'],['Full-body strength','big',{ perWeek:2 }],['Try a new sport or class','big'],['Exercise with someone','big'],['Sprint or hill session','big'],['Walk somewhere you\u2019d usually drive','medium']],
      side:[['Finish a race','big'],['Walk 10 km in one go','medium'],['Do your first pull-up','big'],['Walk 100,000 steps in two weeks','big'],['Run 5 km without stopping','big'],['Hike a trail you\u2019ve never walked','big',again],['Learn a new swimming stroke','big'],['Get your bike ready to ride','quick']] },
    pliability: {
      daily:[['Stretch','quick'],['Yoga','medium'],['Mobility work','quick'],['Balance practice','quick'],['Loosen your neck and shoulders','quick'],['Stretch your tightest spot for 4 minutes','quick'],['Stretch your hips','quick'],['Stretch your wrists and hands','quick'],['Sit in a deep squat for 2 minutes','quick'],['Stand up and move every hour','quick']],
      weekly:[['Foam roll','quick'],['Take a yoga, Pilates or tai chi class','big'],['Do a long stretching session','medium'],['Take a dance class','big'],['Massage your sore spots','quick']],
      side:[['Learn to touch your toes','big'],['Finish a 30-day yoga or stretching plan','big'],['Learn a short tai chi routine','big'],['Set up your desk to suit your body','quick'],['Hold a handstand against a wall','big'],['Learn to do the splits','big']] },
    creativity: {
      daily:[['Creative practice','',mins],['Practice an instrument','',mins],['Write or sketch','medium'],['Make something with your hands','medium'],['Take a photo you like','quick'],['Sing or play a song','quick'],['Write 200 words','medium'],['Doodle for ten minutes','quick'],['Write down one idea','quick'],['Edit something you made','medium']],
      weekly:[['Share something you made','quick'],['Follow a tutorial','medium'],['Work on a long project','big'],['Go on a photo walk','medium'],['Try a new technique','medium'],['Make music with someone','big']],
      side:[['Finish a creative project','big'],['Make a gift by hand','medium'],['Learn a whole song','big'],['Fill a sketchbook or notebook','big'],['Write a short story','big'],['Make a photo album','medium'],['Repair or upcycle something','big',again],['Decorate a corner of your home','medium']] },
    hygiene: {
      daily:[['Brush and floss','quick'],['Shower','quick'],['Skincare','quick'],['Put on sunscreen','quick'],['Make the bed','quick'],['Wash the dishes','quick'],['Tidy up for 10 minutes','quick'],['Wash your face','quick'],['Clear your desk','quick'],['Take out the trash','quick'],['Leave the kitchen clean at night','medium'],['Lay out tomorrow\u2019s clothes','quick']],
      weekly:[['Deep clean your space','big'],['Do the laundry','medium'],['Clean the bathroom','medium'],['Change the sheets','quick'],['Clear out the fridge','quick'],['Water the plants','quick'],['Vacuum or mop the floors','medium'],['Dust the shelves','quick'],['Trim your nails','quick']],
      side:[['Book a dentist visit','quick'],['Swap your toothbrush','quick',again],['Clear out one messy drawer','quick',again],['Sort out your wardrobe','medium'],['Get a haircut','medium',again],['Give away things you don\u2019t use','medium',again],['Clean the windows','medium',again],['Clean out the car','medium',again],['Sort your papers','medium']] },
    health: {
      daily:[['Take medication','quick'],['Drink enough water','quick'],['Eat fruit and vegetables','quick'],['Eat beans or whole grains','quick'],['No caffeine after lunch','quick'],['Get outside for 15 minutes','medium'],['Wind down for 30 minutes before bed','medium'],['Go to bed on time','medium'],['Get up at your usual time','quick'],['Eat a meal away from screens','quick'],['Pack a healthy lunch','quick'],['Five minutes of slow breathing','quick'],['Rest your eyes every hour','quick'],['No screens in the hour before bed','medium']],
      weekly:[['Cook a healthy meal','big'],['Prepare meals for the week','big'],['Spend two hours in nature','big'],['Shop for groceries with a list','medium'],['Try a vegetable you rarely eat','quick'],['Take an afternoon to rest','medium']],
      side:[['Book a check-up','quick'],['Book an eye test','quick'],['Get your vaccines up to date','quick'],['Learn three healthy recipes','big'],['Take a first aid course','big'],['Restock your first aid kit','quick'],['Write down your medical history','quick'],['Keep the same bedtime for a month','big']] },
    intellect: {
      daily:[['Read','',pages],['Study','',mins],['Practice a language','medium'],['Do one lesson of a course','medium'],['Quiz yourself on what you learned','quick'],['Do a puzzle','quick'],['Listen to a podcast that teaches you something','medium'],['Read a long article','medium'],['Learn five new words','quick'],['Play chess or another strategy game','medium'],['Write down one thing you learned','quick']],
      weekly:[['Watch a documentary or talk','medium'],['Visit the library','medium'],['Go over your notes','medium'],['Explain something you learned to someone','quick'],['Practice a hard skill for an hour','big']],
      side:[['Finish a book','big'],['Finish a course','big'],['Learn a poem by heart','medium'],['Hold a conversation in a new language','big'],['Go to a talk or lecture','big',again],['Learn a new program or tool','big'],['Read a book you\u2019ve owned for ages','big'],['Learn every country on the map','big']] },
    selfconcept: {
      daily:[['Journal or reflect','quick'],['Meditate','quick'],['Name three good things','quick'],['Write tomorrow\u2019s to-do list','quick'],['Do something you\u2019ve been putting off','medium'],['Look back on the day','quick'],['Sit in silence for five minutes','quick'],['Say something kind to yourself','quick'],['Leave your phone outside the bedroom','quick'],['Say no to something you don\u2019t want to do','quick']],
      weekly:[['Plan the week','medium'],['Go over your money','medium'],['Spend time on your own','medium'],['Take a walk and look for wonders','medium'],['Three hours without your phone','big'],['Look back on the week','medium'],['Do something just for fun','medium'],['Clear your inbox','medium'],['Put some money aside','quick']],
      side:[['Write a letter to your future self','quick'],['Write down what matters most to you','quick'],['Write your bucket list','quick'],['Make a budget','medium'],['Plan the next three months','big',again],['List what you\u2019re proud of','quick'],['Cancel a subscription you don\u2019t use','quick',again],['Do something that scares you a little','big',again]] },
    culture: {
      daily:[['Listen to a new album','medium'],['Read a poem','quick'],['Learn about one place in the world','quick'],['Read about a moment in history','quick'],['Look closely at one artwork','quick'],['Read the news for ten minutes','quick'],['Listen to music from another country','quick'],['Learn a phrase in another language','quick']],
      weekly:[['Experience something new','big'],['Watch a film you chose on purpose','medium'],['Cook a dish from another culture','big'],['Try a food you\u2019ve never had','quick'],['Read a short story','medium'],['Watch a film in another language','medium'],['Visit a market, park or landmark','medium'],['Read about a tradition you don\u2019t know','medium']],
      side:[['Visit a museum or gallery','medium'],['See a live show','medium'],['Explore a town you don\u2019t know','medium'],['Read a book from another country','big'],['Go to a concert','big',again],['Go to a local festival','big',again],['Visit a historic site','big',again],['Read a classic','big'],['Learn three dishes from one country','big']] },
    connection: {
      daily:[['Check in with someone','quick'],['Do something kind','quick'],['Thank someone','quick'],['Chat with someone you don\u2019t know well','quick'],['Share a phone-free meal','medium'],['Play with a child or a pet','medium'],['Give someone a real compliment','quick'],['Listen without interrupting','quick'],['Send someone a photo or a joke','quick'],['Do a chore nobody asked you to do','quick']],
      weekly:[['Reach out to a friend','quick'],['Call family','medium'],['Play a game together','medium'],['Spend time with friends','big'],['Go for a walk with someone','medium'],['Have a date night','big'],['Cook for someone','big'],['Ask someone how they really are','quick']],
      side:[['Meet someone new','big',again],['Reconnect with an old friend','quick'],['Host a dinner','medium'],['Start a regular get-together','medium'],['Volunteer','medium'],['Plan a trip with people you love','big'],['Write a letter by hand','medium',again],['Make someone\u2019s birthday special','big',again],['Ask an older relative for a story','medium',again],['Invite a neighbor over','medium']] },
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
  openSheet(`<h2>Quest ideas</h2><p class="hint" style="margin:0">Three or four is plenty to begin with, and you can add more any day.</p>
    <div class="seg seg3">${IDEA_KINDS.map(([k,l])=>`<button type="button" data-kind="${k}">${l}</button>`).join('')}</div>
    <div class="ideas" id="f-ideas"></div>
    <div class="ideabar"><button class="btn primary block" id="f-addideas"></button><button class="btn block" id="f-own">Custom quest</button></div>`, root=>{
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
      mutate(()=>L.forEach(t=>state.tasks.push(Object.assign({ id:uid('t'), created:todayKey(), ...isLate() }, t))));
      toast(L.length===1 ? 'Quest added' : `${L.length} quests added`, L.slice(0,3).map(t=>t.name).join(' \u00b7 ')+(L.length>3 ? ` and ${L.length-3} more` : ''), 'quests'); };
    draw();
  });
}
