/* ============ Sparks & sound ============ */
const Fx = (()=>{
  let cv = null, g = null, ps = [], on = false, last = 0;
  function tick(t){
    const real = Math.max(.001,(t-last)/1000), dt = Math.min(.05,real); last = t; g.clearRect(0,0,cv.width,cv.height);
    ps = ps.filter(p=>(p.life -= real)>0);
    for(const p of ps){
      if(p.to){ p.t += real; const k = Math.min(1,p.t/p.dur), e = k*k; p.x = p.x0+(p.to.x-p.x0)*e+Math.sin(k*Math.PI)*p.bow; p.y = p.y0+(p.to.y-p.y0)*e; if(k>=1) p.life = 0; }
      else { p.vy += 620*dt; p.vx *= .985; p.x += p.vx*dt; p.y += p.vy*dt; }
      g.globalAlpha = Math.min(1,p.life*3); g.fillStyle = p.c; const z = p.z; g.fillRect(Math.round(p.x-z/2),Math.round(p.y-z/2),z,z);
    }
    g.globalAlpha = 1;
    if(ps.length) requestAnimationFrame(tick); else { on = false; cv.remove(); }
  }
  function go(){ if(!cv){ cv = document.createElement('canvas'); cv.className = 'fxcv'; cv.setAttribute('aria-hidden','true'); g = cv.getContext('2d'); }
    if(on) return; cv.width = window.innerWidth; cv.height = window.innerHeight; document.body.appendChild(cv); on = true; last = performance.now(); requestAnimationFrame(tick); }
  function burst(x, y, colors, n, power){
    if(STILL.matches) return;
    for(let i=0;i<n;i++){ const a = Math.random()*6.283, v = (power||220)*(.35+Math.random()*.65); ps.push({ x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v-(power||220)*.45, life:.5+Math.random()*.5, z:3+Math.floor(Math.random()*4), c:colors[i%colors.length] }); }
    go();
  }
  function flyTo(x, y, to, colors, n){
    if(STILL.matches || !to) return;
    for(let i=0;i<n;i++) ps.push({ x, y, x0:x, y0:y, to, t:-i*.05, dur:.6, bow:(Math.random()-.5)*90, life:2, z:4, c:colors[i%colors.length] });
    go();
  }
  return { burst, flyTo };
})();
const soundOn = () => !!(state.settings && state.settings.sound);
let audio = null;
function soundRoom(){
  if(!audio){ const A = window.AudioContext || window.webkitAudioContext; if(!A) return null; if(navigator.audioSession) navigator.audioSession.type = 'ambient'; audio = new A(); }   // ambient: respects the silent switch and leaves music playing
  if(audio.state!=='running') audio.resume(); return audio; }
// The phone keeps its sound system awake for as long as we do, even in silence. So it goes to sleep a while after the last sound, and wakes with the next.
let sleepTimer = 0;
function quietSoon(ms = 20000){ clearTimeout(sleepTimer); sleepTimer = setTimeout(()=>{ if(audio && audio.state==='running' && !Hearth.playing() && !filming()) audio.suspend().catch(()=>{}); }, ms); }
function sfx(name){
  if(!soundOn()) return;
  try{
    if(!soundRoom()) return;
    const TUNES = { rest:[[392,0,.9],[587,.35,.9],[784,.7,1.6]], tap:[[587,0,.05],[784,.04,.07]], check:[[660,0,.09],[990,.07,.14]], undo:[[330,0,.1]], medal:[[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.35]], level:[[392,0,.14],[523,.12,.14],[659,.24,.14],[784,.36,.14],[1047,.48,.5],[784,.48,.5]], wait:[[196,0,.25],[208,.3,.25],[220,.6,.25],[233,.9,.25]], thump:[[98,0,.1],[58,.03,.22]], rattle:[0,.16,.32,.48,.62,.74,.86,.96,1.06,1.14,1.22].map((t,i)=>[150+i*22,t,.03]), treasure:[[523,0,.1],[659,.07,.1],[784,.14,.1],[1047,.21,.6],[1319,.33,.6],[1568,.45,.8],[784,.21,.7]], reveal:[[784,0,.1],[988,.08,.1],[1175,.16,.1],[1568,.24,.5],[1175,.24,.5]] };
    for(const [f,at,len] of TUNES[name]||[]){ const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime+at+.01; o.type = 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(.16,t+.012); v.gain.exponentialRampToValueAtTime(.001,t+len+.12); o.connect(v).connect(audio.destination); o.start(t); o.stop(t+len+.15); }
    quietSoon();
  }catch(e){}
}
const GOLD_SPARKS = ['#f2cd78','#ffe9a0','#d9ad55'];
// Feedback for finishing a quest: sparks from the gem, embers into the fire, a hop from your companion.
let justDone = '';
function winPoint(b, e){ const r = b.getBoundingClientRect(); return e && e.clientX ? { x:e.clientX, y:e.clientY } : { x:r.left+r.width/2, y:r.top+r.height/2 }; }
function questWin(pt, id){ const t = state.tasks.find(x=>x.id===id), c = `rgb(${AB_RGB[abilityOf(t && t.skill)]})`; Fx.burst(pt.x, pt.y, [c,c,'#ffe9a0'], 16); Fx.flyTo(pt.x, pt.y, Camp.firePoint(), ['#f7a531','#ffe9a0'], 6); Camp.cheer(); sfx('check'); }

/* ============ Celebrations ============ */
function snapshot(){ return { weekly:R.weekly, lvl:R.char.level, skills:Object.fromEntries(Object.entries(R.skills).map(([k,v])=>[k,v.level])), ach:new Set(Object.keys(R.ach)), pets:new Set(Object.keys(R.pets)), medal:(R.days[R.today]||{}).medal||'', shields:R.shield.n, vows:R.vows, sky:{ lit:R.sky.lit, done:R.sky.done }, boss:{ k:R.boss.wk, dmg:R.boss.dmg, dead:R.boss.dead, help:R.boss.help, crit:R.boss.crit }, titles:new Set(titleDefs(R).filter(t=>t.ok).map(t=>t.id)) }; }
function celebrate(before){
  const after = snapshot(), T = titleDefs(R);
  if(!before.boss.dead && after.boss.k===before.boss.k && after.boss.dmg>before.boss.dmg && view==='today'){   // your hit first, then the companion's
    const all = after.boss.dmg-before.boss.dmg, help = after.boss.dead ? 0 : Math.max(0, Math.min(all-1, after.boss.help-before.boss.help));
    Camp.hit(all-help, after.boss.crit>before.boss.crit); if(help) Camp.strike(allyKind(state.profile.pet||''), help); }
  if(after.vows > before.vows) toast('Oath kept', `You kept your word. +${vowPay(R.today)} embers.`, 'quill');
  const newTitles = T.filter(t=>t.ok && !before.titles.has(t.id));
  const improved = state.skills.filter(s=>(after.skills[s.id]||1) > (before.skills[s.id]||1));
  if(after.lvl > before.lvl) showCelebration({ kind:'level', kicker:'Level up', art:shieldArt(after.lvl), what:`You reached level ${after.lvl}`, more:improved.map(s=>`${s.name} is now level ${after.skills[s.id]}`), titles:newTitles.map(t=>t.name) });
  else if(improved.length){ const s = improved[0]; showCelebration({ kind:'level', kicker:'Skill up', art:shieldArt(after.skills[s.id]), what:`${s.name} is now level ${after.skills[s.id]}`, more:improved.slice(1).map(x=>`${x.name} is now level ${after.skills[x.id]}`), titles:newTitles.map(t=>t.name) }); }
  const newPets = petDefs().filter(p=>R.pets[p.id] && !before.pets.has(p.id));
  for(const p of newPets) showCelebration({ kind:'pet', kicker:p.group==='egg' ? 'The egg is hatching' : p.rare ? 'Something is shimmering' : 'Someone is at the edge of camp', opened:p.rare ? 'A shiny companion!' : p.form==='legend' ? 'A legendary companion!' : 'New companion', pet:p, what:p.name });
  const order = {'':0,bronze:1,silver:2,gold:3};
  if(order[after.medal] > order[before.medal]){
    if(after.medal==='gold') afterCeleb.push(()=>{ if(view==='today') Camp.cheer(true); });   // seen once the pop-up is closed
    if(after.medal==='gold') showCelebration({ kind:'gold', kicker:'Gold day', art:`<div class="coin gold xl">${svg('crown')}</div>`, what:'A day worthy of legend', more:['The campfire is roaring.'] });
    else medalDrop(after.medal);
  }
  if(after.shields > before.shields) toast('Streak shield earned', `You now have ${after.shields}. It guards your streaks by itself.`, 'shield');
  for(const d of R.defs) if(R.ach[d.id] && !before.ach.has(d.id)) toast('Achievement', d.name, d.icon);
  weeklyCheer(before); skyCheer(before.sky);
  if(!claimRoad() && !claimBoss() && !claimTrail()){ bossNews(); claimFeats(); }
  claimFests(); claimYear();
}
const shieldArt = n => `<div class="lvl-shield xl"><span class="n num">${n}</span></div>`;
function medalDrop(m){
  document.querySelectorAll('.medaldrop').forEach(x=>x.remove());
  if(celebOpen){ afterCeleb.push(()=>medalDrop(m)); return; }
  const el = document.createElement('div'); el.className = 'medaldrop'; el.setAttribute('role','status');
  el.innerHTML = `<div class="coin ${m} xl">${svg('shield')}</div><b>${m==='silver'?'Silver':'Bronze'} day</b>`;
  document.body.appendChild(el); sfx('medal'); setTimeout(()=>Fx.burst(window.innerWidth/2, window.innerHeight*.24+52, m==='silver' ? ['#f2f5f7','#c6ccd2','#ffffff'] : ['#e3a273','#c47b45','#ffd9b0'], 26, 300), 260);
  setTimeout(()=>el.remove(), 2150);
}
// Big moments wait their turn: one at a time, each closed with a tap.
const celebQueue = [], afterCeleb = []; let celebOpen = false;   // small notices wait until the big moments are over
function showCelebration(o){ celebQueue.push(o); if(!celebOpen) nextCelebration(); }
function nextCelebration(){
  const o = celebQueue.shift(); if(!o){ celebOpen = false; rowsRest(); afterCeleb.splice(0).forEach((f,i)=>setTimeout(f, i*350)); return; } celebOpen = true;
  const el = document.createElement('div'), born = performance.now(), mid = ()=>{ const r = el.querySelector('.stage').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; };
  el.className = 'celebrate k-'+o.kind; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label', o.opened || o.kicker); el.tabIndex = -1; holdPage(el);
  const p = o.pet, titles = o.titles && o.titles.length ? `<div class="chip gold"><span class="dot"></span>New title: ${esc(o.titles.join(', '))}</div>` : '';
  el.innerHTML = `${p ? '<div class="flash"></div>' : ''}<div class="box"><div class="kicker">${esc(o.kicker)}</div>
    <div class="stage"><div class="rays"></div>${p ? `<div class="petbig egg" style="grid-area:1/1">${p.group==='egg' ? eggArt(120, 4, p.sprite, (R.eggs.find(x=>x.id===p.id)||{}).kind) : petArt(p, 200, true)}</div><div class="petbig real ${p.form}" style="grid-area:1/1;z-index:1">${petArt(p, 200)}</div>` : `<div class="art">${o.art}</div>`}</div>
    <div class="tail"><div class="what">${esc(o.what)}</div>${p ? `<p class="petdesc">${esc(p.desc)}</p>` : ''}${(o.more||[]).map(x=>`<div class="more">${esc(x)}</div>`).join('')}${titles}<div class="tap">Tap to continue</div></div></div>`;
  let open = !p, timer = 0;
  const reveal = ()=>{ if(open) return; open = true; clearTimeout(timer); el.classList.add('open'); el.querySelector('.kicker').textContent = o.opened; sfx('reveal'); const [x,y] = mid(); Fx.burst(x, y, p.rare ? ['#fff6b0','#a0d2ff','#ffffff'] : p.form==='legend' ? GOLD_SPARKS : ['#9fb4ff','#ffe9a0','#ffffff'], 46, 420); };
  const close = ()=>{ if(!open) return reveal(); if(performance.now()-born < 400) return; el.remove(); nextCelebration(); };   // ignore a tap meant for the quest underneath
  el.addEventListener('click', close);
  el.addEventListener('keydown', e=>{ if(['Enter','Escape',' '].includes(e.key)){ e.preventDefault(); close(); } });
  document.body.appendChild(el); el.focus({preventScroll:true}); if(o.run) o.run(el);
  if(p){ if(STILL.matches) reveal(); else { sfx('wait'); timer = setTimeout(reveal, 1250); } }
  else if(o.kind==='trail') sfx('medal');
  else { sfx(o.kind==='gold' ? 'medal' : 'level'); setTimeout(()=>{ if(el.isConnected){ const [x,y] = mid(); Fx.burst(x, y, GOLD_SPARKS, 40, 400); } }, 180); }
}
function toast(head, text, icon, undo){   // undo: what its button does. It then stays a little longer
  if(celebOpen){ afterCeleb.push(()=>toast(head, text, icon, undo)); return; }
  const el = document.createElement('div'); el.className='toast';
  el.innerHTML = `<div class="badge">${svg(icon||'star')}</div><div><b>${esc(head)}</b><span>${esc(text)}</span></div>${undo ? '<button type="button" class="linkbtn">Undo</button>' : ''}`;
  if(undo){ el.setAttribute('role','status'); el.querySelector('button').onclick = ()=>{ el.remove(); undo(); }; }
  $('#toasts').appendChild(el);
  setTimeout(()=>{ el.style.transition='opacity .4s'; el.style.opacity='0'; setTimeout(()=>el.remove(),400); }, undo ? 6000 : 3200);
}
function floatXP(x, y, n){
  if(!n) return;
  const el = document.createElement('div'); el.className='floatxp num';
  el.textContent = (n>0?'+':'−') + Math.abs(n) + ' XP'; el.style.left = x+'px'; el.style.top = (y-20)+'px';
  if(n<0) el.style.color = 'var(--muted)';
  document.body.appendChild(el); setTimeout(()=>el.remove(), 1200);
}

