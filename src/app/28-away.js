/* ============ Planned time away, and rest days ============ */
// On a day away nothing is missed: every streak waits, no shield is used, and the day only counts toward a week when it earned a medal anyway. What you do finish counts as always.
// A rest day is the condition with the id REST, and works the same way for one day.
// Putting days down as away never takes anything back that was earned: weekOf() and awayEdit() see to that. There is no limit on how much (owner's choice).
const AWAY = { least:3 }, REST = 'rest';   // least: days that count in a week before its days away are left out, so one gold day alone is not a gold week
function newAway(){ state.away = { list:[] }; }   // list: { from, to, why }. to is the last day, or '' when you don't know it yet
const realDay = k => typeof k==='string' && /^\d{4}-\d\d-\d\d$/.test(k) && keyOf(parseKey(k))===k;
function cleanAway(A){ A.list = A.list.filter(x=>isObj(x) && realDay(x.from) && (!x.to || realDay(x.to) && x.to>=x.from)).map(x=>({ from:x.from, to:x.to||'', why:String(x.why||'').slice(0,60) })); }
const awayAt = k => state.away.list.find(x=>x.from<=k && (!x.to || k<=x.to)) || null, restDay = k => (state.conditions[k]||[]).includes(REST), awayOn = k => restDay(k) || !!awayAt(k);
const quietDay = k => awayOn(k) && !didAny(k);   // away and nothing finished: a boss waits as well
// What a run of days adds up to for its week. Each: earned, possible, for a day with a long list week (what it adds instead, see inWeek()), and for a day away without a medal, asked (what was possible that day).
// spare: a medal that only new quests brought on a day away counts in the week when that helps.
function weekOf(L){
  if(L.some(d=>d.spare)){ const [X, Y] = [0, 1].map(out=>weekOf(L.map(d=>d.spare ? { ...d, spare:false, ...(out ? { asked:d.week ? d.week[1] : d.possible } : {}) } : d))), part = w => w.p ? w.e/w.p : 0; return part(Y) > part(X) ? Y : X; }
  const A = addWeek(L); if(!L.some(d=>d.raw)) return A; const B = addWeek(L.map(d=>d.raw ? { ...d, week:null, earned:d.raw[0], possible:d.raw[1], ...(d.asked != null ? { asked:d.raw[1] } : {}) } : d)); return B.p && B.e/B.p > (A.p ? A.e/A.p : 0) ? B : A; }   // with days over the limit in it, a week counts the way that suits you best
function addWeek(L){
  let e = 0, p = 0, all = 0, asked = 0, n = 0;
  for(const d of L){ const [de, dp] = d.week || [d.earned, d.possible]; all += de; if(d.asked != null){ asked += d.asked; continue; } e += de; p += dp; if(dp) n++; }
  return asked && n<AWAY.least ? { e:all, p:p+asked } : { e, p }; }
// Every change to days away or rest days goes through here, so the embers a shield brought in stay yours when it comes back.
function awayEdit(fn){ if(state.camp.keep == null) state.camp.keep = embers(); fn(); }
const shortDay = k => { const d = parseKey(k); return `${dayName(k).slice(0,3)}, ${MON[d.getMonth()]} ${d.getDate()}`; };
const awaySpan = x => x.from===x.to ? shortDay(x.from) : x.to ? `${shortDay(x.from)} to ${shortDay(x.to)}` : `From ${shortDay(x.from)}`;
const MOON_PX = ['....ooooo...','..oosslloo..','.oosslo.....','.osslo...y..','osslo.......','osslo..y....','osslo.....y.','osslo.......','.osslo......','.oosslo...o.','..oosslooso.','...oossssoo.','.....oooo...'];
function moonArt(width){ const C = { o:'#2b3566', s:'#aab8ea', l:'#e6ecff', y:'#ffe9a0' }, px = []; MOON_PX.forEach((r,y)=>[...r].forEach((ch,x)=>{ if(C[ch]) px.push([x,y,C[ch]]); })); return `<svg width="${width}" height="${Math.round(width*13/12)}" viewBox="0 0 12 13" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(px)}</svg>`; }
// The card on the Quests page while you are away.
function awayHTML(){
  const x = awayAt(R.today); if(!x) return '';
  return `<div class="awaycard">${moonArt(36)}<button type="button" class="vm" data-act="away"><b>Time away</b><small>${[x.why && esc(x.why), x.to ? `Until ${x.to===R.today ? 'tonight' : esc(shortDay(x.to))}` : 'Until you’re back'].filter(Boolean).join(' · ')}</small></button><button type="button" class="btn gold" data-act="away-back">I’m back</button></div>`; }
function awayBack(){
  const x = awayAt(R.today); if(!x) return;
  mutate(()=>awayEdit(()=>{ if(x.from===R.today) state.away.list = state.away.list.filter(y=>y!==x); else x.to = addDays(R.today,-1); }));
  toast('Welcome back', 'Your streaks go on from where they were.', 'flame'); if(!$('#sheet')) roadNews(); }
function awaySheet(){
  const now = awayAt(R.today), L = state.away.list, next = L.filter(x=>x.from>R.today).sort((a,b)=>a.from.localeCompare(b.from)), past = L.filter(x=>x.to && x.to<R.today).sort((a,b)=>b.from.localeCompare(a.from)).slice(0,5);
  openSheet(`<div class="label" style="color:var(--gold)">By the campfire</div><h2>Planned time away</h2>
    <p style="margin:0">Your streaks and the boss wait until you’re back.</p>
    <div class="awaydates"><div class="field"><label for="f-from">First day</label><input type="date" id="f-from" value="${now ? now.from : R.today}" min="${R.start}" ${now ? 'disabled' : ''}></div>
      <div class="field"><label for="f-to">Last day</label><input type="date" id="f-to" value="${now ? now.to : ''}"></div></div>
    <p class="hint" style="margin:0">Leave the last day empty if you don’t know it yet.</p>
    <div class="field"><label for="f-why">Reason (optional)</label><input id="f-why" maxlength="60" value="${now ? esc(now.why) : ''}" placeholder="e.g. Family trip" autocomplete="off"></div>
    ${next.length ? `<div class="field"><span class="label">Coming up</span><div class="list">${next.map(x=>`<div><span>${esc(awaySpan(x))}${x.why ? `<br><span class="muted" style="font-size:13px">${esc(x.why)}</span>` : ''}</span><button type="button" class="linkbtn" data-drop="${L.indexOf(x)}">Remove</button></div>`).join('')}</div></div>` : ''}
    ${past.length ? `<details class="unfold"><summary><b>Earlier</b>${svg('right')}</summary><div class="unfolded"><div class="list">${past.map(x=>`<div><span>${esc(awaySpan(x))}</span><span class="muted" style="font-size:13px;text-align:right">${esc(x.why)}</span></div>`).join('')}</div></div></details>` : ''}
    ${how('A day away never ends a streak and never uses a shield. It isn’t part of the week’s medal unless it earns one itself.', 'Quests you finish while you’re away count as always.', 'The seven days of a boss fight skip the days away on which you finish nothing.', { guide:'away' })}
    <div class="savebar"><p class="hint" id="f-err" role="alert" hidden></p>${now ? '<button class="btn" id="f-back">I’m back</button>' : ''}<button class="btn primary" id="f-save">Save</button></div>`, root=>{
    const q = x=>root.querySelector(x), fail = m => { const e = q('#f-err'); e.textContent = m; e.hidden = false; };
    if(now) q('#f-back').onclick = ()=>{ closeSheet(); awayBack(); };
    root.querySelectorAll('[data-drop]').forEach(b=>b.onclick = ()=>{ const x = L[+b.dataset.drop]; mutate(()=>{ state.away.list = state.away.list.filter(y=>y!==x); }); awaySheet(); });
    q('#f-save').onclick = ()=>{
      if(R.today!==todayKey()){ closeSheet(); return newDay(); }
      const from = now ? now.from : q('#f-from').value, to = q('#f-to').value, why = q('#f-why').value.trim().slice(0,60);
      if(!realDay(from)) return fail('Choose the first day.'); if(from<R.start) return fail(`Your story began on ${shortDay(R.start)}.`);
      if(to && (!realDay(to) || to<from)) return fail('The last day comes before the first.');
      if(now && to && to<addDays(R.today,-1)) return fail('Those days have passed. Choose yesterday or later.');
      if(L.some(x=>x!==now && x.from<=(to||'9999') && from<=(x.to||'9999'))) return fail('You already have time away on those days.');
      closeSheet(); mutate(()=>awayEdit(()=>{ if(now) Object.assign(now, { to, why }); else L.push({ from, to, why }); }));
      const x = awayAt(R.today); toast(x || from>R.today ? 'Time away is set' : 'Those days are covered', from>R.today ? `It starts on ${shortDay(from)}.` : x ? 'The fire keeps burning low until you’re back.' : 'Streaks from that time go on.', 'moon'); };
  });
}
