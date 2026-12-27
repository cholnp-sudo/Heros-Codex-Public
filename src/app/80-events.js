/* ============ Events ============ */
let dimTimer = 0;   // Skills tab: a tapped ability lights up its own skills for a moment
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-act]'); if(!b) return;
  const a = b.dataset.act, id = b.matches('.corner') && b.dataset.id===view ? 'hero' : b.dataset.id;   // Friends or Settings, tapped again: back to the Hero page
  if(opened && !$('#sheet') && (adoptOtherWindow() || newDay())) return toast('Page refreshed', 'Tap again to continue.', 'sun');   // the page was out of date, so this tap could have gone to the wrong day
  if(a==='tab'){ if(id==='trophies') return openTent(); if(id==='camp') return openCamp(); if(id==='friends'){ soc().unread = false; storeQuietly(); hideCards(); refreshFriends(true); pullThumbs(); } view = id; skillView = null; if(id==='today'){ viewDate = R.today; freeDay(); } try{ sessionStorage.setItem('hcp-view', id); }catch(_){} render(); window.scrollTo(0,0); }
  else if(a==='toggle'){ const t = state.tasks.find(x=>x.id===id), cur = ((state.log[viewDate]||{})[id])||0, k = viewDate, pt = winPoint(b, e);
    if(!cur) justDone = id;
    mutate(()=>{ setVal(id, cur?0:1); if(cur) setAmount(k, id, 0); }, pt);
    if(cur) sfx('undo'); else questWin(pt, id);
    if(!cur && t && t.log && t.logUnit) logSheet(id, k); }
  else if(a==='tier'){ const t = cfgAt(state.tasks.find(x=>x.id===id), viewDate), amt = +b.dataset.amt, cur = ((state.log[viewDate]||{})[id])||0, sel = tierFor(t, cur), off = sel && sel.amt===amt, pt = winPoint(b, e);
    if(!off) justDone = id;
    mutate(()=>setVal(id, off ? 0 : amt), pt);
    if(off) sfx('undo'); else if(amt > cur) questWin(pt, id);
    if(!off && t.log && amt===topTier(t)) logSheet(id, viewDate); }
  else if(a==='sound'){ state.settings = Object.assign({}, state.settings, { sound: !soundOn() }); save(); render(); sfx('medal'); }
  else if(a==='hearth'){ state.settings = Object.assign({}, state.settings, { hearth: !hearthOn() }); save(); render(); sfx('tap'); }
  else if(a==='log-amt'){ logSheet(id, viewDate); }
  else if(a==='journal') journalSheet(realDay(id) ? id : viewDate);
  else if(a==='away') awaySheet();
  else if(a==='away-back') awayBack();
  else if(a==='arrange') arrangeSheet();
  else if(a==='quest-page'){ if(!b.matches('.qopen') || performance.now()>=rowsFrom) questSheet(id); }
  else if(a==='remove') removeSheet(id);
  else if(a==='backup-off'){ state.backup.off = R.today; save(); dataDirty = false; render(); }
  else if(a==='guide-off') hideSteps(id, b);
  else if(a==='gather') gather();
  else if(a==='camp') campSheet('', 'build'); else if(a==='places') campSheet('', 'places'); else if(a==='go-camp') openCamp(id||'');
  else if(a==='place') goPlace(id); else if(a==='place-off') showPlace(''); else if(a==='sitby') sitSheet();
  else if(a==='sit') sitSheet(id);
  else if(a==='boss') openBoss();
  else if(a==='board'){ if(view!=='boss') openBoss(); boardSheet(); }
  else if(a==='party') partySheet();
  else if(a==='prize') usePrize(id);
  else if(a==='relics') relicSheet();
  else if(a==='vow') vowSheet();
  else if(a==='sky') skySheet();
  else if(a==='road') roadSheet();
  else if(a==='tale') taleSheet();
  else if(a==='tale-read') readNext();
  else if(a==='trips') tripSheet();
  else if(a==='trip-back') welcomeTrip();
  else if(a==='build') buildCamp(id); else if(a==='town') townSheet(id);
  else if(a==='shields') shieldSheet();
  else if(a==='egg') eggSheet();
  else if(a==='pet'){ if(R.eggs.some(x=>x.id===id && !x.hatched)) eggSheet(); else petSheet(id); }
  else if(a==='scene') tapCamp(e);
  else if(a==='tent') openTent();
  else if(a==='tent-show') showInTent(id);
  else if(a==='boss-trophies') openTrophies();
  else if(a==='tentscene') tapTent(e);
  else if(a==='trail') trailSheet();
  else if(a==='displays') displaySheet();
  else if(a==='recap') openRecap(id);
  else if(a==='film') filmShow(id);
  else if(a==='figure') figureShow(id);
  else if(a==='feat') featSheet(id);
  else if(a==='feat-open') openChest();
  else if(a==='letter') openLetter(id);
  else if(a==='year') openYear();
  else if(a==='decorate') decorateSheet();
  else if(a==='put') putDecoration(id);
  else if(a==='check-update'){ checkForUpdate(true); }
  else if(a==='social-on'){ const S = soc(); if(!S.code){ S.code = randCode(); S.secret = randSecret(); } S.on = true; S.gone = S.gone.filter(x=>x.code!==S.code); save(); render(); publishCard().then(ok=>{ if(!ok) friendsMsg = 'Your card couldn\u2019t be published yet. It will try again next time you open the app.'; else friendsMsg = ''; if(view==='friends') render(); }); }
  else if(a==='social-off') stopSharing();
  else if(a==='new-code') newCodeSheet();
  else if(a==='copy-code'){ const code = soc().code; (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(()=>toast('Copied', code, 'users')).catch(()=>toast('Your code', code, 'users')); }
  else if(a==='share-code'){ const code = soc().code, text = `Add me on Hero\u2019s Codex! My friend code is ${code}`; if(navigator.share) navigator.share({ text }).catch(()=>{}); else (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(()=>toast('Copied','Invite text copied.','users')).catch(()=>toast('Your code', code, 'users')); }
  else if(a==='add-friend'){ addFriend(); }
  else if(a==='remove-friend'){ const S = soc(); S.friends = S.friends.filter(x=>x!==id); delete S.cache[id]; save(); render(); }
  else if(a==='ach-info'){ const d = R.defs.find(x=>x.id===id); if(d && R.ach[d.id]) achSheet({ n:d.name, t:d.tier, i:d.icon, d:d.desc, k:R.ach[d.id] }); }
  else if(a==='fbadge-info'){ const b = fbadgeStore[+String(id).slice(2)]; if(b){ const local = R.defs.find(x=>(b.id && x.id===b.id) || x.name===b.n); achSheet(Object.assign({}, b, { d: b.d || (local ? local.desc : '') })); } }
  else if(a==='thumb'){ giveThumb(id); }
  else if(a==='pq-edit'){ publicQuestSheet(); }
  else if(a==='badge'){ const cur = (state.profile.showcase||[]).filter(x=>R.ach[x]); const i = cur.indexOf(id);
    if(i>=0) cur.splice(i,1); else if(cur.length>=3){ toast('Badges','You can show up to 3. Tap one to remove it first.','star'); return; } else cur.push(id);
    state.profile.showcase = cur; save(); render(); }
  else if(a==='ability'){ e.preventDefault(); const L = [...document.querySelectorAll('.skillcard')], mine = L.filter(x=>x.dataset.ab===id); if(mine.length){ L.forEach(x=>x.classList.toggle('dim', !mine.includes(x))); clearTimeout(dimTimer); dimTimer = setTimeout(()=>L.forEach(x=>x.classList.remove('dim')), 1600); mine[0].scrollIntoView({behavior:'smooth', block:'center'}); } else toast(ABILITY_NAME[id], 'No skills here yet.', 'skills'); }
  else if(a==='step'){ const t = cfgAt(state.tasks.find(x=>x.id===id), viewDate); const cur = ((state.log[viewDate]||{})[id])||0, up = +b.dataset.n > 0, pt = winPoint(b, e); mutate(()=>setVal(id, Math.max(0, t.unit*(up ? Math.floor(cur/t.unit)+1 : Math.ceil(cur/t.unit)-1))), pt); if(up) questWin(pt, id); }
  else if(a==='day') goDay(+b.dataset.n);
  else if(a==='today'){ viewDate = R.today; render(); window.scrollTo(0,0); }
  else if(a==='calday') daySheet(id);
  else if(a==='calpage'){ calPage = Math.max(0, calPage + (+b.dataset.n)); render(); }
  else if(a==='goday'){ closeSheet(); viewDate = id; view = 'today'; skillView = null; render(); window.scrollTo(0,0); }
  else if(a==='skill'){ view = 'hero'; skillView = id; render(); window.scrollTo(0,0); }
  else if(a==='skills-back'){ skillView = null; render(); const el = $('#skills'); if(el) el.scrollIntoView({ block:'start' }); }
  else if(a==='title'){ state.profile.title = id; save(); render(); freshHeroSheet(); }
  else if(a==='edit-hero') heroSheet();
  else if(a==='your-look') lookSheet(); else if(a==='your-look-off'){ state.hero.off = R.today; storeQuietly(); render(); }
  else if(a==='edit-task') taskSheet(id);
  else if(a==='new-daily') taskSheet(null, 'daily');
  else if(a==='ideas') ideasSheet(id);
  else if(a==='side-undo'){ const k = R.sideDone[id]; if(k) mutate(()=>{ const e = state.log[k]; if(e){ delete e[id]; if(!Object.keys(e).length) delete state.log[k]; } }); }
  else if(a==='edit-skill') skillSheet(id);
  else if(a==='new-skill') skillSheet(null);
  else if(a==='sync') startSync();
  else if(a==='health') setupSheet();
  else if(a==='guidebook') openGuide(id);
  else if(a==='export') exportSheet();
  else if(a==='import') importSheet();
  else if(a==='reset-ask') resetSheet();
  else if(a==='copy-damaged') copyDamaged();
  else if(a==='drop-damaged') dropDamaged();
});
// Roll over to a new day if the app stays open past midnight. True when the day changed.
function newDay(){
  if(R.today === todayKey()) return false;
  const wasToday = viewDate===R.today; R = compute(); if(wasToday) viewDate = R.today; render(); roadNews(); shieldNews(); if(!claimBoss() && !claimTrail()) bossNews(); claimFeats(); claimFests(); claimYear(); return true;
}
const allNews = () => { balanceNews(); backFromSync(); roadNews(); shieldNews(); skyNews(); if(!claimBoss() && !claimTrail()) bossNews(); claimFeats(); claimFests(); claimYear(); };
// The camp may arrive, or pass a place, while the app is open. True when it moved in.
const campMoves = () => !typing() && !celebOpen && claimTrail();
// The picture that was there while the page was being read (08-launch.css) fades once the app is on the screen.
function launched(){ const e = $('#boot'); if(!e) return; requestAnimationFrame(()=>e.classList.add('gone')); setTimeout(()=>e.remove(), 600); }
const typing = () => !!$('#sheet') || sitting() || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
function startApp(){
  opened = true;
  setInterval(()=>{ if(document.visibilityState!=='visible' || (!typing() && newDay()) || campMoves()) return; if(onScene()){ showPile(); showTrip(); renderTabs(); } }, 10000);
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState!=='visible'){ leftAt = Date.now(); return; } if(cameBack()) return;
    if(!adoptOtherWindow() && !sitting() && !newDay() && !campMoves() && onScene()){ if(view==='today' && foldSet && !$('#sheet') && !celebOpen){ foldSet = null; render(); } showPile(); showTrip(); }
    backFromSync();
    checkForUpdate(false); hideCards(); refreshFriends(false); pullThumbs(); schedulePublish(); });
  window.addEventListener('online', ()=>hideCards());
  window.addEventListener('storage', e=>{ if(e.key===STORE_KEY) adoptOtherWindow(); });
  render();
  if(loadIssue) loadIssueSheet(firstRun ? welcomeSheet : null); else if(firstRun) welcomeSheet(); else if(sitting()) newsWaits = true; else allNews();   // a sync that waits for you comes before the news, which wait for the next opening
  setTimeout(()=>{ hideCards(); schedulePublish(); refreshFriends(true); pullThumbs(); }, 2500);
}
if(openSave()){ startApp(); note('opened'); } else rescueScreen();
launched();
setTimeout(()=>checkForUpdate(false), 1500);
if(!DEMO){
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}
  if('serviceWorker' in navigator && SITE) navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>note()).catch(()=>{});
}
