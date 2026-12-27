/* ============ Your own order for the daily quests: morning, day and evening ============ */
// when: the part of the day a quest belongs to. ord: its place in the order you made. Quests without either stay sorted by ability, as before.
const PARTS = [['morning','Morning','sun',4], ['day','Day','cloud',11], ['evening','Evening','moon',17]], ANY = 'any';   // the last number: the hour it starts
const partNow = (h = new Date().getHours()) => h<PARTS[0][3] ? 'evening' : PARTS.filter(p=>h>=p[3]).pop()[0];
const partOfDay = t => PARTS.some(p=>p[0]===t.when) ? t.when : ANY;
function inOrder(L){ const at = t => Number.isFinite(t.ord) ? t.ord : 1e6+ABILITIES.findIndex(a=>a[0]===abilityOf(t.skill)); return L.map((t,i)=>[t,i]).sort((a,b)=>at(a[0])-at(b[0]) || a[1]-b[1]).map(x=>x[0]); }
// The daily list. away: the finished ones that wait in the fold below it. Once a quest has a part of the day there are headings, and the part it is now comes first.
function dailyHTML(tasks, k, row, away=new Set()){
  const L = inOrder(tasks), done = t => ((state.log[k]||{})[t.id]||0)>0; if(!L.length) return ''; const open = X => X.filter(t=>!away.has(t.id)); if(!open(L).length) return ''; if(L.every(t=>partOfDay(t)===ANY)) return `<div class="quests">${open(L).map(row).join('')}</div>`;
  const now = k===R.today ? partNow() : '', order = [...PARTS.filter(p=>p[0]===now), ...PARTS.filter(p=>p[0]!==now), [ANY,'Any time','star']];
  return order.map(([id, name, icon])=>{ const M = L.filter(t=>partOfDay(t)===id); return open(M).length ? `<div class="daypart p-${id} ${id===now?'now':''}"><h3>${svg(icon)}${name}</h3><span class="num">${M.filter(done).length} of ${M.length}</span></div><div class="quests">${open(M).map(row).join('')}</div>` : ''; }).join(''); }
const orderBtn = n => n>(opensOn(0) || state.tasks.some(t=>t.when || t.ord!==undefined) ? 1 : 3) ? `<button type="button" class="plusbtn orderbtn" data-act="arrange" aria-label="Arrange daily quests"><b>${svg('order')}</b></button>` : '';
// Drag a quest by its handle, or move it with the arrow keys. Every drop is saved at once.
function arrangeSheet(){
  const L = inOrder(state.tasks.filter(t=>!noMedal(t) && !t.deleted && isActive(t, R.today))), zones = [...PARTS, [ANY,'Any time','star']];
  openSheet(`<h2>Arrange daily quests</h2><p class="hint" style="margin:0">Drag a quest to where it belongs. The part of the day it is now comes first on the Quests page.</p>
    <div class="arrange">${zones.map(([id,name,icon])=>`<section data-part="${id}"><h3 class="p-${id}">${svg(icon)}${name}</h3>${L.filter(t=>partOfDay(t)===id).map(t=>`<div class="arow" data-quest="${esc(t.id)}" style="${abVar(abilityOf(t.skill))}"><span class="sigil">${svg(skillById(t.skill).icon)}</span><b>${esc(t.name)}</b><button type="button" class="grip" aria-label="Move ${esc(t.name)}"><i></i></button></div>`).join('')}</section>`).join('')}</div>
    <button class="btn block" id="f-sort">Sort by ability again</button><button class="btn primary block" id="f-cancel">Done</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-sort').onclick = ()=>{ for(const t of L){ delete t.when; delete t.ord; } save(); render(); arrangeSheet(); };
    const keep = ()=>{ let n = 0; root.querySelectorAll('[data-part]').forEach(z=>z.querySelectorAll('.arow').forEach(r=>{ const t = state.tasks.find(x=>x.id===r.dataset.quest); if(!t) return; t.ord = n++; if(z.dataset.part===ANY) delete t.when; else t.when = z.dataset.part; })); save(); render(); };
    const spots = ()=>[...root.querySelectorAll('.arrange h3, .arow')];   // a quest always stands right after one of these
    const place = (r, y)=>{ const S = spots().filter(x=>x!==r); let after = S[0]; for(const x of S){ const b = x.getBoundingClientRect(); if(y > (x.tagName==='H3' ? b.top : b.top+b.height/2)) after = x; } if(r.previousElementSibling!==after) after.after(r); };
    root.querySelectorAll('.grip').forEach(g=>{ const r = g.closest('.arow'); let y = 0, slip = 0, drag = false, was = null;
      const frame = ()=>{ if(!drag || !g.isConnected) return; const b = root.getBoundingClientRect(), v = y<b.top+60 ? -7 : y>b.bottom-60 ? 7 : 0; if(v) root.scrollTop += v; follow(); requestAnimationFrame(frame); };
      const follow = ()=>{ place(r, y); r.style.transform = ''; const b = r.getBoundingClientRect(); r.style.transform = `translateY(${Math.round(y-slip-b.top)}px)`; };
      const drop = ()=>{ if(!drag) return; drag = false; r.classList.remove('held'); r.style.transform = ''; if(was!==spots().map(x=>x.dataset.quest||x.textContent).join('|')){ keep(); sfx('tap'); } };
      g.addEventListener('pointerdown', e=>{ if(e.button) return; e.preventDefault(); g.setPointerCapture(e.pointerId); y = e.clientY; slip = y-r.getBoundingClientRect().top; was = spots().map(x=>x.dataset.quest||x.textContent).join('|'); drag = true; r.classList.add('held'); frame(); });
      g.addEventListener('pointermove', e=>{ if(drag) y = e.clientY; }); g.addEventListener('pointerup', drop); g.addEventListener('pointercancel', drop); g.addEventListener('lostpointercapture', drop);
      g.addEventListener('keydown', e=>{ const d = { ArrowUp:-1, ArrowDown:1 }[e.key]; if(!d) return; e.preventDefault(); const S = spots(), i = S.indexOf(r), to = d>0 ? S[i+1] : S[i-2]; if(!to) return; to.after(r); keep(); g.focus(); }); });
  });
}
