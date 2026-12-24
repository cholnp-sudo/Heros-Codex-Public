/* ============ What you put on show in the tent ============ */
// Six places: two plaques on the wall, three cubbies in the bookcase and a pedestal. You choose what goes where, and anything can go in any place it fits.
// state.displays.slots: slot id -> thing id, or '-' for a place you keep empty. A place you never touched fills itself with something you own.
// Things: items from feats of strength (29-feats), boss heads, tomes, and the decorations that are not out in the camp. Drawn in 57-tent.
const SLOTS = [ { id:'wall1', name:'Left plaque', w:28, h:28 }, { id:'wall2', name:'Right plaque', w:28, h:28 }, { id:'stand', name:'Pedestal', w:32, h:40 }, { id:'shelf1', name:'Top shelf', w:24, h:21 }, { id:'shelf2', name:'Middle shelf', w:24, h:21 }, { id:'shelf3', name:'Bottom shelf', w:24, h:21 } ];
function newDisplays(){ state.displays = { slots:{} }; }
// kind orders the list and the filling: feats first, then heads, tomes and decorations.
function displayThings(){
  const L = [...featsOwned().map(f=>({ id:'feat-'+f.id, name:f.name, kind:'Feats of strength' })), ...BOSSES.filter(b=>b.kind==='mount' && R.boss.wins[b.id]).map(b=>({ id:'head-'+b.gift, name:b.prize, kind:'Boss trophies' }))];
  if(R.boss.total) L.push({ id:'tome-bosses', name:'The book of bosses', kind:'Tomes' });
  for(const t of TALES) if(t.ends.some(k=>state.tales.done[k.id])) L.push({ id:'tome-'+t.id, name:t.name, kind:'Tomes' });
  if(R.sky.n) L.push({ id:'tome-stars', name:'The star atlas', kind:'Tomes' });
  return [...L, ...decoOwned().map(q=>({ id:q.f.id, name:q.f.name, kind:'Decorations', out:!q.away[q.f.id] }))]; }
// Sizes and pictures never change, so they are worked out once.
const sizeMemo = {}, picOnce = {}, thingPic = (id, w) => picOnce[id+' '+w] = picOnce[id+' '+w] || artSVG(ITEMS({ id }), w);
const thingSize = id => { if(sizeMemo[id]) return sizeMemo[id]; const A = ITEMS({ id }), X = A.px.map(p=>p[0]), Y = A.px.map(p=>p[1]), x0 = Math.min(...X), y1 = Math.max(...Y); return sizeMemo[id] = { A, x0, w:Math.max(...X)-x0+1, y1, h:y1-Math.min(...Y)+1 }; };
const fitsSlot = (q, id) => { const s = thingSize(id); return s.w<=q.w && s.h<=q.h; };
// What stands where right now: { slot id: thing }.
function onDisplay(){
  const all = displayThings(), S = state.displays.slots, out = {}, used = new Set(); for(const q of SLOTS){ const t = all.find(x=>x.id===S[q.id]); if(t && !t.out && !used.has(t.id)){ out[q.id] = t; used.add(t.id); } }
  const order = { 'Feats of strength':['stand','wall1','wall2','shelf1','shelf2','shelf3'], 'Boss trophies':['wall1','wall2','stand'], Tomes:['shelf1','shelf2','shelf3'], Decorations:['shelf2','shelf3','stand','shelf1','wall2','wall1'] };
  for(const t of all) if(!t.out && !used.has(t.id)){ const id = order[t.kind].find(id=>!out[id] && S[id]!=='-' && fitsSlot(SLOTS.find(q=>q.id===id), t.id)); if(id){ out[id] = t; used.add(t.id); } }
  return out; }
function putOnShow(slot, id){
  const now = onDisplay(), S = state.displays.slots, was = SLOTS.find(q=>now[q.id] && now[q.id].id===id); for(const q of SLOTS) S[q.id] = now[q.id] ? now[q.id].id : S[q.id]==='-' ? '-' : '';   // everything else stays where you see it
  if(id==='-') S[slot] = '-'; else { const old = now[slot]; if(was && was.id!==slot) S[was.id] = old && fitsSlot(was, old.id) ? old.id : '-'; S[slot] = id; const d = decoOwned().find(q=>q.f.id===id); if(d) d.away[id] = 1; }   // two things change places; a decoration comes in from the camp
  save(); dataDirty = false; sfx('tap'); displaySheet(slot); if(view==='trophies') setTimeout(()=>{ if(view==='trophies') Tent.mount(); }, 40); else render(); }   // the pop-up answers first, then the tent behind it
function displaySheet(slot){
  const cur = SLOTS.find(q=>q.id===slot) || SLOTS[0], now = onDisplay(), all = displayThings(), kinds = [...new Set(all.map(t=>t.kind))], at = t => SLOTS.find(q=>now[q.id] && now[q.id].id===t.id), pic = (t, w) => thingPic(t.id, w), was = document.querySelector('#sheet [data-kindfold][open]');
  const show = was && all.some(t=>t.kind===was.dataset.kindfold && fitsSlot(cur, t.id)) ? was.dataset.kindfold : now[cur.id] ? now[cur.id].kind : (kinds.find(k=>all.some(t=>t.kind===k && !at(t) && fitsSlot(cur, t.id))) || kinds[0]);
  openSheet(`<div class="label" style="color:var(--gold)">In your tent</div><h2>Decorate your tent</h2><p class="hint" style="margin:0">Pick a place, then what you want to see there.</p>
    <div class="finds slots">${SLOTS.map(q=>{ const t = now[q.id]; return `<button type="button" class="${q===cur?'on':''}" data-slot="${q.id}" aria-pressed="${q===cur}">${t ? pic(t, 48) : '<i>+</i>'}<span>${q.name}</span><small>${t ? t.name : 'Empty'}</small></button>`; }).join('')}</div>
    ${kinds.map(k=>`<details class="unfold" data-kindfold="${k}" ${k===show?'open':''}><summary><b>${k}</b><span class="num">${all.filter(t=>t.kind===k).length}</span>${svg('right')}</summary><div class="unfolded"><div class="finds">${all.filter(t=>t.kind===k).map(t=>{ const q = at(t), ok = fitsSlot(cur, t.id); return `<button type="button" class="got ${q===cur?'on':''}" data-show="${t.id}" ${ok?'':'disabled'} aria-pressed="${q===cur}">${pic(t, 44)}<span>${t.name}</span><small>${!ok ? 'Too big for this place' : q ? q.name : t.out ? 'In camp' : 'Put away'}</small></button>`; }).join('')}</div></div></details>`).join('') || '<p style="margin:0">Nothing to show yet. Beat a boss, finish a story or send a companion on a trip.</p>'}
    <div class="btnrow tight">${now[cur.id] ? '<button class="btn" id="f-empty">Leave it empty</button>' : ''}<button class="btn primary" id="f-cancel">Done</button></div>`, root=>{ oneOpen(root, '[data-kindfold]');
    root.querySelector('#f-cancel').onclick = closeSheet; const e = root.querySelector('#f-empty'); if(e) e.onclick = ()=>putOnShow(cur.id, '-');
    root.querySelectorAll('[data-slot]').forEach(b=>b.onclick = ()=>displaySheet(b.dataset.slot)); root.querySelectorAll('[data-show]').forEach(b=>b.onclick = ()=>putOnShow(cur.id, b.dataset.show)); }, { same:'displays' }); }
