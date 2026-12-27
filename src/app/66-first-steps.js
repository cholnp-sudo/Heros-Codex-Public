/* ============ First steps: a small card on the Quests page that shows a new hero around, one step at a time ============ */
// Nothing is counted here: each step looks at what is already in the save. state.guide.off is the day it was finished or put away.
function newGuide(){ state.guide = { off:'', calm:'' }; }
// Whoever came in through the welcome meets a few things later, so the first days stay simple (state.guide.calm: the day of the welcome). Everyone else has everything.
// opensOn(2): is it at least the second day? opensOn(0): is there nothing to wait for at all? Used by bossState() too, so it may not use R.
const opensOn = (n, today = R.today) => { const c = state.guide.calm; return !realDay(c) || today < c || n>0 && today >= addDays(c, n-1); };
const GUIDE = [
  { id:'pick',  done:()=>state.tasks.length>0,                             name:'Pick your first quests', say:'Two or three is a good start.', act:['ideas','See the quest ideas'] },
  { id:'tick',  done:()=>Object.keys(state.log).length>0,                  name:'Finish a quest',   say:'It earns XP and lights your campfire.' },
  { id:'build', done:()=>state.camp.built.length>0,                        name:'Build something',        say:'Quests earn embers, and embers build your camp. The fire pit is a good first one.', poor:'Quests earn embers, and embers build your camp.', act:['camp','Open your camp'] },
  { id:'egg',   done:()=>R.egg.hatched || R.egg.warm>1,                    name:'Come back another day',  say:'Finish a quest on a second day to warm the egg again. Five warm days and it hatches. They don’t have to be in a row.', act:['egg','Look at the egg'] },
];
const guideStep = () => state.guide.off ? null : GUIDE.find(s=>!s.done()) || null;
// On the very first day, until a first quest is ticked, the oath waits: the quests should be the first thing to see.
const firstHour = () => !!guideStep() && state.created===R.today && !Object.keys(state.log).length;
function guideHTML(){
  const s = guideStep(); if(!s) return ''; const i = GUIDE.indexOf(s), cost = CAMP[0].cost[0], n = Math.max(0, embers()), poor = s.id==='build' && n<cost;
  return `<section class="guide" aria-label="First steps"><div class="guidetop"><span class="label">First steps</span><span class="guidepips" role="img" aria-label="Step ${i+1} of ${GUIDE.length}">${GUIDE.map((_,j)=>`<i class="${j<i?'on':j===i?'now':''}"></i>`).join('')}</span><button type="button" class="linkbtn" data-act="guide-off">Hide</button></div>
    ${poor ? `<div class="lrow"><h3>${s.name}</h3><span class="num">${fmt(n)} of ${cost} embers</span></div><p>${s.poor}</p>${bar('guide', n/cost*100, 'goldfill')}` : `<h3>${s.name}</h3><p>${s.say}</p>${s.act ? `<button type="button" class="btn primary block" data-act="${s.act[0]}">${s.act[1]}</button>` : ''}`}</section>`;
}
// Once every step is done it stays away, whatever happens to the save later.
function endGuide(){ if(!state.guide.off && !guideStep()){ state.guide.off = R.today; storeQuietly(); } }
