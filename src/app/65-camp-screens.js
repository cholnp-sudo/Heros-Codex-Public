function daySheet(k){
  const d = R.days[k] || {earned:0, possible:0, xp:0, ratio:0, medal:'', items:{}};
  const done = state.tasks.filter(t=>((d.items[t.id]||{}).val||0) > 0);
  const kind = t => isSide(t) ? 'Side' : isWeekly(t) ? 'Weekly' : 'Daily';
  const conds = (state.conditions[k]||[]).map(id=>state.conditionDefs.find(c=>c.id===id)).filter(Boolean);
  const achs = R.defs.filter(x=>R.ach[x.id]===k), pets = petDefs().filter(x=>R.pets[x.id]===k && !x.starter);
  openSheet(`<div class="label" style="color:var(--gold)">${k===R.today ? 'Today' : 'Looking back'}</div><h2>${esc(niceDate(k))}</h2>
    <div class="stats">
      <div class="stat"><b class="num">${d.medal ? d.medal[0].toUpperCase()+d.medal.slice(1) : '\u2013'}</b><span>Day medal</span></div>
      <div class="stat"><b class="num">${d.possible ? Math.round(d.ratio*100)+'%' : '\u2013'}</b><span>Of the day’s goal</span></div>
      <div class="stat"><b class="num">${fmt(d.xp)}</b><span>XP earned</span></div>
      <div class="stat"><b class="num">${done.length}</b><span>Quests done</span></div>
    </div>
    ${done.length ? `<div class="list">${done.map(t=>{ const it = d.items[t.id]; return `<div><span>${esc(t.name)}<br><span class="muted" style="font-size:13px">${kind(t)} \u00b7 ${esc(skillById(t.skill).name)}${t.type==='tiers' ? ' \u00b7 '+esc(tierLabel(t, it.val)) : ''}</span></span><b class="num" style="color:var(--gold)">+${fmt(it.xp)}</b></div>`; }).join('')}</div>` : `<p class="hint" style="margin:0">${awayAt(k) ? 'Time away.' : d.rest ? 'A rest day. No daily quests were due.' : 'No quests were completed this day.'}</p>`}
    ${d.shielded ? `<div class="shieldbar">${svg('shield')}<span>A shield protected your streaks.</span></div>` : ''}
    ${conds.length ? `<div class="field"><label>Conditions</label><div class="condchips">${conds.map(c=>`<span class="cond ${c.kind}">${svg(c.icon)}${esc(c.name)}</span>`).join('')}</div></div>` : ''}
    ${achs.length ? `<div class="field"><label>Achievements earned</label><div class="condchips">${achs.map(a=>`<span class="cond good">${svg(a.icon)}${esc(a.name)}</span>`).join('')}</div></div>` : ''}
    ${pets.length ? `<div class="field"><label>Companions found</label><div class="condchips">${pets.map(x=>`<span class="cond good">${svg('paw')}${esc(petTitle(x))}</span>`).join('')}</div></div>` : ''}
    ${(state.journal||{})[k] ? `<div class="field"><label>Journal</label><p class="jentry">${esc(state.journal[k])}</p></div>` : ''}
    ${(state.petPets||{})[k] ? `<p class="hint" style="margin:0">You petted your companion (+1 XP).</p>` : ''}
    <button class="btn primary block" data-act="goday" data-id="${k}">Open this day on the Quests tab</button>
    <button class="btn block" id="f-cancel">Close</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; });
}
function loyaltyHTML(p){
  const pts = R.loyalty[p.id] || 0; let name = 'New companion', from = 0, next = LOYALTY[0];
  for(let i=0;i<LOYALTY.length;i++) if(pts >= LOYALTY[i][0]){ name = LOYALTY[i][1]; from = LOYALTY[i][0]; next = LOYALTY[i+1] || null; }
  const pct = next ? (pts-from)/(next[0]-from)*100 : 100;
  return `<div class="loyal"><div class="loyaltop"><span class="label">Loyalty</span><b>${name}</b></div>${bar('loy-'+p.id, pct, 'goldfill')}
    <span class="hint">${pts} point${pts===1?'':'s'} \u00b7 ${next ? `${next[0]-pts} more to ${next[1]}` : 'As close as companions get'}</span></div>`;
}
let campTab = 'build';   // the half you looked at last
function campSheet(go){
  const n = Math.max(0, embers()), pile = campSync(), C = R.camp, hrs = fireHours(), done = state.camp.built.length, news = campSigns().length || trailNews(); if(go) campTab = 'build';
  openSheet(`<h2>Your camp</h2>
    <div class="emberhead"><i class="ember"></i><b class="num">${fmt(n)}</b><span>embers</span>${pile ? `<button class="btn primary" id="f-gather">Gather ${fmt(pile)}</button>` : ''}</div>
    ${stepsHTML('camp')}
    <div class="field"><div class="lrow"><span class="label">Fire heat</span><b class="num">${C.lit ? `${rateText()} an hour` : 'Not lit yet'}</b></div>${bar('heat', C.lit ? C.heat*100 : 0, 'goldfill')}</div>
    <button class="btn block" id="f-sitby">${svg('campfire')}Sit by the fire</button>
    <div class="segs"><button type="button" data-camptab="build">${svg('home')}Build</button><button type="button" data-camptab="places">${svg('globe')}Places${news ? '<i class="newdot"><span>Something new</span></i>' : ''}</button></div>
    <div data-half="build" class="subform"><div class="camplist">${treeRow()}${CAMP.map(b=>{ const l = campLv(b.id), c = b.cost[l], ok = c && c<=n;
      return `<div class="camprow ${l?'own':''}" data-row="${b.id}"><div class="sigil">${svg(b.icon)}</div><div class="cm"><b>${b.name}</b><span class="lvpips" role="img" aria-label="Level ${l} of ${b.cost.length}">${b.cost.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>
        <p>${b.eff(c ? l+1 : l)}</p>${c && !ok ? bar('cb-'+b.id, n/c*100, 'goldfill') : ''}</div>
        ${c ? `<button class="btn ${ok?'gold':''}" data-act="build" data-id="${b.id}" ${ok?'':'disabled'} aria-label="${l?'Upgrade':'Build'} ${b.name} for ${c} embers">${l?'Upgrade':'Build'}<small><i class="ember"></i>${fmt(c)}</small></button>` : `<span class="maxed">Complete</span>`}</div>`; }).join('')}${shineRow()}${townRow()}</div>
      <p class="hint" style="margin:0;text-align:center">${done===CAMP_TOTAL ? 'Every upgrade is built. What a camp.' : `${done} of ${CAMP_TOTAL} upgrades built.`}</p>
      ${done ? `<details class="unfold"><summary><b>Active bonuses</b>${svg('right')}</summary><ul class="unfolded doesnow">${CAMP.filter(b=>campLv(b.id)).map(b=>`<li>${svg(b.icon)}<span>${b.eff(campLv(b.id))}</span></li>`).join('')}</ul></details>` : ''}</div>
    <div data-half="places">${placesHTML()}${tripsOpen() ? '' : '<p class="hint" style="margin:14px 0 0;text-align:center">Expeditions open when you have a second companion.</p>'}</div>
    ${how(`${C.lit ? '' : 'Finish any quest to light the fire. '}Quests earn embers, and bigger ones earn more: about 90 to 150 a day for all of them, before bonuses.`, `The fire makes embers too, for ${hrs} hours. Then it waits for you to gather them. The more of the day you do, the hotter it burns, today and tomorrow.`, { guide:'embers' })}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-sitby').onclick = ()=>sitSheet(); const g = root.querySelector('#f-gather'); if(g) g.onclick = ()=>{ closeSheet(); gather(); };
    const show = ()=>{ root.querySelectorAll('[data-camptab]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.camptab===campTab)); root.querySelectorAll('[data-half]').forEach(x=>x.hidden = x.dataset.half!==campTab); }; show();
    root.querySelectorAll('[data-camptab]').forEach(b=>b.onclick = ()=>{ campTab = b.dataset.camptab; show(); });
    const row = go && root.querySelector(`[data-row=${go}]`); if(row){ row.classList.add('here'); row.scrollIntoView({ block:'center' }); } });
}
function eggSheet(){
  const E = R.egg; if(E.hatched) return petSheet(E.id);
  const left = EGG_DAYS - E.warm, mood = ['It is still and cool.','A faint warmth inside.','Something shifted.','You can hear scratching.','It could hatch any moment.'][E.warm];
  openSheet(`<div class="label" style="color:var(--gold)">By the campfire</div><h2>${E.id==='p_egg' ? 'A mysterious egg' : 'An egg from the trail'}</h2>
    <div class="eggbig">${eggArt(112, E.warm)}</div>
    <div class="eggsteps" role="img" aria-label="${E.warm} of ${EGG_DAYS} warm days">${Array.from({length:EGG_DAYS},(_,i)=>`<span class="${i===E.warm?'now':i<E.warm?'on':''}">${eggArt(28, i)}<b class="num">${i}</b></span>`).join('')}<span class="last">${svg('paw')}<b>Hatches</b></span></div>
    <p style="margin:0;text-align:center"><b class="num" style="color:var(--gold)">${E.warm} of ${EGG_DAYS} warm days</b></p>
    <p style="margin:0;text-align:center"><b>${mood}</b> ${left} more warm day${left===1?'':'s'} to go.</p>
    <p class="hint" style="margin:0;text-align:center">${E.today ? 'Today is already warm.' : 'Finish any quest to keep it warm today.'}</p>
    ${how('A day is warm once you finish at least one quest. They don’t have to be in a row.', { guide:'egg' })}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; });
}
const SHIELD_PX = ['.ooooooooo.','ogggggggggo','ogrrrgrrrgo','ogrrrgrrrgo','ogggggggggo','ogrrrgrrrgo','ogrrrgrrrgo','.ogrrgrrgo.','.oggrgrggo.','..oggggg o.'.replace(' ',''),'...ogggo...','....ooo....'];
function shieldPixels(){ const px = [], boss = ['.o.','ohm','.m.'], T = { o:.8, h:.99, m:.5 }; SHIELD_PX.forEach((r,y)=>[...r].forEach((ch,x)=>{ if(ch==='.') return; const b = (boss[y-3]||'')[x-4]; px.push([x, y, ch==='o' ? '#100a08' : T[b] ? BUILD.ink('white', T[b], 3, 0) : ch==='g' ? BUILD.ink('gold', y===1 ? .97-x*.03 : x<2 ? .86 : x>8 ? .36 : x===5 ? .74-y*.02 : .8-x*.05-y*.012, 3, 0) : BUILD.ink('red', .92-x*.05-y*.035-(SHIELD_PX[y-1][x]==='g' ? .18 : 0), 3, 0)]); })); return px; }
function shieldArtPx(width, off){ return `<svg width="${width}" height="${Math.round(width*12/11)}" viewBox="0 0 11 12" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(off ? shieldPixels().map(([x,y,c])=>[x,y,c==='#100a08'?c:'#2c2522']) : shieldPixels())}</svg>`; }
function shieldSheet(){
  const H = RULES.shields, S = R.shield, full = S.n >= S.max, last = S.used.slice(-5).reverse();
  openSheet(`<div class="label" style="color:var(--gold)">By the campfire</div><h2>Streak shields</h2>
    <div class="eggbig" style="display:flex;justify-content:center;align-items:center;gap:${S.max>2?10:18}px;width:100%;height:120px">${Array.from({length:S.max},(_,i)=>shieldArtPx(S.max>2?62:77, i>=S.n)).join('')}</div>
    <p style="margin:0;text-align:center"><b>${S.n ? `You have ${S.n} shield${S.n===1?'':'s'}.` : 'No shields right now.'}</b> ${full ? 'That’s the most you can carry.' : `${S.every-S.pts} more medal day${S.every-S.pts===1?'':'s'} for the next one.`}</p>
    ${full ? '' : `<div class="eggpips" role="img" aria-label="${S.pts} of ${S.every} medal days">${Array.from({length:S.every},(_,i)=>`<i class="${i<S.pts?'on':''}"></i>`).join('')}</div>`}

    ${last.length ? `<div class="field"><label>Shields used</label><div class="list">${last.map(u=>`<div><span>${esc(niceDate(u.k))}</span><span class="muted" style="font-size:13px;text-align:right">${esc(u.saved.map(x=>x[0]).join(', '))}</span></div>`).join('')}</div></div>` : ''}
    ${how(`If you miss a quest with a streak of ${H.guard} days or more, a shield is used by itself at the end of the day. It protects all your streaks that day. They don’t grow, but they don’t end.`, `Every ${S.every} days with a bronze, silver or gold medal earn a new shield.`, { guide:'shields' })}
    <button class="btn gold block" data-act="away">Planned time away</button>
    <button class="btn block" id="f-cancel">Close</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; });
}
// The first time the app is opened after a shield was used, say what it saved.
function shieldNews(){
  if(DEMO || $('#sheet') || celebOpen) return;
  const news = R.shield.used.filter(u=>u.k > (state.shields.seen||'')); if(!news.length) return;
  const u = news[news.length-1], n = R.shield.n;
  openSheet(`<div class="label" style="color:var(--gold)">${news.length>1 ? `${news.length} shields used` : 'Shield used'}</div><h2>Your streaks are safe</h2>
    <div class="eggbig" style="height:120px">${shieldArtPx(88)}</div>
    <div class="list">${u.saved.map(([name,d])=>`<div><span>${esc(name)}</span><span class="streak hot">${svg('flame')}<b class="num">${d}-day</b></span></div>`).join('')}</div>
    <p style="margin:0">A shield held your streaks on <b>${esc(niceDate(u.k))}</b>. ${n ? `You have ${n} left.` : 'You have none left, but medal days earn more.'}${u.e ? ` Your Runestone Shield also earned ${u.e} embers.` : ''}</p>
    <p class="hint" style="margin:0">Did it but forgot to check it off? Fill in that day and you get the shield back.</p>
    <button class="btn primary block" id="f-cancel">Carry on</button>
    <button class="btn block" data-act="goday" data-id="${u.k}">Fill in that day</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; });
  state.shields.seen = u.k; save();
}
// Shown once after older quests were converted to automatic XP.
function balanceNews(){
  const news = (state.balance||{}).news; if(!news) return;
  openSheet(`<div class="label" style="color:var(--gold)">New</div><h2>XP is now set for you</h2>
    <p style="margin:0">The app works out what each quest is worth from what it is and how long it takes. Everything you earned before today stays the same.</p>
    <div class="list">${news.map(([n,a,b,up])=>`<div><span>${esc(n)}</span><b class="num" style="color:var(--gold)">${up?'up to ':''}${a} → ${b} XP</b></div>`).join('')}</div>
    <p class="hint" style="margin:0">If one looks wrong, edit the quest and pick Quick, Medium or Big.</p>
    <button class="btn primary block" id="f-cancel">Got it</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; });
  delete state.balance.news; save();
}
function petSheet(id){
  const p = petDefs().find(x=>x.id===id); if(!p) return;
  const got = R.pets[p.id], isComp = state.profile.pet===p.id;
  openSheet(`<div class="label" style="color:var(--gold)">${got ? (p.rare?'Shiny companion, found by luck':'Companion') : 'Not yet found'}</div><h2>${got ? esc(petTitle(p)) : '???'}</h2>
    ${got ? `<button type="button" class="petbig petpet ${p.form}" id="f-petpet" aria-label="${esc(petTitle(p))}" style="align-self:center">${petArt(p, 200)}</button>` : `<div class="petbig ${p.form}" style="align-self:center">${petArt(p, 200, true)}</div>`}
    ${got ? `<p style="margin:0">${esc(p.desc)}</p><p class="hint" style="margin:0">${esc(petOrigin(p))} · found ${esc(niceDate(got))}</p>${figureButton(p)}` : `<p class="hint" style="margin:0">How to find it: ${esc(p.how)}.</p>`}
    ${got ? loyaltyHTML(p) + allyHTML(p) + shineHTML(p) : ''}
    ${tripFor(p.id) ? `<p class="hint" style="margin:0">${tripLeft(tripFor(p.id)) ? `Out at the ${tripById(tripFor(p.id).trip).name}, home in ${leftText(tripLeft(tripFor(p.id)))}.` : 'Back from a trip. Welcome them home from the Quests page.'}</p>` : ''}
    ${got && p.starter ? `<div class="field"><label>Color</label><div class="swatches dots">${STARTER_COLORS.map(([id,label,c])=>`<button type="button" class="swatch ${(state.profile.starterColor||'')===id?'sel':''}" data-color="${id}" aria-pressed="${(state.profile.starterColor||'')===id}" aria-label="${label}"><span style="background:${c ? hslc(c[0],c[1],c[2]) : 'linear-gradient(135deg,'+hslc(...SPR[p.sprite].pal.a)+' 50%,'+hslc(...(SPR[p.sprite].pal.c||SPR[p.sprite].pal.a))+' 50%)'}"></span></button>`).join('')}</div></div>` : ''}
    ${got ? `<div class="field" id="f-namebox" hidden><label for="f-petname">Name your ${esc(p.name)}</label><input id="f-petname" maxlength="20" value="${esc(petNick(p))}" placeholder="e.g. Whiskers" autocomplete="off"></div>
      <div class="btnrow tight"><button class="btn gold" id="f-name">${petNick(p) ? 'Rename' : 'Name'}</button>${petNick(p) ? `<button class="btn" id="f-unname" hidden>Remove name</button>` : ''}${!tripFor(p.id) ? `<button class="btn ${isComp?'':'primary'}" id="f-comp">${isComp ? 'Stop traveling' : 'Travel together'}</button>` : ''}</div>` : ''}
    ${got ? how('Your traveling companion rests by the campfire on your Quests page and leads your party against the boss.', `It earns 1, 2 or 3 loyalty points for each bronze, silver or gold day you finish together, and 1 each time you do a weekly quest, up to its goal and up to ${WEEKLY.most} a day in all. More loyalty makes its boss skill stronger.`, { guide:'loyalty' }) : ''}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelectorAll('[data-color]').forEach(btn=>btn.onclick = ()=>{ const v = btn.dataset.color; if(v) state.profile.starterColor = v; else delete state.profile.starterColor; save(); R = compute(); render(); petSheet(p.id); });
    const c = root.querySelector('#f-comp'); if(c) c.onclick = ()=>{ setCompanion(isComp ? '' : p.id); save(); closeSheet(); render(); };
    const nb = root.querySelector('#f-name'), box = root.querySelector('#f-namebox'), inp = root.querySelector('#f-petname');
    const setName = v=>{ state.petNames = state.petNames || {}; v = (v||'').trim().slice(0,20); if(v) state.petNames[p.id] = v; else delete state.petNames[p.id]; save(); render(); petSheet(p.id); };
    if(nb) nb.onclick = ()=>{ if(box.hidden){ box.hidden = false; nb.textContent = 'Save name'; if(c) c.hidden = true; const u = root.querySelector('#f-unname'); if(u) u.hidden = false; inp.focus(); } else setName(inp.value); };
    if(inp) inp.onkeydown = e=>{ if(e.key==='Enter') setName(inp.value); };
    const un = root.querySelector('#f-unname'); if(un) un.onclick = ()=>setName('');
    wireShine(root, p); const pet = root.querySelector('#f-petpet');
    const live = pet && petPortrait(pet, p, !tripFor(p.id));
    if(pet) pet.onclick = e=>{ live.react();
      const b = document.createElement('span'); b.className = 'petbubble'; b.textContent = PET_SOUNDS[Math.floor(Math.random()*PET_SOUNDS.length)];
      pet.appendChild(b); setTimeout(()=>b.remove(), 1100);
      const k = todayKey(); state.petPets = state.petPets || {};
      if(!state.petPets[k]){ mutate(()=>{ state.petPets[k] = true; }, e); }   // 1 XP for the first pet of the day, never more
    };
  });
}
