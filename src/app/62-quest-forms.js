/* ============ Quest and skill forms ============ */
const topTier = t => Math.max(...t.tiers.map(x=>x.amt));
function setAmount(k, id, n){ const A = state.amounts = state.amounts || {}; const e = A[k] = A[k] || {}; if(n > 0) e[id] = n; else delete e[id]; if(!Object.keys(e).length) delete A[k]; }
function logSheet(id, k){
  const t = state.tasks.find(x=>x.id===id); if(!t) return;
  const u = unitOf(t) || '', cur = t.type==='tiers' ? (((state.log[k]||{})[id])||topTier(t)) : loggedAmt(k, id);
  const word = u==='min' ? 'minutes' : u;
  openSheet(`<h2>${esc(t.name)}</h2>
    <div class="field"><label for="f-logamt">Number of ${esc(word)}</label><input id="f-logamt" type="number" inputmode="decimal" min="0" step="any" value="${cur||''}" placeholder="e.g. ${t.type==='tiers' ? topTier(t) : 3}"></div>
    <p class="hint" style="margin:0">${t.type==='tiers' ? `You get the full XP for this quest either way. The amount you enter goes in your Tome of Records.` : `Just for your Tome of Records. The XP stays the same.`}</p>
    <button class="btn primary block" id="f-logsave">Save</button>
    ${u==='min' && k===todayKey() ? `<button class="btn block" id="f-sitby">${svg('campfire')}Sit by the fire</button>` : ''}
    <button class="btn block" id="f-cancel">${cur && t.type!=='tiers' ? 'Cancel' : 'Skip'}</button>`, root=>{ const by = root.querySelector('#f-sitby'); if(by) by.onclick = ()=>sitSheet(id);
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

// ---- Permanent deletion (asks first; removes the XP too) ----
const questXP = id => Object.values(R.days).reduce((a,d)=>a + ((d.items[id]||{}).xp||0), 0);
function purgeQuest(id){
  if(state.camp && state.camp.keep == null) state.camp.keep = embers();
  if(state.trips && state.trips.keep == null) state.trips.keep = R.supplies + state.trips.extra;
  const left = state.trail.trip.fight, fights = left ? { ...state.boss.weeks, [left.k]:left.w } : state.boss.weeks;   // left: one the camp may turn back to
  for(const k in fights){ const w = fights[k]; if((!w.won || w.plan) && w.keep == null) w.keep = bossHits(k, w, R.days).sum; }
  if(state.sky.keep == null) state.sky.keep = R.sky.lit;
  if(state.tales.now.quest===id) taleLetGo();
  purgeVows(id); purgeSit(id);
  state.tasks = state.tasks.filter(x=>x.id!==id);
  for(const k in state.log){ delete state.log[k][id]; if(!Object.keys(state.log[k]).length) delete state.log[k]; }
  for(const k in (state.amounts||{})){ delete state.amounts[k][id]; if(!Object.keys(state.amounts[k]).length) delete state.amounts[k]; }
  if(questXP(id) > 0) state.levelFloor = null;   // levels are worked out again from what's left, so they can go down. A quest that never earned anything takes nothing with it
}
function purgeSkill(id){
  state.tasks.filter(x=>x.skill===id).forEach(x=>purgeQuest(x.id));
  for(const t of state.tasks) for(const h of t.hist||[]) if(h.skill===id) h.skill = t.skill;   // a quest that moved away before takes its past along
  state.skills = state.skills.filter(x=>x.id!==id);
  if(state.goneSkills) delete state.goneSkills[id];
  const mine = k => k.startsWith('p_'+id+'_');
  for(const k of Object.keys(state.pets||{})) if(mine(k)) delete state.pets[k];
  for(const k of Object.keys(state.petNames||{})) if(mine(k)) delete state.petNames[k];
  if(state.profile.pet && mine(state.profile.pet)) setCompanion([state.profile.starter || 'p_cat', ...Object.keys(R.pets)].find(p=>R.pets[p] && !mine(p) && !tripFor(p)) || '');
  if(state.levelFloor) for(const k of Object.keys(state.levelFloor.pets||{})) if(mine(k)) delete state.levelFloor.pets[k];
}
function confirmDelete(title, body, onYes){
  openSheet(`<div class="label" style="color:var(--err)">This can\u2019t be undone</div><h2>${esc(title)}</h2>
    <p style="margin:0">${body}</p>
    <button class="btn danger block" id="f-yes">Delete forever</button>
    <button class="btn block" id="f-no">Keep it</button>`, root=>{
    root.querySelector('#f-no').onclick = closeSheet;
    root.querySelector('#f-yes').onclick = ()=>{ closeSheet(); mutate(onYes); renewCopy(); };
  }, { calm:true });
}
// Taking a quest away, from its page and from its form. One that earned something can be retired, apart from a side quest done once.
const isOnce = t => isSide(t) && !t.repeat, everDone = id => Object.values(state.log).some(e=>e[id]>0), canRetire = t => !isOnce(t) && everDone(t.id);
const removeWord = t => t.retired ? 'Bring back or delete' : canRetire(t) ? 'Retire or delete' : 'Delete';
function removeSheet(id){
  const t = state.tasks.find(x=>x.id===id && !x.deleted); if(!t) return; const xp = questXP(id), its = xp ? `${fmt(xp)} XP` : 'past days';
  const del = ()=>confirmDelete(`Delete “${t.name}”`, xp ? `It takes its <b>${fmt(xp)} XP</b> away. Levels and medals can go down, and companions and achievements it helped you earn can go too.` : 'It hasn’t earned any XP.', ()=>purgeQuest(id)); if(!t.retired && !canRetire(t)) return del();
  const row = (act, icon, name, text) => `<button type="button" id="${act}"><span class="sigil">${svg(icon)}</span><span class="vm"><b>${name}</b><small>${text}</small></span>${svg('right')}</button>`;
  openSheet(`<h2>${esc(t.name)}</h2><div class="vowlist removes">${t.retired ? row('f-retire', 'sync', 'Bring back', xp ? `On your lists again, with its ${its}.` : 'On your lists again.') : row('f-retire', 'hourglass', 'Retire', `Off your lists. It keeps its ${its} and waits on the Hero tab, under Retired quests.`)}${row('f-del', 'skull', 'Delete', xp ? `Gone for good. It takes its ${its} away.` : 'Gone for good.')}</div>
    <button class="btn block" id="f-cancel">Cancel</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-del').onclick = del;
    root.querySelector('#f-retire').onclick = ()=>{ const back = !!t.retired, now = () => state.tasks.find(x=>x.id===id); closeSheet(); mutate(()=>back ? bringBack(t) : retireQuest(t));
      if(back) toast('Back on your lists', t.name, 'sync'); else toast('Retired', t.name, 'hourglass', ()=>{ const x = now(); if(x && x.retired) mutate(()=>bringBack(x)); }); }; }, { calm:true }); }
function taskSheet(id, preset){
  const t = id ? state.tasks.find(x=>x.id===id) : {name:'', skill: state.skills[0] ? state.skills[0].id : '__new', type:'once', xp: preset==='side' ? 50 : 30, cadence: preset==='daily' ? undefined : preset};
  let size = t.size || '', type = t.type==='once' ? 'once' : 'tiers', icon = 'star', cadence = isSide(t) ? 'side' : isWeekly(t) ? 'weekly' : 'daily'; const on = new Set(t.days || WEEK);
  const tiers = t.type==='tiers' ? t.tiers.map(x=>({...x})) : TIME_TIERS();
  const unit = t.type==='tiers' ? t.unit : 'min';
  const custom = !UNIT_PRESETS.some(x=>x[0]===unit), side = preset==='side' || isSide(t), customLog = t.logUnit && !UNIT_PRESETS.some(x=>x[0]===t.logUnit);
  let skill = id ? t.skill : state.skills.length ? '' : '__new', times = perWeek(t), newAb = 'DEX';   // a new quest asks for its skill, so it never trains the wrong one by accident
  const bubble = i => `<div class="bub"><input class="f-tn" id="f-tn${i}" maxlength="24" value="${esc(tiers[i]&&tiers[i].name||'')}" aria-label="Bubble ${i+1} name" placeholder="Name">
      <input id="f-amt${i}" type="number" inputmode="numeric" min="1" value="${tiers[i]?tiers[i].amt:''}" aria-label="Bubble ${i+1} amount" placeholder="${i===2?'None':'Amount'}">
      <output id="f-xp${i}" class="num" aria-label="Bubble ${i+1} XP"></output></div>`;
  openSheet(`<h2>${id ? (side?'Edit side quest':'Edit quest') : (side?'New side quest':preset==='weekly'?'New weekly quest':preset==='daily'?'New daily quest':'New quest')}</h2>
    <div class="field"><input id="f-tname" class="bigname" value="${esc(t.name)}" placeholder="${side ? 'e.g. Fix the leaky faucet' : 'e.g. Stretch'}" aria-label="Name of the quest" autocomplete="off">${id ? '' : `<button type="button" class="linkbtn ideaslink" data-act="ideas" data-id="${preset||'daily'}">Or pick one from the ideas</button>`}</div>
    <details class="unfold" id="f-skill"><summary></summary><div class="unfolded">
      <div class="skillpick">${state.skills.map(s=>`<button type="button" data-skillpick="${esc(s.id)}" style="${abVar(s.ability)}"><span class="sigil">${svg(s.icon)}</span><b>${esc(s.name)}</b><small>${ABILITY_NAME[s.ability]}</small></button>`).join('')}<button type="button" data-skillpick="__new" style="--abr:217,173,85"><span class="sigil plus">+</span><b>New skill</b></button></div>
      <div id="f-newskill-wrap" class="subform" hidden>
        <div class="field"><label for="f-newskill">Its name</label><input id="f-newskill" placeholder="e.g. Yoga" autocomplete="off"></div>
        <div class="field"><label>Ability it builds</label>${abilityPicker(newAb)}</div>
        <div class="field"><label>Icon</label>${iconPicker(icon)}</div></div></div></details>
    <div class="field"><div class="seg seg3" role="group" aria-label="How often"><button type="button" id="f-daily">Daily</button><button type="button" id="f-weekly">Weekly</button><button type="button" id="f-side">Side quest</button></div>
      <span class="hint" id="f-cad-hint"></span></div>
    <div class="field" id="f-days-wrap">${lrow('Which days','f-days-note')}<div class="seg seg7">${WEEK.map(d=>`<button type="button" data-wd="${d}" aria-label="${DAY_NAMES[d]}">${DAY_NAMES[d][0]}</button>`).join('')}</div>
      <span class="hint" id="f-days-hint">Days off don’t break a streak.</span></div>
    <div class="field" id="f-pw-wrap">${lrow('Times a week','f-pw-note')}<div class="seg seg7">${[1,2,3,4,5,6,7].map(n=>`<button type="button" data-pw="${n}">${n}</button>`).join('')}</div></div>
    ${switchRow('f-rep', t.repeat, 'Repeatable', 'It stays on your board, so you can do it again any day.')}
    <div class="field" id="f-size-wrap">${lrow('Size','f-size-note')}<div class="seg seg3">${SIZES.map(([v,l])=>`<button type="button" data-size="${v}">${l}</button>`).join('')}</div></div>
    <details class="unfold" id="f-more" ${type==='tiers'?'open':''}><summary><b>More options</b><span id="f-more-note"></span>${svg('right')}</summary><div class="unfolded subform">
      <div class="field" id="f-when-wrap"><label for="f-when">Time of day</label><select id="f-when"><option value="">Any time</option>${PARTS.map(([v,l])=>`<option value="${v}" ${v===t.when?'selected':''}>${l}</option>`).join('')}</select></div>
      <div class="field" id="f-type-wrap"><label>How it counts</label><div class="seg"><button type="button" id="f-once">Checkbox</button><button type="button" id="f-tiers">Bubbles</button></div>
        <span class="hint" id="f-type-hint"></span></div>
      <div id="f-tiers-wrap" class="subform">
        <div class="field"><label for="f-unit">Measured in</label><select id="f-unit">
          ${UNIT_PRESETS.map(([v,l])=>`<option value="${v}" ${v===unit?'selected':''}>${l}</option>`).join('')}<option value="__custom" ${custom?'selected':''}>Custom…</option></select></div>
        <div class="field" id="f-cunit-wrap"><input id="f-cunit" maxlength="20" value="${custom?esc(unit):''}" placeholder="e.g. brushes, glasses, chapters" aria-label="Custom unit" autocomplete="off">
          <span class="hint">You can name each bubble, such as Morning and Night.</span></div>
        <div class="bubs">${[0,1,2].map(bubble).join('')}</div>
      </div>
      ${switchRow('f-ex', t.oneOf==='exercise', 'Counts as exercise', 'One exercise a day counts toward your medals. Extra ones still earn XP.')}
      ${switchRow('f-log', t.log, 'Log how much you did', '', 'f-log-hint')}
      <div id="f-log-unit-wrap"><div class="field"><label for="f-lunit">Log it in</label><select id="f-lunit">${UNIT_PRESETS.map(([v,l])=>`<option value="${v}" ${v===(t.logUnit||'miles')?'selected':''}>${l}</option>`).join('')}<option value="__custom" ${customLog?'selected':''}>Custom…</option></select></div>
        <div class="field" id="f-lcunit-wrap"><input id="f-lcunit" maxlength="20" value="${customLog?esc(t.logUnit):''}" placeholder="e.g. laps, songs" aria-label="Custom unit" autocomplete="off"></div></div>
      ${switchRow('f-fire', byFire(t), 'Sit by the fire', 'A small campfire on its row starts a timer at the camp.')}
    </div></details>
    ${id ? `<button type="button" class="linkbtn dangerlink" id="f-remove">${removeWord(t)}</button>` : ''}
    <div class="savebar"><p class="hint" id="f-err" role="alert" hidden></p><span class="worthy"><b class="num" id="f-worth"></b></span><button class="btn primary" id="f-save">${id?'Save quest':'Add quest'}</button></div>`, root=>{
    const q = x=>root.querySelector(x);
    // The quest as filled in so far, and what the app says it is worth.
    const unitNow = ()=> q('#f-unit').value==='__custom' ? q('#f-cunit').value.trim().replace(/\s+/g,' ').slice(0,20) : q('#f-unit').value;
    const draft = ()=>({ name:q('#f-tname').value.trim(), type, unit:unitNow(), size: size || undefined, cadence: cadence==='daily' ? undefined : cadence, repeat: cadence==='side' && q('#f-rep').checked || undefined });
    const amounts = ()=>[0,1,2].map(i=>({ amt:parseInt(q('#f-amt'+i).value,10), i })).filter(x=>x.amt>0).sort((a,b)=>a.amt-b.amt);
    let fire = t.fire; q('#f-fire').onchange = ()=>{ fire = q('#f-fire').checked; };   // until someone uses the switch it follows the name
    const worth = ()=>{
      if(typeof fire!=='boolean') q('#f-fire').checked = byFire({ ...draft(), log:type==='once' && q('#f-log').checked, logUnit:q('#f-lunit').value, oneOf:cadence==='daily' && q('#f-ex').checked ? 'exercise' : undefined });
      const d = draft(), timed = type==='tiers' && !!unitMinutes(d.unit, d.name), sz = sizeOf(d), one = cadence==='side' && !d.repeat; let xp = 0;
      [0,1,2].forEach(i=>q('#f-xp'+i).textContent = '');
      if(type==='tiers'){ const A = amounts(); if(A.length) balancedTiers(Object.assign(d, {tiers:A})).forEach(x=>{ q('#f-xp'+x.i).textContent = x.xp; xp = Math.max(xp, x.xp); }); }
      else xp = balanced(d).xp;
      q('#f-size-wrap').hidden = timed;
      q('#f-type-hint').hidden = type==='once'; q('#f-type-hint').textContent = type==='once' ? '' : timed ? `Each amount earns what its time is worth.${effortOf(d.name)>1 ? ' Hard exercise counts for more.' : ''}` : 'More done, more XP. The biggest one is the most it gives in a day.';
      root.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.size===sz));
      q('#f-worth').innerHTML = xp ? `${type==='tiers'?'<small>up to</small> ':''}${xp} <small>XP</small>` : '';
      q('#f-size-note').textContent = (one ? SIDE_HINT : SIZE_HINT)[sz].replace(/\.$/,'');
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
      q('#f-log-hint').textContent = type==='once' ? 'Asks for a number when you tick it, for your Tome of Records.' : 'Asks how much you really did when you tap the top bubble, for your Tome of Records.';
      { const cu = q('#f-unit').value==='__custom'; q('#f-cunit-wrap').hidden = !cu; root.querySelectorAll('.f-tn').forEach(x=>x.hidden=!cu); }
      { const s = state.skills.find(x=>x.id===skill), fresh = skill==='__new'; q('#f-newskill-wrap').hidden = !fresh;
        root.querySelectorAll('[data-skillpick]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.skillpick===skill));
        q('#f-skill').style.cssText = s ? abVar(s.ability) : fresh ? abVar(newAb) : '--abr:217,173,85'; q('#f-skill').classList.toggle('chosen', !!s);
        q('#f-skill>summary').innerHTML = `<span class="sigil ${s||fresh?'':'plus'}">${s ? svg(s.icon) : fresh ? svg(icon) : '?'}</span><b>${s ? esc(s.name) : fresh ? 'New skill' : 'Choose a skill'}</b><span>${s ? ABILITY_NAME[s.ability] : fresh ? ABILITY_NAME[newAb] : 'What it trains'}</span>${svg('right')}`; }
      q('#f-daily').setAttribute('aria-pressed', cadence==='daily');
      q('#f-weekly').setAttribute('aria-pressed', cadence==='weekly');
      q('#f-side').setAttribute('aria-pressed', cadence==='side');
      q('#f-ex-wrap').hidden = cadence!=='daily';
      q('#f-rep-wrap').hidden = cadence!=='side';
      q('#f-pw-wrap').hidden = cadence!=='weekly';
      q('#f-days-wrap').hidden = q('#f-when-wrap').hidden = cadence!=='daily';
      root.querySelectorAll('[data-wd]').forEach(b=>b.setAttribute('aria-pressed', on.has(+b.dataset.wd)));
      q('#f-days-note').textContent = on.size===7 ? 'Every day' : !on.size ? 'Pick at least one' : daysLabel([...on]);
      q('#f-days-hint').hidden = on.size===7 || !on.size;
      root.querySelectorAll('[data-pw]').forEach(b=>b.setAttribute('aria-pressed', +b.dataset.pw===times)); q('#f-pw-note').textContent = 'Roughly how often';
      if(cadence==='side' && type!=='once'){ type='once'; return sync(); }
      q('#f-type-wrap').hidden = cadence==='side';
      q('#f-cad-hint').textContent = cadence==='weekly' ? 'Any day you like. Each time earns a supply and loyalty, up to your goal, but no day medals.' : cadence==='side' ? 'No schedule. It earns XP, but no day medals.' : 'Counts toward your bronze, silver and gold days.';
      q('#f-more-note').textContent = [type==='tiers' && 'Bubbles', cadence==='daily' && q('#f-ex').checked && 'Exercise', q('#f-log').checked && 'Logs'].filter(Boolean).join(' · ');
    };
    q('#f-side').onclick = ()=>{ cadence='side'; sync(); };
    root.querySelectorAll('[data-wd]').forEach(b=>b.onclick = ()=>{ const d = +b.dataset.wd; on.has(d) ? on.delete(d) : on.add(d); sync(); });
    if(id) q('#f-remove').onclick = ()=>removeSheet(id);
    q('#f-daily').onclick = ()=>{ cadence='daily'; sync(); };
    q('#f-weekly').onclick = ()=>{ cadence='weekly'; sync(); };
    q('#f-once').onclick = ()=>{ type='once'; sync(); };
    q('#f-tiers').onclick = ()=>{ type='tiers'; sync(); };
    q('#f-ex').onchange = sync; root.querySelectorAll('[data-pw]').forEach(b=>b.onclick = ()=>{ times = +b.dataset.pw; sync(); });
    root.querySelectorAll('[data-skillpick]').forEach(b=>b.onclick = ()=>{ skill = b.dataset.skillpick; q('#f-err').hidden = true; sync(); if(skill!=='__new') q('#f-skill').open = false; });
    wireAbility(root, ab=>{ newAb = ab; sync(); });
    let touched = !!id; [0,1,2].forEach(i=>q('#f-amt'+i).addEventListener('input', ()=>{ touched = true; }));
    q('#f-unit').onchange = ()=>{ const u = q('#f-unit').value, def = unitMinutes('miles', q('#f-tname').value)===4 && { miles:[10,20,40], km:[15,30,60] }[u] || TIER_AMOUNTS[u]; if(def && !touched) def.forEach((n,i)=>q('#f-amt'+i).value = n); sync(); };
    q('#f-log').onchange = sync; q('#f-lunit').onchange = sync;
    wireIcons(root, i=>{ icon = i; sync(); });
    q('#f-save').onclick = ()=>{
      const err = q('#f-err'), fail = m=>{ err.textContent=m; err.hidden=false; };
      const name = q('#f-tname').value.trim();
      const newName = q('#f-newskill').value.trim();
      if(!name) return fail('Give the quest a name.');
      if(!skill){ q('#f-skill').open = true; q('#f-skill').scrollIntoView({ block:'nearest' }); return fail('Choose the skill it trains.'); }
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
      const when = cadence==='daily' ? q('#f-when').value : '';
      mutate(()=>{
        if(skill==='__new'){ const s = {id:uid('s'), name:newName, icon, ability:newAb, titles:[]}; s.pets = generatePets(s); state.skills.push(s); skill = s.id; companionsToast(s); }
        Object.assign(fields, cadence!=='daily' ? {cadence} : {}, cadence==='weekly' ? {perWeek: times} : {}, cadence==='daily' && q('#f-ex').checked ? {oneOf:'exercise'} : {}, cadence==='daily' && on.size<7 ? {days:WEEK.filter(d=>on.has(d))} : {}, cadence==='side' && q('#f-rep').checked ? {repeat:true} : {}, size ? {size} : {}, when ? {when} : {});
        Object.assign(fields, balanced(Object.assign({name}, fields)));
        if(id && typeof fire==='boolean') t.fire = fire;
        if(id) changeQuest(t, ()=>{ ['xp','unit','tiers','target','cadence','oneOf','perWeek','repeat','log','logUnit','size','days','when'].forEach(k=>delete t[k]); Object.assign(t, {name, skill}, fields); });
        else state.tasks.push(Object.assign({id:uid('t'), name, skill, created: todayKey(), ...isLate(), ...(typeof fire==='boolean' ? {fire} : {})}, fields));
      });
      closeSheet();
    };
    sync();
  });
}
function companionsToast(s){ setTimeout(()=>toast('New companions await', s.pets.map(p=>p.name).join(' \u00b7 '), 'paw'), 400); }
function skillSheet(id){
  const askDeleteSkill = ()=>{ const L = state.tasks.filter(x=>x.skill===id), n = L.length, xp = L.reduce((a,x)=>a+questXP(x.id),0);
    confirmDelete(`Delete ${s.name}?`, `This permanently deletes the skill, its <b>${n} quest${n===1?'':'s'}</b> and <b>all ${fmt(xp)} XP</b> they have earned, along with this skill\u2019s companions and achievements. Your ability and character levels may go down.`, ()=>purgeSkill(id)); };
  const s = id ? state.skills.find(x=>x.id===id) : {name:'', icon:'star', ability:'STR', titles:[]};
  let icon = s.icon, ability = s.ability;
  const [a,b] = s.titles||[];
  openSheet(`<h2>${id?'Edit skill':'New skill'}</h2>
    <div class="field"><input id="f-sname" class="bigname" value="${esc(s.name)}" placeholder="e.g. Cooking" aria-label="Name of the skill" autocomplete="off"></div>
    <div class="field"><label>Ability it builds</label>${abilityPicker(ability)}</div>
    <div class="field"><label>Icon</label>${iconPicker(icon)}</div>
    <details class="unfold"><summary><b>Titles you earn</b><span>${esc([a,b].filter(Boolean).join(', ')) || 'Optional'}</span>${svg('right')}</summary><div class="unfolded subform">
      <div class="field"><label for="f-t5">At skill level 5</label><input id="f-t5" value="${esc(a||'')}" placeholder="e.g. Hearth Cook" autocomplete="off"></div>
      <div class="field"><label for="f-t10">At skill level 10</label><input id="f-t10" value="${esc(b||'')}" placeholder="e.g. Master Chef" autocomplete="off"></div></div></details>
    ${id ? `<button type="button" class="linkbtn dangerlink" id="f-sdel">Delete this skill</button>` : ''}
    <div class="savebar"><p class="hint" id="f-err" role="alert" hidden></p><button class="btn primary" id="f-save">${id?'Save skill':'Add skill'}</button></div>`, root=>{
    wireIcons(root, i=>icon=i); wireAbility(root, x=>ability=x);
    const sdel = root.querySelector('#f-sdel');
    if(sdel) sdel.onclick = ()=>{ askDeleteSkill(); };
    root.querySelector('#f-save').onclick = ()=>{
      const name = root.querySelector('#f-sname').value.trim();
      if(!name){ const e=root.querySelector('#f-err'); e.textContent='Give the skill a name.'; e.hidden=false; return; }
      const titles = [root.querySelector('#f-t5').value.trim(), root.querySelector('#f-t10').value.trim()].filter(Boolean);
      mutate(()=>{
        if(id){ const renamed = name !== s.name; changeSkill(s, ()=>Object.assign(s,{name,icon,ability,titles}));
          if(renamed && Array.isArray(s.pets)) s.pets.forEach((pt,i)=>{ if(pt.auto){ pt.name = petNameFor(pt.sprite, name, i); pt.desc = TIER_TEXT[i](CREATURES[pt.sprite]||'companion', name); } }); }
        else { const ns = {id:uid('s'), name, icon, ability, titles}; ns.pets = generatePets(ns); state.skills.push(ns); companionsToast(ns); } });
      closeSheet();
    };
  });
}
const PET_SOUNDS = ['Moo!','Meow!','Bark!','Caw!','Woof!','Purr\u2026','Quack!','Oink!','Baa!','Neigh!','Hoot!','Ribbit!','Squeak!','Chirp!','Hiss!','Roar!','Cluck!','Honk!','Tweet!','Grr\u2026','Bzzz!','Awoo!','Squawk!','Blub!'];
let calPage = 0;
