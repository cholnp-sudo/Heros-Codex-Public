/* ============ The welcome: four short pages the first time the app is opened, and after a reset ============ */
// A name, a look (the creator of 41-hero-look; Next keeps the random one), a companion, the first quests. Nothing is saved before the last button, so closing the app halfway starts over. After a reset it begins with what you had, and the last page lists your own quests: what you leave out is retired. Closed halfway then, everything stays as it was.
const WELCOME_IDEAS = [['exercise','Go for a walk'],['health','Drink enough water'],['intellect','Read'],['pliability','Stretch'],['selfconcept','Journal or reflect'],['hygiene','Tidy up for 10 minutes'],['connection','Check in with someone'],['creativity','Creative practice']];   // all from IDEAS, one for each skill
const welcomeQuests = () => WELCOME_IDEAS.map(([id,name])=>{ const s = state.skills.find(x=>x.id===id), x = s && IDEAS[id].daily.find(q=>q[0]===name); return x && { s, t:ideaQuest(id, 'daily', x) }; }).filter(Boolean);
function welcomeSheet(){
  const own = state.tasks.filter(t=>!t.deleted && !t.retired), L = own.length ? own.map(t=>({ s:skillById(t.skill), t })) : welcomeQuests(), picked = new Set(own.keys());
  let page = 0, pet = STARTERS.some(x=>x[0]===state.profile.starter) ? state.profile.starter : 'p_cat', name = state.profile.name || '', land = ''; const sprite = () => STARTERS.find(x=>x[0]===pet)[1];
  const P = [
    { kick:'Hero’s Codex', title:'A new story begins', html:()=>`<p>Do good things in real life. Your hero and your camp grow with you.</p>
      <div class="field"><label for="f-wname">Name your hero</label><input id="f-wname" class="bigname" placeholder="Your name" maxlength="40" value="${esc(name)}" autocomplete="off"></div>`, next:'Next' },
    { look:true, html:()=>creatorHTML(`<img class="stoppic" alt="" src="${land = land || Camp.view('wood', 268, 17.4, new Date().getMonth()).toDataURL()}">`, 'Choose a look'), next:'Next' },
    { kick:'Hero’s Codex', title:'Choose a companion', html:()=>`<div class="starters">${STARTERS.map(([id,sp,n])=>`<button type="button" class="starter ${id===pet?'sel':''}" data-starter="${id}" aria-pressed="${id===pet}">${sprSVG(sp,{width:96})}<span>${n}</span></button>`).join('')}</div><p>Many more will find you on the way. One of them is still in that egg.</p>`, next:'Next' },
    { kick:'Hero’s Codex', title:own.length ? 'Your quests' : 'Your first quests', html:()=>`<p>${own.length ? 'What you leave out waits under Retired quests on the Hero tab.' : 'Pick two or three for every day. You can change them later.'}</p><div class="firstquests">${L.map(({s,t},i)=>`<button type="button" data-first="${i}" style="${abVar(s.ability)}" aria-pressed="${picked.has(i)}"><span class="sigil">${svg(s.icon)}</span><b>${esc(t.name)}</b></button>`).join('')}</div>`, next:'Begin' },
  ];
  const begin = ()=>{
    state.met = 1; state.hero.set = state.guide.calm = todayKey(); state.profile.name = name.trim().slice(0,40); state.profile.starter = pet; setCompanion(pet);
    if(own.length) own.forEach((t,i)=>{ if(!picked.has(i)) retireQuest(t); }); else [...picked].sort((a,b)=>a-b).forEach(i=>state.tasks.push(Object.assign({ id:uid('t'), created:todayKey() }, L[i].t)));
    save(); R = compute(); dataDirty = false; closeSheet(); render(); window.scrollTo(0,0); sfx('level'); };
  openSheet(`<canvas class="welcomeland" id="f-land" aria-hidden="true"></canvas><div class="welcomepage" id="f-page"></div>
    <div class="savebar"><button type="button" class="btn" id="f-prev" aria-label="Back">${svg('left')}</button>${luckyBtn()}<button class="btn primary" id="f-next"></button><span class="guidepips" id="f-pips" role="img"></span></div>`, root=>{
    root.classList.add('welcome'); const q = x=>root.querySelector(x), scene = welcomeScene(q('#f-land'), ()=>page>1 ? sprite() : '');
    const label = ()=>{ q('#f-next').textContent = page<P.length-1 ? P[page].next : picked.size ? `Begin with ${picked.size} quest${picked.size===1?'':'s'}` : 'Begin'; };
    const draw = ()=>{
      const p = P[page]; q('#f-page').innerHTML = p.look ? p.html() : `<div class="label" style="color:var(--gold)">${p.kick}</div><h2>${p.title}</h2>${p.html()}`;
      root.classList.toggle('creator', !!p.look); q('#f-page').classList.toggle('look', !!p.look); q('#f-land').hidden = !!p.look; q('#f-lucky').hidden = !p.look; if(p.look) q('#f-lucky').onclick = creator(root, { keep(){} }).lucky; q('#f-page').classList.remove('in'); void root.offsetWidth; q('#f-page').classList.add('in');
      q('#f-prev').hidden = !page; q('#f-pips').innerHTML = P.map((_,i)=>`<i class="${i<page?'on':i===page?'now':''}"></i>`).join(''); q('#f-pips').setAttribute('aria-label', `Page ${page+1} of ${P.length}`); label(); root.scrollTop = 0;
      const inp = q('#f-wname'); if(inp){ inp.oninput = ()=>{ name = inp.value; }; inp.onkeydown = e=>{ if(e.key==='Enter'){ inp.blur(); go(1); } }; }
      root.querySelectorAll('[data-starter]').forEach(b=>b.onclick = ()=>{ pet = b.dataset.starter; sfx('tap'); scene.enter(); root.querySelectorAll('[data-starter]').forEach(x=>{ const on = x.dataset.starter===pet; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); }); });
      root.querySelectorAll('[data-first]').forEach(b=>b.onclick = ()=>{ const i = +b.dataset.first; picked.has(i) ? picked.delete(i) : picked.add(i); b.setAttribute('aria-pressed', picked.has(i)); sfx('tap'); label(); }); };
    const go = n => { if(page+n>=P.length) return begin(); page += n; if(page===2 && n>0) scene.enter(); draw(); };
    q('#f-next').onclick = ()=>go(1); q('#f-prev').onclick = ()=>go(-1); draw();
  }, { stay:true });
}
// The camp at sunset with your hero, the tent and the egg. who() says which companion stands there; enter() lets it walk in.
function welcomeScene(cv, who){
  const W = 210, HI = 104, g = cv.getContext('2d'); cv.width = W; cv.height = HI; g.imageSmoothingEnabled = false;
  const land = Camp.view('wood', W, 17.4, new Date().getMonth()), nest = ITEMS({ id:'nest' }).px, egg = eggPixels(0), born = performance.now(), walk = {}; let from = -9, hero = { name:'', pics:[] };
  const petFor = id => walk[id] = walk[id] || { model:id, look:petLook({ sprite:id, starter:true }), maxY:modelPixels(id, petLook({ sprite:id, starter:true }), 0).maxY };
  const draw = t => { const s = (t-born)/1000, id = who(); g.drawImage(land, 0, HI-124); WAR.tentAt(g, 160, HI-16, s);
    const wob = Math.sin(s*9)*(s%4<.5 ? 1 : 0); for(const [x,y,c] of nest){ g.fillStyle = `rgb(${c})`; g.fillRect(118+x, HI-7+y, 1, 1); } for(const [x,y,c] of egg){ g.fillStyle = c; g.fillRect(Math.round(111+x+wob*(17-y)/17), HI-24+y, 1, 1); }
    const you = heroNow('idle', true); if(you!==hero.name) hero = { name:you, pics:[] }; const i = STILL.matches ? 0 : Math.floor(s/2.8%1*MOD_FRAMES); g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(74, HI-7, 28, 3); g.drawImage(hero.pics[i] = hero.pics[i] || heroCanvas(heroDots(state.hero, {}, 'idle', i), [0,0,HERO.N,HERO.N]), 54, HI-67);
    if(id){ const q = STILL.matches ? 1 : Math.min(1, (s-from)/1.3), x = -20+60*q; WAR.walker(g, petFor(id), x, HI-6, s, q<1); } };
  const loop = t => { if(!cv.isConnected) return; if(!cv.hidden) draw(t); nextPicture(loop, 14); }; draw(born); if(!STILL.matches) requestAnimationFrame(loop);
  return { enter(){ from = (performance.now()-born)/1000; if(STILL.matches) draw(performance.now()); } };
}
