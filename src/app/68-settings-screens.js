function condSheet(id, back){
  const c = id ? state.conditionDefs.find(x=>x.id===id) : {name:'', desc:'', icon:'drop', kind:'bad'};
  let icon = c.icon, kind = c.kind;
  openSheet(`<h2>${id?'Edit condition':'New condition'}</h2>
    <div class="field"><input id="f-cname" class="bigname" value="${esc(c.name)}" placeholder="e.g. Inspired" aria-label="Name of the condition" autocomplete="off"></div>
    <div class="field"><label for="f-cdesc">What it means</label><input id="f-cdesc" value="${esc(c.desc)}" placeholder="e.g. Full of ideas" autocomplete="off"></div>
    <div class="field"><label>Type</label><div class="seg"><button type="button" id="f-bad" aria-pressed="${kind==='bad'}">Negative</button><button type="button" id="f-good" aria-pressed="${kind==='good'}">Positive</button></div></div>
    <div class="field"><label>Icon</label><div class="icons six">${COND_ICONS.map(i=>`<button type="button" data-icon="${i}" aria-label="${i}" aria-pressed="${i===icon}">${svg(i)}</button>`).join('')}</div></div>
    ${id && id!==REST ? `<button type="button" class="linkbtn dangerlink" id="f-del">Delete this condition</button>` : ''}
    <div class="savebar"><p class="hint" id="f-err" role="alert" hidden></p><button class="btn primary" id="f-save">${id?'Save condition':'Add condition'}</button></div>`, root=>{
    const q = x=>root.querySelector(x);
    const sync = ()=>{ q('#f-bad').setAttribute('aria-pressed', kind==='bad'); q('#f-good').setAttribute('aria-pressed', kind==='good'); };
    q('#f-bad').onclick = ()=>{ kind='bad'; sync(); }; q('#f-good').onclick = ()=>{ kind='good'; sync(); };
    wireIcons(root, i=>icon=i);
    const del = q('#f-del');
    if(del) del.onclick = ()=>{ state.conditionDefs = state.conditionDefs.filter(x=>x.id!==id); for(const k in state.conditions){ state.conditions[k] = state.conditions[k].filter(x=>x!==id); if(!state.conditions[k].length) delete state.conditions[k]; } save(); renewCopy(); closeSheet(); render(); back(); };
    q('#f-save').onclick = ()=>{
      const name = q('#f-cname').value.trim();
      if(!name){ const e=q('#f-err'); e.textContent='Give the condition a name.'; e.hidden=false; return; }
      const fields = {name, desc:q('#f-cdesc').value.trim(), icon, kind};
      if(id) Object.assign(c, fields); else state.conditionDefs.push(Object.assign({id:uid('c')}, fields));
      save(); closeSheet(); render(); back();
    };
  });
}
function exportSheet(){
  const data = backupText();
  const fname = `heros-codex-backup-${todayKey()}.json`;
  openSheet(`<h2>Save backup</h2>
    <p class="hint" style="margin:0">Save the file to the Files app or iCloud Drive, or copy the text and keep it in a note. It isn\u2019t locked: whoever has it can read your quests and journal and change your friend card, so keep it to yourself.</p>
    <div class="btnrow"><button class="btn primary" id="f-share">Save file</button><button class="btn gold" id="f-copy">Copy text</button></div>
    <details class="unfold"><summary><b>See the backup text</b>${svg('right')}</summary><div class="unfolded"><div class="field"><textarea id="f-data" aria-label="Backup text" readonly>${esc(data)}</textarea></div></div></details>
    <p class="hint" id="f-msg" hidden></p>
    <button class="btn block" id="f-cancel">Done</button>`, root=>{
    const msg = t=>{ const m=root.querySelector('#f-msg'); m.textContent=t; m.hidden=false; };
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-copy').onclick = ()=>{
      const ta = root.querySelector('#f-data'); root.querySelector('details').open = !navigator.clipboard;
      (navigator.clipboard ? navigator.clipboard.writeText(data) : Promise.reject()).then(()=>{ backedUp(); msg('Copied. Paste it somewhere safe, like a note.'); }).catch(()=>{ root.querySelector('details').open = true; ta.focus(); ta.select(); msg('Text selected. Use Copy from the menu.'); });
    };
    root.querySelector('#f-share').onclick = async ()=>{
      try{
        const file = new File([data], fname, {type:'application/json'});
        if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:'Hero’s Codex backup'}); backedUp(); msg('Backup saved.'); return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = fname; document.body.appendChild(a); a.click(); a.remove(); backedUp();
        msg('If nothing downloaded, use Copy text instead.');
      }catch(e){ if(e && e.name==='AbortError') return; msg('This browser can’t save files here. Use Copy text instead.'); }
    };
  });
}
function importSheet(){
  openSheet(`<h2>Restore backup</h2>
    <p class="hint" style="margin:0">Restoring replaces everything currently in the app with the backup.</p>
    <label class="btn gold block" for="f-file">Choose backup file</label><input type="file" id="f-file" accept="application/json,.json,text/plain" hidden>
    <details class="unfold"><summary><b>Or paste backup text</b>${svg('right')}</summary><div class="unfolded"><div class="field"><textarea id="f-paste" aria-label="Backup text" placeholder="{&quot;v&quot;:1, ...}"></textarea></div></div></details>
    <p class="hint" id="f-msg" style="margin:0;color:var(--gold)" hidden></p>
    <p class="hint" id="f-err" style="color:var(--err)" hidden></p>
    <button class="btn primary block" id="f-go">Restore</button>
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-file').onchange = e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(t=>{ root.querySelector('#f-paste').value=t; const m = root.querySelector('#f-msg'); m.textContent = `${f.name} is ready. Tap Restore to use it.`; m.hidden = false; }); };
    root.querySelector('#f-go').onclick = ()=>{
      const err = root.querySelector('#f-err');
      try{
        const text = root.querySelector('#f-paste').value, s = JSON.parse(text), was = state, day = viewDate;
        if(!s || !s.tasks || !s.log) throw 0;
        const next = readSave(text, true), ask = cardFromBackup(was.social, next); next.hero = next.hero || was.hero;   // a backup from before your hero had a look keeps the one you have
        if(!tryOpen(next)){ state = was; R = compute(); viewDate = day; throw 0; }   // a broken backup never replaces good progress
        save(); viewDate = R.today; closeSheet(); render(); toast('Restored','Your progress is back.','shield'); if(ask) sharedCardSheet(); else hideCards();
      }catch(e){ err.textContent = 'That doesn’t look like a Hero’s Codex backup. Check that you pasted the whole text.'; err.hidden=false; }
    };
  });
}
function copyDamaged(){ const t = damagedSave(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(()=>toast('Copied','Paste it into a note to keep it.','shield')).catch(()=>toast('Not copied','This browser blocked copying.','shield')); }
function loadIssueSheet(after){
  const day = loadIssue.restored, gone = loadIssue.missing, go = ()=>{ closeSheet(); if(after) after(); }; loadIssue = null;
  if(gone) return openSheet(`<h2>Safety copy opened</h2><p style="margin:0">The save on this device was missing, so this is the app’s own copy from <b>${esc(niceDate(day))}</b>.</p><button class="btn primary block" id="f-cancel">Continue</button>`, root=>{ root.querySelector('#f-cancel').onclick = go; }, { leave:go });
  openSheet(`<div class="label" style="color:var(--gold)">Save problem</div><h2>${day ? 'Your codex was restored' : 'Your save couldn\u2019t be read'}</h2>
    <p style="margin:0">${day ? `The save on this device was damaged, so the app went back to its own copy from <b>${esc(niceDate(day))}</b>. Anything you logged after that copy may be missing.` : 'The save on this device was damaged and there was no earlier copy to use. If you have a backup, restore it now.'}</p>
    <p class="hint" style="margin:0">The damaged save hasn\u2019t been deleted. You can copy it here or later from Settings.</p>
    ${day ? '' : '<button class="btn primary block" id="f-restore">Restore a backup</button>'}
    <button class="btn gold block" id="f-copydmg">Copy the damaged save</button>
    <button class="btn block" id="f-cancel">Continue</button>`, root=>{
    root.querySelector('#f-copydmg').onclick = copyDamaged;
    const r = root.querySelector('#f-restore'); if(r) r.onclick = importSheet;
    root.querySelector('#f-cancel').onclick = go;
  }, { leave:go });
}
// The save is fine to read but this version can't use it. Nothing is overwritten, and a fixed version opens it again.
function rescueScreen(){
  $('#tabs').innerHTML = '';
  $('#app').innerHTML = `<main class="wrap"><div class="rule">Hero\u2019s Codex</div><p style="margin:0">Your progress is still on this device, but the app couldn\u2019t open it. Nothing was deleted.</p>
    <p class="hint" style="margin:0">Copy your save to a note first. Then check for a newer version.</p>
    <button class="btn primary block" data-act="copy-damaged">Copy my save</button><button class="btn gold block" data-act="check-update">Check for updates</button></main>`;
}
// Everything earned goes. Quests, skills, profile, friends, the journal and letters stay.
function resetProgress(){
  state.log = {}; state.amounts = {}; state.conditions = {}; state.petPets = {}; state.pets = {}; state.petNames = {}; state.achSeen = {}; state.rolled = {};
  state.levelFloor = null; state.created = state.since = todayKey(); state.tasks.forEach(t=>{ t.created = '2000-01-01'; delete t.hist; delete t.paused; }); state.skills.forEach(s=>{ delete s.hist; });   // since: the history starts here, whatever the journal says
  state.profile.title = ''; state.profile.showcase = []; state.travelLog = []; setCompanion(state.profile.starter || 'p_cat'); newHatch(); newEgg(); newShields(); newCamp(); newGear(); newTrips(); newBoss(); newVows(); newSky(); newRoad(); newTales(); newTrail(); newDisplays(); newFeats(); newLook(); newHealth(); newRecaps(); newGuide(); newAway(); newBackup(); newFair(); newShine(); newTowns(); newEdits(); newSit(); newFests(); newYear();
  state.guide.calm = todayKey();   // the first days are simple again
  if(DEMO) state.profile.name = '';
}
function resetSheet(){
  openSheet(`<h2>${DEMO?'Start fresh?':'Reset all progress?'}</h2>
    <p style="margin:0">${DEMO?'This clears the sample progress. Your quests and skills stay.':'This erases all XP, levels, streaks, medals, achievements, history, boss trophies, relic gear, your camp and towns, and found companions with their names. Your quests, skills, profile, friends, journal and letters stay. This can’t be undone unless you saved a backup. The welcome comes next.'}</p>
    <button class="btn danger block" id="f-yes">${DEMO?'Clear sample data':'Erase progress'}</button>
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-yes').onclick = ()=>{ resetProgress(); save(); renewCopy(); R = compute(); dataDirty = false; viewDate = R.today; view = 'today'; try{ sessionStorage.setItem('hcp-view', view); }catch(_){} closeSheet(); render(); window.scrollTo(0,0); welcomeSheet(); };
  });
}
