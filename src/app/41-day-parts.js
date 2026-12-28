/* ============ Your own order for the daily quests: morning, day and evening ============ */
// when: the part of the day a quest belongs to. ord: its place in the order you made. Quests without either stay sorted by ability, as before.
const PARTS = [['morning','Morning','sun',4], ['day','Day','cloud',11], ['evening','Evening','moon',17]], ANY = 'any';   // the last number: the hour it starts
const partNow = (h = new Date().getHours()) => h<PARTS[0][3] ? 'evening' : PARTS.filter(p=>h>=p[3]).pop()[0];
const partOfDay = t => PARTS.some(p=>p[0]===t.when) ? t.when : ANY;
function inOrder(L){ const at = t => Number.isFinite(t.ord) ? t.ord : 1e6+ABILITIES.findIndex(a=>a[0]===abilityOf(t.skill)); return L.map((t,i)=>[t,i]).sort((a,b)=>at(a[0])-at(b[0]) || a[1]-b[1]).map(x=>x[0]); }
// The daily list. Once a quest has a part of the day there are headings, and the part it is now comes first.
function dailyHTML(tasks, k, row){
  const L = inOrder(tasks), done = t => ((state.log[k]||{})[t.id]||0)>0; if(!L.length) return ''; if(L.every(t=>partOfDay(t)===ANY)) return `<div class="quests">${L.map(row).join('')}</div>`;
  const now = k===R.today ? partNow() : '', order = [...PARTS.filter(p=>p[0]===now), ...PARTS.filter(p=>p[0]!==now), [ANY,'Any time','star']];
  return order.map(([id, name, icon])=>{ const M = L.filter(t=>partOfDay(t)===id); return M.length ? `<div class="daypart p-${id} ${id===now?'now':''}"><h3>${svg(icon)}${name}</h3><span class="num">${M.filter(done).length} of ${M.length}</span></div><div class="quests">${M.map(row).join('')}</div>` : ''; }).join(''); }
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
    root.querySelectorAll('.grip').forEach(g=>{ const r = g.closest('.arow'); g.addEventListener('pointerdown', e=>{ if(!e.button) dragRow(root, r, e, spots, ()=>{ keep(); sfx('tap'); }); }); g.addEventListener('touchmove', e=>{ if(e.cancelable) e.preventDefault(); }, { passive:false });
      g.addEventListener('keydown', e=>{ const d = { ArrowUp:-1, ArrowDown:1 }[e.key]; if(!d) return; e.preventDefault(); const S = spots(), i = S.indexOf(r), to = d>0 ? S[i+1] : S[i-2]; if(!to) return; to.after(r); keep(); g.focus(); }); });
  });
}
// One row under the finger. Until it is let go nothing changes its place in the page: a browser takes the finger away from whatever is taken out, even for a moment. The row and those that make room are only shifted.
// Where everything stands is measured once, as if the row were gone, so nothing jumps back and forth while the others move. On its way up a row stays below a heading until it is past it (heads): let go on a heading, it belongs to that part of the day. Shown exactly in the last place above a heading, it goes there.
const DRAG = { edge:70, speed:900, sure:4 };   // how close to the edge the list begins to roll, how fast it does at most (a second), and how far past the middle between two places the row must be to change them
function dragRow(root, r, e, spots, moved){
  if(root.querySelector('.sorting')) return; e.preventDefault(); try{ e.target.setPointerCapture(e.pointerId); }catch(x){}
  const all = spots(), box = r.closest('.arrange'); all.forEach(x=>{ x.getAnimations().forEach(a=>a.cancel()); x.style.transform = ''; x.classList.remove('held'); });
  const S = all.filter(x=>x!==r), from = all.indexOf(r)-1, topOf = x => x.getBoundingClientRect().top+root.scrollTop, gap = parseFloat(getComputedStyle(r.parentNode).rowGap)||0, home = topOf(r), room = r.getBoundingClientRect().height+gap;
  const slots = S.map((x,i)=>topOf(x)+x.getBoundingClientRect().height+gap-(i>from ? room : 0)), heads = S.map((x,i)=>x.tagName==='H3' ? Math.max(slots[i]-gap-x.offsetHeight-(room-gap)/2, (slots[i-1]||0)+DRAG.sure) : 0), start = e.clientY, slip = start+root.scrollTop-home, id = e.pointerId; let y = start, at = from, last = 0, roll = 0, on = true, free = false;   // free: the finger has been away from the edges, so both may roll the list. Picked up near one, it must first go further that way
  const follow = ()=>{ const t = y+root.scrollTop-slip, mid = i => (slots[i]+slots[i-1])/2; r.style.transform = `translateY(${Math.max(slots[0], Math.min(slots[slots.length-1], t))-home}px)`;   // it is shown within the list, but goes where the finger is
    let to = at; while(to<S.length-1 && t>mid(to+1)+DRAG.sure) to++; while(to>0 && t<(heads[to] || mid(to)-DRAG.sure)) to--; if(to===at) return; at = to;
    S.forEach((x,i)=>{ const d = (i>at ? room : 0)-(i>from ? room : 0); x.style.transform = d ? `translateY(${d}px)` : ''; }); };
  const frame = now => { if(!on) return; if(!r.isConnected) return stop(); const b = root.getBoundingClientRect(), up = b.top+DRAG.edge-y, low = y-b.bottom+DRAG.edge, near = up>0 ? -up : low>0 ? low : 0; if(!near) free = true; const v = free || (near<0 ? y<start-8 : y>start+8) ? near : 0;
    if(v && last){ roll += Math.max(-1, Math.min(1, v/DRAG.edge))*DRAG.speed*Math.min(50, now-last)/1000; const n = Math.trunc(roll); roll -= n; root.scrollTop += n; } else roll = 0; last = now; follow(); requestAnimationFrame(frame); };
  const move = e => { if(e.pointerId===id) y = e.clientY; }, ends = ['pointerup','pointercancel'], next = e => { if(e.isPrimary) drop({ pointerId:id }); };   // next: a new first finger means the old one is gone, even if the phone never said so
  const stop = ()=>{ on = false; removeEventListener('pointermove', move); ends.forEach(n=>removeEventListener(n, drop)); removeEventListener('pointerdown', next, true); };
  const drop = e => { if(e.pointerId!==id) return; stop(); if(!r.isConnected) return; if(e.type==='pointerup') y = e.clientY; follow();
    const was = all.map(topOf); box.classList.remove('sorting'); all.forEach(x=>{ x.style.transform = ''; }); if(at!==from) S[at].after(r);
    all.forEach((x,i)=>{ const d = was[i]-topOf(x); if(x!==r){ if(Math.abs(d)>1) glide(x, `translateY(${d}px)`, ''); } else glide(x, `translateY(${d}px)`, '', ()=>{ if(!box.classList.contains('sorting')) x.classList.remove('held'); }); }); if(at!==from) moved(); };
  addEventListener('pointermove', move); ends.forEach(n=>addEventListener(n, drop)); addEventListener('pointerdown', next, true); r.classList.add('held'); box.classList.add('sorting'); requestAnimationFrame(frame);
}
