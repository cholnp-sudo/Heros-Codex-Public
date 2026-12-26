/* ============ Mutations ============ */
function mutate(fn, evt){
  const before = snapshot(), xpBefore = R.char.total;
  fn(); save(); R = compute(); dataDirty = false; render();
  if(evt) floatXP(evt.x, evt.y, R.char.total - xpBefore);
  celebrate(before);
}
// Skill shiny: 1 in (1,000 x the skill's daily quests) per quest, so more quests never means better odds.
// Ability shinies: 1 in 1,000 per quest for that ability, only once that level's normal companion is found.
function rollRarePet(task){
  const daily = state.tasks.filter(t=>t.skill===task.skill && !noMedal(t) && !t.deleted && isActive(t, viewDate) && dueOn(t, viewDate)).length;
  const id = `p_${task.skill}_rare`, luck = SHINY_LUCK[campLv('tower')]*(skyOn('fox', R.today) ? 1.25 : 1);
  if(!state.pets[id] && Math.random() < luck*RULES.rarePetChance / Math.max(1, daily)) state.pets[id] = { date: viewDate };
  const ab = abilityOf(task.skill);
  for(const lv of [5,10,15]){ const base = `p_ab_${ab}_${lv}`, sh = base + '_shiny';
    if(R.pets[base] && !state.pets[sh] && Math.random() < luck*RULES.rarePetChance) state.pets[sh] = { date: viewDate }; }
}
function setVal(id, val, fromHealth){
  const k = viewDate; if(!fromHealth){ byHand(id, k); if(keptMin(id, k)) delete state.sit.kept[id]; } const e = state.log[k] = state.log[k] || {};
  if(val>0 && !e[id]){ const t = state.tasks.find(x=>x.id===id); if(t && !(state.rolled||{})[k+'|'+id]) rollRarePet(t); }
  if(!(val>0) && e[id] && k===todayKey()) startToday(state.tasks.find(x=>x.id===id));
  if(!(val>0) && e[id]) (state.rolled = state.rolled || {})[k+'|'+id] = 1;   // ticking it again that day isn't another chance at a shiny
  if(val>0) e[id] = val; else delete e[id];
  if(!Object.keys(e).length) delete state.log[k];
}
function setPortrait(file){
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = ()=>{
    const S = 320, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const ctx = cv.getContext('2d'), m = Math.min(img.width, img.height);
    ctx.drawImage(img, (img.width-m)/2, (img.height-m)/2, m, m, 0, 0, S, S);
    state.profile.portrait = cv.toDataURL('image/jpeg', .85); URL.revokeObjectURL(url); save(); render(); freshHeroSheet();
  };
  img.onerror = ()=>toast('Portrait','That image could not be read. Try a JPG or PNG.','hero');
  img.src = url;
}

