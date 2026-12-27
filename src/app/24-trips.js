/* ============ Expeditions: companions away on trips, and what they bring back ============ */
// A trip costs embers. What it brings back is settled when it sets off, so reopening the app never rerolls it. find: the chance of a decoration, egg: of an egg.
const TRIPS = [
  { id:'woods', name:'Pine Woods', icon:'leaf',     hours:4,  cost:10, find:.15, egg:0 },
  { id:'ruins', name:'Old Ruins',  icon:'home',     hours:12, cost:20, find:.30, egg:.04 },
  { id:'peaks', name:'Far Peaks',  icon:'mountain', hours:48, cost:40, find:.65, egg:.12 },
];
const TRIP_BOND = .1, TWO_TRIPS = 2;   // what each step of loyalty adds to the chance of a find, and the level of the tent from which two can be out
const MAX_TRAIL_EGGS = 10, tripIds = TRIPS.map(t=>t.id), tripById = id => TRIPS.find(t=>t.id===id) || TRIPS[0];
// Decorations. at: how far across the camp (0 to 1), and the ground line. Each is drawn by its id in 55-items.
const FINDS = [
  { id:'toadstools', name:'Toadstool ring', trip:'woods', at:[.385,129], front:1 },
  { id:'birdhouse', name:'Birdhouse', trip:'woods', at:[.5,102] },
  { id:'garland', name:'Leaf garland', trip:'woods', at:[.32,86] },
  { id:'lantern', name:'Stone lantern', trip:'ruins', at:[.71,114], front:1 },
  { id:'statue', name:'Fox statue', trip:'ruins', at:[.75,101] },
  { id:'banner', name:'Forgotten banner', trip:'ruins', at:[.32,89] },
  { id:'crystal', name:'Peak crystal', trip:'peaks', at:[.135,130], front:1 },
  { id:'cairn', name:'Summit cairn', trip:'peaks', at:[.94,117], front:1 },
  { id:'kite', name:'Wind kite', trip:'peaks', at:[.2,36] },
  ...MORE_FINDS,   // from the trail, the seasons and the moving ones: 24-finds-more
];
const findArt = (f, width) => artSVG(ITEMS(f), width);
function artSVG(A, width){ const X = A.px.map(p=>p[0]), Y = A.px.map(p=>p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(...X)-x0+1, h = Math.max(...Y)-y0+1, n = Math.max(w,h); return `<svg width="${width}" height="${width}" viewBox="${x0-(n-w)/2} ${y0-(n-h)/2} ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(A.px.map(([x,y,c])=>[x,y,Scenery.css(c)]))}</svg>`; }
function newTrips(){ state.trips = { from: state.camp ? state.camp.from > addDays(todayKey(),-3) ? state.camp.from : todayKey() : todayKey(), paid:todayKey(), spent:0, out:[], finds:{}, away:{}, eggs:[], dry:{}, done:0 }; }
const tripMs = t => t.hours*36e5*(skyOn('hare', R.today) ? .85 : 1)*(1-.05*gearLv('toad'));
const tripSlots = () => campLv('tent')>=TWO_TRIPS ? 2 : 1;
const tripFor = id => state.trips.out.find(t=>t.pet===id);
const ownedPets = () => petDefs().filter(p=>R.pets[p.id]);
const tripsOpen = () => state.trips.done>0 || state.trips.out.length>0 || ownedPets().length>1;
const shortName = id => { const p = petDefs().find(x=>x.id===id); return p ? petNick(p) || p.name : 'Your companion'; };
const bondLevel = id => loyaltyLevel(R.loyalty[id]||0);
// Milliseconds until a trip is back. If the phone's clock was turned back, a trip never takes longer than it should.
function tripLeft(t){ const now = Date.now(), full = tripById(t.trip).hours*36e5; if(t.back-now > full) t.back = now+full; return Math.max(0, t.back-now); }
const leftText = ms => { const m = Math.ceil(ms/6e4), h = Math.floor(m/60); return m<60 ? `${m} min` : h<24 ? `${h} h${h<10 && m%60 ? ` ${m%60} min` : ''}` : `${Math.floor(h/24)} day${h>=48?'s':''}${h%24 ? ` ${h%24} h` : ''}`; };
// Whether a trip can bring home anything at all: nobody pays for one that can’t. An egg only comes along while none lies by the fire.
const eggsWait = () => R.egg.hatched && state.trips.eggs.length<MAX_TRAIL_EGGS && !state.trips.out.some(o=>o.egg), canBring = t => canFind(t.id).length>0 || t.egg>0 && eggsWait();
function sendTrip(pet, id){
  const T = state.trips, t = tripById(id); if(!R.pets[pet] || tripFor(pet) || state.profile.pet===pet || T.out.length>=tripSlots() || embers()<t.cost || !canBring(t)) return;
  const left = canFind(id), lucky = left.length && Math.random() < t.find*(1+.5*(T.dry[id]||0))*(1+TRIP_BOND*bondLevel(pet));   // every empty trip makes the next find likelier
  if(left.length) T.dry[id] = lucky ? 0 : (T.dry[id]||0)+1;
  const egg = eggsWait() && Math.random() < t.egg*(1+TRIP_BOND*bondLevel(pet)) ? drawEgg() : '';
  T.spent += t.cost;
  T.out.push({ pet, trip:id, at:Date.now(), back:Date.now()+tripMs(t), find: lucky ? pickFind(left).id : '', egg });
  save(); R = compute(); dataDirty = false; sfx('check'); closeSheet(); render(); toast(`${shortName(pet)} sets off`, `To the ${t.name}, back in ${leftText(tripMs(t))}.`, 'paw');
}
function welcomeTrip(){
  const T = state.trips, o = T.out.find(t=>!tripLeft(t)); if(!o) return tripSheet();
  const t = tripById(o.trip), f = FINDS.find(x=>x.id===o.find && !T.finds[x.id]), egg = o.egg && T.eggs.length<MAX_TRAIL_EGGS, name = shortName(o.pet), def = petDefs().find(x=>x.id===o.pet); closeSheet();
  mutate(()=>{ T.out.splice(T.out.indexOf(o),1); T.done++; state.camp.got += o.e||0; if(f) T.finds[f.id] = todayKey();
    if(egg) T.eggs.push({ ...layEgg(eggKind({ kind:o.egg }).id), from: todayKey() }); });
  openSheet(`<div class="label" style="color:var(--gold)">Back from the ${t.name}</div><h2>${esc(name)} is home</h2>
    ${def ? `<div class="petbig ${def.form}" style="align-self:center">${petArt(def, 160)}</div>` : ''}
    <div class="loot">${o.e ? `<div><i class="ember"></i><b class="num">+${fmt(o.e)}</b><span>embers</span></div>` : ''}${f ? `<div class="big">${findArt(f, 56)}<b>${f.name}</b><span>A new decoration for your camp</span></div>` : ''}${egg ? `<div class="big">${eggArt(44, 0, '', R.egg.kind)}<b>${eggKind(R.egg).name}</b><span>It’s by your fire. ${R.egg.need} warm days and it hatches.</span></div>` : ''}${o.e || f || egg ? '' : `<p style="margin:0">Muddy paws, a good story and nothing in the bag. The next trip there is likelier to find something.</p>`}</div>
    <button class="btn primary block" id="f-again">Plan another trip</button><button class="btn block" id="f-cancel">Close</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-again').onclick = ()=>tripSheet(); });
  sfx(f||egg ? 'reveal' : 'level'); if(f||egg) setTimeout(()=>Fx.burst(window.innerWidth/2, window.innerHeight*.45, ['#d9ad55','#ffe9a0','#9fb4ff','#ffffff'], 40, 380), 150);
}
let tripPick = '';
function tripSheet(){
  const T = state.trips, n = embers(), free = T.out.length < tripSlots(), can = ownedPets().filter(p=>p.id!==state.profile.pet && !tripFor(p.id)); if(!can.some(p=>p.id===tripPick)) tripPick = can.length ? can[0].id : '';
  const found = FINDS.filter(f=>T.finds[f.id]).length;
  openSheet(`<div class="label" style="color:var(--gold)">Beyond the campfire</div><h2>Expeditions</h2>
    <div class="emberhead"><i class="ember"></i><b class="num">${fmt(n)}</b><span>embers</span></div>
    ${T.out.map(o=>{ const t = tripById(o.trip), ms = tripLeft(o), def = petDefs().find(x=>x.id===o.pet); return `<div class="triprow">${def ? petArt(def, 52) : ''}<div class="cm"><b>${esc(shortName(o.pet))}</b><p>${ms ? `${t.name} · ${leftText(ms)} left` : `Back from the ${t.name}`}</p>${bar('tr-'+o.at, 100-ms/(t.hours*36e5)*100, 'goldfill')}</div>${ms ? '' : `<button class="btn primary" data-act="trip-back">Welcome</button>`}</div>`; }).join('')}
    ${!free ? `<p class="hint" style="margin:0">${tripSlots()===1 ? 'One companion can be out at a time. A level 2 tent makes room for two.' : 'Two companions can be out at a time.'}</p>` : !can.length ? `<p class="hint" style="margin:0">Nobody is free to go. The companion you travel with stays by the fire, so you need another one here.</p>` : `
    <div class="field"><label>Companion</label><div class="goers">${can.map(p=>`<button type="button" class="${p.id===tripPick?'sel':''}" data-goer="${p.id}" aria-pressed="${p.id===tripPick}">${petArt(p, 56)}<span>${esc(petNick(p)||p.name)}</span></button>`).join('')}</div>
      <span class="hint" id="f-bond"></span></div>
    <div class="field"><label>Destination</label><div class="camplist">${TRIPS.map(t=>{ const have = FINDS.filter(f=>f.trip===t.id && T.finds[f.id]).length, some = canBring(t), on = some && t.cost<=n;
      return `<div class="camprow own"><div class="sigil">${svg(t.icon)}</div><div class="cm"><b>${t.name}</b><p>${leftText(tripMs(t))}</p><p>${!some ? 'Nothing left to find for now' : have===3 ? 'All three of its own decorations found' : `Decorations: ${have} of 3 found`}${t.egg && some && eggsWait() ? `. ${t.id==='peaks'?'Sometimes':'Rarely'} an egg` : ''}</p></div><button class="btn ${on?'gold':''}" data-send="${t.id}" ${on?'':'disabled'} aria-label="Send to the ${t.name} for ${t.cost} embers">Send<small><i class="ember"></i>${t.cost}</small></button></div>`; }).join('')}</div></div>`}
    ${how(`A trip costs embers and may bring back a decoration. While no egg lies by your fire, the longer ones may bring an egg. After a trip without a find, the next one there is likelier to have one.`, `Any trip can also find: ${findKinds().filter(k=>!k.off && !tripIds.includes(k.id) && k.have.length<k.all.length).map(k=>`<b>${k.name}</b> ${k.have.length} of ${k.all.length}`).join(' · ') || 'nothing more right now. Another place or season has its own.'}`, { guide:'trips' })}
    ${found ? `<button class="btn gold block" data-act="decorate">Decorate your camp · ${found} of ${FINDS.length} found</button>` : ''}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; settleBars();
    const bond = ()=>{ const el = root.querySelector('#f-bond'), l = bondLevel(tripPick); if(el) el.textContent = l ? `${LOYALTY[l-1][1]}: finds something ${Math.round(TRIP_BOND*100)*l}% more often.` : 'Companions with more loyalty find something more often.'; }; bond();
    root.querySelectorAll('[data-goer]').forEach(b=>b.onclick = ()=>{ tripPick = b.dataset.goer; root.querySelectorAll('[data-goer]').forEach(x=>{ const on = x===b; x.classList.toggle('sel',on); x.setAttribute('aria-pressed',on); }); bond(); });
    root.querySelectorAll('[data-send]').forEach(b=>b.onclick = ()=>sendTrip(tripPick, b.dataset.send));
  });
}
// The corner of the camp: whoever is back from a trip, with a number when there are more. With nobody back it is the bag that opens the trips.
function tripTagHTML(){
  if(!tripsOpen()) return '';
  const T = state.trips, back = T.out.filter(o=>!tripLeft(o)), next = T.out.slice().sort((a,b)=>a.back-b.back)[0], go = T.out.length<tripSlots() && TRIPS.some(t=>t.cost<=embers() && canBring(t)) && ownedPets().some(p=>p.id!==state.profile.pet && !tripFor(p.id)), names = back.map(o=>esc(shortName(o.pet))).join(' and ');
  return `<button class="triptag ${back.length?'back':go?'can':''}" id="triptag" data-act="${back.length?'trip-back':'trips'}" aria-label="Trips: ${back.length ? `${names} ${back.length>1?'are':'is'} back` : next ? `${esc(shortName(next.pet))} is home in ${leftText(tripLeft(next))}` : go ? 'someone is free to go' : 'nobody is out'}"><span class="tag2">${back.length ? petArt(petDefs().find(p=>p.id===back[0].pet) || currentCompanion(), 40) : svg('briefcase')}${back.length>1 ? `<i class="num">${back.length}</i>` : ''}</span></button>`;
}
function showTrip(){ const el = $('#triptag'); if(el) el.outerHTML = tripTagHTML(); }
