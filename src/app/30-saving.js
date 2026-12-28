function defaultState(){
  const t = todayKey();
  return {
    v: SCHEMA, condPack: COND_PACK, created: t, balance: { v:1, from: t },
    profile: { name: '', portrait: '', title: '', pet: 'p_cat', starter: 'p_cat' },
    conditionDefs: DEFAULT_CONDITIONS(), conditions: {}, pets: {},
    skills: [
      { id:'exercise',    name:'Exercise',        icon:'dumbbell', ability:'STR', titles:['Iron-Willed','Titan'] },
      { id:'pliability',  name:'Pliability',      icon:'leaf',     ability:'DEX', titles:['Limber','Supple as a Willow'] },
      { id:'creativity',  name:'Creativity',      icon:'brush',    ability:'CHA', titles:['Artisan','Visionary'] },
      { id:'hygiene',     name:'Hygiene',         icon:'drop',     ability:'CON', titles:['Well-Kept','Pristine'] },
      { id:'health',      name:'Health',          icon:'potion',   ability:'CON', titles:['Hale','Evergreen'] },
      { id:'intellect',   name:'Intellectualism', icon:'book',     ability:'INT', titles:['Scholar','Sage'] },
      { id:'selfconcept', name:'Self-Concept',    icon:'sun',      ability:'WIS', titles:['Self-Assured','Sovereign of Self'] },
      { id:'culture',     name:'Culture',         icon:'globe',    ability:'WIS', titles:['Cultured','Connoisseur'] },
      { id:'connection',  name:'Connection',      icon:'heart',    ability:'CHA', titles:['Good Company','Heart of the Party'] },
    ],
    tasks: [],
    log: {}
  };
}
function SAMPLE_TASKS(){
  const C = '2000-01-01';
  return [
      { id:'q_cardio',   name:'Cardio',              skill:'exercise',    type:'once',  xp:30, oneOf:'exercise', created:C },
      { id:'q_strength', name:'Strength training',   skill:'exercise',    type:'once',  xp:30, oneOf:'exercise', created:C },
      { id:'q_create',   name:'Creative practice',   skill:'creativity',  type:'tiers', unit:'min',   tiers:TIME_TIERS(), created:C },
      { id:'q_read',     name:'Read',                skill:'intellect',   type:'tiers', unit:'pages', tiers:PAGE_TIERS(), created:C },
      { id:'q_brush',    name:'Brush and floss',     skill:'hygiene',     type:'once',  xp:10, created:C },
      { id:'q_water',    name:'Drink enough water',  skill:'health',      type:'once',  xp:10, created:C },
      { id:'q_reflect',  name:'Journal or reflect',  skill:'selfconcept', type:'once',  xp:10, created:C },
      { id:'q_stretch',  name:'Stretch',             skill:'pliability',  type:'once',  xp:10, created:C },
      { id:'w_friend',   name:'Reach out to a friend',      skill:'connection', type:'once', xp:10, cadence:'weekly', created:C },
      { id:'w_newperson',name:'Meet someone new',           skill:'connection', type:'once', xp:30, size:'big', cadence:'side', repeat:true, created:C },
      { id:'w_culture',  name:'Experience something new',   skill:'culture',    type:'once', xp:30, cadence:'weekly', created:C },
      { id:'w_clean',    name:'Deep clean your space',      skill:'hygiene',    type:'once', xp:30, cadence:'weekly', created:C },
      { id:'w_cook',     name:'Cook a healthy meal',        skill:'health',     type:'once', xp:30, cadence:'weekly', created:C },
      { id:'s_museum',   name:'Visit a museum or gallery',  skill:'culture',    type:'once', xp:100, cadence:'side', created:C },
      { id:'s_project',  name:'Finish a creative project',  skill:'creativity', type:'once', xp:100, cadence:'side', created:C },
  ];
}
function demoState(){
  const s = defaultState(); const t = todayKey();
  s.profile.name = 'Sample Hero'; s.hero = { skin:1, hair:'short', tint:2, eyes:1, beard:'none', extra:[], build:'medium', outfit:'tunic', cloth:1, helm:true, set:addDays(t,-20), off:'' }; s.tasks = SAMPLE_TASKS(); s.tasks.forEach(x=>Object.assign(x, balanced(x)));
  let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  const days = 26; s.created = addDays(t, -days); s.profile.petSince = addDays(t,-12); s.travelLog = [{ pet:'p_cat', from:addDays(t,-22) }];
  for(let i=days; i>=1; i--){
    const k = addDays(t, -i), e = {}, dow = parseKey(k).getDay();
    if(dow===1 || dow===3 || dow===5) e.q_strength = 1; else if(rnd() < .6 || i<=4) e.q_cardio = 1;
    if(i <= 9 || rnd() < .6) e.q_create = [30,60,90][Math.floor(rnd()*3)];
    if(rnd() < .75) e.q_read = [15,30,50][Math.floor(rnd()*3)];
    if(rnd() < .85) e.q_brush = 1; if(rnd() < .7) e.q_water = 1; if(rnd() < .5) e.q_reflect = 1;
    if(rnd() < .3) e.w_friend = 1; if(rnd() < .1) e.w_newperson = 1; if(dow===5 && rnd()<.6) e.w_culture = 1;
    if(dow===6) e.w_clean = 1; if(dow===0 && rnd()<.6) e.w_cook = 1;
    s.log[k] = e;
  }
  s.log[addDays(t,-6)].s_museum = 1;
  s.log[t] = { q_create: 30 };
  s.egg = { sprite:'axolotl', from: addDays(t,-3), kind:'veined' }; s.hatch = { from: addDays(t,-12) }; s.shields = { from: addDays(t,-8), seen: t };
  s.fair = { from:s.created };
  s.camp = { from: addDays(t,-12), pile:38, hours:9, at:Date.now(), rate:3, got:4520, built:[['fire',1,60],['garden',1,120],['tent',1,100],['fire',2,200],['forge',1,250],['tower',1,300]].map(([id,l,c],i)=>({ id, l, c, k:addDays(t,i-10) })) };
  s.pets = { p_creativity_rare:{ date:addDays(t,-7) } };
  s.trips = { from: addDays(t,-12), paid:addDays(t,-12), spent:60, out:[{ pet:'p_creativity_rare', trip:'ruins', at:Date.now()-13*36e5, back:Date.now()-36e5, find:'banner', egg:'' }], finds:{ birdhouse:addDays(t,-6), lantern:addDays(t,-3), toadstools:addDays(t,-1), shellarch:addDays(t,-1), windmill:t }, away:{}, eggs:[], dry:{}, done:5 };
  { const wk = weekStart(t), old = Object.fromEntries([[49,'bramble'],[42,'golem'],[35,'toad'],[28,'tower'],[21,'golem']].map(([n,id])=>[addDays(wk,-n), { id, at:addDays(wk,-n), hp:400, won:addDays(wk,3-n), e:80 }]));
    s.gear = { made:[{ id:'golem', l:1, k:addDays(t,-9), c:150, r:1 },{ id:'bramble', l:1, k:addDays(t,-5), c:150, r:1 }], away:false };
    s.boss = { from: addDays(wk,-49), weeks:{ ...old, [addDays(wk,-14)]:{ id:'toad', at:addDays(wk,-14), hp:560, won:addDays(wk,-9), e:80 }, [addDays(wk,-7)]:{ id:'bramble', at:addDays(wk,-7), hp:600, plan:1000, won:addDays(wk,-2), e:90 }, [wk]:{ id:'deep', at:wk, hp:1500, plan:2500, board:['deep','crab','lure'], sure:true, place:'shore' } }, scene:'', frame:'briar', mount:'helm', next:{}, seen:wk, ally:addDays(wk,-14), band:addDays(wk,-14), want:[], party:[{ from:addDays(wk,-14), pets:['p_creativity_rare'] }], saw:{} }; }
  s.vows = { days:Object.fromEntries([[-6,'q_read'],[-4,'q_create'],[-3,'q_create'],[-1,'q_create'],[0,'q_read']].map(([n,id])=>[addDays(t,n), id])), old:0 };
  s.sky = { from:addDays(t,-12), order:[], extra:17, seen:t }; s.road = { at:'', paid:0, n:0 };
  s.tales = { now:{ id:'book', quest:'q_create', from:addDays(t,-5), base:0, read:1, pick:'', need:[2,3,4,5,6] }, done:{ stormlamp:addDays(t,-8) }, away:{}, built:[{ name:'Brush and floss', day:addDays(t,-8), days:20, end:'stormlamp' }] };
  s.towns = { built:[['shore',1,500],['shore',2,1500],['wood',1,500]].map(([place,l,c],i)=>({ place, l, c, k:addDays(t,i-6) })) };
  s.trail = { from:t, at:'shore', found:{ wood:addDays(t,-26), shore:addDays(weekStart(t),-14), dunes:addDays(weekStart(t),-7) }, went:{ [addDays(weekStart(t),-21)]:'shore', [addDays(weekStart(t),-14)]:'dunes' }, freed:{}, owed:{}, on:'', next:'', trip:{}, seen:'' };
  s.displays = { slots:{} }; s.feats = { won:{ roast:addDays(t,-15), mask:addDays(t,-1) }, open:{ roast:1 } };
  s.look = { day:'', seen:{}, stars:-1 }; s.guide = { off:addDays(t,-20) };   // the sample is long past its first steps
  s.recaps = { seen:{ [monthBefore(t)]:1, [t.slice(0,4)]:1, [String(t.slice(0,4)-1)]:1 } };
  s.sit = { id:'', k:'', from:0, min:0, last:{ q_read:25 }, kept:{} };
  { const y = t.slice(0,4), on = [y+'-01-01', addDays(t,-20)].sort().pop(); s.year = { list:{ [y]:{ quest:'q_read', skill:'', u:'pages', goal:1000, on, grew:{ 1:on, 2:on } } } }; }
  s.letters = { list:{ [addDays(t,-20).slice(0,4)]:{ letter:'By now the book on the nightstand is hopefully finished. The one with the bus ticket on page 40.', on:addDays(t,-20), read:'' } }, draft:'', off:'' };
  s.health = { at:Date.now()-2*36e5, steps:6240, hand:{}, fill:{} };
  s.backup = { at:addDays(t,-12), off:'' }; s.journal = { [addDays(t,-9)]:'Sketched the old bridge for an hour. The arches are harder than they look.', [addDays(t,-4)]:'Long walk by the river with Sam. We saw a heron and talked about nothing in particular.', [addDays(t,-1)]:'Finished the chapter I kept putting off.' };
  s.conditions[t] = ['happy']; s.conditions[addDays(t,-3)] = ['exhausted'];
  return s;
}
function migrate(s){
  const d = defaultState();
  s.profile = Object.assign({}, d.profile, s.profile||{});
  s.skills = s.skills || d.skills; s.tasks = s.tasks || d.tasks; s.log = s.log || {};
  s.created = s.created || todayKey();
  s.conditionDefs = s.conditionDefs || DEFAULT_CONDITIONS(); s.conditions = s.conditions || {}; s.pets = s.pets || {};
  if(!(s.condPack>=COND_PACK)){ const has = c => s.conditionDefs.some(x=>x && (x.id===c.id || c.id!==REST && String(x.name).trim().toLowerCase()===c.name.toLowerCase())); for(const c of DEFAULT_CONDITIONS()) if(!OLD_CONDITIONS.includes(c.id) && !has(c)) s.conditionDefs.push(c); s.condPack = COND_PACK; }   // the longer list, once: one you delete stays gone
  s.skills.forEach(k=>{ if(!ABILITY_NAME[k.ability]) k.ability = 'WIS'; });
  if((s.v||1) < 2){
    const cr = s.skills.find(k=>k.id==='creativity'); if(cr && cr.ability==='DEX') cr.ability = 'CHA';
    if(!s.skills.some(k=>k.id==='pliability')) s.skills.splice(0, 0, { id:'pliability', name:'Pliability', icon:'leaf', ability:'DEX', titles:['Limber','Supple as a Willow'] });
  }
  s.v = SCHEMA;
  if(!s.balance) rebalance(s);
  fillPast(s.tasks, s.skills); cleanFloor(s);
  return s;
}
function ensurePetSince(s){ if(s && s.profile && !s.profile.petSince) s.profile.petSince = todayKey(); if(s && s.profile && !s.travelLog) s.travelLog = [{ pet: s.profile.pet || '', from: todayKey() }]; return s; }
// Change the travelling companion and remember from which day (for loyalty and bond achievements).
function setCompanion(id){ const k = todayKey(); state.profile.pet = id; state.profile.petSince = k; const L = state.travelLog = state.travelLog || [];
  if(L.length && L[L.length-1].from === k) L[L.length-1].pet = id; else L.push({ pet:id, from:k }); }
const LOYALTY = [[10,'Pal'],[20,'Friend'],[30,'Bonded']];   // total points for each level
const MEDAL_POINTS = { bronze:1, silver:2, gold:3 }, HELPER_POINT = 1;   // HELPER_POINT: for each of the two that help the one you travel with, on a day with any medal, from state.fair.pals on
// A save that can't be read is never thrown away: it is set aside, and the last good copy (kept once a day) is used instead.
const GOOD_KEY = STORE_KEY + '-lastgood', DAMAGED_KEY = STORE_KEY + '-damaged';
let loadIssue = null;   // { restored: day of the copy that was used, or '' if there was none. missing: there was no save at all, only the copy }
const isObj = x => !!x && typeof x==='object' && !Array.isArray(x);
// Drops broken entries, so one bad piece can't stop the whole app from opening.
function readSave(raw, fromBackup){
  let s = JSON.parse(raw);
  if(!isObj(s) || (s.tasks && !Array.isArray(s.tasks)) || (s.skills && !Array.isArray(s.skills)) || (s.log && !isObj(s.log))) throw new Error('not a save');
  if(fromBackup){ s = cleanBackup(s); if(isObj(s.sit)) s.sit.min = 0;   // a sitting from the day of the backup is long over
    if(isObj(s.profile) && s.profile.portrait && !/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s.profile.portrait)) s.profile.portrait = ''; }   // a portrait is a picture in the save, never an address
  for(const k of ['tasks','skills','conditionDefs']) if(s[k]) s[k] = Array.isArray(s[k]) ? s[k].filter(x=>isObj(x) && x.id) : undefined;
  if(s.tasks) s.tasks = s.tasks.filter(t=>t.type!=='tiers' || (Array.isArray(t.tiers) && t.tiers.length));
  for(const k of ['log','journal','conditions','amounts','pets','petNames','petPets']){ if(s[k] && !isObj(s[k])) delete s[k]; for(const d in s[k]||{}) if(s[k][d] == null) delete s[k][d]; }
  return ensurePetSince(migrate(s));
}
// A backup may come from someone else. Only names, notes and descriptions may hold any character: the app makes those safe when it shows them.
const FREE_TEXT = ['name','desc','titles','journal','petNames','news','why','letter','draft'], stripped = x => (x = x.replace(/[<>"'`&]/g, ''))==='__proto__' ? '' : x;   // that name would reach into every list of the app
function cleanBackup(x, free){
  if(typeof x==='string') return free ? x : stripped(x);
  if(Array.isArray(x)) return x.map(v=>cleanBackup(v, free));
  if(isObj(x)) return Object.fromEntries(Object.entries(x).map(([k,v])=>[stripped(k), cleanBackup(v, free || FREE_TEXT.includes(k))]));
  return x;
}
// Egg, shields, camp, gear, trips, boss, vows, stars, road, tales and trail: anything missing or of the wrong kind gets its starting value. A field added to newCamp() or newTrips() reaches older saves this way.
function fillGaps(){
  const kind = x => x===null ? 'null' : Array.isArray(x) ? 'list' : typeof x, old = {}; let changed = false;
  for(const k of ['shields','camp','gear','trips','boss','vows','sky','road','tales','trail','feats','displays','look','recaps','guide','health','away','backup','fair','shine','hero','edits','towns','hatch','egg','sit','fests','letters','year']){ old[k] = state[k]; state[k] = null; }
  for(const [key, make] of [['shields',newShields],['camp',newCamp],['gear',newGear],['trips',newTrips],['boss',newBoss],['vows',newVows],['sky',newSky],['road',newRoad],['tales',newTales],['trail',newTrail],['feats',newFeats],['displays',newDisplays],['look',newLook],['recaps',newRecaps],['guide',newGuide],['health',newHealth],['away',newAway],['backup',newBackup],['fair',newFair],['shine',newShine],['towns',newTowns],['hero',newHero],['edits',newEdits],['hatch',newHatch],['egg',newEgg],['sit',newSit],['fests',newFests],['letters',newLetters],['year',newYear]]){
    const had = old[key], was = isObj(had) && { kind:had.kind, paid:had.paid }; make(); const fresh = state[key]; if(!isObj(had)){ changed = true; continue; }
    for(const f in fresh) if(kind(had[f]) !== kind(fresh[f])){ had[f] = fresh[f]; changed = true; }
    state[key] = had;
    if(key==='boss') cleanBoss(had);
    if(key==='vows') cleanVows(had);
    if(key==='gear') cleanGear(had); if(key==='hero') cleanHero(had);
    if(key==='sky') cleanSky(had);
    if(key==='tales') cleanTales(had);
    if(key==='trail') cleanTrail(had);
    if(key==='feats') cleanFeats(had);
    if(key==='away') cleanAway(had);
    if(key==='shine') cleanShine(had); if(key==='towns') cleanTowns(had); if(key==='sit') cleanSit(had); if(key==='fests') cleanFests(had); if(key==='letters') cleanLetters(had); if(key==='year') cleanYear(had);
    if(key==='camp') had.built = had.built.filter(isObj);
    if(key==='egg' && !was.kind) delete had.kind;   // from before there were kinds: see eggDays()
    if(key==='trips'){ if(!was.paid) delete had.paid; if(!(had.spent>=0)) had.spent = 0; had.out = had.out.filter(isObj); had.eggs = had.eggs.filter(e=>isObj(e) && MODELS[e.sprite]); }
    if(key==='egg' && !MODELS[had.sprite]){ had.sprite = 'axolotl'; changed = true; }
  }
  return changed;
}
// Uses a save only if the whole app can work with it. False means it can't, and nothing has been written.
function tryOpen(s){
  try{ state = s; const changed = fillGaps(); R = compute(); viewDate = R.today; viewToday(); if(changed) storeQuietly(); return true; }catch(e){ console.warn('Save not usable:', e); return false; }
}
// Opens the save on this device. False means the save is readable but this version can't use it: nothing is overwritten then.
function openSave(){
  let raw = null, good = null, s = null; try{ raw = localStorage.getItem(STORE_KEY); }catch(e){}
  const fresh = ()=>{ const ok = tryOpen(DEMO ? demoState() : defaultState()); if(ok) save(); return ok; };
  try{ good = JSON.parse(localStorage.getItem(GOOD_KEY) || 'null'); }catch(e){}
  if(!raw && !DEMO && good && good.raw){   // the save is gone but its copy is still here: that is not a new player
    try{ if(tryOpen(readSave(good.raw))){ loadIssue = { restored: good.day, missing: true }; save(); return true; } }catch(e){}
    try{ localStorage.setItem(DAMAGED_KEY, good.raw); }catch(e){}
    loadIssue = { restored: '' }; }
  if(!raw){ firstRun = !DEMO; return fresh(); }
  lastRaw = raw;
  try{ s = readSave(raw); }catch(e){}
  if(s && tryOpen(s)){
    if(!good || good.day !== todayKey()) try{ localStorage.setItem(GOOD_KEY, JSON.stringify({ day: todayKey(), raw })); }catch(e){}
    if(!DEMO && !state.met && !state.profile.name && !state.tasks.length && !Object.keys(state.log).length) firstRun = true;   // closed before tapping Begin
    return true;
  }
  try{ localStorage.setItem(DAMAGED_KEY, raw); }catch(e){}
  try{ if(good && good.raw && tryOpen(readSave(good.raw))){ loadIssue = { restored: good.day }; save(); return true; } }catch(e){}
  if(s) return false;
  loadIssue = { restored: '' }; firstRun = !DEMO; return fresh();
}
function damagedSave(){ try{ return localStorage.getItem(DAMAGED_KEY) || ''; }catch(e){ return ''; } }
let saveWarned = false;
var dataDirty = false;
let lastRaw = '';   // the save as this window last wrote or read it
function store(){ const raw = JSON.stringify(state); localStorage.setItem(STORE_KEY, raw); lastRaw = raw; }
const storeOrMakeRoom = () => { try{ store(); }catch(e){ if(!makeRoom()) throw e; store(); } };   // friends' cards never stand in the way of progress
const storeQuietly = () => { try{ storeOrMakeRoom(); }catch(e){} };
function save(){ dataDirty = true; try{ schedulePublish(); }catch(e){} try{ storeOrMakeRoom(); }catch(e){ if(!saveWarned){ saveWarned = true; toast('Not saved','This browser is blocking storage, so progress will reset when you close it.','shield'); } } }
// The app is open in another window too: take over what was saved there instead of overwriting it.
function adoptOtherWindow(){
  let raw = null; try{ raw = localStorage.getItem(STORE_KEY); }catch(e){}
  if(!raw || raw === lastRaw) return false;
  const was = state, day = viewDate; let s = null; try{ s = readSave(raw); }catch(e){}
  if(!s || !tryOpen(s)){ state = was; R = compute(); viewDate = day; return false; }
  lastRaw = raw; viewDate = day <= R.today ? day : R.today; dataDirty = false; closeSheet(); render(); return true;
}

let state = null, firstRun = false, opened = false;   // set by openSave() once everything below is loaded (80-events.js)

