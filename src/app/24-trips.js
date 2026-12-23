/* ============ Expeditions: companions away on trips, and what they bring back ============ */
// Supplies come from medal days (1, 2 or 3). What a trip brings back is settled when it sets off, so reopening the app never rerolls it.
const TRIPS = [
  { id:'woods', name:'Pine Woods', icon:'leaf',     hours:4,  cost:1, embers:9,  find:.10, egg:0 },
  { id:'ruins', name:'Old Ruins',  icon:'home',     hours:12, cost:2, embers:20, find:.22, egg:.04 },
  { id:'peaks', name:'Far Peaks',  icon:'mountain', hours:48, cost:4, embers:46, find:.50, egg:.12 },
];
const MAX_TRAIL_EGGS = 5, tripById = id => TRIPS.find(t=>t.id===id) || TRIPS[0];
// Decorations: where they stand (share of the width, ground line) and their pixels as [x, y, width, height, colour, glows].
const FINDS = (()=>{ const W1 = [124,82,48], W2 = [88,56,34], S1 = [138,138,146], S2 = [98,98,108], RED = [196,58,44], CREAM = [232,220,196], GOLD = [217,173,85], C1 = [110,214,230], C2 = [70,160,200];
  const leaf = [[214,120,50],[196,58,44],[222,176,72],[122,150,66]];
  return [
  { id:'toadstools', name:'Toadstool ring', trip:'woods', at:[.385,83], front:1, px:[[-4,-2,1,2,CREAM],[-5,-4,3,2,RED],[-4,-4,1,1,CREAM],[1,-3,1,3,CREAM],[-1,-6,5,3,RED],[0,-6,1,1,CREAM],[2,-5,1,1,CREAM],[5,-1,1,1,CREAM],[4,-2,3,1,RED]] },
  { id:'birdhouse', name:'Birdhouse', trip:'woods', at:[.1,68], px:[[0,-9,1,9,W2],[-3,-15,7,6,W1],[0,-13,1,2,[30,18,12]],[-1,-10,3,1,W2],[-4,-16,9,1,RED],[-3,-17,7,1,RED],[-2,-18,5,1,RED],[-1,-19,3,1,RED]] },
  { id:'garland', name:'Leaf garland', trip:'woods', at:[.575,66], px:[[-19,-21,1,21,W2],[19,-21,1,21,W2], ...Array.from({length:37},(_,i)=>[i-18, -20+Math.round(5*(1-((i-18)/18)**2)), 1, 1, CREAM]), ...Array.from({length:8},(_,i)=>[i*5-18, -19+Math.round(5*(1-((i*5-18)/18)**2)), 2, 3, leaf[i%4]])] },
  { id:'lantern', name:'Stone lantern', trip:'ruins', at:[.512,75], front:1, px:[[-2,-2,5,2,S2],[-1,-5,3,3,S1],[-3,-6,7,1,S2],[-2,-10,5,4,S1],[-1,-9,3,2,[255,200,97],1],[-3,-11,7,1,S2],[-2,-12,5,1,S2],[0,-13,1,1,S1]] },
  { id:'statue', name:'Fox statue', trip:'ruins', at:[.365,67], px:[[-4,-3,9,3,S2],[-4,-3,3,1,[92,120,70]],[-2,-9,5,6,S1],[3,-7,2,4,S1],[-2,-13,5,4,S1],[-2,-15,1,2,S1],[2,-15,1,2,S1],[-1,-11,1,1,S2],[1,-11,1,1,S2],[2,-9,1,6,S2]] },
  { id:'banner', name:'Forgotten banner', trip:'ruins', at:[.735,67], px:[[0,-28,1,28,W2],[1,-27,7,11,[58,82,142]],[1,-16,2,2,[58,82,142]],[6,-16,2,2,[58,82,142]],[1,-27,7,1,GOLD],[3,-23,3,3,GOLD],[4,-24,1,5,GOLD]] },
  { id:'crystal', name:'Peak crystal', trip:'peaks', at:[.155,83], front:1, px:[[-1,-9,3,9,C1,1],[0,-10,1,1,C1,1],[2,-5,2,5,C2,1],[-3,-4,2,4,C2,1],[-1,-8,1,6,[222,250,255],1]] },
  { id:'cairn', name:'Summit cairn', trip:'peaks', at:[.66,83], front:1, px:[[-4,-2,9,2,S2],[-3,-4,7,2,S1],[-2,-6,5,2,S2],[-1,-8,3,2,S1],[0,-13,1,5,W2],[1,-13,4,3,RED]] },
  { id:'kite', name:'Wind kite', trip:'peaks', at:[.33,24], px:[[0,-5,1,1,RED],[-1,-4,3,1,RED],[-2,-3,5,1,RED],[-3,-2,7,1,GOLD],[-2,-1,5,1,GOLD],[-2,0,5,1,RED],[-1,1,3,1,RED],[-1,2,3,1,GOLD],[0,3,1,1,GOLD],[1,5,1,1,CREAM],[2,7,1,1,RED],[1,9,1,1,CREAM],[0,11,1,1,RED]] },
]; })();
function findArt(f, width){ const X = f.px.map(p=>p[0]), Y = f.px.map(p=>p[1]), x0 = Math.min(...X)-1, y0 = Math.min(...Y)-1, w = Math.max(...f.px.map(p=>p[0]+p[2]))-x0+1, h = Math.max(...f.px.map(p=>p[1]+p[3]))-y0+1, n = Math.max(w,h);
  return `<svg width="${width}" height="${width}" viewBox="${x0-(n-w)/2} ${y0-(n-h)/2} ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">${f.px.map(([x,y,a,b,c])=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="rgb(${c})"/>`).join('')}</svg>`; }
function newTrips(){ state.trips = { from: state.camp ? state.camp.from > addDays(todayKey(),-3) ? state.camp.from : todayKey() : todayKey(), used:0, extra:0, out:[], finds:{}, away:{}, eggs:[], dry:{}, done:0 }; }
const supplies = () => Math.max(0, R.supplies + state.trips.extra - state.trips.used);
const tripMs = t => t.hours*36e5*(skyOn('hare', R.today) ? .85 : 1)*(1-.05*gearLv('toad'));
const tripSlots = () => campLv('tent')>=2 ? 2 : 1;
const tripFor = id => state.trips.out.find(t=>t.pet===id);
const ownedPets = () => petDefs().filter(p=>R.pets[p.id]);
const tripsOpen = () => state.trips.done>0 || state.trips.out.length>0 || ownedPets().length>1;
const shortName = id => { const p = petDefs().find(x=>x.id===id); return p ? petNick(p) || p.name : 'Your companion'; };
const bondLevel = id => loyaltyLevel(R.loyalty[id]||0);
// Milliseconds until a trip is back. If the phone's clock was turned back, a trip never takes longer than it should.
function tripLeft(t){ const now = Date.now(), full = tripById(t.trip).hours*36e5; if(t.back-now > full) t.back = now+full; return Math.max(0, t.back-now); }
const leftText = ms => { const m = Math.ceil(ms/6e4), h = Math.floor(m/60); return m<60 ? `${m} min` : h<24 ? `${h} h${h<10 && m%60 ? ` ${m%60} min` : ''}` : `${Math.floor(h/24)} day${h>=48?'s':''}${h%24 ? ` ${h%24} h` : ''}`; };
function sendTrip(pet, id){
  const T = state.trips, t = tripById(id); if(!R.pets[pet] || tripFor(pet) || state.profile.pet===pet || T.out.length>=tripSlots() || supplies()<t.cost) return;
  const left = FINDS.filter(f=>f.trip===id && !T.finds[f.id] && !T.out.some(o=>o.find===f.id)), lucky = left.length && Math.random() < t.find*(1+.5*(T.dry[id]||0));   // every empty trip makes the next find likelier
  if(left.length) T.dry[id] = lucky ? 0 : (T.dry[id]||0)+1;
  const egg = R.egg.hatched && T.eggs.length<MAX_TRAIL_EGGS && !T.out.some(o=>o.egg) && Math.random() < t.egg;
  T.used += t.cost;
  T.out.push({ pet, trip:id, at:Date.now(), back:Date.now()+tripMs(t), e:Math.round(t.embers*(.85+Math.random()*.3)*(1+.1*bondLevel(pet))), find: lucky ? left[Math.floor(Math.random()*left.length)].id : '', egg });
  save(); dataDirty = false; sfx('check'); closeSheet(); render(); toast(`${shortName(pet)} sets off`, `To the ${t.name}, back in ${leftText(tripMs(t))}.`, 'paw');
}
function welcomeTrip(){
  const T = state.trips, o = T.out.find(t=>!tripLeft(t)); if(!o) return tripSheet();
  const t = tripById(o.trip), f = FINDS.find(x=>x.id===o.find && !T.finds[x.id]), egg = o.egg && T.eggs.length<MAX_TRAIL_EGGS, name = shortName(o.pet), def = petDefs().find(x=>x.id===o.pet); closeSheet();
  mutate(()=>{ T.out.splice(T.out.indexOf(o),1); T.done++; state.camp.got += o.e; if(f) T.finds[f.id] = todayKey();
    if(egg){ const used = usedSprites(), pool = TIER_POOLS[0].filter(x=>SPR[x] && !used.has(x)), from = pool.length ? pool : TIER_POOLS[0]; T.eggs.push({ sprite: from[Math.floor(Math.random()*from.length)], from: todayKey() }); } });
  openSheet(`<div class="label" style="color:var(--gold)">Back from the ${t.name}</div><h2>${esc(name)} is home</h2>
    ${def ? `<div class="petbig ${def.form}" style="align-self:center">${petArt(def, 160)}</div>` : ''}
    <div class="loot"><div><i class="ember"></i><b class="num">+${fmt(o.e)}</b><span>embers</span></div>${f ? `<div class="big">${findArt(f, 56)}<b>${f.name}</b><span>A new decoration for your camp</span></div>` : ''}${egg ? `<div class="big">${eggArt(44, 0)}<b>A strange egg</b><span>It’s by your fire. Keep it warm.</span></div>` : ''}</div>
    <button class="btn primary block" id="f-again">Plan another trip</button><button class="btn block" id="f-cancel">Close</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-again').onclick = ()=>tripSheet(); });
  sfx(f||egg ? 'reveal' : 'level'); if(f||egg) setTimeout(()=>Fx.burst(window.innerWidth/2, window.innerHeight*.45, ['#d9ad55','#ffe9a0','#9fb4ff','#ffffff'], 40, 380), 150);
}
let tripPick = '';
function tripSheet(){
  const T = state.trips, n = supplies(), free = T.out.length < tripSlots(), can = ownedPets().filter(p=>p.id!==state.profile.pet && !tripFor(p.id)); if(!can.some(p=>p.id===tripPick)) tripPick = can.length ? can[0].id : '';
  const found = FINDS.filter(f=>T.finds[f.id]).length;
  openSheet(`<div class="label" style="color:var(--gold)">Beyond the campfire</div><h2>Expeditions</h2>
    <div class="emberhead">${svg('briefcase','class="pack"')}<b class="num">${n}</b><span>${n===1?'supply':'supplies'}</span></div>
    <p class="hint" style="margin:0">Bronze, silver and gold days earn 1, 2 and 3 supplies.</p>
    ${T.out.map(o=>{ const t = tripById(o.trip), ms = tripLeft(o), def = petDefs().find(x=>x.id===o.pet); return `<div class="triprow">${def ? petArt(def, 52) : ''}<div class="cm"><b>${esc(shortName(o.pet))}</b><p>${ms ? `${t.name} · ${leftText(ms)} left` : `Back from the ${t.name}`}</p>${bar('tr-'+o.at, 100-ms/(t.hours*36e5)*100, 'goldfill')}</div>${ms ? '' : `<button class="btn primary" data-act="trip-back">Welcome</button>`}</div>`; }).join('')}
    ${!free ? `<p class="hint" style="margin:0">${tripSlots()===1 ? 'One companion can be out at a time. A level 2 tent makes room for two.' : 'Two companions can be out at a time.'}</p>` : !can.length ? `<p class="hint" style="margin:0">Nobody is free to go. The companion you travel with stays by the fire, so you need another one here.</p>` : `
    <div class="field"><label>Who goes?</label><div class="goers">${can.map(p=>`<button type="button" class="${p.id===tripPick?'sel':''}" data-goer="${p.id}" aria-pressed="${p.id===tripPick}">${petArt(p, 56)}<span>${esc(petNick(p)||p.name)}</span></button>`).join('')}</div>
      <span class="hint" id="f-bond"></span></div>
    <div class="field"><label>Where to?</label><div class="camplist">${TRIPS.map(t=>{ const have = FINDS.filter(f=>f.trip===t.id && T.finds[f.id]).length;
      return `<div class="camprow own"><div class="sigil">${svg(t.icon)}</div><div class="cm"><b>${t.name}</b><p>${leftText(tripMs(t))} · about ${t.embers} embers</p><p>${have===3 ? 'Every decoration found' : `Decorations: ${have} of 3 found`}${t.egg && T.eggs.length<MAX_TRAIL_EGGS ? `. ${t.id==='peaks'?'Sometimes':'Rarely'} an egg` : ''}</p></div><button class="btn ${t.cost<=n?'primary':''}" data-send="${t.id}" ${t.cost<=n?'':'disabled'} aria-label="Send to the ${t.name} for ${t.cost} supplies">Send<small>${svg('briefcase')}${t.cost}</small></button></div>`; }).join('')}</div></div>`}
    <div class="field"><label>Decorations · ${found} of ${FINDS.length}</label><div class="finds">${FINDS.map(f=>{ const got = T.finds[f.id], off = T.away[f.id]; return got ? `<button type="button" class="got ${off?'off':''}" data-find="${f.id}" aria-pressed="${!off}">${findArt(f, 44)}<span>${f.name}</span><small>${off?'Put away':'On show'}</small></button>` : `<div><i>?</i><span>Not found</span><small>${tripById(f.trip).name}</small></div>`; }).join('')}</div>
      ${found ? '<span class="hint">Tap one to put it away or set it out again.</span>' : ''}</div>
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; settleBars();
    const bond = ()=>{ const el = root.querySelector('#f-bond'), l = bondLevel(tripPick); if(el) el.textContent = l ? `${LOYALTY[l-1][1]}: brings back ${10*l}% more embers.` : 'Companions with more loyalty bring back more embers.'; }; bond();
    root.querySelectorAll('[data-goer]').forEach(b=>b.onclick = ()=>{ tripPick = b.dataset.goer; root.querySelectorAll('[data-goer]').forEach(x=>{ const on = x===b; x.classList.toggle('sel',on); x.setAttribute('aria-pressed',on); }); bond(); });
    root.querySelectorAll('[data-send]').forEach(b=>b.onclick = ()=>sendTrip(tripPick, b.dataset.send));
    root.querySelectorAll('[data-find]').forEach(b=>b.onclick = ()=>{ const id = b.dataset.find, off = !T.away[id]; if(off) T.away[id] = 1; else delete T.away[id]; save(); dataDirty = false; render(); b.classList.toggle('off',off); b.setAttribute('aria-pressed',!off); b.querySelector('small').textContent = off ? 'Put away' : 'On show'; });
  });
}
function tripBarHTML(){
  if(!tripsOpen()) return '';
  const T = state.trips, home = T.out.find(o=>!tripLeft(o)), next = T.out.slice().sort((a,b)=>a.back-b.back)[0], n = supplies(), go = !home && T.out.length<tripSlots() && n>0 && ownedPets().some(p=>p.id!==state.profile.pet && !tripFor(p.id));
  return `<button class="campbar tripbar ${home||go?'can':''}" id="tripbar" data-act="${home?'trip-back':'trips'}" aria-label="Trips: ${home ? `${esc(shortName(home.pet))} is back` : next ? `${esc(shortName(next.pet))} is home in ${leftText(tripLeft(next))}` : `${n} ${n===1 ? 'supply' : 'supplies'}`}"><span class="di">${svg(home?'paw':'briefcase')}</span><b class="num">${home ? 'Back' : next ? leftText(tripLeft(next)) : n}</b><em>${home?'Welcome':go?'Send':'Trips'}</em></button>`;
}
function showTrip(){ const el = $('#tripbar'); if(el) el.outerHTML = tripBarHTML(); }
