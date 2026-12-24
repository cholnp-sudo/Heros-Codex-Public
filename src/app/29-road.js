/* ============ The road back: a warm welcome after days away ============ */
// After a few days with nothing finished, three lanterns lead home. Any quest lights the next one, on any three days. No deadline, and nothing is said about what was missed.
const ROAD = { gap:3, pay:[30,40,60] };
function newRoad(){ state.road = { at:'', paid:0, n:0 }; }   // at: the day it began. paid: lanterns paid for. n: roads finished
const didAny = k => Object.values(state.log[k]||{}).some(v=>v>0);
const roadOn = () => !!state.road.at && state.road.paid < ROAD.pay.length;
function roadSteps(){ let n = 0; for(let k = state.road.at; k <= R.today && n < ROAD.pay.length; k = addDays(k,1)) if(didAny(k)) n++; return n; }
// Counts the days since the last finished quest that had something due. Zero when nothing was ever finished.
function daysAway(){ let n = 0; for(let k = addDays(R.today,-1); k >= R.start; k = addDays(k,-1)){ if(didAny(k)) return { n, last:k }; if((R.days[k]||{}).possible > 0 || (R.days[k]||{}).away) n++; } return { n:0, last:'' }; }
function roadNews(){
  const W = state.road; if(W.at > R.today) W.at = R.today;
  if(DEMO || $('#sheet') || celebOpen || awayAt(R.today)) return; const a = daysAway(); if(a.n < ROAD.gap || W.at > a.last) return;
  W.at = R.today; W.paid = 0; const used = R.shield.used; if(used.length) state.shields.seen = used[used.length-1].k;   // old shield news would only confuse now
  save(); dataDirty = false; render(); if(!claimRoad()) roadSheet();
}
const LAMP_PX = ['..ooo..','.ossso.','ossssso','.oLLLo.','.oLGLo.','.oLGLo.','.oLLLo.','ossssso','.ooooo.'];
function lampArt(on, width){ const C = on ? { o:'#100a08', s:'#8a6a3a', L:'#f7a531', G:'#fff6b0' } : { o:'#100a08', s:'#4a4038', L:'#241d19', G:'#2f2621' }, px = []; LAMP_PX.forEach((r,y)=>[...r].forEach((ch,x)=>{ if(C[ch]) px.push([x,y,C[ch]]); })); return `<svg class="lamp ${on?'on':''}" width="${width}" height="${Math.round(width*9/7)}" viewBox="0 0 7 9" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(px)}</svg>`; }
function roadPath(){ const n = Math.min(state.road.paid, ROAD.pay.length), def = currentCompanion();
  return `<div class="roadpath" role="img" aria-label="${n} of ${ROAD.pay.length} lanterns lit">${def ? `<span class="walker" style="left:${[0,37,64,86][n]}%">${petArt(def, 40)}</span>` : ''}${ROAD.pay.map((e,i)=>`<span class="stop">${lampArt(i<n, 26)}<small class="num">${i<n ? 'Lit' : '+'+e}</small></span>`).join('')}</div>`; }
function roadHTML(){ return roadOn() ? `<button class="roadcard" data-act="road"><span class="vm"><b>The road back</b><small>${didAny(R.today) ? 'Today’s lantern is lit. The next one waits for another day.' : 'Finish any one quest to light the next lantern.'}</small></span>${roadPath()}</button>` : ''; }
function roadSheet(){
  const def = currentCompanion(), name = def ? petNick(def) || 'Your '+def.name.toLowerCase() : '', small = vowOpen(R.today) && !vowTask(R.today) ? canVow(R.today).sort((a,b)=>possibleXP(a)-possibleXP(b))[0] : null, hero = (state.profile.name||'').trim();
  openSheet(`<div class="label" style="color:var(--gold)">The road back</div><h2>${hero ? `Welcome back, ${esc(hero)}` : 'Welcome back'}</h2>
    ${def ? `<div class="petbig ${def.form}" style="align-self:center;height:150px">${petArt(def, 150)}</div>` : ''}
    <p style="margin:0">${name ? `${esc(name)} saw you coming from the ridge.` : 'The camp is quiet and the kettle is on.'} Your level, your camp and everyone in it are just as you left them.</p>
    ${roadPath()}
    <p class="hint" style="margin:0">Three lanterns lead back to the fire. Finish any one quest to light one, on any three days. There is no deadline.</p>
    ${small ? `<button class="btn primary block" id="f-small">Start small: ${esc(small.name)}</button>` : ''}<button class="btn ${small?'':'primary'} block" id="f-cancel">Back to camp</button>
    <button class="linkbtn" data-act="goday" data-id="${addDays(R.today,-1)}" style="align-self:center">I finished some quests while I was away</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; const s = root.querySelector('#f-small');
    if(s) s.onclick = ()=>{ closeSheet(); if(R.today!==todayKey()) return newDay(); mutate(()=>{ state.vows.days[R.today] = small.id; }); toast('Today’s oath', `${small.name}. Just that one.`, 'quill'); };
  });
}
// Pays for the next lantern. Un-ticking later never takes it back.
function claimRoad(){
  const W = state.road; if(!roadOn() || roadSteps() <= W.paid) return false;
  const i = W.paid, e = ROAD.pay[i], end = i===ROAD.pay.length-1;
  if(end) showCelebration({ kind:'gold', kicker:'The road back', art:`<div class="lamps">${lampArt(true,46)}${lampArt(true,62)}${lampArt(true,46)}</div>`, what:'You are home', more:[`+${e} embers for your camp`, 'All three lanterns are burning.'] });
  else toast('A lantern is lit', `+${e} embers. ${ROAD.pay.length-1-i} more to go.`, 'flame');
  mutate(()=>{ W.paid++; if(end) W.n++; state.camp.got += e; }); return true;
}
