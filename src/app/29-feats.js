/* ============ Feats of strength ============ */
// Something truly impressive, done once, earns a one of a kind item. A chest drops into the camp and waits there until you tap it. The item then stays in the tent, with the day the feat was done.
// Everything is worked out from the log in featDates(), so what you did before this existed counts too. FEATS.md holds the ideas for more: a new feat needs a line in FEATS, its day in featDates() and a drawing in 55-feat-items.
// Shields and rest days make a run wait: they never end it and never count for it. hint is all you see before you earn it: no countdown.
const FEAT = { perfect:7, best:2, known:14, away:7, skill:12, days:100, bosses:25, weeks:10, level:30 };   // known: days with something done before a best day can be doubled
const FEATS = [
  { id:'roast', name:'The Perfect Roast', feat:`${FEAT.perfect} perfect days in a row`, hint:'A whole week, done just right', story:'Turned by hand over a low fire, night after night, and lifted off at exactly the right moment. Nobody has ever managed it by accident.' },
  { id:'card', name:'The Laughing Card', feat:'Doubled your best day ever', hint:'One day, twice as big as any before it', story:'It was not in the deck when you sat down. It turned up on the day you doubled everything, and it has been laughing since.' },
  { id:'mask', name:'The Stormwalker’s Mask', feat:'Came back after a week away, then earned a gold week', hint:'For someone who went away and came back', story:'The one who wore it left by the front gate and came home over the mountain, in the rain, by a way nobody else knew.' },
  { id:'blade', name:'The First Blade', feat:`Took one skill from level 1 to ${FEAT.skill}`, hint:'One skill, sharpened for a very long time', story:'Plain, notched and far too heavy on the first day. You never swapped it for a better one. You made it the better one.' },
  { id:'marshmallow', name:'The Last Marshmallow', feat:`A quest on ${FEAT.days} days in a row`, hint:'A hundred evenings by the fire', story:'Every long journey has a fire at the start of it. You came back to this one a hundred times, and saved the last one for today.' },
  { id:'medallion', name:'The Humming Medallion', feat:`Beat ${FEAT.bosses} bosses`, hint:'It hums louder with every boss you beat', story:'It trembles when something large is near. After twenty-five of them it only hums, quietly, like an old friend.' },
  { id:'needle', name:'Needle and Silver Thread', feat:`Met every goal for ${FEAT.weeks} weeks straight`, hint:'Ten weeks without a dropped stitch', story:'As long as a sword and twice as sharp. The thread was spun one day at a time, and there is not a knot in it.' },
  { id:'sword', name:'The Sword That Waited', feat:`Reached level ${FEAT.level}`, hint:'Only a true legend can lift it', story:'Kings pulled at it. Giants pulled at it. It stayed in its stone and waited for someone who had put in the years.' },
];
const featById = id => FEATS.find(f=>f.id===id);
function newFeats(){ state.feats = { won:{}, open:{} }; }   // won: feat id -> the day it was done. open: the chests you have opened
function cleanFeats(F){ for(const id in F.won) if(!featById(id) || !/^\d{4}-\d\d-\d\d$/.test(F.won[id])) delete F.won[id]; for(const id in F.open) if(!F.won[id]) delete F.open[id]; }
const chestsWaiting = () => FEATS.filter(f=>state.feats.won[f.id] && !state.feats.open[f.id]).sort((a,b)=>state.feats.won[a.id].localeCompare(state.feats.won[b.id])), featsOwned = () => FEATS.filter(f=>state.feats.won[f.id] && state.feats.open[f.id]);

/* ---- When each feat was done ---- */
// A goal is a quest done, a timed quest up to its target, or any step of a quest with steps.
const goalMet = (t, k) => { const v = (state.log[k]||{})[t.id]||0, c = cfgAt(t,k); return c.type==='timed' ? v >= (c.target||c.unit) : baseXP(c,v) > 0; };
// Every daily quest due that day, one of each group. A quest asks nothing yet on the day it is made.
function goalsOf(k){ const G = {}; for(const t of state.tasks) if(isActive(t,k) && t.created!==k && !noMedal(t) && dueOn(t,k)) (G[t.oneOf||t.id] = G[t.oneOf||t.id]||[]).push(t); return Object.values(G); }
// 'met', 'missed', or 'wait' when a shield covered a miss. A week counts when it is over, or on its Sunday once everything is done.
function weekGoals(ws, days, today){
  const L = Array.from({ length:7 }, (_,i)=>addDays(ws,i)); if(L[6]>today || !days[ws]) return ''; let any = false, wait = false;
  for(const k of L) for(const g of goalsOf(k)){ if(g.some(t=>goalMet(t,k))) any = true; else if(days[k].shielded) wait = true; else return k===today || L[6]===today ? '' : 'missed'; }
  for(const t of state.tasks) if(isWeekly(t) && isActive(t,ws) && t.created!==ws && isActive(t,L[6])){ any = true; if(L.filter(k=>goalMet(t,k)).length < perWeek(cfgAt(t,L[6]))) return L[6]===today ? '' : 'missed'; }
  return wait ? 'wait' : any ? 'met' : 'missed'; }
// lv: the first day a skill reached its level, and your hero theirs, noted by compute().
function featDates(days, weeks, start, today, lv){
  const D = {}, give = (id, k) => { if(k && !D[id]) D[id] = k; }; let perfect = 0, run = 0, best = 0, active = 0, gone = 0, back = '', stitches = 0;
  for(let k = start; k <= today; k = addDays(k,1)){
    const d = days[k]; if(!d) continue; const did = Object.values(d.items).some(i=>i.val>0), waits = d.shielded || d.rest || k===today;
    perfect = d.ratio>=1 ? perfect+1 : waits ? perfect : 0; if(perfect>=FEAT.perfect) give('roast', k);
    run = did ? run+1 : waits ? run : 0; if(run>=FEAT.days) give('marshmallow', k);
    if(active>=FEAT.known && best>=RULES.minFullDay && d.xp>=best*FEAT.best) give('card', k); best = Math.max(best, d.xp);
    if(did){ if(active && gone>=FEAT.away && !back) back = k; gone = 0; active++; } else if(d.possible>0) gone++;
    if(parseKey(k).getDay()===0){ const ws = weekStart(k); if(back && ws>=weekStart(back) && (weeks[ws]||{}).medal==='gold') give('mask', k);
      const g = weekGoals(ws, days, today); stitches = g==='met' ? stitches+1 : g==='missed' ? 0 : stitches; if(stitches>=FEAT.weeks) give('needle', k); } }
  give('blade', lv.skill); give('sword', lv.char); give('medallion', Object.values(state.boss.weeks).map(w=>w.won).filter(Boolean).sort()[FEAT.bosses-1]);
  return D; }

/* ---- A chest lands ---- */
let falling = 0;   // chests that have been earned but not seen landing yet
// Keeps every new feat for good, even if a quest is un-ticked later. True when a chest came down.
function claimFeats(){
  const N = FEATS.filter(f=>R.feats[f.id] && !state.feats.won[f.id]); if(!N.length) return false;
  for(const f of N) state.feats.won[f.id] = R.feats[f.id]; falling += N.length; storeQuietly(); if(view==='today' || view==='trophies') render(); else dropChests();
  toast(N.length>1 ? `${N.length} chests have landed` : 'A chest has landed', N.length>1 ? 'Open them one by one in your camp.' : view==='today' ? 'Tap it in your camp to open it.' : 'It is waiting in your camp.', 'trophy'); return true; }
function dropChests(){ if(!falling || view!=='today') return; if(celebOpen){ afterCeleb.push(dropChests); return; } falling = 0; Camp.drop(); }

/* ---- Opening it ---- */
const CHEST_W = 108, CHEST_H = 122;
function openChest(){
  const f = chestsWaiting()[0]; if(!f || celebOpen) return; closeSheet(); celebOpen = true;
  const el = document.createElement('div'); el.className = 'celebrate k-feat'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','A chest'); el.tabIndex = -1;
  el.innerHTML = `<div class="flash"></div><div class="box"><div class="kicker">A feat of strength</div><div class="stage"><div class="rays"></div><canvas width="${CHEST_W}" height="${CHEST_H}" aria-hidden="true"></canvas></div>
    <div class="closed">Tap the chest</div><div class="tail"><div class="what">${esc(f.name)}</div><div class="featdid">${esc(f.feat)}</div><div class="featday">${esc(featDay(f.id))}</div><p class="petdesc">${esc(f.story)}</p><div class="tap">Tap to continue</div></div></div>`;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), shut = picOf('feat-bigchest'), wide = picOf('feat-bigopen'), item = picOf('feat-'+f.id), cx = CHEST_W/2, base = CHEST_H-16, born = performance.now(), motes = Array.from({ length:16 }, (_,i)=>[(i*37%97)/97, (i*53%89)/89, 1+i%3]);
  let step = 0, at = born, timer = 0;   // 0 waiting, 1 shaking, 2 open
  const put = (p, x, y, z=1) => g.drawImage(p.c, 0, 0, p.w, p.h, Math.round(x-p.w*z/2), Math.round(y-p.h*z), Math.round(p.w*z), Math.round(p.h*z));
  const draw = t => { const q = (t-at)/1000, still = STILL.matches; g.imageSmoothingEnabled = false; g.clearRect(0,0,CHEST_W,CHEST_H);
    if(step<2){ const k = step ? Math.min(1,q/SHAKE) : 0, fall = still ? 1 : Math.min(1,(t-born)/300), hop = step ? -Math.abs(Math.sin(q*(14+k*16)))*k*4 : 0, dx = step ? Math.round(Math.sin(q*(40+k*30))*(1+k*2.4)) : 0;
      Scenery.glow(g, cx, base-20, 31+k*5+(still?0:Math.sin(t/400)*2), [120,190,255], .2+k*.35); g.globalAlpha = .45; g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx, base, 26, 4, 0, 0, 6.3); g.fill(); g.globalAlpha = 1;
      put(shut, cx+dx, base-(1-fall*fall)*70+hop); if(k>.25){ g.globalAlpha = k; g.fillStyle = '#fff6c8'; g.fillRect(cx-21+dx, base-21+hop, 42, 1+Math.round(k*2)); g.globalAlpha = 1; } }
    else { const up = still ? 1 : 1-(1-Math.min(1,q/.95))**3, sink = still ? 1 : Math.max(0,Math.min(1,(q-.75)/.6)), z = item.h*2>70 ? 1.75 : 2, bob = still ? 0 : Math.round(Math.sin(t/620)*1.5);
      const beam = (1-sink*.55)*(still ? 1 : Math.min(1,q*5)); g.globalAlpha = .2*beam; for(let y=0;y<base-22;y++){ const v = y/(base-22), a = Math.sin(Math.min(1,v*1.7)*1.57)*(1-sink*v); for(let i=0;i<4;i++){ const w = (20-i*4)+(1-v)*(30-i*5); g.fillStyle = `rgba(255,228,140,${(a*.7).toFixed(2)})`; g.fillRect(Math.round(cx-w), y, Math.round(w*2), 1); } } g.globalAlpha = 1;   // light that fades towards the top
      if(sink<1){ g.globalAlpha = 1-sink; put(wide, cx, base+sink*26); g.globalAlpha = 1; } Scenery.glow(g, cx, 52, 48, [255,214,130], .4*up);
      put(item, cx, (base-24)+(56+item.h*z/2-(base-24))*up+(up===1?bob:0), .4+(z-.4)*up);
      if(!still) for(const [a,b,v] of motes){ const y = (1-((t/1000*v*.09+b)%1))*CHEST_H; g.globalAlpha = .75*Math.sin(y/CHEST_H*3.14); g.fillStyle = v>2 ? '#fff6d0' : '#ffd76a'; g.fillRect(Math.round(8+a*(CHEST_W-16)+Math.sin(t/700+b*9)*3), Math.round(y), 1, 1); } g.globalAlpha = 1; } };
  const loop = t => { if(!el.isConnected) return; draw(t); if(!STILL.matches) requestAnimationFrame(loop); };
  const mid = () => { const r = cv.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height*.6]; };
  const reveal = () => { if(step===2) return; step = 2; at = performance.now(); clearTimeout(timer); state.feats.open[f.id] = 1; storeQuietly(); el.classList.add('open'); el.setAttribute('aria-label', f.name); const [x,y] = mid(); sfx('treasure'); Fx.burst(x, y, ['#ffe9a0','#f2cd78','#9fe0ff','#ffffff'], 70, 520); setTimeout(()=>{ if(el.isConnected) Fx.burst(x, y-90, GOLD_SPARKS, 34, 300); }, 620); if(STILL.matches) draw(at); };
  const tap = () => { const now = performance.now(); if(step===2){ if(now-at < 700) return; el.remove(); render(); nextCelebration(); if(!celebOpen && chestsWaiting().length) openChest(); return; } if(step===1 || STILL.matches) return reveal(); if(now-born < 250) return; step = 1; at = now; el.classList.add('shaking'); sfx('rattle'); timer = setTimeout(reveal, SHAKE*1000); };
  el.addEventListener('click', tap); el.addEventListener('keydown', e=>{ if(['Enter','Escape',' '].includes(e.key)){ e.preventDefault(); if(e.key==='Escape' && !step){ el.remove(); nextCelebration(); } else tap(); } });
  document.body.appendChild(el); el.focus({ preventScroll:true }); draw(born); requestAnimationFrame(loop); if(!STILL.matches) setTimeout(()=>sfx('thump'), 260);
}
const SHAKE = 1.35;
// One item as a small canvas of its own.
function picOf(id){ const A = ITEMS({ id }), X = A.px.map(p=>p[0]), Y = A.px.map(p=>p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), c = document.createElement('canvas'); c.width = Math.max(...X)-x0+1; c.height = Math.max(...Y)-y0+1; const q = c.getContext('2d'); for(const [x,y,k] of A.px){ q.fillStyle = Scenery.css(k); q.fillRect(x-x0,y-y0,1,1); } return { c, w:c.width, h:c.height }; }

/* ---- The trophy haul in the tent ---- */
const featDay = id => { const k = state.feats.won[id]; return `${niceDate(k)}, ${parseKey(k).getFullYear()}`; };
// Before you earn it, only its shape shows.
const featArt = (id, width, dark) => { const A = ITEMS({ id:'feat-'+id }); return artSVG(dark ? { px:A.px.map(([x,y])=>[x,y,[52,42,40]]) } : A, width); };
function featsHTML(){
  const own = new Set(featsOwned().map(f=>f.id)), n = chestsWaiting().length;
  return `<div class="rule">Feats of strength · ${own.size}/${FEATS.length}</div>${n ? `<button class="vow chestbar" data-act="feat-open">${findArt({ id:'feat-chest' }, 44)}<span class="vm"><b>${n>1 ? n+' chests are' : 'A chest is'} waiting</b><small>Something you did has earned this</small></span><em>Open${svg('right')}</em></button>` : ''}
  <div class="haul">${FEATS.map(f=>own.has(f.id) ? `<button type="button" class="got" data-act="feat" data-id="${f.id}">${featArt(f.id, 88)}<b>${f.name}</b><small>${featShort(f.id)}</small></button>` : `<div>${featArt(f.id, 88, true)}<b>???</b><small>${f.hint}</small></div>`).join('')}</div>`; }
const featShort = id => { const d = parseKey(state.feats.won[id]); return `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };
function featSheet(id){
  const f = featsOwned().find(x=>x.id===id); if(!f) return; const now = onDisplay(), at = SLOTS.find(q=>now[q.id] && now[q.id].id==='feat-'+id), free = SLOTS.find(q=>!now[q.id] && fitsSlot(q,'feat-'+id)) || SLOTS.find(q=>fitsSlot(q,'feat-'+id));
  openSheet(`<div class="label" style="color:var(--gold)">Feat of strength</div><h2>${f.name}</h2><div class="featbig">${featArt(id, 224)}</div><div class="worth"><span class="label">The feat</span><b>${f.feat}</b></div><div class="worth"><span class="label">Done on</span><b>${featDay(id)}</b></div>
    <p style="margin:0">${f.story}</p>${at ? `<p class="hint" style="margin:0">On show in your tent: ${at.name.toLowerCase()}.</p>` : ''}<button class="btn block" id="f-show">${at ? 'Move it' : 'Put it on show'}</button><button class="btn primary block" id="f-cancel">Done</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-show').onclick = ()=>{ if(at) displaySheet(at.id); else putOnShow(free.id, 'feat-'+id); }; }); }
