/* ============ Festival nights: a few evenings a year the camp dresses up, and a quest done that day leaves a keepsake ============ */
// md: the day. keep: what it leaves behind, a decoration drawn by its id in 55-nights, where the lights and the fireworks are too.
// state.fests: won: keepsake and the day it was earned. away: the ones put back into the tent.
const FESTS = [{ id:'newyear', md:'12-31', name:'New Year\u2019s Eve', keep:{ id:'yearlantern', name:'New Year\u2019s lantern', fest:1, tall:1, at:[.725,101] }, line:'Lit on the last night of the year, and still burning.' }];
const FEST = { morning:5, dusk:17.5, late:26, midnight:.2 };   // hours. The lights hang until five the next morning, the fireworks go from dusk until two, thickest in the first minutes after midnight
const FEST_KEEPS = FESTS.map(f=>f.keep), festOf = day => FESTS.find(f=>f.md===String(day).slice(5));
function newFests(){ state.fests = { won:{}, away:{} }; }
function cleanFests(F){ for(const k in F.won) if(!FEST_KEEPS.some(x=>x.id===k) || !realDay(F.won[k])) delete F.won[k]; }
// What the camp wears at this moment: nothing, or the festival, whether there are fireworks, and whether it is just past midnight.
function festNow(now = new Date()){
  const h = now.getHours()+now.getMinutes()/60, early = h<FEST.morning, f = festOf(early ? addDays(keyOf(now),-1) : keyOf(now)); if(!f) return null; const at = early ? h+24 : h;
  return { f, sky:at>=FEST.dusk && at<FEST.late, peak:at>=24 && at<24+FEST.midnight }; }
// The keepsake of today, or of yesterday when that is only entered now. Un-ticking later never takes it back.
function claimFests(){
  for(const k of [addDays(R.today,-1), R.today]){ const f = festOf(k); if(!f || state.fests.won[f.keep.id] || !didAny(k)) continue;
    state.fests.won[f.keep.id] = k; tidyCamp(f.keep.id); storeQuietly(); if(view==='today') render();
    showCelebration({ kind:'gold', kicker:f.name, art:`<div class="keepart">${findArt(f.keep,150)}</div>`, what:f.keep.name, more:[f.line] }); } }
