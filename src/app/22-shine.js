/* ============ Shiny colours for embers ============ */
// Once a companion is as loyal as they get, embers buy it the look of a shiny one. It stays the same companion: its name, loyalty and boss skill don't change.
// The shiny ones that turn up by luck are companions of their own (def.rare), and only they carry the star.
const SHINE = { cost:10000 };
function newShine(){ state.shine = { pets:{} }; }   // pets: id -> the day (k), what it cost (c), and off when it wears its own colours for now
function cleanShine(s){ for(const id in s.pets){ const x = s.pets[id]; if(!isObj(x) || typeof x.k!=='string' || !(x.c>=0) || typeof x.c!=='number') delete s.pets[id]; } }
const shineOf = id => ((state && state.shine || {}).pets || {})[id] || null, shines = id => { const x = shineOf(id); return !!x && !x.off; };
const shineSpent = () => Object.values((state.shine||{}).pets||{}).reduce((a,x)=>a+x.c, 0);   // it stays spent when a skill and its companions are deleted
const fullyLoyal = id => (R.loyalty[id]||0) >= LOYALTY[LOYALTY.length-1][0];
const canShine = p => !!p && !p.rare && !!R.pets[p.id] && fullyLoyal(p.id) && !shineOf(p.id);
const shineArt = (p, width) => sprSVG(p.sprite, { width, ...petLook(p), shiny:true });
// On the companion's own page.
function shineHTML(p){
  if(p.rare) return ''; const x = shineOf(p.id); if(x) return switchRow('f-shine', !x.off, 'Shiny colors', `Since ${esc(niceDate(x.k))}`);
  const loyal = fullyLoyal(p.id), rich = embers() >= SHINE.cost;
  return `<div class="shinebox ${loyal?'':'dim'}">${shineArt(p, 72)}<div class="cm"><b>Shiny colors</b><p>${loyal ? 'New colors and a glow, for good.' : `For companions who are ${LOYALTY[LOYALTY.length-1][1].toLowerCase()}, the highest loyalty.`}</p>${loyal && !rich ? bar('sh-'+p.id, embers()/SHINE.cost*100, 'goldfill') : ''}</div><button type="button" class="btn ${loyal && rich ? 'gold' : ''}" id="f-makeshine" ${loyal && rich ? '' : 'disabled'} aria-label="Shiny colors for ${SHINE.cost} embers"><span>Buy</span><small><i class="ember"></i>${fmt(SHINE.cost)}</small></button></div>`; }
function wireShine(root, p){
  const b = root.querySelector('#f-makeshine'), s = root.querySelector('#f-shine');
  if(b) b.onclick = ()=>{ if(!b.dataset.sure){ b.dataset.sure = 1; b.querySelector('span').textContent = 'Confirm'; return; } makeShiny(p.id); };   // it costs weeks of embers, so it asks once more
  if(s) s.onchange = ()=>{ const x = shineOf(p.id); if(s.checked) delete x.off; else x.off = 1; save(); dataDirty = false; render(); petSheet(p.id); }; }
function makeShiny(id){
  const p = petDefs().find(x=>x.id===id); if(!canShine(p) || embers() < SHINE.cost) return; closeSheet();
  mutate(()=>{ state.shine.pets[id] = { k:todayKey(), c:SHINE.cost }; });
  showCelebration({ kind:'pet', kicker:'Something is shimmering', opened:'Shiny colors!', pet:p, what:petTitle(p) }); }
// A line under the buildings of the camp, as soon as someone is loyal enough.
function shineRow(){
  const L = ownedPets().filter(canShine); if(!L.length) return ''; const p = L.find(q=>q.id===state.profile.pet) || L.sort((a,b)=>R.loyalty[b.id]-R.loyalty[a.id])[0];
  return `<div class="camprow own"><div class="sigil">${svg('star')}</div><div class="cm"><b>Shiny colors</b><p>${esc(petNick(p) || p.name)} is as loyal as companions get${L.length>1 ? `, and ${many(L.length-1,'other')} too` : ''}.</p></div><button class="btn ${embers()>=SHINE.cost ? 'primary' : ''}" data-act="pet" data-id="${esc(p.id)}">View<small><i class="ember"></i>${fmt(SHINE.cost)}</small></button></div>`; }
