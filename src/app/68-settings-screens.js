function condSheet(id){
  const c = id ? state.conditionDefs.find(x=>x.id===id) : {name:'', desc:'', icon:'drop', kind:'bad'};
  let icon = c.icon, kind = c.kind;
  openSheet(`<h2>${id?'Edit condition':'New condition'}</h2>
    <div class="field"><label for="f-cname">Name</label><input id="f-cname" value="${esc(c.name)}" placeholder="e.g. Inspired" autocomplete="off"></div>
    <div class="field"><label for="f-cdesc">What it means</label><input id="f-cdesc" value="${esc(c.desc)}" placeholder="e.g. Full of ideas" autocomplete="off"></div>
    <div class="field"><label>Type</label><div class="seg"><button type="button" id="f-bad" aria-pressed="${kind==='bad'}">Negative</button><button type="button" id="f-good" aria-pressed="${kind==='good'}">Positive</button></div></div>
    <div class="field"><label>Icon</label><div class="icons">${COND_ICONS.map(i=>`<button type="button" data-icon="${i}" aria-label="${i}" aria-pressed="${i===icon}">${svg(i)}</button>`).join('')}</div></div>
    <p class="hint" id="f-err" style="color:var(--err)" hidden></p>
    <button class="btn primary block" id="f-save">${id?'Save condition':'Add condition'}</button>
    ${id ? `<button class="btn danger block" id="f-del">Delete condition</button>` : ''}
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{
    const q = x=>root.querySelector(x);
    const sync = ()=>{ q('#f-bad').setAttribute('aria-pressed', kind==='bad'); q('#f-good').setAttribute('aria-pressed', kind==='good'); };
    q('#f-bad').onclick = ()=>{ kind='bad'; sync(); }; q('#f-good').onclick = ()=>{ kind='good'; sync(); };
    wireIcons(root, i=>icon=i);
    q('#f-cancel').onclick = closeSheet;
    const del = q('#f-del');
    if(del) del.onclick = ()=>{ state.conditionDefs = state.conditionDefs.filter(x=>x.id!==id); for(const k in state.conditions){ state.conditions[k] = state.conditions[k].filter(x=>x!==id); if(!state.conditions[k].length) delete state.conditions[k]; } save(); closeSheet(); render(); };
    q('#f-save').onclick = ()=>{
      const name = q('#f-cname').value.trim();
      if(!name){ const e=q('#f-err'); e.textContent='Give the condition a name.'; e.hidden=false; return; }
      const fields = {name, desc:q('#f-cdesc').value.trim(), icon, kind};
      if(id) Object.assign(c, fields); else state.conditionDefs.push(Object.assign({id:uid('c')}, fields));
      save(); closeSheet(); render();
    };
  });
}
function exportSheet(){
  const data = JSON.stringify(state);
  const fname = `heros-codex-backup-${todayKey()}.json`;
  openSheet(`<h2>Save backup</h2>
    <p class="hint" style="margin:0">Save the file to the Files app or iCloud Drive, or copy the text and keep it in a note.</p>
    <div class="btnrow"><button class="btn primary" id="f-share">Save file</button><button class="btn gold" id="f-copy">Copy text</button></div>
    <div class="field"><label for="f-data">Backup text</label><textarea id="f-data" readonly>${esc(data)}</textarea></div>
    <p class="hint" id="f-msg" hidden></p>
    <button class="btn block" id="f-cancel">Done</button>`, root=>{
    const msg = t=>{ const m=root.querySelector('#f-msg'); m.textContent=t; m.hidden=false; };
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-copy').onclick = ()=>{
      const ta = root.querySelector('#f-data');
      (navigator.clipboard ? navigator.clipboard.writeText(data) : Promise.reject()).then(()=>msg('Copied. Paste it somewhere safe, like a note.')).catch(()=>{ ta.focus(); ta.select(); msg('Text selected. Use Copy from the menu.'); });
    };
    root.querySelector('#f-share').onclick = async ()=>{
      try{
        const file = new File([data], fname, {type:'application/json'});
        if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:'Hero’s Codex backup'}); msg('Backup shared.'); return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = fname; document.body.appendChild(a); a.click(); a.remove();
        msg('If nothing downloaded, use Copy text instead.');
      }catch(e){ if(e && e.name==='AbortError') return; msg('This browser can’t save files here. Use Copy text instead.'); }
    };
  });
}
function importSheet(){
  openSheet(`<h2>Restore backup</h2>
    <p class="hint" style="margin:0">Restoring replaces everything currently in the app with the backup.</p>
    <label class="btn gold block" for="f-file">Choose backup file</label><input type="file" id="f-file" accept="application/json,.json,text/plain" hidden>
    <div class="field"><label for="f-paste">Or paste backup text</label><textarea id="f-paste" placeholder="{&quot;v&quot;:1, ...}"></textarea></div>
    <p class="hint" id="f-err" style="color:var(--err)" hidden></p>
    <button class="btn primary block" id="f-go">Restore</button>
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-file').onchange = e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(t=>{ root.querySelector('#f-paste').value=t; }); };
    root.querySelector('#f-go').onclick = ()=>{
      const err = root.querySelector('#f-err');
      try{
        const text = root.querySelector('#f-paste').value, s = JSON.parse(text), was = state, day = viewDate;
        if(!s || !s.tasks || !s.log) throw 0;
        const next = readSave(text, true);
        if(!tryOpen(next)){ state = was; R = compute(); viewDate = day; throw 0; }   // a broken backup never replaces good progress
        save(); viewDate = R.today; closeSheet(); render(); toast('Restored','Your progress is back.','shield');
      }catch(e){ err.textContent = 'That doesn’t look like a Hero’s Codex backup. Check that you pasted the whole text.'; err.hidden=false; }
    };
  });
}
function copyDamaged(){ const t = damagedSave(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(()=>toast('Copied','Paste it into a note to keep it.','shield')).catch(()=>toast('Not copied','This browser blocked copying.','shield')); }
function loadIssueSheet(after){
  const day = loadIssue.restored; loadIssue = null;
  openSheet(`<div class="label" style="color:var(--gold)">Save problem</div><h2>${day ? 'Your codex was restored' : 'Your save couldn\u2019t be read'}</h2>
    <p style="margin:0">${day ? `The save on this device was damaged, so the app went back to its own copy from <b>${esc(niceDate(day))}</b>. Anything you logged after that copy may be missing.` : 'The save on this device was damaged and there was no earlier copy to use. If you have a backup, restore it now.'}</p>
    <p class="hint" style="margin:0">The damaged save hasn\u2019t been deleted. You can copy it here or later from Settings.</p>
    ${day ? '' : '<button class="btn primary block" id="f-restore">Restore a backup</button>'}
    <button class="btn gold block" id="f-copydmg">Copy the damaged save</button>
    <button class="btn block" id="f-cancel">Continue</button>`, root=>{
    root.querySelector('#f-copydmg').onclick = copyDamaged;
    const r = root.querySelector('#f-restore'); if(r) r.onclick = importSheet;
    root.querySelector('#f-cancel').onclick = ()=>{ closeSheet(); if(after) after(); };
  });
}
// The save is fine to read but this version can't use it. Nothing is overwritten, and a fixed version opens it again.
function rescueScreen(){
  $('#tabs').innerHTML = '';
  $('#app').innerHTML = `<main class="wrap"><div class="rule">Hero\u2019s Codex</div><p style="margin:0">Your progress is still on this device, but the app couldn\u2019t open it. Nothing was deleted.</p>
    <p class="hint" style="margin:0">Copy your save to a note first. Then check for a newer version.</p>
    <button class="btn primary block" data-act="copy-damaged">Copy my save</button><button class="btn gold block" data-act="check-update">Check for updates</button></main>`;
}
// Everything earned goes. Quests, skills, profile, friends and the journal stay.
function resetProgress(){
  state.log = {}; state.amounts = {}; state.conditions = {}; state.petPets = {}; state.pets = {}; state.achSeen = {}; state.rolled = {};
  state.levelFloor = null; state.created = todayKey(); state.tasks.forEach(t=>t.created='2000-01-01');
  state.profile.title = ''; state.profile.showcase = []; state.travelLog = []; setCompanion(state.profile.starter || 'p_cat'); newEgg(); newShields(); newCamp(); newGear(); newTrips(); newBoss(); newVows(); newSky(); newRoad(); newTales(); newTrail(); newDisplays(); newFeats(); newLook(); newRecaps();
  if(DEMO) state.profile.name = '';
}
function resetSheet(){
  openSheet(`<h2>${DEMO?'Start fresh?':'Reset all progress?'}</h2>
    <p style="margin:0">${DEMO?'This clears the sample progress. Your quests and skills stay.':'This erases all XP, levels, streaks, medals, achievements, history, boss trophies, relic gear and found companions. Your quests, skills, profile, friends and journal stay. This can’t be undone unless you saved a backup.'}</p>
    <button class="btn danger block" id="f-yes">${DEMO?'Clear sample data':'Erase progress'}</button>
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-yes').onclick = ()=>{ resetProgress(); save(); R = compute(); dataDirty = false; viewDate = R.today; closeSheet(); render(); };
  });
}
function welcomeSheet(){
  let pick = 'p_cat';
  openSheet(`<div class="label" style="color:var(--gold)">A new codex opens</div><h2>Who is our hero?</h2>
    <p class="hint" style="margin:0">Check off quests to earn XP. Every quest trains a skill, every skill builds an ability, and all of it levels up your character. There’s an egg by your campfire too. Keep it warm.</p>
    <div class="field"><label for="f-wname">Your name</label><input id="f-wname" placeholder="Name" autocomplete="off"></div>
    <div class="field"><label>Choose your first companion</label>
      <div class="starters">${STARTERS.map(([id,sprite,name])=>`<button type="button" class="starter ${id===pick?'sel':''}" data-starter="${id}" aria-pressed="${id===pick}">${sprSVG(sprite,{width:80})}<span>${name}</span></button>`).join('')}</div></div>
    <button class="btn primary block" id="f-begin">Begin</button>`, root=>{
    root.querySelectorAll('[data-starter]').forEach(btn=>btn.onclick = ()=>{ pick = btn.dataset.starter; root.querySelectorAll('[data-starter]').forEach(x=>{ const on = x.dataset.starter===pick; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); }); });
    root.querySelector('#f-begin').onclick = ()=>{ state.met = 1; state.profile.name = root.querySelector('#f-wname').value.trim().slice(0,40); state.profile.starter = pick; setCompanion(pick); save(); R = compute(); closeSheet(); render(); };
  });
}

