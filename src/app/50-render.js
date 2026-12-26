/* ============ Render ============ */
// On a computer screen, move each tab's summary cards into a side column next to the main list.
const DESK = window.matchMedia('(min-width:1024px)');
const DESK_SIDE = {
  today:    el => el.matches('.banner, .hero'),
  skills:   (el, i, kids) => kids[1] && kids[1].matches('.detailhead') ? i <= 4 :   // one skill: header, stats and calendar beside the list
            el.matches('.aboxes'),
  boss:     el => el.matches('.arenabox, .hoard, .bosswords'),
  trophies: el => el.matches('.back, .tentbox, .chron'),
  hero:     el => el.matches('.profile, .tentbanner'),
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
  const tabs = [['today','Quests','quests'],['skills','Skills','skills'],['boss','Boss','skull'],['hero','Hero','hero']];
  $('#tabs').innerHTML = tabs.map(([id,l,ic])=>`<button class="tab" data-act="tab" data-id="${id}" ${view===id || id==='today' && view==='trophies' ? 'aria-current="page"':''}>${svg(ic)}<span>${l}</span></button>`).join('');
}
// Friends and Settings live in the top corners, on every page.
const PAGE_NAME = { today:'Hero’s Codex', skills:'Skills', boss:'Boss', trophies:'Your tent', friends:'Friends', hero:'Hero', settings:'Settings' };
function cornersHTML(){
  const news = !!soc().unread, b = (id, icon, label, dot) => `<button class="corner" data-act="tab" data-id="${id}" aria-label="${view===id ? 'Back to quests' : label}" ${view===id ? 'aria-current="page"' : ''}>${svg(icon)}${dot ? '<i></i>' : ''}</button>`;
  return `<header class="corners ${syncShown()?'wide':''}">${b('friends','users', news ? 'Friends: new thumbs up' : 'Friends', news)}<span class="${view==='today'?'brand':''}">${PAGE_NAME[view]}</span>${syncShown() ? `<div class="cornerpair"><button class="corner" data-act="sync" aria-label="Sync with Apple Health">${svg('sync')}</button>${b('settings','gear','Settings')}</div>` : b('settings','gear','Settings')}</header>`;
}
// Signs and glows that never stop rest while they are scrolled out of sight.
const unseen = window.IntersectionObserver && new IntersectionObserver(L=>{ for(const x of L) x.target.classList.toggle('resting', !x.isIntersecting); }, { rootMargin:'60px' });
function restSigns(){ if(!unseen) return; unseen.disconnect(); document.querySelectorAll('#app .mark, #app .tale.ready, #firepile').forEach(el=>unseen.observe(el)); }
let lastPage = '';
function render(){
  // Anything saved since the last draw (naming a companion, adding a friend...) can earn achievements too.
  if(dataDirty && typeof snapshot === 'function'){ dataDirty = false; const before = snapshot(); R = compute(); setTimeout(()=>celebrate(before), 0); }
  fbadgeStore = [];
  const html = view==='today' ? viewToday() : view==='skills' ? viewSkills() : view==='boss' ? viewBoss() : view==='trophies' ? viewTrophies() : view==='friends' ? viewFriends() : view==='settings' ? viewSettings() : viewHero();
  if(tall && (view!=='today' || viewDate!==tall)){ tall = ''; $('#app').style.minHeight = ''; }   // see goDay()
  const page = view+'|'+(skillView||''), fresh = lastPage && page!==lastPage; lastPage = page;
  $('#app').innerHTML = `${cornersHTML()}<main class="wrap ${fresh?'enter':''}">${html}</main>`;
  Hearth.sync(); deskLayout();
  renderTabs(); settleBars(); fitNames(); justDone = '';
  campSync(); if(view==='today'){ tidyCamp(); swipeDays(); Camp.mount(); showPile(); dropChests(); endGuide(); } if(view==='trophies'){ Tent.mount(); markTent(); } if(view==='boss') Arena.mount(); else Arena.rest();
  const mc = $('#mycard'); if(mc) mc.addEventListener('toggle', ()=>{ myCardOpen = mc.open; });
  const tm = $('#tome'); if(tm) tm.addEventListener('toggle', ()=>{ tomeOpen = tm.open; });
  document.querySelectorAll('.tskill').forEach(d=>d.addEventListener('toggle', ()=>{ if(d.open) tomeSkills.add(d.dataset.sid); else tomeSkills.delete(d.dataset.sid); }));
  document.querySelectorAll('details[data-g]').forEach(el=>el.addEventListener('toggle', ()=>{ el.open ? openGroups.add(el.dataset.g) : openGroups.delete(el.dataset.g); }));
  if(view==='hero') mountHeroPet(); restSigns();
}

