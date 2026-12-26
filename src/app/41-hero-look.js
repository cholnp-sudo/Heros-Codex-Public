/* ============ How your hero looks: the pictures of your hero, the creator and the card that announces it ============ */
// state.hero holds only what was chosen. What your hero wears is worked out from the gear you forged (26-relics), so the save never says it twice.
// set: the day you chose a look yourself. off: the day the card on the Quests page was put away. Everyone starts with a random look, which then stays.
function newHero(){ state.hero = { ...luckyLook(), helm:true, set:'', off:'' }; }
// A pleasant one: hair in a color that grows on people most of the time. Dyed hair gets clothes in a cool color, and neither dyed hair nor a dress comes with a beard. In the creator everything goes together. was: the look to get away from.
const LUCK = { hair:{ crest:.3, shaved:.5, scarf:.5 }, extra:{ specs:.16, freckles:.2, scar:.06, earring:.16 } };
function luckyLook(was={}){
  const C = HERO.CHOICES, one = (k, w=()=>1) => { const W = C[k].map(w); let r = Math.random()*W.reduce((a,b)=>a+b,0); return Math.max(0, W.findIndex(v=>(r -= v)<0)); }, id = (k, w) => C[k][one(k, w)][0];
  const strong = ([h,s])=>s>=25 && h>=60, tint = one('tint', c=>strong(c) ? .15 : c[1]<25 && c[2]>55 ? .4 : 1), dyed = strong(C.tint[tint]), outfit = id('outfit');
  return { skin:one('skin'), hair:id('hair', ([x])=>x===was.hair ? 0 : LUCK.hair[x]||1), tint, eyes:one('eyes', ([r,g,b])=>r>g && b>r ? .3 : 1), beard:dyed || outfit==='dress' ? 'none' : id('beard', ([x])=>x==='none' ? 10 : 1),
    extra:C.extra.map(x=>x[0]).filter(x=>Math.random()<(LUCK.extra[x]||.1)), build:id('build'), outfit, cloth:one('cloth', ([h])=>dyed && (h<60 || h>300) ? 0 : 1) }; }
// Anything a save says that can't be chosen gets the first choice instead.
function cleanHero(H){ const C = HERO.CHOICES, ids = k => C[k].map(x=>x[0]);
  for(const k of ['skin','tint','eyes','cloth']) if(!(Number.isInteger(H[k]) && C[k][H[k]])) H[k] = k==='tint' ? 1 : 0; for(const k of ['hair','beard','build','outfit']) if(!ids(k).includes(H[k])) H[k] = ids(k)[0];
  H.extra = Array.isArray(H.extra) ? ids('extra').filter(x=>H.extra.includes(x)) : []; H.helm = H.helm!==false; for(const k of ['set','off']) H[k] = DAY_RE.test(H[k]||'') ? H[k] : ''; }
const heroGear = () => Object.fromEntries(GEAR.map(g=>[g.id, gearLv(g.id)])), heroNow = (pose, bare) => HERO.model(state.hero, bare ? {} : heroGear(), pose);

/* ---- Pictures ---- */
// Finding out which part of your hero each pixel shows is the slow step. It is kept for every shape, so a new color, which moves no pixel, costs next to nothing. cut: only this piece of the picture (x, y, width, height), in a quarter of the time for a head.
const heroShapes = new Map(), HERO_KEEP = 64, heroShape = (L, G, pose, i, cut) => [L.hair,L.beard,L.extra,L.build,L.outfit,L.helm,Object.values(G),pose,i,cut||''].join('|');
function heroTrace(L, G, pose, i, cut){
  const key = heroShape(L, G, pose, i, cut); let F = heroShapes.get(key); if(F) heroShapes.delete(key);
  else { const M = MODELS[HERO.model(L, G, pose)], N = HERO.N, u = 100*M.fit/N, at = (v, o) => v*u+o-o*M.fit; let f = M.f;
    if(cut){ const [x,y,w,h] = cut, B = [at(x,50),at(y,96),at(x+w,50),at(y+h,96)]; f = t => { const D = M.f(t); return { ...D, parts:D.parts.filter(p=>p.box[0]<B[2] && p.box[2]>B[0] && p.box[1]<B[3] && p.box[3]>B[1]).map(p=>({ ...p, box:p.box.map((v,k)=>k<2 ? Math.max(v,B[k]) : Math.min(v,B[k])) })) }; }; }
    MODELS.hero_trace = { ...M, f }; const { out, open, shut } = modelFrame('hero_trace', i); F = { out, open, shut }; delete MODELS.hero_trace; delete modFrameMemo['hero_trace|'+N+'|'+i]; }   // the store of the camp and the fights stays theirs
  heroShapes.set(key, F); if(heroShapes.size>HERO_KEEP) heroShapes.delete(heroShapes.keys().next().value); return F; }
// Its pixels in their colors, with the eyes open or shut: [x, y, color].
function heroDots(L, G, pose, i, shut, cut){
  const F = heroTrace(L, G, pose, i, cut), name = HERO.model(L, G, pose), M = MODELS[name].f(i/MOD_FRAMES), ink = modelInk(name, {}, M), cols = M.eyes.flatMap(e=>(shut ? e.lid : e.px).flatMap(r=>[...r].filter(c=>c!=='.').map(c=>`rgb(${e.col[c]})`))), eyes = {};
  (shut ? F.shut : F.open).forEach(([x,y],k)=>eyes[y*99+x] = cols[k]); return F.out.map(([x,y,m,t])=>[x,y,eyes[y*99+x]||ink(m,t)]); }
function heroCanvas(px, [x0,y0,w,h], cv=document.createElement('canvas')){
  cv.width = w; cv.height = h; const g = cv.getContext('2d'); for(let i=0;i<px.length;){ const [x,y,c] = px[i]; let j = i+1; while(j<px.length && px[j][1]===y && px[j][0]===x+j-i && px[j][2]===c) j++; g.fillStyle = c; g.fillRect(x-x0, y-y0, j-i, 1); i = j; } return cv; }
// Its head alone, for the ring at the top of the Quests page and the Hero tab. It wears no forged sword and shield, or the tip of one would stand there by itself. The page is drawn again with every tap, so the last few are kept.
const headMemo = new Map();
function heroHead(L, { bramble, golem, ...G }={}){
  const key = HERO.model(L, G); if(headMemo.has(key)) return headMemo.get(key); const [x0,y0,n] = G.king && L.helm!==false && HERO.HEADHELM || HERO.HEAD, cut = [x0,y0,n,n];
  const pic = `<svg class="herohead" viewBox="${x0} ${y0} ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(heroDots(L, G, 'rest', 0, false, cut).filter(([x,y])=>x>=x0&&x<x0+n&&y>=y0&&y<y0+n))}</svg>`;
  headMemo.set(key, pic); if(headMemo.size>6) headMemo.delete(headMemo.keys().next().value); return pic; }
// Small pieces of drawing, one after another between the frames, so a tap never waits for more than one of them. first: before the others.
const easel = { first:[], rest:[], on:false };
function later(job, first){ easel[first ? 'first' : 'rest'].push(job); if(!easel.on){ easel.on = true; setTimeout(easelTurn, 16); } }
function easelTurn(){ const t = performance.now(); let job; while((job = easel.first.shift() || easel.rest.shift())){ job(); if(performance.now()-t>4) break; } if(easel.first.length || easel.rest.length) setTimeout(easelTurn, 16); else easel.on = false; }
// Your hero on a canvas of its own: it breathes and blinks. z: screen points for each of its pixels. bare(): its helm is off. strikes: have the strike ready too.
// show(): the look has changed. The first picture is there at once, the rest of the movement follows. tap(): it strikes, or hops (always with hop, and while the strike is still being drawn).
function heroPicture(box, z, { bare=()=>false, strikes=false }={}){
  const N = HERO.N, UP = 6, HOP = 420, cv = document.createElement('canvas'), g = cv.getContext('2d'); let L, G, pics = {}, turn = 0, last = 0, seen = true, on = false, act = '', at = 0;
  cv.className = 'petcv'; cv.width = N; cv.height = N+UP; cv.style.width = N*z+'px'; cv.style.height = (N+UP)*z+'px'; cv.setAttribute('aria-hidden','true');
  const has = (pose, i) => heroShapes.has(heroShape(L, G, pose, i)), near = (pose, i) => { for(let j=0;j<MOD_FRAMES;j++){ const k = (i+MOD_FRAMES-j)%MOD_FRAMES; if(has(pose, k)) return k; } return i; };   // the closest picture that is ready
  const pic = (pose, i, shut) => pics[pose+i+shut] = pics[pose+i+shut] || heroCanvas(heroDots(L, G, pose, i, shut), [0,0,N,N]), long = pose => MODELS[HERO.model(L, G, pose)].ms;
  const paint = t => { let q = act ? (t-at)/(act==='swing' ? long('swing') : HOP) : 0; if(q>=1){ act = ''; q = 0; } const still = STILL.matches, pose = act==='swing' ? 'swing' : 'idle', i = still ? 0 : Math.max(0, Math.floor((act==='swing' ? q : t%long('idle')/long('idle'))*MOD_FRAMES)), up = act==='hop' ? Math.round(Math.sin(q*Math.PI)*UP) : 0;
    g.clearRect(0,0,N,N+UP); g.globalAlpha = .34; g.fillStyle = '#000'; for(let j=-2;j<=2;j++){ const w = Math.round((17-up*.7)*Math.sqrt(1-j*j/6)); g.fillRect(33-w, 61+UP+j, w*2, 1); } g.globalAlpha = 1; g.drawImage(pic(pose, near(pose, i), !still && !act && t%4300<140), 0, UP-up); };
  const loop = t => { if(!cv.isConnected || !seen || STILL.matches){ on = false; return; } const fps = act ? 24 : 12; if(t-last>=1000/fps-4){ last = t; paint(t); } nextPicture(loop, fps); }, start = () => { if(!on && seen && !STILL.matches){ on = true; requestAnimationFrame(loop); } };
  const show = () => { L = { ...state.hero, helm:state.hero.helm && !bare() }; G = heroGear(); pics = {}; act = ''; const mine = ++turn; paint(performance.now()); start(); if(STILL.matches) return;
    for(const pose of strikes ? ['idle','swing'] : ['idle']) for(let i=0;i<MOD_FRAMES;i++) if(!has(pose, i)) later(()=>{ if(mine===turn && cv.isConnected) heroTrace(L, G, pose, i); }); };
  box.innerHTML = ''; box.appendChild(cv); show(); if(window.IntersectionObserver) new IntersectionObserver(S=>{ seen = S[S.length-1].isIntersecting; if(cv.isConnected) start(); }).observe(cv);
  return { show, tap(hop){ const t = performance.now(); if(STILL.matches || act==='swing' || act && t-at<HOP*.6) return; act = !hop && strikes && Array.from({ length:MOD_FRAMES }, (_,i)=>has('swing', i)).every(Boolean) ? 'swing' : 'hop'; at = t; start(); } }; }

/* ---- The creator ---- */
// One part at a time. A choice is shown as a small picture of your own hero (pics) or as a color (dots). A name stands above a group only where it isn't plain what it changes.
const LOOK_PARTS = [
  { id:'hair', name:'Hair', groups:[['pics','hair'],['dots','tint']] },
  { id:'face', name:'Face', groups:[['dots','skin','Skin'],['dots','eyes','Eyes'],['pics','beard','Beard'],['pics','extra','Extras']] },
  { id:'body', name:'Body', groups:[['pics','build']] },
  { id:'clothes', name:'Clothes', groups:[['pics','outfit'],['dots','cloth']] } ];
const FIGURE = [12,8,42,56], lookWith = (k, v) => ({ ...state.hero, helm:false, [k]:k==='extra' ? [v] : v });
// The piece of your hero that shows a choice best: all of it, its head, or for beards and extras only its face, close up.
function lookCut(k){ const [x,y,n] = HERO.HEAD, face = (up, h) => [x+(n>>1)-11, y+n-up, 22, h]; return k==='build' || k==='outfit' ? FIGURE : k==='beard' ? face(16,16) : k==='extra' ? face(18,15) : [x,y,n,n]; }
// A color in words, for screen readers.
function colorWord([r,g,b]){
  const M = Math.max(r,g,b)/255, m = Math.min(r,g,b)/255, l = (M+m)/2, d = M-m, s = d ? d/(1-Math.abs(2*l-1)) : 0; if(s<.36 && l<.22) return 'Black'; if(s<.4 && l>.8) return 'White'; const say = w => l<.25 ? 'Dark '+w : l>.7 ? 'Light '+w : w[0].toUpperCase()+w.slice(1); if(s<.2) return say('gray');
  const [R,G,B] = [r,g,b].map(v=>v/255), h = (M===R ? (G-B)/d+6 : M===G ? (B-R)/d+2 : (R-G)/d+4)*60%360; return say(h<13 || h>=345 ? 'red' : h<42 ? s<.65 && l<.5 ? 'brown' : 'orange' : h<66 ? 'gold' : h<160 ? 'green' : h<195 ? 'teal' : h<255 ? 'blue' : h<290 ? 'purple' : 'pink'); }
// title: a heading that stands in the picture, where it takes no room from the choices.
const creatorHTML = (land, title) => `<div class="mkshow">${land}${title ? `<h2>${title}</h2>` : ''}<button type="button" class="mkpet" id="f-lookpet" hidden></button><button type="button" class="mkyou" id="f-lookyou" aria-label="Your hero"></button><button type="button" class="heroedit" id="f-lookback" hidden><span>${svg('left')}Undo</span></button></div>
  <div class="mkbar"><div class="segs mktabs">${LOOK_PARTS.map(p=>`<button type="button" data-lookpart="${p.id}">${p.name}</button>`).join('')}</div></div><div class="mkpart" id="f-lookpart"></div>`;
// Fills creatorHTML() inside root. pet: who stands beside your hero. keep(): something was changed. Returns lucky(), the random look.
function creator(root, { pet, keep }){
  const q = x=>root.querySelector(x), all = x=>root.querySelectorAll(x), C = HERO.CHOICES, helmed = heroGear().king>0; let part = LOOK_PARTS[0], turn = 0;
  const you = heroPicture(q('#f-lookyou'), 4, { bare:()=>part.id==='hair' || part.id==='face', strikes:true }); q('#f-lookyou').onclick = ()=>you.tap();
  const box = q('#f-lookpet'); if(pet){ box.hidden = false; box.setAttribute('aria-label', petTitle(pet)); const live = petPortrait(box, pet, true, 3); box.onclick = ()=>live.react(); }
  const picks = (k, name) => `<div class="mkpics ${k}" role="group" aria-label="${name||part.name}">${C[k].map(([id,n])=>`<button type="button" data-look="${k}" data-v="${id}"><canvas aria-hidden="true"></canvas><span>${n}</span></button>`).join('')}</div>`;
  const dots = (k, name) => { const n = C[k].length, half = Math.ceil(n/2); return `<div class="mkdots ${k}" role="group" aria-label="${name||'Color'}" style="--n:${n>8 ? half : n};--m:${n>6 ? half : n}">${C[k].map((c,i)=>`<button type="button" data-look="${k}" data-v="${i}" aria-label="${k==='skin' ? 'Skin' : k==='eyes' && i===3 ? 'Hazel' : colorWord(k==='eyes' ? c : HERO.rgb(c))}, ${i+1} of ${n}"><i style="background:rgb(${k==='eyes' ? c : HERO.rgb(c)})"></i></button>`).join('')}</div>`; };
  // Hair colors only stay while they show: under a headscarf there may be nothing left to color.
  const tintShows = () => { const cut = lookCut('hair'), [A,B] = [0,1].map(tint=>heroDots({ ...lookWith('tint', tint) }, {}, 'rest', 0, false, cut)); return A.some((p,i)=>p[2]!==B[i][2]); };
  const mark = () => { const H = state.hero, tints = q('.mkdots.tint'); if(tints) tints.hidden = !tintShows(); all('[data-look]').forEach(b=>{ const k = b.dataset.look, v = b.dataset.v; b.setAttribute('aria-pressed', k==='extra' ? H.extra.includes(v) : String(H[k])===v); }); };
  // The small pictures, one after another. One that already shows the right thing is left alone.
  const pics = () => { const mine = ++turn; all('.mkpics button').forEach(b=>later(()=>{ if(mine!==turn || !b.isConnected) return; const k = b.dataset.look, L = lookWith(k, b.dataset.v), cut = lookCut(k), cv = b.firstChild, is = HERO.model(L, {}); if(cv.dataset.is===is) return; heroCanvas(heroDots(L, {}, cut===FIGURE ? 'idle' : 'rest', 0, false, cut), cut, cv); cv.dataset.is = is; }, true)); };
  // Every change can be taken back, one after another, so a random look never costs you the one you had.
  const past = [], back = q('#f-lookback'), changed = () => { back.hidden = !past.length; mark(); you.show(); pics(); keep(); }, look = () => { const { helm, set, off, ...L } = state.hero; return L; };
  back.onclick = ()=>{ Object.assign(state.hero, past.pop()); changed(); sfx('tap'); };
  const open = id => { part = LOOK_PARTS.find(p=>p.id===id); all('[data-lookpart]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.lookpart===id));
    q('#f-lookpart').innerHTML = part.groups.map(([kind,k,name])=>`${name ? `<div class="label">${name}</div>` : ''}${kind==='pics' ? picks(k, name) : dots(k, name)}`).join('')+(id==='clothes' && helmed ? switchRow('f-lookhelm', state.hero.helm, 'Wear the helm', '') : '');
    all('.mkpics canvas').forEach(cv=>{ const c = lookCut(cv.parentNode.dataset.look); cv.width = c[2]; cv.height = c[3]; cv.style.cssText = `--w:${c[2]};--h:${c[3]}`; }); mark(); pics(); root.scrollTop = 0;
    all('[data-look]').forEach(b=>b.onclick = ()=>{ const H = state.hero, k = b.dataset.look, v = b.dataset.v; if(k!=='extra' && String(H[k])===v) return; past.push(look()); if(k==='extra') H.extra = C.extra.map(x=>x[0]).filter(x=>(x===v)!==H.extra.includes(x)); else H[k] = Number.isInteger(H[k]) ? +v : v; changed(); sfx('tap'); });
    const helm = q('#f-lookhelm'); if(helm) helm.onchange = ()=>{ state.hero.helm = helm.checked; changed(); }; };
  all('[data-lookpart]').forEach(b=>b.onclick = ()=>{ if(b.dataset.lookpart===part.id) return; open(b.dataset.lookpart); you.show(); sfx('tap'); }); open(part.id);
  return { lucky(){ past.push(look()); Object.assign(state.hero, luckyLook(state.hero)); changed(); you.tap(true); sfx('tap'); } }; }
const luckyBtn = () => `<button type="button" class="btn" id="f-lucky">${svg('die')}<span>Surprise me</span></button>`;
function lookSheet(){
  const keep = () => { state.hero.set = todayKey(); storeQuietly(); }, done = () => { keep(); closeSheet(); render(); };
  openSheet(`${creatorHTML(stopPic(campAt()))}<div class="savebar">${luckyBtn()}<button type="button" class="btn primary" id="f-cancel">Done</button></div>`, root=>{
    root.classList.add('creator'); root.setAttribute('aria-label', 'Your look'); const c = creator(root, { pet:currentCompanion(), keep }); root.querySelector('#f-lucky').onclick = c.lucky; root.querySelector('#f-cancel').onclick = done; }, { leave:done }); }
// For people who already play: one small card on the Quests page, until they have been to the creator or put it away.
const lookCardHTML = () => state.hero.set || state.hero.off || !state.tasks.length ? '' : `<section class="lookcard" aria-label="Your look"><span class="lookhead">${heroHead(state.hero, heroGear())}</span><div><h3>Meet your hero</h3><p>Hair, face, build and clothes are yours to choose.</p></div>
  <div class="btnrow"><button type="button" class="btn primary" data-act="your-look">Change look</button><button type="button" class="linkbtn" data-act="your-look-off">Hide</button></div></section>`;
