/* ============ Render ============ */
// On a computer screen, move each tab's summary cards into a side column next to the main list.
const DESK = window.matchMedia('(min-width:1024px)');
const DESK_SIDE = {
  today:    el => el.matches('.banner, .hero, .notes'),
  skills:   (el, i, kids) => kids[1] && kids[1].matches('.detailhead') ? i <= 4 :   // one skill: header, stats and calendar beside the list
            el.matches('.hero, .aboxes') || (el.matches('.rule') && !!el.nextElementSibling && el.nextElementSibling.matches('.aboxes')),
  boss:     el => el.matches('.segs, .arenabox, .hoard, .bosswords'),
  trophies: el => el.matches('.segs, .medalcount, .frame.week, .skybanner') || (el.matches('.rule') && !!el.nextElementSibling && el.nextElementSibling.matches('.medalcount')),
  hero:     el => el.matches('.profile, .stats'),
};
function deskLayout(){
  const main = $('#app main'), test = DESK_SIDE[view];
  if(!main || !DESK.matches || !test) return;
  const kids = [...main.children], side = kids.filter((el, i) => test(el, i, kids));
  if(!side.length || side.length === kids.length) return;
  const a = document.createElement('aside'), b = document.createElement('div'); a.className = 'dside'; b.className = 'dmain';
  kids.forEach(k => (side.includes(k) ? a : b).appendChild(k));
  main.append(a, b); main.classList.add('split');
}
if(DESK.addEventListener) DESK.addEventListener('change', ()=>render());
function renderTabs(){
  const tabs = [['today','Quests','quests'],['skills','Skills','skills'],['boss','Boss','skull'],['friends','Friends','users'],['hero','Hero','hero']];
  $('#tabs').innerHTML = tabs.map(([id,l,ic])=>`<button class="tab" data-act="tab" data-id="${id}" ${view===id || id==='boss' && view==='trophies' ? 'aria-current="page"':''}>${svg(ic)}<span>${l}</span></button>`).join('');
}
let lastPage = '';
function render(){
  // Anything saved since the last draw (naming a companion, adding a friend...) can earn achievements too.
  if(dataDirty && typeof snapshot === 'function'){ dataDirty = false; const before = snapshot(); R = compute(); setTimeout(()=>celebrate(before), 0); }
  fbadgeStore = [];
  const html = view==='today' ? viewToday() : view==='skills' ? viewSkills() : view==='boss' ? viewBoss() : view==='trophies' ? viewTrophies() : view==='friends' ? viewFriends() : viewHero();
  const page = view+'|'+(skillView||''), fresh = lastPage && page!==lastPage; lastPage = page;
  $('#app').innerHTML = `<main class="wrap ${fresh?'enter':''}">${html}</main>`;
  deskLayout();
  renderTabs(); settleBars(); fitNames(); justDone = '';
  campSync(); if(view==='today'){ Camp.mount(); showPile(); } if(view==='boss') Arena.mount(); else Arena.rest();
  const cd = $('#conds'); if(cd) cd.addEventListener('toggle', ()=>{ condOpen = cd.open; });
  const jd = $('#journal'); if(jd) jd.addEventListener('toggle', ()=>{ journalOpen = jd.open; });
  const mc = $('#mycard'); if(mc) mc.addEventListener('toggle', ()=>{ myCardOpen = mc.open; });
  const tm = $('#tome'); if(tm) tm.addEventListener('toggle', ()=>{ tomeOpen = tm.open; });
  document.querySelectorAll('.tskill').forEach(d=>d.addEventListener('toggle', ()=>{ if(d.open) tomeSkills.add(d.dataset.sid); else tomeSkills.delete(d.dataset.sid); }));
  const jt = $('#f-journal');
  if(jt){ let jtimer = null; const day = viewDate;
    jt.addEventListener('input', ()=>{ state.journal = state.journal || {}; const v = jt.value.slice(0,1000); if(v.trim()) state.journal[day] = v; else delete state.journal[day];
      storeQuietly();
      const sv = $('#f-jsaved'); if(sv) sv.textContent = 'Saving\u2026'; clearTimeout(jtimer); jtimer = setTimeout(()=>{ const s2 = $('#f-jsaved'); if(s2) s2.textContent = 'Saved'; const pv = document.querySelector('#journal .jprev'); if(pv) pv.textContent = v.trim() ? v.replace(/\s+/g,' ').slice(0,60) + (v.length>60?'\u2026':'') : 'Add a note about the day'; }, 500); }); }
  document.querySelectorAll('details.abgroup').forEach(el=>el.addEventListener('toggle', ()=>{ el.open ? openGroups.add(el.dataset.g) : openGroups.delete(el.dataset.g); }));
  const nameInput = $('#f-heroname');
  if(nameInput) nameInput.addEventListener('change', ()=>{ state.profile.name = nameInput.value.trim().slice(0,40); save(); R = compute(); });
  const photo = $('#f-photo');
  if(photo) photo.addEventListener('change', ()=>{ if(photo.files[0]) setPortrait(photo.files[0]); });
}

