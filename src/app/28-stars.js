/* ============ The star map: every gold day lights a star, every finished constellation gives a small gift ============ */
// Gold days are counted from the log, so days from before the map count too. Gifts work from the day after the last star, and never before the map arrived.
const SKY = [
  { id:'cat',      name:'The Hearth Cat',     n:4,  gift:'The fire makes 10% more embers.',            say:'It curled up by the first campfire ever lit and never saw a reason to leave.' },
  { id:'hare',     name:'The Moon Hare',      n:5,  gift:'Expeditions come home 15% sooner.',          say:'It raced the moon across the sky and only lost by a whisker.' },
  { id:'owl',      name:'The Quiet Owl',      n:6,  gift:'Kept oaths earn twice the embers.',           say:'It remembers every promise ever made, and who kept them.' },
  { id:'fox',      name:'The Sly Fox',        n:6,  gift:'Shiny companions are 25% more likely.',      say:'It stole a handful of stardust. You can still see it on its tail.' },
  { id:'elk',      name:'The Great Elk',      n:7,  gift:'Quests earn 10% more embers.',               say:'Its antlers hold up the northern half of the sky.' },
  { id:'tortoise', name:'The World Tortoise', n:8,  gift:'You can hold one more streak shield.',       say:'It has been crossing the sky since before there was one. No hurry.' },
  { id:'phoenix',  name:'The Phoenix',        n:9,  gift:'Beaten bosses pay 50% more embers.',         say:'It goes out every winter. It has come back every single time.' },
  { id:'dragon',   name:'The First Dragon',   n:12, gift:'All your quests hit bosses 10% harder.',     say:'The oldest light up there. Heroes steer by it.', sprite:'elderdragon' },
];
const skyById = id => SKY.find(c=>c.id===id), SKY_TOTAL = SKY.reduce((a,c)=>a+c.n,0), SKY_OLD = '0000-00-00';
function newSky(){ state.sky = { from: todayKey(), order:[], extra:0, seen:'' }; }   // extra: stars that belong to quests deleted since
function cleanSky(s){ s.order = [...new Set(s.order.filter(skyById))]; if(!isFinite(s.extra)) s.extra = 0; }
// Which stars belong to which constellation, in the order you are filling them.
function skyPlan(){ let at = 0; return [...state.sky.order, ...SKY.map(c=>c.id).filter(id=>!state.sky.order.includes(id))].map(id=>{ const n = skyById(id).n; at += n; return { id, n, a:at-n, b:at }; }); }
let skyDone = {};   // constellation: the day it was finished. Filled in by compute() as it goes through the days
const skyOn = (id, k) => !!skyDone[id] && k > skyDone[id] && k >= state.sky.from;
function skyState(gold){
  const lit = Math.max(0, gold.length + state.sky.extra), plan = skyPlan().map(p=>Object.assign(p, { lit: Math.max(0, Math.min(p.n, lit-p.a)) })), cur = plan.find(p=>p.lit<p.n) || null;
  return { lit, gold, plan, cur, done: Object.assign({}, skyDone), n: Object.keys(skyDone).length };
}
const starDay = i => R.sky.gold[i - state.sky.extra] || '';   // the gold day behind a star

// The animals are the 16-bit companions, painted in night blue: every tone of the drawing becomes a tone of the sky.
const skyFrame = id => modelFrame(skyById(id).sprite||id, 0), NIGHT = ['#141c48','#1f2b66','#33448c','#5068b4','#7f98dc','#b4c6f6','#e2eaff'];
const skyBody = {}, skyPaths = id => { if(skyBody[id]) return skyBody[id]; const F = skyFrame(id), eyes = new Map(F.open.map(([x,y,c])=>[x+','+y, parseInt(c.slice(3,5),16)>120 ? NIGHT[6] : NIGHT[0]])); return skyBody[id] = pixelPaths(F.out.map(([x,y,,t])=>[x, y, eyes.get(x+','+y) || NIGHT[t+1]])); };
// The stars sit on the tips of the creature's outline, found by always taking the point furthest from the ones already chosen.
const starMemo = {};
function starPoints(id){
  if(starMemo[id]) return starMemo[id]; const c = skyById(id), F = skyFrame(id), body = new Set(F.out.map(p=>p[0]+','+p[1])), solid = (x,y)=>body.has(x+','+y), edge = [];
  for(const [x,y] of F.out) if(!(solid(x-1,y)&&solid(x+1,y)&&solid(x,y-1)&&solid(x,y+1))) edge.push([x,y]);
  const cx = edge.reduce((a,p)=>a+p[0],0)/edge.length, cy = edge.reduce((a,p)=>a+p[1],0)/edge.length, far = (p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const pick = [edge.reduce((a,p)=>far(p,[cx,cy])>far(a,[cx,cy])?p:a)];
  while(pick.length < c.n) pick.push(edge.reduce((a,p)=>{ const d = Math.min(...pick.map(q=>far(p,q))); return d>a[1] ? [p,d] : a; }, [edge[0],-1])[0]);
  return starMemo[id] = pick.sort((p,q)=>Math.atan2(p[1]-cy,p[0]-cx)-Math.atan2(q[1]-cy,q[0]-cx));
}
// Pixels on a line between two stars, with a gap around each star.
function starLine(p, q){ const n = Math.max(Math.abs(p[0]-q[0]), Math.abs(p[1]-q[1])), out = []; for(let i=2;i<n-1;i++) if(i%3) out.push([Math.round(p[0]+(q[0]-p[0])*i/n), Math.round(p[1]+(q[1]-p[1])*i/n)]); return out; }
function skyArt(id, lit, width){
  const c = skyById(id), P = starPoints(id), full = lit>=c.n, px = [], L = full ? '#8fb0ff' : '#5b76c0';
  for(let i=0;i<P.length;i++){ const j = (i+1)%P.length; if(full || (j && j<lit)) starLine(P[i],P[j]).forEach(([x,y])=>px.push([x,y,L])); }
  P.forEach(([x,y],i)=>{ if(i<lit){ for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) px.push([x+a,y+b,full?'#ffe9a0':'#d9ad55']); px.push([x,y,'#ffffff']); } else for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) px.push([x+a,y+b,'#8296d8']); });
  return `<span class="skyart ${full?'full':''}" style="width:${width}px;height:${width}px"><svg viewBox="-1 -1 ${MOD_N+2} ${MOD_N+2}" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${skyPaths(id)}</svg><svg viewBox="-1 -1 ${MOD_N+2} ${MOD_N+2}" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(px)}</svg></span>`;
}
function skyChipHTML(){ const p = R.sky.cur; return `<button class="eggchip ${R.sky.lit?'warm':''}" data-act="sky" aria-label="Star map: ${p ? `${skyById(p.id).name}, ${p.lit} of ${p.n} stars` : 'every constellation is finished'}"><span>${svg('star')}<b class="num">${p ? `${p.lit}/${p.n}` : R.sky.lit}</b></span></button>`; }
function skyBannerHTML(){ const p = R.sky.cur || R.sky.plan[R.sky.plan.length-1]; return `<button class="vow skybanner" data-act="sky">${skyArt(p.id, p.lit, 52)}<span class="vm"><b>The star map</b><small>${R.sky.cur ? `${skyById(p.id).name}: ${p.lit} of ${p.n} stars` : 'Every constellation is finished'} · ${R.sky.n} of ${SKY.length} complete</small></span><em>Open${svg('right')}</em></button>`; }
function skySheet(pick){
  sawStars();
  const S = R.sky, first = pick || (S.cur || S.plan[S.plan.length-1]).id, rnd = seeded('skymap');
  const dust = Array.from({length:90}, ()=>{ const b = rnd(); return `<rect x="${Math.floor(rnd()*170)}" y="${Math.floor(rnd()*330)}" width="1" height="1" fill="${b>.8?'#fff6b0':'#9fb4ff'}" opacity="${(.2+b*.5).toFixed(2)}"/>`; }).join('');
  const info = id => { const p = S.plan.find(x=>x.id===id), c = skyById(id), full = p.lit===p.n, canNext = !p.lit && S.plan.find(x=>!x.lit).id!==id, last = p.lit ? starDay(p.a+p.lit-1) : '';
    return `<b>${c.name}</b><span class="hint num">${full ? 'Complete' : `${p.lit} of ${p.n} stars`}${last ? ` · ${full?'finished':'last lit'} ${esc(niceDate(last))}` : ''}</span><p>${c.say}</p><p><b style="color:var(--gold)">${full?'Gift':'Gift when finished'}:</b> ${c.gift}${full && !skyOn(id, R.today) ? ' It begins tomorrow.' : ''}</p>${canNext ? `<button class="btn gold" data-next="${id}">Fill this one next</button>` : ''}`; };
  openSheet(`<div class="label" style="color:var(--gold)">Above the campfire</div><h2>The star map</h2>
    <p class="hint" style="margin:0">Every gold day lights a star. ${S.lit ? `You have lit <b class="num" style="color:var(--gold)">${fmt(S.lit)}</b> so far.` : 'Your first one lights the first star.'}</p>
    <div class="skymap"><svg class="dust" viewBox="0 0 170 330" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">${dust}</svg>${S.plan.map(p=>`<button type="button" class="${p.id===first?'on':''}" data-star="${p.id}" aria-pressed="${p.id===first}" aria-label="${skyById(p.id).name}: ${p.lit} of ${p.n} stars">${skyArt(p.id, p.lit, 116)}<span>${skyById(p.id).name}</span><small class="num">${p.lit===p.n ? 'Complete' : `${p.lit}/${p.n}`}</small></button>`).join('')}</div>
    <div class="skyinfo" aria-live="polite">${info(first)}</div>
    ${how('A finished constellation gives your camp a gift for good. Tap one you haven’t started to fill it next.')}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; const box = root.querySelector('.skyinfo');
    const wire = ()=>{ const b = box.querySelector('[data-next]'); if(b) b.onclick = ()=>{ const id = b.dataset.next, was = $('#sheet .sheet').scrollTop; mutate(()=>{ state.sky.order = [...S.plan.filter(p=>p.lit).map(p=>p.id), id]; }); skySheet(id); $('#sheet .sheet').scrollTop = was; }; }; wire();
    root.querySelectorAll('[data-star]').forEach(b=>b.onclick = ()=>{ root.querySelectorAll('[data-star]').forEach(x=>{ x.classList.toggle('on', x===b); x.setAttribute('aria-pressed', x===b); }); box.innerHTML = info(b.dataset.star); wire(); });
  });
}
// A new star, or a whole constellation.
function skyCheer(before){
  if(R.sky.lit <= before.lit) return; const fin = R.sky.plan.find(p=>R.sky.done[p.id] && !before.done[p.id]);
  if(fin){ const c = skyById(fin.id); showCelebration({ kind:'gold', kicker:'Constellation complete', art:skyArt(c.id, c.n, 190), what:c.name, more:[c.gift, 'Its gift begins tomorrow.'] }); }
  else if(R.sky.cur) toast('A star is lit', `${skyById(R.sky.cur.id).name}: ${R.sky.cur.lit} of ${R.sky.cur.n}`, 'star');
}
// The first time the map is there, show what past gold days already lit.
function skyNews(){
  if(DEMO || state.sky.seen || $('#sheet') || celebOpen) return; state.sky.seen = R.today; storeQuietly(); if(!R.sky.lit) return;
  const S = R.sky, p = [...S.plan].reverse().find(x=>x.lit===x.n) || S.cur, n = S.lit;
  openSheet(`<div class="label" style="color:var(--gold)">New</div><h2>The stars were counting</h2><div class="skymap solo">${skyArt(p.id, p.lit, 190)}</div>
    <p style="margin:0">Every gold day lights a star above your camp, and the ones you already earned count. You have <b>${fmt(n)}</b> star${n===1?'':'s'}${S.n ? ` and <b>${S.n}</b> finished constellation${S.n===1?'':'s'}` : ''}.</p>
    <p class="hint" style="margin:0">A finished constellation gives your camp a small gift for good.</p>
    <button class="btn primary block" id="f-map">See the star map</button><button class="btn block" id="f-cancel">Later</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; root.querySelector('#f-map').onclick = ()=>skySheet(); });
}
