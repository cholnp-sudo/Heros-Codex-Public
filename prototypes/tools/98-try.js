/* ============ Only for the try-out copy: a sample to look around in, and a bar to switch time and gear ============ */
function tryGear(s, level){ const L = level===2 ? { bramble:3, king:3, yeti:3, dragon:3, golem:3, toad:3 } : level===1 ? { bramble:2, yeti:2, toad:1, golem:1 } : {}; s.gear = { made:[].concat(...Object.entries(L).map(([id,l])=>Array.from({ length:l },(_,i)=>({ id, l:i+1, k:addDays(todayKey(), -9+i), c:0, r:0 })))), away:false }; }
function tryOut(s, t){
  const pets = ['p_ab_STR_15','p_ab_WIS_15','p_selfconcept_15'], wk = Object.keys(s.boss.weeks).sort().pop(); s.pets = {}; pets.forEach(id=>{ s.pets[id] = { date:s.created }; });
  s.profile.pet = pets[0]; s.profile.petSince = s.created; s.travelLog = []; s.boss.want = pets.slice(1); s.boss.party = [{ from:s.created, pets:pets.slice(1) }];
  s.trail.at = 'wood'; s.trail.on = ''; Object.assign(s.boss.weeks[wk], { id:'antler', place:'wood', board:['antler'] });
  s.log[t] = {}; s.tasks.filter(x=>x.type==='daily' || /^q_/.test(x.id)).slice(0, 3).forEach(x=>{ s.log[t][x.id] = x.id==='q_create' ? 60 : x.id==='q_read' ? 30 : 1; });
  s.egg.hatched = addDays(t,-2); s.feats.open.mask = 1; s.camp.pile = 0; s.camp.at = Date.now(); s.trips.out = []; s.tales.now.read = 9; tryGear(s, 1); }
function tryBar(){
  const b = document.createElement('div'); b.id = 'trybar'; b.innerHTML = `<style>#trybar{position:sticky;top:0;z-index:40;display:flex;gap:6px;justify-content:center;padding:6px 8px;background:#1a1311;border-bottom:2px solid #5a3f24}#trybar button{flex:0 1 auto;min-height:40px;padding:0 11px;border:2px solid #6b4c2b;background:#2a1d16;color:#f2cd78;font:600 15px var(--body,sans-serif);white-space:nowrap}#trybar button:active{transform:translateY(2px)}</style><button data-t="time"></button><button data-t="gear"></button><button data-t="hit">Strike</button>`;
  let night = true, gear = 1; const [T,G,S] = b.querySelectorAll('button'), name = ()=>{ T.textContent = night ? 'Evening' : 'Noon'; G.textContent = 'Gear: '+['none','forged','masterwork'][gear]; }; name(); document.body.prepend(b);
  T.onclick = ()=>{ night = !night; window.__when(night ? 20.4 : 13); name(); document.dispatchEvent(new Event('visibilitychange')); R = compute(); render(); Camp.mount(); };
  G.onclick = ()=>{ gear = (gear+1)%3; tryGear(state, gear); name(); R = compute(); render(); Camp.mount(); };
  S.onclick = ()=>{ if(view!=='boss') openBoss(); setTimeout(()=>{ Arena.rest(); Arena.play([{ who:-1, n:42, crit:true },{ who:0, n:35 }]); }, 350); };
}
