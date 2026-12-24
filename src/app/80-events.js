/* ============ Events ============ */
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-act]'); if(!b) return;
  const a = b.dataset.act, id = b.matches('.corner') && b.dataset.id===view ? 'today' : b.dataset.id;   // Friends or Settings, tapped again: back to the Quests page
  if(opened && !$('#sheet') && (adoptOtherWindow() || newDay())) return toast('Page refreshed', 'Tap again to continue.', 'sun');   // the page was out of date, so this tap could have gone to the wrong day
  if(a==='tab'){ if(id==='trophies') return openTent(); if(id==='friends'){ soc().unread = false; storeQuietly(); refreshFriends(true); pullThumbs(); } view = id; skillView = null; if(id==='today') viewDate = R.today; try{ sessionStorage.setItem('hcp-view', id); }catch(_){} render(); window.scrollTo(0,0); }
  else if(a==='toggle'){ const t = state.tasks.find(x=>x.id===id), cur = ((state.log[viewDate]||{})[id])||0, k = viewDate, pt = winPoint(b, e);
    if(!cur) justDone = id;
    mutate(()=>{ setVal(id, cur?0:1); if(cur) setAmount(k, id, 0); }, pt);
    if(cur) sfx('undo'); else questWin(pt, id);
    if(!cur && t && t.log && t.logUnit) logSheet(id, k); }
  else if(a==='tier'){ const t = state.tasks.find(x=>x.id===id), amt = +b.dataset.amt, cur = ((state.log[viewDate]||{})[id])||0, sel = tierFor(t, cur), off = sel && sel.amt===amt, pt = winPoint(b, e);
    if(!off) justDone = id;
    mutate(()=>setVal(id, off ? 0 : amt), pt);
    if(off) sfx('undo'); else if(amt > cur) questWin(pt, id);
    if(!off && t.log && amt===topTier(t)) logSheet(id, viewDate); }
  else if(a==='sound'){ state.settings = Object.assign({}, state.settings, { sound: !soundOn() }); save(); render(); sfx('medal'); }
  else if(a==='hearth'){ state.settings = Object.assign({}, state.settings, { hearth: !hearthOn() }); save(); render(); sfx('tap'); }
  else if(a==='log-amt'){ logSheet(id, viewDate); }
  else if(a==='cond'){ const on = state.conditions[viewDate] || []; const i = on.indexOf(id); if(i>=0) on.splice(i,1); else on.push(id); if(on.length) state.conditions[viewDate] = on; else delete state.conditions[viewDate]; condOpen = true; save(); render(); }
  else if(a==='guide-off'){ state.guide.off = R.today; save(); dataDirty = false; render(); }
  else if(a==='gather') gather();
  else if(a==='camp') campSheet();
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
  else if(a==='build') buildCamp(id);
  else if(a==='shields') shieldSheet();
  else if(a==='egg') eggSheet();
  else if(a==='pet'){ if(R.eggs.some(x=>x.id===id && !x.hatched)) eggSheet(); else petSheet(id); }
  else if(a==='scene') tapCamp(e);
  else if(a==='tent') openTent();
  else if(a==='tentscene') tapTent(e);
  else if(a==='trail') trailSheet();
  else if(a==='displays') displaySheet();
  else if(a==='recap') openRecap(id);
  else if(a==='feat') featSheet(id);
  else if(a==='feat-open') openChest();
  else if(a==='decorate') decorateSheet();
  else if(a==='put') putDecoration(id);
  else if(a==='check-update'){ checkForUpdate(true); }
  else if(a==='social-on'){ const S = soc(); if(!S.code){ S.code = randCode(); S.secret = randSecret(); } S.on = true; save(); render(); publishCard().then(ok=>{ if(!ok) friendsMsg = 'Your card couldn\u2019t be published yet. It will try again next time you open the app.'; else friendsMsg = ''; if(view==='friends') render(); }); }
  else if(a==='social-off'){ const S = soc(); rpc('publish_card', { p_code:S.code, p_secret:S.secret, p_card:{ v:1, hidden:true } }).catch(()=>{}); S.on = false; save(); render(); }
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
  else if(a==='pick-pet'){ if(state.profile.pet !== id) setCompanion(id); save(); render(); }
  else if(a==='edit-cond') condSheet(id);
  else if(a==='new-cond') condSheet(null);
  else if(a==='ability'){ e.preventDefault(); const el = document.getElementById('ab-'+id); if(el) el.scrollIntoView({behavior:'smooth', block:'start'}); else toast(ABILITY_NAME[id], 'No skills here yet. Add one from the Hero tab.', 'skills'); }
  else if(a==='step'){ const t = state.tasks.find(x=>x.id===id); const cur = ((state.log[viewDate]||{})[id])||0, up = +b.dataset.n > 0, pt = winPoint(b, e); mutate(()=>setVal(id, Math.max(0, cur + (+b.dataset.n)*t.unit)), pt); if(up) questWin(pt, id); }
  else if(a==='day'){ const n = addDays(viewDate, +b.dataset.n); if(n<=R.today){ viewDate = n; render(); } }
  else if(a==='today'){ viewDate = R.today; render(); window.scrollTo(0,0); }
  else if(a==='calday') daySheet(id);
  else if(a==='calpage'){ calPage = Math.max(0, calPage + (+b.dataset.n)); render(); }
  else if(a==='goday'){ closeSheet(); viewDate = id; view = 'today'; skillView = null; render(); window.scrollTo(0,0); }
  else if(a==='skill'){ skillView = id; render(); window.scrollTo(0,0); }
  else if(a==='skills-back'){ skillView = null; render(); }
  else if(a==='title'){ state.profile.title = id; save(); render(); }
  else if(a==='edit-task') taskSheet(id);
  else if(a==='new-task') taskSheet(null);
  else if(a==='new-side') taskSheet(null, 'side');
  else if(a==='new-weekly') taskSheet(null, 'weekly');
  else if(a==='new-daily') taskSheet(null, 'daily');
  else if(a==='ideas') ideasSheet(id);
  else if(a==='side-undo'){ const k = R.sideDone[id]; if(k) mutate(()=>{ const e = state.log[k]; if(e){ delete e[id]; if(!Object.keys(e).length) delete state.log[k]; } }); }
  else if(a==='edit-skill') skillSheet(id);
  else if(a==='new-skill') skillSheet(null);
  else if(a==='export') exportSheet();
  else if(a==='import') importSheet();
  else if(a==='reset-ask') resetSheet();
  else if(a==='copy-damaged') copyDamaged();
});
// Roll over to a new day if the app stays open past midnight. True when the day changed.
function newDay(){
  if(R.today === todayKey()) return false;
  const wasToday = viewDate===R.today; R = compute(); if(wasToday) viewDate = R.today; render(); roadNews(); shieldNews(); if(!claimBoss() && !claimTrail()) bossNews(); claimFeats(); return true;
}
// Reload by itself at most once every 10 minutes for the same version, in case the site is still handing out the old page.
function mayReload(v){
  let last = {}; try{ last = JSON.parse(sessionStorage.getItem('hcp-tried') || '{}'); }catch(e){}
  if(last.v === v && Date.now()-last.at < 6e5) return false;
  try{ sessionStorage.setItem('hcp-tried', JSON.stringify({ v, at:Date.now() })); }catch(e){ return false; }
  return true;
}
// Ask the server which version is live; reload into it if this copy is older.
function checkForUpdate(manual){
  if(DEMO || location.protocol!=='https:'){ if(manual) toast('Updates','Updates only apply to the installed app.','shield'); return; }
  fetch('version.json?t=' + Date.now(), {cache:'no-store'}).then(r=>r.json()).then(v=>{
    if(v && v.version && v.version !== APP_VERSION){
      if(manual || (!document.getElementById('sheet') && !$('.yearbook') && mayReload(v.version))){
        toast('Updating','Loading the newest version\u2026','star');
        const go = ()=>setTimeout(()=>location.reload(), 600);
        if(navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(r=>r ? r.update().then(go, go) : go(), go); else go();
      }
    } else if(manual) toast('Up to date', 'You have the newest version ('+APP_VERSION+').', 'shield');
  }).catch(()=>{ if(manual) toast('Offline','Couldn\u2019t reach the server. Try again with a connection.','cloud'); });
}
const typing = () => !!$('#sheet') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
function startApp(){
  opened = true;
  setInterval(()=>{ if(document.visibilityState!=='visible' || (!typing() && newDay())) return; if(view==='today'){ showPile(); showTrip(); } }, 10000);
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState!=='visible') return;
    if(!adoptOtherWindow() && !newDay() && view==='today'){ showPile(); showTrip(); }
    checkForUpdate(false); refreshFriends(false); pullThumbs(); schedulePublish(); });
  window.addEventListener('storage', e=>{ if(e.key===STORE_KEY) adoptOtherWindow(); });
  render();
  if(loadIssue) loadIssueSheet(firstRun ? welcomeSheet : null); else if(firstRun) welcomeSheet(); else { balanceNews(); roadNews(); shieldNews(); skyNews(); if(!claimBoss() && !claimTrail()) bossNews(); claimFeats(); }
  setTimeout(()=>{ schedulePublish(); refreshFriends(true); pullThumbs(); }, 2500);
}
if(openSave()) startApp(); else rescueScreen();
setTimeout(()=>checkForUpdate(false), 1500);
if(!DEMO){
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}
  if('serviceWorker' in navigator && location.protocol==='https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
}
