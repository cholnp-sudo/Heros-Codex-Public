/* ============ The month as a short film: the camp day by day, and a music roll that plays what you did ============ */
// Opened from the page of a month (monthSheet in 44). Nothing about it is saved: filmOf(p) works out from the save what the camp looked like on each day, monthTune() (48-film-tune) writes the tune, and filmReel() paints any moment of it, so the same month is always the same film.
// It can be shared, so no name of a quest, a skill or anything else a person typed is in it, apart from the name of your hero, which can be left out before saving.
// least: days with something done before a month has a film. video: how many bits a second a video takes, about 9 MB for a month. wide: about how many art pixels it is wide. roll: the most rows of pixels the holes may take. loud: how loud the tune is on average. hours: the three lights of a day: its glow in the morning and in the evening, the day, and the night.
const FILM = { least:8, fps:24, wide:222, roll:84, loud:.075, video:2.5e6, hours:[17.7, 15.2, 21.5] };
const filming = () => !!document.querySelector('.film'), hasFilm = p => !isYear(p) && recapOf(p).active>=FILM.least;

/* ---- What the save tells about a day that is over ---- */
// Where the camp stood on day k: where it is now since the day it arrived, and before that wherever a fight or the day a place was found says. Before any of that it was the Wildwood, where every trail begins. The last day before another place is a day on the road, and so are days on which places were only passed, because the next one follows a day later.
// A place that was chosen on the map, as it went before 2026-12-26 (went, freed), says nothing about where the camp was.
function campOn(k){
  const T = state.trail, P = onRoad(); if(P && k>=P.start) return 'road'; if(T.on && k>=T.on) return T.at;
  const W = state.boss.weeks, chosen = [...Object.values(T.went||{}), ...Object.values(T.freed||{})], L = STOPS.filter(q=>T.found[q.id] && !chosen.includes(q.id) && !(q.id==='wood' && T.found.wood===T.from)).map(q=>[T.found[q.id], q.id]);
  for(const w in W) if(W[w].place) L.push([w, W[w].place]); if(P) L.push([P.fight ? P.fight.k : addDays(P.start,-1), T.at]); if(T.on) L.push([T.on, T.at]); if(!L.length) return T.at;
  L.sort((a,b)=>a[0]<b[0] ? -1 : a[0]>b[0] ? 1 : 0); const next = L.find(x=>x[0]>k), last = [...L].reverse().find(x=>x[0]<=k), at = last ? last[1] : 'wood'; return next && next[1]!==at && addDays(k,1)===next[0] ? 'road' : at; }
// The boss that stood there on day k, how much of it was left at the end of the day, and whether it fell.
function bossOn(k){
  const P = onRoad(), left = P && P.fight, W = left ? { ...state.boss.weeks, [left.k]:left.w } : state.boss.weeks, end = w => W[w].won || (left && w===left.k ? P.start : fightEnd(w));   // a fight the camp has just left comes along on the trip
  const wk = Object.keys(W).sort().reverse().find(w=>w<=k && k>=W[w].at && k<=end(w) && BOSSES.some(b=>b.id===W[w].id)); if(!wk) return null; const w = W[wk], days = {}; for(const d in R.days) if(d<=k) days[d] = R.days[d];
  return { id:w.id, won:w.won===k, first:k===[wk, w.at].sort().pop(), left:w.hp ? Math.max(0, 1-addHits(wk, { ...w, keep:undefined }, days).sum/w.hp) : 1 }; }
const wonOn = b => Object.values(state.boss.weeks).filter(w=>b && w.id===b.id && w.won).map(w=>w.won).sort()[0] || '9999';
// A scene won from a boss hides the place, and is rolled up when the camp moves on: so it has only been there since the camp is.
const sceneOn = (k, place) => { const s = bossScene(); return s && place!=='road' && !onRoad() && k>=(state.trail.on||'') && k>=wonOn(BOSSES.find(b=>b.kind==='scene' && b.gift===s)) ? s : ''; };
// Companions by what they are: the names people gave them stay out of it, and so do those that echo the name of a skill.
const petKind = p => { const s = p.group==='skill' && state.skills.find(x=>x.id===p.skill), [word] = PET_FORMS[p.form]||['']; return s && Array.isArray(s.pets) && s.pets.length ? word+(CREATURES[p.sprite]||'Companion') : p.name; };
// Shiny colors show from the day they were given.
const lookOn = (p, k) => { const L = petLook(p); return L.shiny && !p.rare && !((shineOf(p.id)||{}).k<=k) ? { ...L, shiny:false } : L; };
// One short line for what was worth a word. The first ones matter most.
function newsOn(k, place, was, boss){
  const d = R.days[k], y = R.days[addDays(k,-1)], L = [], say = (rank, text) => L.push({ rank, text }), article = s => /^the /i.test(s) ? s : 'The '+s;
  if(boss && boss.won) say(9, `${bossById(boss.id).name} is beaten`);
  for(const f of FEATS) if(state.feats.won[f.id]===k && state.feats.open[f.id]) say(8, f.name);
  for(const p of petDefs()) if(!p.starter && R.pets[p.id]===k && p.id!==(state.profile.starter||'p_cat')) say(7, `${petKind(p)} joins you`);
  for(const q of STOPS) if(state.trail.found[q.id]===k && !(q.id==='wood' && k===state.trail.from)) say(5, `${article(q.name)}: found`);
  if(was && place!==was && place!=='road') say(6, stopById(place).name);
  for(const [id, name] of [['streak30','the Unbroken'],['gold30','the Gilded'],['perfect','the Flawless'],['allskills','of Many Talents']]) if(R.ach[id]===k) say(6, `New title: ${name}`);
  if(d && y && d.lv>y.lv){ const T = titleDefs(R).find(t=>t.id==='L'+d.lv); say(T ? 6 : 3, T ? `Level ${d.lv}, ${T.name}` : `Level ${d.lv}`); }
  const wk = R.weeks[weekStart(k)]; if(wk && wk.medal==='gold' && addDays(weekStart(k),6)===k) say(6, 'A gold week');
  for(const b of state.camp.built) if(b.k===k && b.l===1 && b.id!=='fire') say(4, `${article((CAMP.find(c=>c.id===b.id)||{}).name||'camp')} is up`);
  for(const b of townSteps()) if(b.k===k && b.l===1 && b.place===place) say(4, 'First houses');
  if(d && d.full && d.medal==='gold') say(2, 'Everything done');
  return L.sort((a,b)=>b.rank-a.rank)[0] || null; }
// The whole month, day by day. rows: one for each quest done at least once, the most frequent at the bottom.
function filmOf(p){
  const X = recapOf(p), a = firstDay(p)<R.start ? R.start : firstDay(p), z = lastDay(p)<R.today ? lastDay(p) : R.today, count = {}, days = [], defs = petDefs(), decos = decoShown(), mount = bossMount(), mountFrom = mount ? wonOn(BOSSES.find(b=>b.kind==='mount' && b.gift===mount)) : '';
  for(let k=a; k<=z; k=addDays(k,1)) for(const [id, it] of Object.entries((R.days[k]||{}).items||{})) if(it.val>0) count[id] = (count[id]||0)+1;
  const rows = Object.keys(count).sort((x,y)=>count[y]-count[x] || (x<y ? -1 : 1)), rowOf = Object.fromEntries(rows.map((id,i)=>[id,i])); let was = '';
  for(let k=a; k<=z; k=addDays(k,1)){
    const d = R.days[k] || { items:{} }, on = Object.keys(d.items).filter(id=>d.items[id].val>0).map(id=>rowOf[id]).sort((x,y)=>x-y), place = campOn(k), theme = sceneOn(k, place), boss = place==='road' ? null : bossOn(k), away = !!awayAt(k), eggs = [state.egg, ...state.trips.eggs], n = R.eggs.findIndex((g,i)=>(eggs[i]||{}).from<=k && !(R.pets[g.id]<=k));
    const D = { k, on, place, theme, boss, away, board:k>=state.boss.from, medal:d.medal||'', gold:d.medal==='gold', heat:Math.min(1, d.ratio||0), burns:on.length>0 || !!d.shielded, pet:d.ally && defs.find(q=>q.id===d.ally.id) || null, egg:n>=0 && place!=='road' ? R.eggs[n].sprite+'|'+R.eggs[n].kind : '', tree:place==='road' || treeSize(k.slice(0,4), k)<0 ? null : [treeSize(k.slice(0,4), k), seasonOf(+k.slice(5,7)-1)], gear:Object.fromEntries(GEAR.map(g=>[g.id, gearLv(g.id, k)])),
      LV:Object.fromEntries(CAMP.map(b=>[b.id, campLv(b.id, k)])), shown:[...decos.filter(q=>q.day<=k).map(q=>q.f), ...(mount && mountFrom<=k ? [mountPole(mount)] : [])] };
    D.news = newsOn(k, place, was, boss); D.friend = defs.some(q=>!q.starter && R.pets[q.id]===k && q.id!==(state.profile.starter||'p_cat')); D.key = [place, theme, townLv(place, k), JSON.stringify(D.LV), D.shown.map(f=>f.id), !!D.egg, D.board, D.tree].join('|'); days.push(D); was = place; }
  // A line needs two days to be read, so what matters most goes first and the others have to leave it room.
  const said = []; for(const [i, D] of [...days.entries()].filter(x=>x[1].news).sort((x,y)=>y[1].news.rank-x[1].news.rank || x[0]-y[0])) if(said.every(j=>Math.abs(j-i)>=3)) said.push(i); const lines = said.sort((x,y)=>x-y).map(i=>({ day:i, text:days[i].news.text }));
  const nums = [[X.quests, X.quests===1 ? 'quest done' : 'quests done'], [X.active, X.active===1 ? 'day by the fire' : 'days by the fire'], X.bosses.length ? [X.bosses.length, X.bosses.length===1 ? 'boss beaten' : 'bosses beaten'] : X.medals.gold ? [X.medals.gold, X.medals.gold===1 ? 'gold day' : 'gold days'] : X.to>X.from ? [X.to, 'your new level'] : X.pets.length ? [X.pets.length, X.pets.length===1 ? 'new companion' : 'new companions'] : null].filter(Boolean);
  return { p, month:monthName(p), year:p.slice(0,4), days, rows:rows.length, lines, nums, tune:monthTune(p, days.map(D=>({ on:D.on, gold:D.gold, boss:!!(D.boss && D.boss.won), friend:D.friend })), rows.length) }; }

/* ---- The picture ---- */
// F: filmOf(). W: art pixels across. up: how much sky lies above the camp at most. still: for people who asked their phone for less movement: one evening light, nothing in motion, soft changes from day to day.
// jobs: everything that has to be painted, in small steps and in the order it is needed. at(g, t, view) paints the film at t seconds; what that moment needs and isn't there yet is painted first. view: { z, H, top, foot }: screen dots for each art pixel, the height, what stays free at the top, and the table below the roll.
function filmReel(F, W, up, still){
  let day = 0; const stage = makeCamp(true), { AT, H:CH, HOR, BN, NIGHT, FW, FH } = stage, N = F.days.length, S = F.tune, ax = id => Math.round(W*AT[id][0]), ay = id => AT[id][1], jobs = [], job = (rank, cost, f) => { Object.assign(f, { rank, cost, day }); jobs.push(f); return f; }, lands = {}, sets = {}, asked = {}, actors = {}, { mix, css } = Scenery, clamp = v => v<0 ? 0 : v>1 ? 1 : v, ease = q => { q = clamp(q); return q*q*(3-2*q); };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, month = +F.p.slice(5)-1, hours = still ? [FILM.hours[0]] : FILM.hours, LAST = hours.length-1;
  const ask = D => ({ W, up, month, day:D.k, place:D.place, theme:D.theme, LV:D.LV, shown:D.shown, egg:!!D.egg, board:D.board, tree:D.tree, burns:true, you:!D.away, pet:!!D.pet }), actor = (name, look, n, x, foot, near, reach, s, D) => {
    const key = name+JSON.stringify(look); if(actors[key]) return actors[key]; const Q = ask(D), A = actors[key] = { name, N:n, frames:[], wait:0, ms:MODELS[name].ms }; let first = null;
    for(let i=0;i<(still ? 1 : MOD_FRAMES);i+=n===BN ? 2 : 1){ const odd = i%2===1; job(i ? 1 : 0, i ? 8 : 25, ()=>{ if(!first){ const M = modelFrame(name, 0, n); A.maxY = M.maxY; A.body = Light.body(name, look, n); A.glow = look.aura || look.shiny && modelPixels(name, look, 0).glowCol; first = 1; } const M = modelFrame(name, i, n), y0 = foot(A.maxY), P = A.frames[i] = { open:pixelCanvas(M.open, M.N+2, 1), shut:pixelCanvas(M.shut, M.N+2, 1) }; P.day = Light.keep(A.body, i, [], .04, NIGHT); P.night = Light.keep(A.body, i, [], .4, NIGHT); P.warm = Light.keep(A.body, i, stage.lightsAt(x+1, y0+1, near, reach, s, Q), .4, NIGHT); if(!odd) A.ready = !--A.wait; }).odd = odd; if(!odd) A.wait++; }
    return A; };
  // Everything is asked for in the order in which it is seen: the land and the camp of each day with one picture of every creature (rank 0), and how they move a little later (rank 1): until then they stand still. cost: about how long it takes, compared with the others.
  F.days.forEach((D, n)=>{ day = n;
    if(!sets[D.key]){ const s = sets[D.key] = []; [...hours.keys()].reverse().forEach(i=>{ day = i===LAST ? n : n+.3; const Q = { ...ask(D), h:hours[i] }, key = stage.landKey(Q); if(!asked[key]){ asked[key] = 1; for(const j of [0,1,2]) job(0, [60,12,28][j], ()=>stage.landStep(Q, lands, j)).land = true; } job(0, 10, ()=>{ s[i] = stage.still(Q, lands, i===LAST); }); }); day = n; }
    D.set = sets[D.key]; D.hero = D.away ? null : actor(HERO.model(state.hero, D.gear, 'rest<'), {}, HERO.N, ax('you')-(HERO.N+2)/2, m=>ay('you')-m-2, 15, 90, 1.8, D);
    D.ally = D.pet && actor(D.pet.sprite, lookOn(D.pet, D.k), undefined, ax('pet')-25, m=>ay('pet')-m-2, 15, 90, 1.8, D); D.foe = D.boss && actor('boss_'+D.boss.id, {}, BN, ax('boss')-BN/2-1, m=>HOR-m+2-Math.round(MODELS['boss_'+D.boss.id].lift*1.5), 40, 124, 1.6, D); });

  const order = f => { jobs.sort((x,y)=>f(x)-f(y)); }, slowly = () => { jobs.splice(0, jobs.length, ...jobs.filter(j=>!j.odd)); order(x=>x.day+x.rank*99); }; order(x=>x.day+x.rank*2.5);   // slowly: for a slow phone every other movement is enough, and all of them last
  // Whatever a day needs is painted in time (see step() in 48-film-show). Should it ever not be, the film waits for it here.
  const waits = n => jobs.findIndex(j=>!j.rank && j.day<=n), need = n => { for(let i; (i=waits(n))>=0;) jobs.splice(i,1)[0](); };

  /* The sun, the moon and the egg */
  const disc = f => { const c = sheet(44,44); f(c.getContext('2d')); return c; }, suns = [0,.5,1].map(a=>disc(g=>Scenery.sun(g, 22, 22, a))), moon = disc(g=>Scenery.moon(g, 22, 22, [16,22,52])); let eggs = {}; const eggC = id => eggs[id] = eggs[id] || (()=>{ const c = sheet(24,24), g = c.getContext('2d'); for(const [x,y,col] of eggPixels(2, ...id.split('|'))){ g.fillStyle = col; g.fillRect(x+5,y+2,1,1); } for(const [dx,dy,col] of ITEMS({ id:'nest' }).px){ g.fillStyle = css(col); g.fillRect(12+dx,20+dy,1,1); } return c; })();

  /* The roll: paper between two spools, a row for each quest, a column for each day */
  const rh = Math.max(2, Math.min(8, Math.floor(FILM.roll/Math.max(1, F.rows)))), RH = Math.max(34, F.rows*rh+16), BOX = RH+15, cw = Math.max(4, Math.min(12, Math.floor((W-30)/N))), x0 = Math.round((W-cw*N)/2), y0 = 9+Math.round((RH-F.rows*rh)/2), holeAt = (i, q) => [x0+i*cw+1, y0+(F.rows-1-q)*rh+(rh>3 ? 1 : 0), cw-2, Math.max(1, rh-(rh>3 ? 2 : 1))];
  const table = sheet(W, 160), paper = sheet(W, BOX), holes = sheet(W, BOX), lit = sheet(W, BOX); let punched = 0;
  table.getContext('2d').drawImage(Light.pic(W, 160, (x, y)=>{ const plank = Math.floor(y/19), e = y%19, v = Math.sin((x+plank*37)*.04+Math.sin(y*.8)*1.7+y*1.3), c = e===0 ? [24,14,12] : e===1 ? [74,46,31] : v>.8 ? [44,27,21] : v<-.9 ? [64,40,28] : [54,33,24], k = y<3 ? .55 : 1-Math.min(.35, y/300); return [...c.map(n=>n*k), 1]; }), 0, 0);
  (g=>{ const dot = (x,y,w,h,c)=>{ g.fillStyle = c; g.fillRect(x,y,w,h); }, wood = [[92,58,36],[74,45,30],[58,35,26],[112,72,42]].map(css), rnd = seeded('roll'); dot(0,0,W,BOX,wood[1]); for(let y=0;y<BOX;y+=1) for(let x=0;x<W;x++){ const v = Math.sin(x*.045+Math.sin(y*.9)*1.6+y*1.7); if(v>.72) dot(x,y,1,1,wood[2]); else if(v<-.86) dot(x,y,1,1,wood[0]); }
    dot(0,0,W,1,'#241610'); dot(0,1,W,1,wood[3]); dot(0,BOX-1,W,1,'#1a0f0c'); dot(0,BOX-2,W,1,wood[2]); const L = 6, Rr = W-6, tones = ['#c9ab70','#dcc28c','#e8d3a2','#efdcb0'];
    dot(L-2,7,W-8,RH+4,'#1c100c'); for(let x=L;x<Rr;x++){ const e = Math.min(x-L, Rr-1-x), t = e<3 ? 0 : e<8 ? 1 : e<16 ? 2 : 3; for(let y=9;y<9+RH;y++) dot(x,y,1,1,tones[Math.max(0, t-((x*7+y*13)%16<(e%8)/3 ? 1 : 0)-(rnd()<.02 ? 1 : 0))]); } dot(L,9,Rr-L,1,'#f8ecca'); dot(L,8+RH,Rr-L,1,'#b0925a');
    for(let x=L+12;x<Rr-10;x+=5){ dot(x,11,2,1,'#8a6a42'); dot(x,6+RH,2,1,'#8a6a42'); } for(let i=0;i<=N;i++) if(i%7===0 || i===N) for(let y=14;y<4+RH;y+=2) dot(x0+i*cw-(i===N ? 0 : 1),y,1,1,'#cdb27a');
    for(const x of [2, W-8]){ dot(x,5,6,RH+8,'#6b4a26'); dot(x+1,5,1,RH+8,'#a87c42'); dot(x+2,5,2,RH+8,'#8a6234'); for(const y of [4, RH+11]){ dot(x-1,y,8,3,'#8a6420'); dot(x,y,6,1,'#f2cd78'); dot(x,y+1,3,1,'#d9ad55'); } } dot(9,4,W-18,1,'#d9ad55'); dot(9,5,W-18,1,'#7a5a22'); })(paper.getContext('2d'));
  // The holes are punched under the title, while the pictures are painted, and the last ones before the needle comes.
  const all = F.days.flatMap((D, i)=>D.on.map(q=>[i,q])), hg = holes.getContext('2d'), lg = lit.getContext('2d'), glowAt = {}; for(const h of S.hits) glowAt[h.day+'|'+h.q] = h.t; let lamp = 0;
  const punch = share => { for(const to = Math.round(all.length*clamp(share)); punched<to; punched++){ const [x,y,w,h] = holeAt(...all[punched]); hg.fillStyle = '#3a2417'; hg.fillRect(x,y,w,h); hg.fillStyle = '#5c3b22'; hg.fillRect(x,y+h-1,w,1); } };
  const lightUp = t => { for(; lamp<S.hits.length && S.hits[lamp].t<=t; lamp++){ const [x,y,w,h] = holeAt(S.hits[lamp].day, S.hits[lamp].q); lg.fillStyle = '#c4551b'; lg.fillRect(x,y,w,h); lg.fillStyle = '#ec8a34'; lg.fillRect(x,y,w,Math.max(1, h-1)); } };
  const rewind = () => { lamp = 0; lg.clearRect(0,0,W,BOX); };

  /* One moment */
  const cv = sheet(W, up+CH), g = cv.getContext('2d'), cA = sheet(W, 70), cB = sheet(W, 70); let fireAt = -1, embers = null;
  const oval = (x,y,rx,ry,a) => { g.globalAlpha = a; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x,y,rx,ry,0,0,6.3); g.fill(); g.globalAlpha = 1; }, dab = (x,y,c,a=1,w=1,h=1) => { if(a<=0) return; g.globalAlpha = Math.min(1,a); g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),w,h); g.globalAlpha = 1; };
  // u: how many days have gone by. Which two pictures are on, and how far the second has come: each night melts into the next morning.
  function light(u){
    const day = Math.max(0, Math.min(N-1, Math.floor(u))), q = u-day, d = i => F.days[Math.max(0, Math.min(N-1, i))]; if(still){ const w = u<0 || q>=1 ? 1 : ease(q/.45), was = d(day-1); return { D:d(day), q:.5, a:[was.set[0], was], b:[d(day).set[0], d(day)], w, sun:-1, night:.55 }; }
    const m = (i, h, j, k, w) => ({ D:d(day), q, a:[d(i).set[h], d(i)], b:[d(j).set[k], d(j)], w:ease(w), sun:(q-.02)/.72 }), X = u<-.16 || u>N-.14 ? m(day, 2, day, 2, 1) : q<.16 ? m(day-1, 2, day, 0, (q+.14)/.3) : q<.42 ? m(day, 0, day, 1, (q-.16)/.26) : q<.66 ? m(day, 1, day, 0, (q-.42)/.24) : q<.86 ? m(day, 0, day, 2, (q-.66)/.2) : m(day, 2, day+1, 0, (q-.86)/.3);
    X.night = (X.a[0].E.dark>.7 && !X.a[0].E.up ? 1-X.w : 0)+(X.b[0].E.dark>.7 && !X.b[0].E.up ? X.w : 0); return X; }
  function scene(t, u, L){   // t: seconds for whatever moves by itself, u: the day
    const { D, q, a:[A], b:[B], w, night } = L, s = still ? 0 : t, dark = A.dark+(B.dark-A.dark)*w, two = (f, k=1) => { g.globalAlpha = k; f(A); if(A!==B && w>0){ g.globalAlpha = w*k; f(B); } g.globalAlpha = 1; }, fx = ax('fire'), fy = ay('fire'), heat = D.burns ? .3+.7*D.heat : .06, warmth = D.burns ? Math.min(1, .5+.5*D.heat)*(still ? 1 : .93+.05*Math.sin(s*9)+.03*Math.sin(s*23)) : .12, over = u>=N ? ease((u-N)/2) : 0;
    g.setTransform(1,0,0,1,0,0); g.imageSmoothingEnabled = false; two(X=>g.drawImage(X.sky,0,0)); g.setTransform(1,0,0,1,0,up);
    const open = X => !(X.land && X.land.inside), sa = Math.max(night, 0); if(sa>.05) for(const [x,y,p,big] of (B.stars.length ? B : A).stars){ const v = sa*(.45+(still ? .3 : .45*Math.sin(t*1.4+p))); dab(x, y, open(B) ? '#fff' : '#8ff7e0', v); if(big && v>.5) for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]) dab(x+i,y+j,'#fff',v*.3); }
    if(open(A) && open(B)){ const high = L.high, arc = v => Math.sin(clamp(v)*Math.PI);
      if(L.sun>=0 && L.sun<=1){ const x = W*(.04+.92*L.sun), y = 62-arc(L.sun)*(high+24), k = arc(L.sun), pic = suns[k<.45 ? 0 : k<.8 ? 1 : 2]; g.globalAlpha = Math.min(1, k*6)*(1-night); g.drawImage(pic, Math.round(x-22), Math.round(y-22)); }
      // it comes out when the title is gone, or it would stand behind the words
      if(night>.02){ const m = still ? .3 : u<0 ? .5 : u>=N ? .486+.42*ease((u-N)/6) : ((q+.5)%1-.16)/.7, x = W*(.16+.7*clamp(m)), y = 44-arc(clamp(m))*high*.8; g.globalAlpha = night*(u<0 ? clamp((u+.55)*2) : 1); g.drawImage(moon, Math.round(x-22), Math.round(y-22)); } g.globalAlpha = 1; }
    two(X=>g.drawImage(X.far,0,-up));
    // clouds run across the sky, as they do when days pass in a second
    if(open(A) && open(B)){ const back = Scenery.keep(); [[A,cA],[B,cB]].forEach(([X,c],i)=>{ if(i && (A===B || !w)) return; const k = c.getContext('2d'); k.clearRect(0,0,W,70); X.clouds(); Scenery.clouds(k, W, still ? 9 : 20+t*13, X.dark); }); back(); g.drawImage(cA, 0, -Math.min(26, up*.2)); if(A!==B && w){ g.globalAlpha = w; g.drawImage(cB, 0, -Math.min(26, up*.2)); g.globalAlpha = 1; } }
    if(B.land && B.land.move){ g.save(); B.land.move(g, { ...B.E, dark }, s); g.restore(); }
    const put = (P, x, y, foot, o={}, shut) => { if(!P) return; const go = (img, k) => { if(k<=.02) return; drawPose(g, img, x, y, foot, { ...o, alpha:k*(o.alpha==null ? 1 : o.alpha) }); }; go(P.day, 1); go(P.night, clamp((dark-.06)/.8)); go(P.warm, clamp(night*warmth)); go(shut ? P.shut : P.open, 1); }, frame = A => (i=>A.frames[i] || A.frames[i-i%2])(still || !A.ready ? 0 : Math.floor(t*1000/A.ms*MOD_FRAMES)%MOD_FRAMES);
    // the boss: rises behind the trees on its first day, sinks a little with every hit, and goes down for good when it is beaten
    if(D.foe && u<N+(D.boss.won ? 0 : 99) && u>-1){ const O = D.foe, X = D.boss, fall = X.won ? ease((q-.34)/.42) : 0, rise = X.first && !still ? 1-ease((q+.05)/.3) : 0, hurt = !still && D.on.length ? hump((q-.3)/.3) : 0, y = HOR-O.maxY+2-Math.round(MODELS[O.name].lift*1.5); put(frame(O), ax('boss')-BN/2-1, y+Math.round((1-X.left)*7+rise*46+fall*62), O.maxY+1, { ...(still ? {} : bossIdle(bossMove(X.id), t, X.left<.3, true)), x:Math.round(Math.sin(t*38)*hurt*(X.won ? 2 : 1)), alpha:still ? X.won ? .5 : 1 : Math.min(1-fall**3, u<0 ? clamp(1+u) : 1) }); }
    two(X=>g.drawImage(X.near,0,0)); if(night>.02){ const X = B.warm ? B : A; if(X.warm){ g.globalAlpha = clamp(night*warmth*(X===B && !A.warm ? 1 : 1)); g.drawImage(X.warm,0,0); g.globalAlpha = 1; } } if(still && B.warm){ g.globalAlpha = .7*warmth; g.drawImage(B.warm,0,0); g.globalAlpha = 1; }
    A.flags.forEach(([x,y,c],i)=>{ const o = B.flags[i]; Scenery.flag(g, x, y, s+i*1.7, o ? mix(c, o[2], w) : c, 8); }); if(B.stack && !still) Scenery.smoke(g, B.stack[0], B.stack[1], s, 6, 30, .5, dark);
    if(D.egg){ const x = ax('egg'), y = ay('egg'); oval(x, y, 7, 1.6, .32); g.drawImage(eggC(D.egg), x-12, y-18); g.globalAlpha = 1; }
    // the fire, as high as the day was full
    const step = Math.floor(t*12); if(step!==fireAt && !(still && embers)){ fireAt = step; embers = stage.flames({ ...ask(D), burns:D.burns || over>0 }, Math.max(heat*(.55+.45*clamp(q*1.6)), over)); if(still) for(let i=0;i<30;i++) stage.flames({ ...ask(D), burns:D.burns }, .6); }
    for(const [x,y] of B.torch){ const f = !still && (step*7+x)%2<1 ? 1 : 0; dab(fx+x-1,fy+y-1,'#ec6a22',1,3,2); dab(fx+x-f,fy+y-2,'#f7a531',1,2,2); dab(fx+x,fy+y-3-f,'#ffe9a0',1,1,3); } if(!still && D.burns) Scenery.smoke(g, fx, fy-12-heat*13, s+3, 7, 34, .34, dark); if(embers) g.drawImage(embers, fx-(FW-1)/2, fy-1-B.hi-FH); g.drawImage(B.pit, fx-24, fy-30); g.drawImage(B.pot, fx-24, fy-30);
    const glad = D.gold || D.boss && D.boss.won, at = (q-.42)/.5, hop = kind => !still && glad && at>0 && at<1 && u<N ? reactPose(kind, at, D.gold ? 1.3 : 1) : !still && over>0 && u-N>1 && (u-N)%3<1 ? reactPose(kind, (u-N)%1, 1) : {}, wink = !still && t%4.3<.14;
    if(D.ally && D.ally.frames[0]){ const P = D.ally, y = ay('pet'), o = hop(moveOf(P.name)); oval(ax('pet')+(o.x||0), y, 15-Math.max(0, o.y||0)*.3, 2.2, .32); if(P.glow) for(const r of [18,13,8]){ g.globalAlpha = .1; g.fillStyle = P.glow; g.beginPath(); g.ellipse(ax('pet')+(o.x||0), y-P.maxY-2-(o.y||0)+26, r, r*.9, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; } put(frame(P), ax('pet')-25, y-P.maxY-2, P.maxY+1, o, wink); }
    if(D.hero && D.hero.frames[0]){ const P = D.hero, y = ay('you'), o = hop('hop'); oval(ax('you'), y, 14-Math.max(0, o.y||0)*.3, 2.2, .32); put(frame(P), ax('you')-(HERO.N+2)/2, y-P.maxY-2, P.maxY+1, o, !still && t%5.1<.14); }
    Scenery.firelight(g, fx, fy-4, (.1+.5*dark)*(.4+.6*Math.max(heat, over))*.8);
    // snow, petals, leaves or fireflies, each on a path of its own
    if(!still){ const air = B.land && B.land.drift, kind = air==='snow' ? 'winter' : air==='none' ? '' : Array.isArray(air) ? 'motes' : D.theme ? 'motes' : B.season, n = { winter:44, spring:12, autumn:12, summer:10, motes:18 }[kind]||0, tall = up+CH; for(let i=0;i<n;i++){ const a = i*61%97/97, b = i*37%89/89, v = .5+(i*29%53)/75; if(kind==='summer'){ dab(((a*W+Math.sin(t*.7+i)*9)%W+W)%W, HOR-10+b*50+Math.cos(t*.9+i*2)*4, '#e8f58a', night*(.3+.7*Math.sin(t*2+i))); continue; } const up2 = kind==='motes', y = ((b*tall+(up2 ? -1 : 1)*t*v*(up2 ? 9 : 22))%tall+tall)%tall-up, x = ((a*W+Math.sin(t*.9+i)*7-t*v*(up2 ? 0 : 3))%W+W)%W; dab(x, y, kind==='winter' ? '#fff' : kind==='spring' ? '#f4b8cc' : kind==='autumn' ? '#d9813a' : Array.isArray(air) ? air[i&1] : '#ffe9a0', kind==='winter' ? .35+v*.45 : up2 ? .3+.5*Math.abs(Math.sin(t*1.5+i)) : .9); } } }

  const fonts = { big:'"Cinzel", Georgia, serif', small:'"Roboto Condensed", Arial, sans-serif' };
  function words(G, text, x, y, size, { font='big', color='#f6e3b0', align='center', a=1, weight=700, max=0 }={}){
    if(a<=0 || !text) return; G.font = `${weight} ${size}px ${fonts[font]}`; G.textAlign = align; G.textBaseline = 'alphabetic'; if(max){ const w = G.measureText(text).width; if(w>max){ size = size*max/w; G.font = `${weight} ${size}px ${fonts[font]}`; } }
    G.globalAlpha = Math.min(1, a); G.lineJoin = 'round'; G.lineWidth = Math.max(3, size*.13); G.strokeStyle = 'rgba(12,9,20,.62)'; G.strokeText(text, x, y+size*.03); G.fillStyle = color; G.fillText(text, x, y); G.globalAlpha = 1; }
  const first = () => { const D = F.days[0]; return !!D.set[LAST] && [D.hero, D.ally, D.foe].every(A=>!A || A.frames[0]); };   // can the title be painted?
  // V.name: your hero's name, or nothing. V.bare: nothing is painted yet but the roll.
  function at(G, t, V){
    const { z, H, top=0, foot=0 } = V, rollY = H-foot-BOX+0, campY = rollY-CH+6, u = (t-S.lead)/S.beat, end = t-S.end; if(!V.bare){ need(u>-.2 ? u+.45 : 0); scene(t+(V.s||0), u, Object.assign(light(u), { high:Math.max(6, Math.min(150, campY-top-48)) })); }   // high: how far sun and moon may climb without touching the words
    // it opens close to the fire and draws back as the first morning comes
    const near = still ? 0 : 1-ease((t-S.lead+1.5)/2.1), k = 1+near*.6, vh = (campY+CH)/k, vw = W/k, cx = W*.49, sx = Math.max(0, Math.min(W-vw, cx-vw/2)), sy = up+CH-vh;
    G.setTransform(1,0,0,1,0,0); G.imageSmoothingEnabled = false; G.globalAlpha = 1; if(V.bare){ G.fillStyle = '#0e1122'; G.fillRect(0, 0, W*z, (campY+CH)*z); } else G.drawImage(cv, sx, sy, vw, vh, 0, 0, W*z, (campY+CH)*z);
    if(foot) G.drawImage(table, 0, 0, W, Math.min(160, foot), 0, (H-foot)*z, W*z, Math.min(160, foot)*z);
    const put = c => G.drawImage(c, 0, 0, W, BOX, 0, rollY*z, W*z, BOX*z), box = (x,y,w,h,c,a=1) => { G.globalAlpha = a; G.fillStyle = c; G.fillRect(Math.round(x*z), Math.round((rollY+y)*z), Math.round(w*z), Math.round(h*z)); G.globalAlpha = 1; };
    if(t>0) punch(t/(S.lead-1.4)); put(paper); put(holes); lightUp(t); put(lit);
    // holes that sound just now, and at the end the whole roll once more, from the first day to the last
    for(let i=lamp-1;i>=0 && t-S.hits[i].t<.7;i--){ const a = 1-(t-S.hits[i].t)/.7, [x,y,w,h] = holeAt(S.hits[i].day, S.hits[i].q); box(x-1,y-1,w+2,h+2,'#ffb648',a*.45); box(x,y,w,h,'#fff0b8',a); }
    if(end>0){ const wave = still ? N : end/1.5*N; for(const h of S.hits){ if(h.day>wave) break; const a = still ? .4*ease(end) : 1-ease((wave-h.day)/(N*.45)), [x,y,w,hh] = holeAt(h.day, h.q); if(a>.02){ box(x-1,y-1,w+2,hh+2,'#ffb648',a*.5); box(x,y,w,hh,'#fff0b8',a); } } }
    // the needle on its rail
    if(u>-1.5 && end<.6){ const n = still ? Math.floor(Math.max(0, Math.min(N-1, u)))+.5 : Math.max(-.3, Math.min(N, u)), x = x0+n*cw, a = Math.min(1, (u+1.5)*2, (.6-end)*3); if(!still || u>0){ box(x-.5,7,1,RH+3,'#7a1f14',a); box(x-1,7,.5,RH+3,'#ffd98a',a*.8); box(x-3,2,6,5,'#8a6420',a); box(x-3,2,6,1.5,'#ffe9a0',a); box(x-2,3.5,3,2,'#d9ad55',a); box(x-1,RH+11,2,2,'#d9ad55',a); } }
    // every hole sends a spark up to the fire
    if(!still) for(let i=lamp-1;i>=0 && t-S.hits[i].t<1.15;i--){ const q = (t-S.hits[i].t)/1.15, h = S.hits[i], [x,y] = holeAt(h.day, h.q), e = 1-(1-q)**2, X = x+cw/2+(W*AT.fire[0]-x)*e+Math.sin(q*5+h.q*2)*6*(1-q), Y = rollY+y+(campY+AT.fire[1]-10-rollY-y)*e; if(q<.03) continue; G.globalAlpha = Math.min(1, (1-q)*2); G.fillStyle = h.q&1 ? '#ffe9a0' : '#ffb45c'; const w = q<.5 ? 1.6 : 1; G.fillRect(Math.round(X*z), Math.round(Y*z), Math.round(w*z), Math.round(w*z)); G.globalAlpha = 1; }
    const X = W/2*z, line = y => (top+y)*z, fade = (a, b, out, over=.35) => Math.min(clamp((t-a)/over), clamp((b-t)/out)), room = campY+top>74;
    // the title
    const T = fade(-1, S.lead-.5, .6); if(T>0){ const y = Math.max(34, (campY-top)*.36+10); words(G, F.month, X, line(y), 34*z, { a:T, max:W*z*(y<50 ? .66 : .88) });   // low skies: the name stays clear of the X
      words(G, F.year, X, line(y+15), 12*z, { a:T, font:'small', weight:600, color:'#d8cdb4' }); if(V.name) words(G, V.name, X, line(y+33), 14*z, { a:T, color:'#fff3d6', max:W*z*.7 }); }
    // the day, and what happened
    if(u>-.4 && end<0){ const D = F.days[Math.max(0, Math.min(N-1, Math.floor(u)))], a = Math.min(clamp((u+.4)*2), clamp(-end*2)); words(G, String(+D.k.slice(8)), X, line(32), 30*z, { a, color:D.gold ? '#ffd977' : '#fff7e2' }); words(G, F.month, X, line(43), 9*z, { a, font:'small', weight:600, color:'#efe4cc' }); }
    for(const n of F.lines){ const a = fade(S.lead+(n.day+.3)*S.beat, S.lead+(n.day+3)*S.beat, .25, .2)*clamp(-end*4+.2); if(a>0) words(G, n.text, X, line(62), 14*z, { a, color:'#ffe3a0', max:W*z*.92 }); }
    // the numbers
    if(end>.2){ const n = F.nums.length, gap = Math.min(30, (campY+34-top)/(n+.9)), base = Math.max(16, (campY+20-top-gap*n)*.42); words(G, `${F.month} ${F.year}`, X, line(base), 12*z, { a:clamp((end-.2)*3), color:'#e9ddc4', max:W*z*.8 });
      F.nums.forEach(([v, what], i)=>{ const a = clamp((end-.6-i*.45)*3), y = line(base+gap*(i+.95)); if(a<=0) return; const s = Math.min(27, gap*.92)*z, small = 13*z; G.font = `700 ${s}px ${fonts.big}`; const w1 = G.measureText(fmt(v)).width; G.font = `600 ${small}px ${fonts.small}`; const w2 = G.measureText(what).width, x = X-(w1+w2+7*z)/2; words(G, fmt(v), x, y, s, { a, align:'left', color:'#ffd977' }); words(G, what, x+w1+7*z, y, small, { a, align:'left', font:'small', weight:600, color:'#fff7e2' }); }); }
    G.globalAlpha = 1; }
  // Where the words of a moment stand for someone who listens instead of looking.
  const spoken = t => { const n = F.lines.find(n=>t>=S.lead+n.day*S.beat && t<S.lead+(n.day+3)*S.beat); return t<S.lead ? `${F.month} ${F.year}` : t>S.end ? F.nums.map(x=>`${fmt(x[0])} ${x[1]}`).join(', ') : n ? n.text : ''; };
  return { jobs, slowly, at, punch, rewind, spoken, first, W, tall:up+CH+BOX-6, length:S.length }; }
