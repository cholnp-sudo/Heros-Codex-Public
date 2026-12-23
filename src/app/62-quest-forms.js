/* ============ Sheets ============ */
function openSheet(html, onMount){
  closeSheet();
  const bd = document.createElement('div'); bd.className='backdrop'; bd.id='sheet';
  bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  bd.addEventListener('click', e=>{ if(e.target===bd) closeSheet(); });
  document.body.appendChild(bd); if(onMount) onMount(bd.firstChild);
}
const topTier = t => Math.max(...t.tiers.map(x=>x.amt));
function setAmount(k, id, n){ const A = state.amounts = state.amounts || {}; const e = A[k] = A[k] || {}; if(n > 0) e[id] = n; else delete e[id]; if(!Object.keys(e).length) delete A[k]; }
function logSheet(id, k){
  const t = state.tasks.find(x=>x.id===id); if(!t) return;
  const u = unitOf(t) || '', cur = t.type==='tiers' ? (((state.log[k]||{})[id])||topTier(t)) : loggedAmt(k, id);
  const word = u==='min' ? 'minutes' : u;
  openSheet(`<h2>${esc(t.name)}</h2>
    <div class="field"><label for="f-logamt">How many ${esc(word)}?</label><input id="f-logamt" type="number" inputmode="decimal" min="0" step="any" value="${cur||''}" placeholder="e.g. ${t.type==='tiers' ? topTier(t) : 3}"></div>
    <p class="hint" style="margin:0">${t.type==='tiers' ? `You get the full XP for this quest either way. The amount you enter goes in your Tome of Records.` : `Just for your Tome of Records. The XP stays the same.`}</p>
    <button class="btn primary block" id="f-logsave">Save</button>
    <button class="btn block" id="f-cancel">${cur && t.type!=='tiers' ? 'Cancel' : 'Skip'}</button>`, root=>{
    const inp = root.querySelector('#f-logamt'); setTimeout(()=>{ inp.focus(); inp.select(); }, 50);
    root.querySelector('#f-cancel').onclick = closeSheet;
    const go = ()=>{ let n = parseFloat(inp.value); n = isFinite(n) && n > 0 ? Math.round(n*100)/100 : 0; if(u==='min') n = Math.round(n);
      const was = viewDate; viewDate = k;
      if(t.type==='tiers') mutate(()=>setVal(id, Math.max(topTier(t), n || topTier(t))));
      else mutate(()=>setAmount(k, id, n));
      viewDate = was; closeSheet(); };
    root.querySelector('#f-logsave').onclick = go;
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter') go(); });
  });
}
function closeSheet(){ const s=$('#sheet'); if(s) s.remove(); }

function iconPicker(sel){ return `<div class="icons" id="f-icons">${SKILL_ICONS.map(i=>`<button type="button" data-icon="${i}" aria-label="${i}" aria-pressed="${i===sel}">${svg(i)}</button>`).join('')}</div>`; }
function wireIcons(root, cb){ root.querySelectorAll('[data-icon]').forEach(b=>b.addEventListener('click',()=>{ root.querySelectorAll('[data-icon]').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); cb(b.dataset.icon); })); }

// ---- Permanent deletion (asks first; removes the XP too) ----
const questXP = id => Object.values(R.days).reduce((a,d)=>a + ((d.items[id]||{}).xp||0), 0);
function purgeQuest(id){
  if(state.camp && state.camp.keep == null) state.camp.keep = embers();
  if(state.trips && state.trips.keep == null) state.trips.keep = R.supplies + state.trips.extra;
  for(const k in state.boss.weeks){ const w = state.boss.weeks[k]; if((!w.won || w.plan) && w.keep == null) w.keep = bossHits(k, w, R.days).sum; }
  if(state.sky.keep == null) state.sky.keep = R.sky.lit;
  if(state.tales.now.quest===id) taleLetGo();
  purgeVows(id);
  state.tasks = state.tasks.filter(x=>x.id!==id);
  for(const k in state.log){ delete state.log[k][id]; if(!Object.keys(state.log[k]).length) delete state.log[k]; }
  for(const k in (state.amounts||{})){ delete state.amounts[k][id]; if(!Object.keys(state.amounts[k]).length) delete state.amounts[k]; }
  state.levelFloor = null;   // levels are worked out again from what's left, so they can go down
}
function purgeSkill(id){
  state.tasks.filter(x=>x.skill===id).forEach(x=>purgeQuest(x.id));
  state.skills = state.skills.filter(x=>x.id!==id);
  if(state.goneSkills) delete state.goneSkills[id];
  const mine = k => k.startsWith('p_'+id+'_');
  for(const k of Object.keys(state.pets||{})) if(mine(k)) delete state.pets[k];
  for(const k of Object.keys(state.petNames||{})) if(mine(k)) delete state.petNames[k];
  if(state.profile.pet && mine(state.profile.pet)) setCompanion([state.profile.starter || 'p_cat', ...Object.keys(R.pets)].find(p=>R.pets[p] && !mine(p) && !tripFor(p)) || '');
  state.levelFloor = null;
}
function confirmDelete(title, body, onYes){
  openSheet(`<div class="label" style="color:var(--err)">This can\u2019t be undone</div><h2>${esc(title)}</h2>
    <p style="margin:0">${body}</p>
    <button class="btn danger block" id="f-yes">Delete forever</button>
    <button class="btn block" id="f-no">Keep it</button>`, root=>{
    root.querySelector('#f-no').onclick = closeSheet;
    root.querySelector('#f-yes').onclick = ()=>{ closeSheet(); mutate(onYes); };
  });
}
function abilitySelect(id, sel){ return `<select id="${id}">${ABILITIES.map(([ab,n])=>`<option value="${ab}" ${ab===sel?'selected':''}>${n} (${ab})</option>`).join('')}</select>`; }
function taskSheet(id, preset){
  const t = id ? state.tasks.find(x=>x.id===id) : {name:'', skill: state.skills[0] ? state.skills[0].id : '__new', type:'once', xp: preset==='side' ? 50 : 30, cadence: preset==='daily' ? undefined : preset};
  let size = t.size || '', type = t.type==='once' ? 'once' : 'tiers', icon = 'star', cadence = isSide(t) ? 'side' : isWeekly(t) ? 'weekly' : 'daily'; const on = new Set(t.days || WEEK);
  const tiers = t.type==='tiers' ? t.tiers.map(x=>({...x})) : TIME_TIERS();
  const unit = t.type==='tiers' ? t.unit : 'min';
  const opts = state.skills.map(s=>`<option value="${s.id}" ${s.id===t.skill?'selected':''}>${esc(s.name)} · ${ABILITY_NAME[s.ability]}</option>`).join('') + `<option value="__new" ${!state.skills.length?'selected':''}>+ New skill…</option>`;
  const custom = !UNIT_PRESETS.some(x=>x[0]===unit);
  const tierRow = i => `<div class="tierrow"><span class="label f-tlab">Bubble ${i+1}</span><input class="f-tn" id="f-tn${i}" maxlength="24" value="${esc(tiers[i]&&tiers[i].name||'')}" aria-label="Bubble ${i+1} name" placeholder="Name">
      <input id="f-amt${i}" type="number" inputmode="numeric" min="1" value="${tiers[i]?tiers[i].amt:''}" aria-label="Bubble ${i+1} amount" placeholder="Amount">
      <output id="f-xp${i}" class="num" aria-label="Bubble ${i+1} XP"></output></div>`;
  openSheet(`<h2>${id ? (isSide(t)?'Edit side quest':'Edit quest') : (preset==='side'?'New side quest':preset==='weekly'?'New weekly quest':preset==='daily'?'New daily quest':'New quest')}</h2>
    <div class="field"><label for="f-tname">Quest</label><input id="f-tname" value="${esc(t.name)}" placeholder="${(preset==='side'||isSide(t)) ? 'e.g. Fix the leaky faucet' : 'e.g. Stretch'}" autocomplete="off">${id ? '' : `<button type="button" class="linkbtn ideaslink" data-act="ideas" data-id="${preset||'daily'}">Browse quest ideas</button>`}</div>
    <div class="field"><label for="f-tskill">Skill it trains</label><select id="f-tskill">${opts}</select></div>
    <div id="f-newskill-wrap" hidden style="display:flex;flex-direction:column;gap:10px">
      <div class="field"><label for="f-newskill">New skill name</label><input id="f-newskill" placeholder="e.g. Yoga" autocomplete="off"></div>
      <div class="field"><label for="f-newab">Ability</label>${abilitySelect('f-newab','DEX')}</div>
      <div class="field"><label>Icon</label>${iconPicker(icon)}</div></div>
    <div class="field"><label>How often</label><div class="seg seg3"><button type="button" id="f-daily">Daily</button><button type="button" id="f-weekly">Weekly</button><button type="button" id="f-side">Side quest</button></div>
      <span class="hint" id="f-cad-hint"></span></div>
    <div class="field" id="f-days-wrap"><label>Which days</label><div class="seg seg7">${WEEK.map(d=>`<button type="button" data-wd="${d}" aria-label="${DAY_NAMES[d]}">${DAY_NAMES[d][0]}</button>`).join('')}</div>
      <span class="hint" id="f-days-hint"></span></div>
    <div class="field" id="f-pw-wrap"><label for="f-pw">Times per week</label><select id="f-pw">${[1,2,3,4,5,6,7].map(n=>`<option value="${n}" ${n===perWeek(t)?'selected':''}>${n} time${n>1?'s':''} a week</option>`).join('')}</select>
      <span class="hint">How often you plan to do it. The app uses this to balance your leveling.</span></div>
    <label class="checkrow" id="f-rep-wrap"><input type="checkbox" id="f-rep" ${t.repeat?'checked':''}> <span>Repeatable<br><span class="hint">Stays on your side quest board after you complete it, so you can do it again any day. There\u2019s still no schedule.</span></span></label>
    <label class="checkrow" id="f-ex-wrap"><input type="checkbox" id="f-ex" ${t.oneOf==='exercise'?'checked':''}> <span>Counts as exercise<br><span class="hint">Only one exercise a day counts toward day medals. Extra ones still earn XP.</span></span></label>
    <div class="field" id="f-type-wrap"><label>How it counts</label><div class="seg"><button type="button" id="f-once" aria-pressed="${type==='once'}">Checkbox</button><button type="button" id="f-tiers" aria-pressed="${type==='tiers'}">Bubbles</button></div></div>
    <label class="checkrow" id="f-log-wrap"><input type="checkbox" id="f-log" ${t.log?'checked':''}> <span>Log how much you did<br><span class="hint" id="f-log-hint"></span></span></label>
    <div id="f-log-unit-wrap"><div class="field"><label for="f-lunit">Log it in</label><select id="f-lunit">${UNIT_PRESETS.map(([v,l])=>`<option value="${v}" ${v===(t.logUnit||'miles')?'selected':''}>${l}</option>`).join('')}<option value="__custom" ${t.logUnit && !UNIT_PRESETS.some(x=>x[0]===t.logUnit)?'selected':''}>Custom…</option></select></div>
      <div class="field" id="f-lcunit-wrap"><label for="f-lcunit">Custom unit</label><input id="f-lcunit" maxlength="20" value="${t.logUnit && !UNIT_PRESETS.some(x=>x[0]===t.logUnit)?esc(t.logUnit):''}" placeholder="e.g. laps, songs" autocomplete="off"></div></div>
    <div id="f-tiers-wrap" style="display:flex;flex-direction:column;gap:10px">
      <div class="field"><label for="f-unit">Measured in</label><select id="f-unit">
        ${UNIT_PRESETS.map(([v,l])=>`<option value="${v}" ${v===unit?'selected':''}>${l}</option>`).join('')}<option value="__custom" ${custom?'selected':''}>Custom…</option></select></div>
      <div class="field" id="f-cunit-wrap"><label for="f-cunit">Custom unit</label><input id="f-cunit" maxlength="20" value="${custom?esc(unit):''}" placeholder="e.g. brushes, glasses, chapters" autocomplete="off">
        <span class="hint">Give each bubble a name if you like, such as Morning and Night. Tapping a bubble also counts the smaller ones before it.</span></div>
      <div class="tierhead"><span class="label" id="f-tnhead"></span><span class="label">Amount</span><span class="label">XP</span></div>
      ${[0,1,2].map(tierRow).join('')}
      <span class="hint">Tap a bubble to log it, tap it again to clear it. The biggest bubble is the most XP the quest gives in a day. Leave bubble 3 empty if you only want two.</span>
    </div>
    <div class="field" id="f-size-wrap"><label>How big is it?</label><div class="seg seg3">${SIZES.map(([v,l])=>`<button type="button" data-size="${v}">${l}</button>`).join('')}</div></div>
    <div class="worth"><span class="hint" id="f-worth-hint"></span><b class="num" id="f-worth"></b></div>
    <p class="hint" id="f-err" style="color:var(--err)" hidden></p>
    <button class="btn primary block" id="f-save">${id?'Save quest':'Add quest'}</button>
    ${id ? `<button class="btn danger block" id="f-del">Delete ${isSide(t)?'side quest':'quest'}</button>` : ''}
    ${id && (!isSide(t) || t.repeat) ? `<button class="btn ${t.retired?'gold':'danger'} block" id="f-retire">${t.retired?'Bring back this quest':'Retire this quest'}</button><p class="hint" style="margin:0">Retiring hides a quest from your daily list. The XP you already earned from it stays.</p>`:''}
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{
    const q = x=>root.querySelector(x);
    // The quest as filled in so far, and what the app says it is worth.
    const unitNow = ()=> q('#f-unit').value==='__custom' ? q('#f-cunit').value.trim().replace(/\s+/g,' ').slice(0,20) : q('#f-unit').value;
    const draft = ()=>({ name:q('#f-tname').value.trim(), type, unit:unitNow(), size: size || undefined, cadence: cadence==='daily' ? undefined : cadence, repeat: cadence==='side' && q('#f-rep').checked || undefined });
    const amounts = ()=>[0,1,2].map(i=>({ amt:parseInt(q('#f-amt'+i).value,10), i })).filter(x=>x.amt>0).sort((a,b)=>a.amt-b.amt);
    const worth = ()=>{
      const d = draft(), timed = type==='tiers' && !!unitMinutes(d.unit, d.name), sz = sizeOf(d), one = cadence==='side' && !d.repeat; let xp = 0;
      [0,1,2].forEach(i=>q('#f-xp'+i).textContent = '');
      if(type==='tiers'){ const A = amounts(); if(A.length) balancedTiers(Object.assign(d, {tiers:A})).forEach(x=>{ q('#f-xp'+x.i).textContent = x.xp; xp = Math.max(xp, x.xp); }); }
      else xp = balanced(d).xp;
      q('#f-size-wrap').hidden = timed;
      root.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.size===sz));
      q('#f-worth').textContent = xp ? `${type==='tiers'?'Up to ':''}${xp} XP` : '';
      q('#f-worth-hint').textContent = timed ? 'Worked out from how long each amount takes.' : (one ? SIDE_HINT : SIZE_HINT)[sz] + (size ? '' : ' The app picked this. Tap another if it’s off.');
    };
    root.querySelectorAll('[data-size]').forEach(b=>b.onclick = ()=>{ size = b.dataset.size; worth(); });
    ['#f-tname','#f-cunit','#f-amt0','#f-amt1','#f-amt2'].forEach(x=>q(x).addEventListener('input', ()=>worth()));
    q('#f-rep').addEventListener('change', ()=>worth());
    const sync = ()=>{
      worth();
      q('#f-once').setAttribute('aria-pressed', type==='once');
      q('#f-tiers').setAttribute('aria-pressed', type==='tiers');
      q('#f-tiers-wrap').hidden = type!=='tiers';
      q('#f-log-unit-wrap').hidden = !(type==='once' && q('#f-log').checked);
      q('#f-lcunit-wrap').hidden = q('#f-lunit').value!=='__custom';
      q('#f-log-hint').textContent = type==='once' ? 'When you check it off, a pop-up asks how much (like miles run). It goes in your Tome of Records; the XP stays the same.'
        : 'When you tap the top bubble, a pop-up asks how much you really did (like 45 when the top bubble is 30). The XP stays capped at the top bubble.';
      { const cu = q('#f-unit').value==='__custom'; q('#f-cunit-wrap').hidden = !cu; q('#f-tnhead').textContent = cu ? 'Name' : '';
        root.querySelectorAll('.f-tn').forEach(x=>x.hidden=!cu); root.querySelectorAll('.f-tlab').forEach(x=>x.hidden=cu); }
      q('#f-newskill-wrap').hidden = q('#f-tskill').value !== '__new';
      q('#f-daily').setAttribute('aria-pressed', cadence==='daily');
      q('#f-weekly').setAttribute('aria-pressed', cadence==='weekly');
      q('#f-side').setAttribute('aria-pressed', cadence==='side');
      q('#f-ex-wrap').hidden = cadence!=='daily';
      q('#f-rep-wrap').hidden = cadence!=='side';
      q('#f-pw-wrap').hidden = cadence!=='weekly';
      q('#f-days-wrap').hidden = cadence!=='daily';
      root.querySelectorAll('[data-wd]').forEach(b=>b.setAttribute('aria-pressed', on.has(+b.dataset.wd)));
      q('#f-days-hint').textContent = on.size===7 ? 'Every day. Tap a day to turn it off.' : !on.size ? 'Pick at least one day.' : `${daysLabel([...on])}. It rests on the other days, and resting never breaks a streak. If the day doesn’t matter, use Weekly.`;
      if(cadence==='side' && type!=='once'){ type='once'; return sync(); }
      q('#f-type-wrap').hidden = cadence==='side';
      q('#f-cad-hint').textContent = cadence==='weekly' ? 'Shows every day under Weekly Quests. Earns XP once a day but never counts toward day medals.'
        : cadence==='side' ? 'No schedule: complete it whenever you like for XP. It never counts toward day medals.' : 'Counts toward your bronze, silver and gold days.';
    };
    q('#f-side').onclick = ()=>{ cadence='side'; sync(); };
    root.querySelectorAll('[data-wd]').forEach(b=>b.onclick = ()=>{ const d = +b.dataset.wd; on.has(d) ? on.delete(d) : on.add(d); sync(); });
    const del = q('#f-del');
    if(del) del.onclick = ()=>{ const xp = questXP(id);
      confirmDelete(`Delete \u201c${t.name}\u201d?`, `This permanently deletes the quest and <b>all ${fmt(xp)} XP</b> it has earned. Your skill, ability and character levels may go down.${isSide(t) ? '' : ' To hide it but keep its XP, retire it instead.'}`, ()=>purgeQuest(id)); };
    q('#f-daily').onclick = ()=>{ cadence='daily'; sync(); };
    q('#f-weekly').onclick = ()=>{ cadence='weekly'; sync(); };
    q('#f-once').onclick = ()=>{ type='once'; sync(); };
    q('#f-tiers').onclick = ()=>{ type='tiers'; sync(); };
    q('#f-tskill').onchange = sync;
    let touched = !!id; [0,1,2].forEach(i=>q('#f-amt'+i).addEventListener('input', ()=>{ touched = true; }));
    q('#f-unit').onchange = ()=>{ const u = q('#f-unit').value, def = unitMinutes('miles', q('#f-tname').value)===4 && { miles:[10,20,40], km:[15,30,60] }[u] || TIER_AMOUNTS[u]; if(def && !touched) def.forEach((n,i)=>q('#f-amt'+i).value = n); sync(); };
    q('#f-log').onchange = sync; q('#f-lunit').onchange = sync;
    wireIcons(root, i=>icon=i);
    q('#f-cancel').onclick = closeSheet;
    const ret = q('#f-retire');
    if(ret) ret.onclick = ()=>{ mutate(()=>{ t.retired = t.retired ? '' : todayKey(); if(!t.retired) delete t.retired; }); closeSheet(); };
    q('#f-save').onclick = ()=>{
      const err = q('#f-err'), fail = m=>{ err.textContent=m; err.hidden=false; };
      const name = q('#f-tname').value.trim();
      let skill = q('#f-tskill').value;
      const newName = q('#f-newskill').value.trim();
      if(!name) return fail('Give the quest a name.');
      if(cadence==='daily' && !on.size) return fail('Pick at least one day for this quest.');
      if(skill==='__new' && !newName) return fail('Name the new skill.');
      let fields;
      if(type==='once'){ fields = {type:'once'};
        if(q('#f-log').checked){ const lu = q('#f-lunit').value==='__custom' ? q('#f-lcunit').value.trim().replace(/\s+/g,' ').slice(0,20) : q('#f-lunit').value;
          if(!lu) return fail('Name your custom unit, such as laps or songs.'); Object.assign(fields, {log:true, logUnit:lu}); } }
      else {
        const cu = q('#f-unit').value==='__custom', unitV = cu ? q('#f-cunit').value.trim().replace(/\s+/g,' ').slice(0,20) : q('#f-unit').value;
        if(cu && !unitV) return fail('Name your custom unit, such as brushes or glasses.');
        const list = [0,1,2].map(i=>{ const x = {amt:parseInt(q('#f-amt'+i).value,10), xp:0}; const nm = cu ? q('#f-tn'+i).value.trim().slice(0,24) : ''; if(nm) x.name = nm; return x; }).filter(x=>x.amt>0).sort((a,b)=>a.amt-b.amt);
        if(!list.length) return fail('Fill in at least one bubble with an amount.');
        if(new Set(list.map(x=>x.amt)).size !== list.length) return fail('Each bubble needs a different amount.');
        fields = {type:'tiers', unit:unitV, tiers:list}; if(q('#f-log').checked) fields.log = true;
      }
      mutate(()=>{
        if(skill==='__new'){ const s = {id:uid('s'), name:newName, icon, ability:q('#f-newab').value, titles:[]}; s.pets = generatePets(s); state.skills.push(s); skill = s.id; companionsToast(s); }
        Object.assign(fields, cadence!=='daily' ? {cadence} : {}, cadence==='weekly' ? {perWeek: +q('#f-pw').value} : {}, cadence==='daily' && q('#f-ex').checked ? {oneOf:'exercise'} : {}, cadence==='daily' && on.size<7 ? {days:WEEK.filter(d=>on.has(d))} : {}, cadence==='side' && q('#f-rep').checked ? {repeat:true} : {}, size ? {size} : {});
        Object.assign(fields, balanced(Object.assign({name}, fields)));
        if(id){ const snap = x=>JSON.stringify({type:x.type, xp:x.xp, unit:x.unit, tiers:x.tiers, target:x.target, perWeek:x.perWeek, days:x.days||null}); const before = snap(t), old = {type:t.type, xp:t.xp, unit:t.unit, tiers:t.tiers, target:t.target, perWeek:t.perWeek, days:t.days||null};
          ['xp','unit','tiers','target','cadence','oneOf','perWeek','repeat','log','logUnit','size','days'].forEach(k=>delete t[k]); Object.assign(t, {name, skill}, fields);
          if(snap(t) !== before) (t.hist = t.hist || []).push(Object.assign({ until: todayKey() }, old)); }
        else state.tasks.push(Object.assign({id:uid('t'), name, skill, created: todayKey()}, fields));
      });
      closeSheet();
    };
    sync();
  });
}
function companionsToast(s){ setTimeout(()=>toast('New companions await', s.pets.map(p=>p.name).join(' \u00b7 '), 'paw'), 400); }
function skillSheet(id){
  const askDeleteSkill = ()=>{ const n = state.tasks.filter(x=>x.skill===id).length, xp = (R.skills[id]||{}).total||0;
    confirmDelete(`Delete ${s.name}?`, `This permanently deletes the skill, its <b>${n} quest${n===1?'':'s'}</b> and <b>all ${fmt(xp)} XP</b> they have earned, along with this skill\u2019s companions and achievements. Your ability and character levels may go down.`, ()=>purgeSkill(id)); };
  const s = id ? state.skills.find(x=>x.id===id) : {name:'', icon:'star', ability:'STR', titles:[]};
  let icon = s.icon;
  const [a,b] = s.titles||[];
  openSheet(`<h2>${id?'Edit skill':'New skill'}</h2>
    <div class="field"><label for="f-sname">Skill name</label><input id="f-sname" value="${esc(s.name)}" placeholder="e.g. Cooking" autocomplete="off"></div>
    <div class="field"><label for="f-sab">Ability</label>${abilitySelect('f-sab', s.ability)}</div>
    <div class="field"><label>Icon</label>${iconPicker(icon)}</div>
    <div class="field"><label for="f-t5">Title at skill level 5</label><input id="f-t5" value="${esc(a||'')}" placeholder="e.g. Hearth Cook" autocomplete="off"></div>
    <div class="field"><label for="f-t10">Title at skill level 10</label><input id="f-t10" value="${esc(b||'')}" placeholder="e.g. Master Chef" autocomplete="off"></div>
    <p class="hint" id="f-err" style="color:var(--err)" hidden></p>
    <button class="btn primary block" id="f-save">${id?'Save skill':'Add skill'}</button>
    ${id ? `<button class="btn danger block" id="f-sdel">Delete skill</button>` : ''}
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{
    wireIcons(root, i=>icon=i);
    root.querySelector('#f-cancel').onclick = closeSheet;
    const sdel = root.querySelector('#f-sdel');
    if(sdel) sdel.onclick = ()=>{ askDeleteSkill(); };
    root.querySelector('#f-save').onclick = ()=>{
      const name = root.querySelector('#f-sname').value.trim();
      if(!name){ const e=root.querySelector('#f-err'); e.textContent='Give the skill a name.'; e.hidden=false; return; }
      const titles = [root.querySelector('#f-t5').value.trim(), root.querySelector('#f-t10').value.trim()].filter(Boolean);
      const ability = root.querySelector('#f-sab').value;
      mutate(()=>{
        if(id){ const renamed = name !== s.name; Object.assign(s,{name,icon,ability,titles});
          if(renamed && Array.isArray(s.pets)) s.pets.forEach((pt,i)=>{ if(pt.auto){ pt.name = petNameFor(pt.sprite, name, i); pt.desc = TIER_TEXT[i](CREATURES[pt.sprite]||'companion', name); } }); }
        else { const ns = {id:uid('s'), name, icon, ability, titles}; ns.pets = generatePets(ns); state.skills.push(ns); companionsToast(ns); } });
      closeSheet();
    };
  });
}
const PET_SOUNDS = ['Moo!','Meow!','Bark!','Caw!','Woof!','Purr\u2026','Quack!','Oink!','Baa!','Neigh!','Hoot!','Ribbit!','Squeak!','Chirp!','Hiss!','Roar!','Cluck!','Honk!','Tweet!','Grr\u2026','Bzzz!','Awoo!','Squawk!','Blub!'];
let calPage = 0;
