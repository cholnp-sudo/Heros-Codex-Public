/* ============ First steps: a small card that shows a new hero around, one step at a time ============ */
// Nothing is counted here: each step looks at what is already in the save. state.guide.off is the day it was finished or put away.
function newGuide(){ state.guide = { off:'', calm:'', hide:{} }; }
// Whoever came in through the welcome meets a few things later, so the first days stay simple (state.guide.calm: the day of the welcome). Everyone else has everything.
// opensOn(2): is it at least the second day? opensOn(0): is there nothing to wait for at all? Used by bossState() too, so it may not use R.
const opensOn = (n, today = R.today) => { const c = state.guide.calm; return !realDay(c) || today < c || n>0 && today >= addDays(c, n-1); };
const GUIDE = [
  { id:'pick',  done:()=>state.tasks.length>0,                             name:'Pick your first quests', say:'Two or three is a good start.', act:['ideas','See the quest ideas'] },
  { id:'tick',  done:()=>Object.keys(state.log).length>0,                  name:'Finish a quest',   say:'It earns XP and lights your campfire.' },
  { id:'build', done:()=>state.camp.built.length>0,                        name:'Build something',        say:'Quests earn embers, and embers build your camp. The fire pit is a good first one.', poor:'Quests earn embers, and embers build your camp.', act:['go-camp','Open your camp','fire'] },
  { id:'egg',   done:()=>R.egg.hatched || R.egg.warm>1,                    name:'Come back another day',  say:'Finish a quest on a second day to warm the egg again. Five warm days and it hatches. They don’t have to be in a row.', act:['egg','Look at the egg'] },
];
const guideStep = () => state.guide.off ? null : GUIDE.find(s=>!s.done()) || null;
// On the very first day, until a first quest is ticked, the oath waits: the quests should be the first thing to see.
const firstHour = () => !!guideStep() && state.created===R.today && !Object.keys(state.log).length;
// The card itself: step s of the list L. place: where it stands, empty on the Quests page. inside: the page, when it isn't the usual one.
function stepCard(L, s, place, inside){ const i = L.indexOf(s), act = typeof s.act==='function' ? s.act() : s.act;
  return `<section class="guide" aria-label="First steps"><div class="guidetop"><span class="label">First steps</span>${L.length>1 ? `<span class="guidepips" role="img" aria-label="Step ${i+1} of ${L.length}">${L.map((x,j)=>`<i class="${j===i ? 'now' : j<i || x.done() ? 'on' : ''}"></i>`).join('')}</span>` : ''}<button type="button" class="linkbtn" data-act="guide-off" data-id="${place}">Hide</button></div>
    ${inside || `<h3>${s.name}</h3><p>${s.say}</p>${act ? `<button type="button" class="btn primary block" data-act="${act[0]}" data-id="${act[2]||''}">${act[1]}</button>` : ''}`}</section>`; }
function guideHTML(){
  const s = guideStep(); if(!s) return ''; const cost = CAMP[0].cost[0], n = Math.max(0, embers());
  return stepCard(GUIDE, s, '', s.id==='build' && n<cost ? `<div class="lrow"><h3>${s.name}</h3><span class="num">${fmt(n)} of ${cost} embers</span></div><p>${s.poor}</p>${bar('guide', n/cost*100, 'goldfill')}` : ''); }

/* ---- The same card in other places, once each has something to show ---- */
// on: whether the place has it yet. wait: a step that comes later, and until then no card. state.guide.hide: the places where it was hidden, with the day.
const GUIDE_AT = {
  boss:{ on:()=>!!R.boss.def && !R.boss.dead, steps:[
    { id:'hit',  done:()=>R.boss.dmg>0 || R.boss.total>0 || !!R.boss.last && R.boss.last.dmg>0, name:'Land the first hit', say:'Every quest you finish hits the boss for the XP it earns.' },
    { id:'oath', done:()=>Object.keys(state.vows.days).length>0 || state.vows.old>0, wait:()=>!opensOn(3), name:'Swear an oath', say:'Promise one quest of today. Keep it, and it lands a critical hit.', act:()=>canVow(R.today).length ? ['vow','Choose a quest'] : null },
    { id:'win',  done:()=>R.boss.total>0, name:'Beat the boss', say:'You have seven days. A win brings embers, a trophy and material for relic gear.' } ] },
  camp:{ on:()=>ownedPets().length>1, steps:[
    { id:'trip', done:()=>state.trips.done>0 || state.trips.out.length>0, name:'Send a companion out', say:'It comes back with embers, and sometimes with a decoration.', act:['trips','Choose a trip'] } ] },
  map:{ on:()=>R.boss.total>0 || Object.keys(state.boss.weeks).some(k=>k<R.today && fightEnd(k)<R.today), steps:[
    { id:'road', done:()=>!!onRoad() || foundStops().length>1, name:'Set out for a new place', say:`A road takes ${ROAD_H} hours. Every place has bosses of its own.` } ] },
};
function stepAt(place){ const P = GUIDE_AT[place]; if((state.guide.hide||{})[place] || !P.on()) return null; const s = P.steps.find(x=>!x.done()); return s && !(s.wait && s.wait()) ? s : null; }
const stepsHTML = place => { const s = stepAt(place); return s ? stepCard(GUIDE_AT[place].steps, s, place) : ''; };
// Hide: the card goes, and an open pop-up stays as it is.
function hideSteps(place, el){ if(GUIDE_AT[place]) state.guide.hide = { ...state.guide.hide, [place]:R.today }; else state.guide.off = R.today; save(); dataDirty = false; if($('#sheet') && el) el.closest('.guide').remove(); render(); }
// Once every step is done it stays away, whatever happens to the save later.
function endGuide(){ if(!state.guide.off && !guideStep()){ state.guide.off = R.today; storeQuietly(); } }
