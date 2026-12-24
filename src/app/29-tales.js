/* ============ Stories: build one habit in three weeks, and a tale opens as you go ============ */
// They live in the tent. You pick a habit (a quest), then the tale that goes with it. Each day you finish it counts, in a row or not, and every few days a new chapter opens. Halfway you choose how it ends.
// need: days for each chapter, for a daily quest. Quests with fewer days a week need fewer, so every tale takes about three weeks.
const TALE = { need:[2,3,4,5,6], chapter:25, ending:120, fork:3 };
const TALES = [   // the keepsakes, one for each ending, are drawn by id in 55-items
  { id:'lamps', name:'The Lamplighter', art:'wisp', tint:'247,165,49', blurb:'A dark road, a small light, and somebody who keeps showing up.',
    pages:[
      ['A Small Light','wisp','The old road past your camp has been dark for years. Tonight a wisp no bigger than a plum drifts out of the trees and stops at your fire. It looks at the flames, then at the road, then at you. It wants to see the lamps lit again. It can’t do it alone.'],
      ['The First Lamp','wisp','You find the first lamp under a coat of ivy. The wick is dry and it takes three tries, but it catches. One round pool of light on a long black road. The wisp spins in it as if it had won a prize. “That was only one,” you say. It doesn’t seem to mind.'],
      ['Company','mole','Four lamps are burning when a mole comes up beside the road and blinks at them. “I thought everyone had forgotten this place,” he says. The next evening he is there again, with a can of oil on his back. Nobody asked him to. He just saw that you kept coming.'],
      ['The Signpost','mole','The road splits at an old signpost. To the left the lamps climb to the pass, where travelers lose their way in the snow. To the right they wind down to a village without a light in any window. There is only enough oil for one road. The wisp and the mole both look at you.'] ],
    ask:'Which way do the lamps go?',
    ends:[
      { id:'stormlamp', pick:'Up to the pass', name:'Storm lamp', at:[.025,104], pages:[
        ['Into the Wind','yeti','The wind takes your matches, then your hat. Halfway up, something huge and white is sitting beside a dead lamp. It has been trying to light it with two stones and has got very good at being patient. You show it how. It carries the ladder the rest of the way.'],
        ['The Light on the Pass','wisp','On the last night you light the last lamp, right at the top. Far below, a line of travelers stops, turns, and starts walking toward it. The wisp settles into the glass and stays there. It leaves you a lamp of your own, the kind no storm can put out.'] ] },
      { id:'paperlights', pick:'Down to the village', name:'Paper lanterns', at:[.77,128], pages:[
        ['Closed Doors','sheep','The first night, one curtain moves. The second night, somebody has left a jar of oil on a step. By the end of the week an old sheep is knitting under the lamp by the well, because, she says, the light is better out here. It isn’t the light. It’s that other people are there.'],
        ['Every Window','gnome','You light the last lamp and turn around, and there is a candle in every window behind you. Somebody has brought a table out. Somebody has brought a drum. The children have made paper lanterns, far too many, so you take a string of them home. The wisp is in the red one.'] ] } ] },
  { id:'giant', name:'The Sleeping Giant', art:'rockgolem', tint:'104,186,112', blurb:'The river has stopped. Something very large is lying in it.',
    pages:[
      ['The Quiet River','frog','You wake to a strange sound, and then you know what it is: nothing. The river has stopped. A frog sits in the mud beside your bucket, looking personally offended. “It’s the hill,” he says. “The hill has rolled over.” You walk upstream to have a look at this hill.'],
      ['The Hill Breathes','rockgolem','It has moss on its shoulders and a birch tree behind one ear, and once every few minutes it breathes. A giant is asleep across the river. You push. Nothing moves, of course. You come back the next day and push again, and a single trickle finds its way past its elbow.'],
      ['A Little Further','snail','A snail has been climbing the giant since spring. He is nearly at the knee. “People ask me how,” he says. “I tell them, the same way I got to the ankle.” You clear one stone from the river that day, and one the day after. The trickle is as wide as your hand now.'],
      ['One Eye Open','rockgolem','The giant opens one eye. It is the color of deep water. It has been so tired, for so long, that it has forgotten how to get up. You could stay and help it stand. Or you could let it sleep, and dig the river a new way around.'] ],
    ask:'What do you do?',
    ends:[
      { id:'boulder', pick:'Help the giant stand', name:'Giant’s pebble', at:[.6,99], pages:[
        ['Practice','hikerbear','On the first day it lifts a hand. On the second, only a finger. “That’s worse,” it rumbles. “That’s Tuesday,” says a bear with a walking stick, who has come to watch. By the end of the week the giant is sitting up, with a view it hasn’t had in a hundred years.'],
        ['The Long View','titan','It stands. Birds pour out of its hair. The river comes roaring down behind it, and the frog is so happy that he forgets to complain. Before it walks off, the giant bends down and gives you a pebble from its pocket. It takes you, the bear and a cart to get it home.'] ] },
      { id:'waterwheel', pick:'Dig a new way around', name:'Little waterwheel', at:[.15,107], pages:[
        ['Around','mole','A spadeful at a time, the ditch goes around the giant’s feet, past its elbow and under its beard. Moles turn up, because moles can’t help it. Some days you dig a yard and some days you dig a boot’s length. The ditch doesn’t seem to know the difference.'],
        ['A River With a Bend in It','frog','The last bit of bank gives way by itself, and the water comes through laughing. In its sleep the giant smiles, and trails one hand in the new river. The frog moves in before it is even full. There is just enough current at your camp for a very small waterwheel.'] ] } ] },
  { id:'book', name:'The Unwritten Book', art:'bookmouse', tint:'100,162,230', blurb:'Every page is blank. Every morning, one of them isn’t.',
    pages:[
      ['A Parcel for Nobody','bookmouse','A mouse with ink on his whiskers knocks on your tent pole. He has a parcel. There’s no name on it. Inside is a heavy book with a fine cover, and every page is blank. “It’s overdue,” he says sternly. “By about your whole life. You had better make a start.”'],
      ['The First Line','bookmouse','You leave the book open by the fire and go about your day. In the evening there is a line on the first page, in handwriting very much like yours. It isn’t a grand line. It says what you did today. The mouse reads it twice and stamps the page with great satisfaction.'],
      ['Smudges','raccoon','Some pages are neat. One has a thumbprint, and one has soup. A raccoon who claims to be a book dealer turns them over carefully. “I see a lot of perfect books,” he says. “Nobody has ever opened them.” He offers you two buttons and a spoon for it. You decline.'],
      ['The Middle','owl','Halfway through, the book gets heavy. An owl lands on the tent and asks the question you’ve been avoiding. “Who is it for?” You could keep it, a book only you will ever read. Or you could read it aloud by the fire, soup stains and all.'] ],
    ask:'Who is the book for?',
    ends:[
      { id:'openbook', pick:'It’s for me', name:'The open book', at:[.745,128], pages:[
        ['Small Print','owl','Without an audience the lines get shorter, and truer. Some days there are three words. You find a page from two weeks ago and hardly recognize who wrote it. “That one complains a lot,” says the owl. “But they kept writing,” you say. The owl has no answer to that. It is a rare day.'],
        ['The Last Page','bookmouse','You turn the last page, and there is another one behind it. You turn that, and there’s another. The mouse is trying hard not to look pleased. “Yes, well,” he says. “It’s that sort of book.” He sets it on a stump by your tent, open, where you’ll walk past it every morning.'] ] },
      { id:'paperbirds', pick:'I’ll read it aloud', name:'Paper birds', at:[.42,34], pages:[
        ['First Reading','sheep','Your voice shakes on the first page. By the third somebody laughs, in the right place. The next night there are more of them on the logs: a sheep, a goblin, two hares who only came for the soup. “Do the bit with the raccoon again,” says the goblin. The raccoon takes a bow.'],
        ['Loose Pages','bookmouse','On the last night the wind gets into the book. Pages lift off, one after another, and fold themselves in the air. The mouse shouts at them about late fees. They circle your camp once and don’t leave. In the morning there’s a clean book on your doorstep, and it’s blank.'] ] } ] },
];
const taleById = id => TALES.find(t=>t.id===id), KEEPS = TALES.flatMap(t=>t.ends);
const keepsShown = () => KEEPS.filter(f=>state.tales.done[f.id] && !state.tales.away[f.id]);
function newTales(){ state.tales = { now:{}, done:{}, away:{}, built:[] }; }   // now: { id, quest, from, base, read, pick, need }. done: ending and the day you reached it. built: the habits carried to the end, { name, day, days, end }
function cleanTales(T){
  const n = T.now; if(!taleById(n.id) || typeof n.quest!=='string' || typeof n.from!=='string' || !Array.isArray(n.need) || n.need.length!==5 || !n.need.every(x=>x>0) || !(n.base>=0) || !(n.read>=0 && n.read<=5) || (n.pick && !taleById(n.id).ends.some(e=>e.id===n.pick)) || (n.read>=TALE.fork && !n.pick)) T.now = {};
  for(const k in T.done) if(typeof T.done[k]!=='string') delete T.done[k];
  T.built = T.built.filter(b=>isObj(b) && typeof b.name==='string' && typeof b.day==='string' && b.days>0 && KEEPS.some(k=>k.id===b.end));
}
const tale = () => taleById(state.tales.now.id), taleQuest = () => state.tasks.find(t=>t.id===state.tales.now.quest && isActive(t, R.today)) || null;
const taleEnd = () => tale().ends.find(e=>e.id===state.tales.now.pick);
const talePage = i => i<=TALE.fork ? tale().pages[i] : taleEnd().pages[i-TALE.fork-1];
// Days counted since the tale began. base holds the days from a quest that was swapped out or deleted.
function taleDays(){ const n = state.tales.now; if(n.from > addDays(todayKey(),1)) n.from = todayKey(); let d = n.base; if(n.quest) for(const k in state.log) if(k >= n.from && k <= todayKey() && state.log[k][n.quest]>0) d++; return d; }
const taleGoal = i => state.tales.now.need.slice(0,i).reduce((a,b)=>a+b,0);   // days for chapter i
const taleReady = () => !!tale() && state.tales.now.read < 5 && taleDays() >= taleGoal(state.tales.now.read+1);
const taleNeed = t => { const D = daysAt(t, R.today), week = isWeekly(t) ? perWeek(t) : D ? D.length : 7; return TALE.need.map(n=>Math.max(1, Math.round(n*week/7))); };
// The days so far stay with the tale, whatever happens to the quest.
function taleLetGo(){ const n = state.tales.now; n.base = taleDays(); n.from = didQuest(n.quest, todayKey()) ? addDays(todayKey(),1) : todayKey(); n.quest = ''; }
const didQuest = (id, k) => !!id && ((state.log[k]||{})[id]||0) > 0;

// How far the habit is: five stretches, one for each chapter, as wide as the days they take.
function taleStepsHTML(){ const n = state.tales.now, d = taleDays(); return `<span class="tsteps" aria-hidden="true">${n.need.map((q,i)=>`<i style="flex:${q}"><b style="width:${Math.max(0, Math.min(1, (d-taleGoal(i))/q))*100}%"></b></i>`).join('')}</span>`; }
const taleCount = () => `${Math.min(taleGoal(5), taleDays())} of ${taleGoal(5)} days`;
function taleNext(){ const n = state.tales.now, left = taleGoal(n.read+1)-taleDays(); return left<1 ? 'A new chapter is open' : `${n.read===4 ? 'The last chapter' : 'Chapter '+(n.read+1)} opens after ${left} more day${left===1?'':'s'}`; }
// The row in the tent.
function taleHTML(){
  const row = (art, act, name, small, em, more='') => `<button class="vow trailbar tale ${act==='tale-read'?'ready':''}" data-act="${act}">${sprSVG(art,{width:40})}<span class="vm"><b>${name}</b><small>${small}</small>${more}</span><em>${em}${svg('right')}</em></button>`;
  if(!tale()) return row('bookmouse', 'tale', 'Build a habit in three weeks', state.tales.built.length ? `${state.tales.built.length} built so far. A story goes with each one.` : 'Pick one, and a story opens as you keep it', 'Begin');
  const T = tale(), q = taleQuest(); if(taleReady()) return row(T.art, 'tale-read', 'A new chapter is open', `${q ? esc(q.name)+' · ' : ''}${taleCount()}`, 'Read', taleStepsHTML());
  return row(T.art, 'tale', q ? esc(q.name) : 'Your habit needs a quest', q ? `${taleCount()}. ${taleNext()}.` : 'Choose a quest to carry the story on', '', taleStepsHTML());
}
const pageHTML = (T, p, label, first) => `<article class="page"><div class="plate" style="--tint:${T.tint}">${sprSVG(p[1],{width:132})}</div><div class="plabel">${label}</div><h3>${p[0]}</h3><p class="${first?'drop':''}">${p[2]}</p></article>`;
function taleQuestList(){ return state.tasks.filter(t=>isActive(t,R.today) && !isSide(t)).map(t=>`<button type="button" data-tq="${esc(t.id)}" style="${abVar(abilityOf(t.skill))}"><span class="sigil">${svg(skillById(t.skill).icon)}</span><span class="vm"><b>${esc(t.name)}</b><small>${esc(skillById(t.skill).name)}${isWeekly(t)?' · Weekly':''}</small></span>${svg('right')}</button>`).join(''); }
// Pick a habit first and then its tale, or see how the one you are on is going.
function taleSheet(){
  if(tale()) return taleNowSheet(); const L = taleQuestList();
  openSheet(`<div class="label" style="color:var(--gold)">By the firelight</div><h2>Build a habit in three weeks</h2>
    <p style="margin:0">Pick the one habit you most want to become second nature. A story opens as you keep it, and at the end you get a keepsake for your camp.</p>
    ${how('Each day you finish the habit counts. Every few days the next chapter opens, five in all.', 'Missed days don’t set you back. The story waits for you.', 'Halfway through you decide how the story ends. Each one has two endings.')}
    ${L ? `<div class="field"><span class="label">Which habit?</span><div class="vowlist">${L}</div></div>` : '<p class="hint" style="margin:0">You need a daily or weekly quest first.</p><button class="btn primary block" data-act="ideas" data-id="daily">Add a daily quest</button>'}
    ${builtHTML()}${keepsHTML(KEEPS.filter(k=>state.tales.done[k.id]).length)}<button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-tq]').forEach(b=>b.onclick = ()=>pickTale(b.dataset.tq)); });
}
function pickTale(quest){
  const t = state.tasks.find(x=>x.id===quest), D = state.tales.done;
  openSheet(`<div class="label" style="color:var(--gold)">${esc(t.name)}</div><h2>Which story goes with it?</h2>
    ${TALES.map(T=>{ const e = T.ends.filter(x=>D[x.id]).length; return `<button type="button" class="book" data-tale="${T.id}" style="--tint:${T.tint}">${sprSVG(T.art,{width:72})}<span class="vm"><b>${T.name}</b><small>${T.blurb}</small><small style="color:var(--gold)">${e ? `${e} of 2 endings found` : 'Two endings'}</small></span></button>`; }).join('')}
    <button class="btn block" id="f-cancel">Back</button>`, root=>{
    root.querySelector('#f-cancel').onclick = taleSheet;
    root.querySelectorAll('[data-tale]').forEach(b=>b.onclick = ()=>{ mutate(()=>{ state.tales.now = { id:b.dataset.tale, quest, from:R.today, base:0, read:0, pick:'', need:taleNeed(t) }; }); readPage(0); sfx('reveal'); }); });
}
// The habits carried to the end, each with the keepsake its story left. The last one first.
const builtHTML = () => state.tales.built.length ? `<div class="field"><span class="label">Habits you built</span><div class="builtlist">${state.tales.built.slice().reverse().map(b=>`<div>${findArt(KEEPS.find(k=>k.id===b.end), 44)}<span class="vm"><b>${esc(b.name)}</b><small>${b.days} days · ${esc(niceDate(b.day))}</small></span></div>`).join('')}</div></div>` : '';
const keepsHTML = got => got ? `<button class="btn gold block" data-act="decorate">Keepsakes from stories · ${got} of ${KEEPS.length}</button>` : `<p class="hint" style="margin:0;text-align:center">Every ending leaves a keepsake for your camp.</p>`;
// Another quest carries the tale on, when the first one is gone or no longer fits.
function pickTaleQuest(){
  openSheet(`<div class="label" style="color:var(--gold)">${tale().name}</div><h2>Which habit carries it on?</h2><p style="margin:0">The chapters you have read and the days so far stay.</p>
    <div class="vowlist">${taleQuestList()}</div><button class="btn block" id="f-cancel">Back</button>`, root=>{
    root.querySelector('#f-cancel').onclick = taleSheet;
    root.querySelectorAll('[data-tq]').forEach(b=>b.onclick = ()=>{ mutate(()=>{ if(state.tales.now.quest!==b.dataset.tq){ taleLetGo(); state.tales.now.quest = b.dataset.tq; } }); closeSheet(); });
  });
}
function taleNowSheet(){
  const T = tale(), n = state.tales.now, q = taleQuest();
  openSheet(`<div class="label" style="color:var(--gold)">Your three-week habit</div><h2>${q ? esc(q.name) : T.name}</h2>
    <div class="field"><div class="worth"><span class="label">So far</span><b class="num">${taleCount()}</b></div>${taleStepsHTML()}<span class="hint">${q ? `${taleNext()}. Days count in a row or not.` : 'The quest for this habit is gone. Choose another one to carry it on.'}</span></div>
    ${taleReady() ? '<button class="btn primary block" data-act="tale-read">Read the new chapter</button>' : ''}
    <div class="field"><label>${T.name}: read again</label><div class="vowlist">${Array.from({length:n.read+1},(_,i)=>`<button type="button" data-page="${i}">${sprSVG(talePage(i)[1],{width:36})}<span class="vm"><b>${talePage(i)[0]}</b><small>${i ? 'Chapter '+i : 'How it began'}</small></span>${svg('right')}</button>`).join('')}</div></div>
    ${builtHTML()}${keepsHTML(KEEPS.filter(k=>state.tales.done[k.id]).length)}
    <div class="btnrow tight"><button class="btn ${q?'':'primary'}" id="f-quest">${q ? 'Change habit' : 'Choose a quest'}</button><button class="btn" id="f-stop">Put it away</button></div><button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-quest').onclick = pickTaleQuest;
    root.querySelectorAll('[data-page]').forEach(x=>x.onclick = ()=>readPage(+x.dataset.page, true));
    const s = root.querySelector('#f-stop'); s.onclick = ()=>{ if(!s.dataset.sure){ s.dataset.sure = 1; s.textContent = 'Tap again'; return; } mutate(()=>{ state.tales.now = {}; }); closeSheet(); }; });
}
function readPage(i, again){
  const T = tale(), p = talePage(i), fork = i===TALE.fork && !again, end = i===5;
  openSheet(`${pageHTML(T, p, i ? (end ? 'The last chapter' : 'Chapter '+i) : T.name, true)}
    ${fork ? `<h3 class="ask">${T.ask}</h3>${T.ends.map(e=>`<button class="btn gold block" data-end="${e.id}">${e.pick}${state.tales.done[e.id] ? ' (seen)' : ''}</button>`).join('')}<p class="hint" style="margin:0;text-align:center">This decides how the story ends. You can come back for the other ending later.</p><button class="btn block" id="f-cancel">Let me think</button>`
      : `${i && !again ? `<p class="hint" style="margin:0;text-align:center">+${end ? TALE.ending : TALE.chapter} embers</p>` : ''}<button class="btn primary block" id="f-cancel">${again ? 'Back' : end ? 'The end' : i ? 'Close the book' : 'Begin'}</button>`}`, root=>{
    root.querySelector('#f-cancel').onclick = again ? taleSheet : closeSheet;
    root.querySelectorAll('[data-end]').forEach(b=>b.onclick = ()=>{ if(!taleReady() || state.tales.now.read!==i-1) return closeSheet(); mutate(()=>{ state.tales.now.pick = b.dataset.end; state.tales.now.read = i; state.camp.got += TALE.chapter; }); closeSheet(); sfx('level'); toast('The story turns', `+${TALE.chapter} embers. ${b.textContent.replace(' (seen)','')}.`, 'book'); }); });
}
// Opens the next chapter and pays for it, once. The fork is only counted when you choose.
function readNext(){
  if(!taleReady()) return taleSheet(); const n = state.tales.now, i = n.read+1; if(i===TALE.fork) return readPage(i);
  if(i<5){ mutate(()=>{ n.read = i; state.camp.got += TALE.chapter; }); readPage(i); return sfx('reveal'); }
  const e = taleEnd(), first = !state.tales.done[e.id], q = state.tasks.find(t=>t.id===n.quest), days = taleDays(); readPage(5); const T = tale();
  mutate(()=>{ if(first) state.tales.done[e.id] = R.today; state.camp.got += TALE.ending; if(q) state.tales.built.push({ name:q.name, day:R.today, days, end:e.id }); state.tales.now = {}; });
  $('#sheet #f-cancel').onclick = ()=>{ closeSheet(); showCelebration({ kind:'gold', kicker:q ? 'Habit built' : 'The end', art:`<div class="keepart">${findArt(e,150)}</div>`, what:q ? esc(q.name) : T.name, more:[...(q ? [`${days} days, and all of ${T.name}`] : []), `+${TALE.ending} embers`, first ? `${e.name}: a keepsake for your camp` : 'You knew how this one ended', ...(first && !state.tales.done[T.ends.find(x=>x!==e).id] ? ['There is another ending to find.'] : [])] }); };
}
