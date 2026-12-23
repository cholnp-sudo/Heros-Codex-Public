/* ============ The morning oath (called vow in the code): one quest you promise to finish today ============ */
// Keeping it lands a critical hit on the boss (double damage, up to a share of its health) and earns a few embers. Missing it costs nothing.
const VOW = { cap:.1, embers:10 };
function newVows(){ state.vows = { days:{}, old:0 }; }   // days: which quest was vowed. old: kept vows whose quest was deleted since
function cleanVows(v){ for(const k in v.days) if(typeof v.days[k]!=='string' || !v.days[k]) delete v.days[k]; }
const vowPay = k => VOW.embers*(skyOn('owl',k) ? 2 : 1);
const vowCrit = (dmg, hp, k) => Math.round(Math.min(dmg, Math.round(hp*VOW.cap))*(1+.2*gearLv('king',k)));
const vowKept = (k, e) => { const id = state.vows.days[k]; return !!id && ((e||{})[id]||0) > 0; };
const vowTask = k => { const id = state.vows.days[k]; return id ? state.tasks.find(t=>t.id===id && isActive(t,k)) || null : null; };
const canVow = k => state.tasks.filter(t=>isActive(t,k) && !isSide(t) && dueOn(t,k) && !((state.log[k]||{})[t.id]>0));
// You can change your mind until you finish the first quest of the day.
const vowOpen = k => !vowTask(k) || !Object.keys(state.log[k]||{}).length;
// Deleting a quest keeps the vows you kept with it.
function purgeVows(id){ const V = state.vows; for(const k in V.days) if(V.days[k]===id){ if(vowKept(k, state.log[k])) V.old++; delete V.days[k]; } }

const SEAL_PX = ['....rrrr....','..rrrrrrrr..','.rrddddddrr.','.rdrrrrrrdr.','rrdrrrrgrdrr','rrdrrrggrdrr','rrdgrggrrdrr','rrdgggrrrdrr','.rdrggrrrdr.','.rrddddddrr.','..rrrrrrrr..','....rrrr....'];
function sealArt(width, kept){
  const C = kept ? { r:'#a5281c', d:'#7e1c14', g:'#ffe9a0' } : { r:'#3a302b', d:'#2a2320', g:'#3a302b' }, px = [];
  SEAL_PX.forEach((r,y)=>[...r].forEach((ch,x)=>{ if(C[ch]) px.push([x, y, kept && ch==='r' && x+y<8 ? '#d2452f' : C[ch]]); }));
  return `<svg width="${width}" height="${width}" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(px)}</svg>`;
}
const vowPrize = () => R.boss.def && !R.boss.dead ? `a critical hit on ${R.boss.def.name}` : `${vowPay(R.today)} embers`;
function vowHTML(){
  const k = R.today, t = vowTask(k);
  if(!t) return canVow(k).length ? `<button class="vow" data-act="vow">${sealArt(36)}<span class="vm"><b>Swear today’s oath</b><small>Promise one quest. Keep it for ${esc(vowPrize())}.</small></span><em>Choose${svg('right')}</em></button>` : '';
  if(vowKept(k, state.log[k])) return `<div class="vow kept">${sealArt(36, true)}<span class="vm"><b>Oath kept</b><small>${esc(t.name)} · +${vowPay(R.today)} embers</small></span></div>`;
  const inner = `${sealArt(36, true)}<span class="vm"><small>Today’s oath</small><b>${esc(t.name)}</b></span>`;
  return vowOpen(k) ? `<button class="vow made" data-act="vow">${inner}<em>Change${svg('right')}</em></button>` : `<div class="vow made">${inner}</div>`;
}
function vowSheet(){
  const k = R.today, list = canVow(k), cur = state.vows.days[k], X = R.boss, fight = X.def && !X.dead; if(!vowOpen(k) || !list.length) return;
  const worth = t => { const xp = Math.round(possibleXP(t)*(R.nextMult[t.id]||1)); return vowCrit(isWeekly(t) ? xp*BOSS.weekly : xp, X.hp, k); };
  openSheet(`<div class="label" style="color:var(--gold)">The morning oath</div><h2>What will you finish today?</h2>
    <p style="margin:0">Pick the one quest that matters most. Keeping your word lands ${esc(fight ? vowPrize() : 'you '+vowPrize())}.</p>
    <div class="vowlist">${list.map(t=>{ const s = skillById(t.skill); return `<button type="button" class="${t.id===cur?'on':''}" data-vow="${esc(t.id)}" aria-pressed="${t.id===cur}" style="${abVar(abilityOf(t.skill))}"><span class="sigil">${svg(s.icon)}</span><span class="vm"><b>${esc(t.name)}</b><small>${esc(s.name)}${isWeekly(t)?' · Weekly':''}</small></span>${fight ? `<em class="num">${t.type==='tiers'?'up to ':''}+${fmt(worth(t))} damage</em>` : ''}</button>`; }).join('')}</div>
    <p class="hint" style="margin:0">${fight ? `${gearLv('king') ? 'A critical hit deals double damage or more.' : 'A critical hit deals up to double damage.'} A kept oath also earns ${vowPay(R.today)} embers. ` : ''}You can change it until you finish your first quest of the day. If the day gets away from you, nothing is lost.</p>
    ${cur && vowTask(k) ? '<button class="btn block" id="f-novow">No oath today</button>' : ''}<button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    const set = id => { closeSheet(); if(todayKey()!==k){ newDay(); return toast('A new day has begun', 'Swear your oath for today.', 'sun'); }
      mutate(()=>{ if(id) state.vows.days[k] = id; else delete state.vows.days[k]; }); if(!id) return;
      const el = $('.vow.made'), r = el && el.getBoundingClientRect(); if(el){ el.classList.add('stamp'); Fx.burst(r.left+30, r.top+r.height/2, ['#d2452f','#a5281c','#ffe9a0'], 18, 180); } sfx('level'); };
    root.querySelectorAll('[data-vow]').forEach(b=>b.onclick = ()=>set(b.dataset.vow));
    const no = root.querySelector('#f-novow'); if(no) no.onclick = ()=>set('');
  });
}
