/* ============ The top of the Hero tab: your hero in front of the place where the camp is, and the pop-up to change name, portrait and title ============ */
// Your hero and Edit open the creator (41-hero-look). The ring and the name open the pop-up below.
// What you wear, piece by piece. A dark shape is a piece you don't have yet.
function gearStripHTML(){
  const g = readyToForge();
  return `<button class="gearstrip" data-act="relics" aria-label="Relic gear: ${gearCount()} of ${GEAR.length} pieces${g ? '. Something can be forged' : ''}"><span class="label">Relic gear</span><em>${g ? 'Forge' : `${gearCount()} of ${GEAR.length}`}${svg('right')}</em><span class="gearrow6">${GEAR.map(x=>`<span class="${gearLv(x.id) ? '' : 'none'}">${gearArt(x.id, 42.667, gearLv(x.id))}</span>`).join('')}</span></button>`; }
function heroCardHTML(){
  const p = state.profile, ch = R.char, T = titleDefs(R).find(t=>t.ok && t.id===p.title), pet = currentCompanion(), time = Object.values(R.skills).reduce((a,s)=>a+s.minutes,0);
  return `<section class="frame gold profile herocard"><div class="in">
    <div class="herohall">${stopPic(campAt())}${pet ? `<button type="button" class="heropet" id="f-heropet" aria-label="${esc(petTitle(pet))}"></button>` : ''}<button type="button" class="heroyou" id="f-heroyou" data-act="your-look" aria-label="Change your look"></button><button type="button" class="heroedit" data-act="your-look"><span>${svg('quill')}Edit</span></button></div>
    <div class="herotext"><button type="button" class="heroring" data-act="edit-hero" aria-label="Change name, title and portrait">${portraitHTML()}${svg('quill')}</button><div class="heroname" data-act="edit-hero"><h1 class="${/.{19}|\S{10}/.test(p.name) ? 'long' : ''}">${esc(p.name || 'Unnamed Hero')}</h1><b class="herotitle ${T && T.feat ? 'rar'+T.feat.rank : ''}">${esc(currentTitle(R))}</b></div><div class="lvl-shield" aria-label="Level ${ch.level}"><span><span class="l">LEVEL</span><span class="n num">${ch.level}</span></span></div></div>
    <div class="heroxp">${bar('char', ch.into/ch.need*100)}<div class="xp-row num"><span>${fmt(ch.into)} / ${fmt(ch.need)}</span><span>${fmt(ch.need-ch.into)} XP to level ${ch.level+1}</span></div></div>
    ${gearStripHTML()}
    <div class="stats three"><div class="stat"><b class="num">${fmt(ch.total)}</b><span>Total XP</span></div><div class="stat"><b class="num">${fmtMin(time)}</b><span>Trained</span></div><div class="stat"><b class="num">${R.c.bestStreak}</b><span>Best streak</span></div></div>
  </div></section>`; }
// The companion beside you moves, like in the tent. A tap makes it answer.
function mountHeroPet(){ const you = $('#f-heroyou'); if(you) heroPicture(you, 2.6667); const box = $('#f-heropet'), pet = currentCompanion(); if(!box || !pet) return; const live = petPortrait(box, pet, true, 2.6667); box.onclick = ()=>live.react(); }

function titleChipsHTML(){
  const T = titleDefs(R), cur = currentTitle(R), chip = t => `<button type="button" class="tchip got ${t.feat ? 'rar'+t.feat.rank : ''} ${t.name===cur?'sel':''}" aria-pressed="${t.name===cur}" data-act="title" data-id="${t.id}">${esc(t.name)}</button>`, own = T.filter(t=>t.ok && !t.feat), won = T.filter(t=>t.ok && t.feat);
  return `<div class="titlechips">${own.map(chip).join('')}</div>${won.length ? `<label>From feats of strength</label><div class="titlechips">${won.map(chip).join('')}</div>` : ''}<span class="hint">${T.filter(t=>!t.ok && !t.year && (!t.town || townsOpen())).length} more titles to unlock through levels, skills, achievements${townsOpen() ? ', towns' : ''} and feats of strength.</span>`; }
function heroSheet(){
  const keep = root => { const v = root.querySelector('#f-heroname').value.trim().slice(0,40); if(v===state.profile.name) return; state.profile.name = v; save(); render(); };
  openSheet(`<h2>Your hero</h2><div class="herochange"><span id="f-face">${portraitHTML()}</span><div><button type="button" class="btn gold" data-act="your-look">Change look</button><label class="btn" for="f-photo">Use a photo</label><button type="button" class="btn" id="f-nophoto" ${state.profile.portrait ? '' : 'hidden'}>Remove photo</button></div><input type="file" id="f-photo" accept="image/*" hidden></div>
    <div class="field"><label for="f-heroname">Name</label><input id="f-heroname" value="${esc(state.profile.name)}" maxlength="40" placeholder="Your hero’s name" autocomplete="off"></div>
    <div class="field" id="f-titles"><label>Title</label>${titleChipsHTML()}</div><button class="btn primary block" id="f-cancel">Done</button>`, root=>{
    root.querySelector('#f-heroname').addEventListener('change', ()=>keep(root)); root.querySelector('#f-cancel').onclick = ()=>{ keep(root); closeSheet(); };
    root.querySelector('#f-nophoto').onclick = ()=>{ state.profile.portrait = ''; save(); render(); freshHeroSheet(); }; const photo = root.querySelector('#f-photo'); photo.addEventListener('change', ()=>{ if(photo.files[0]) setPortrait(photo.files[0]); photo.value = ''; });   // empty again, or the same photo could not be chosen twice
  }); }
// After a new title or portrait, with the pop-up still open.
function freshHeroSheet(){ const T = $('#sheet #f-titles'), F = $('#sheet #f-face'); if(T) T.innerHTML = '<label>Title</label>'+titleChipsHTML(); if(F){ F.innerHTML = portraitHTML(); $('#sheet #f-nophoto').hidden = !state.profile.portrait; } }
