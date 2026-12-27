/* ============ The Camp page: the whole camp on one screen, spread out from the hills down to you ============ */
// The picture is painted by Camp in 55-scene, which asks here where everything stands. Below it lie the names of the places as real buttons, and a small card for places where there is something to choose.
// Rule: a place with one thing to do opens it at once; a place with more (buildings, your companion, your hero) shows its card first, so the camp stays in sight.
const onScene = () => view==='today' || view==='camp';   // the pages with the camp on them: the strip or all of it

/* ---- Where everything stands ---- */
// Share of the width, and the row it stands on when the ground is DEPTH rows deep. Shorter screens move the rows closer together. The horizon is row 94, as everywhere.
const CAMPMAP = { depth:334, top:94,
  at:{ boss:[.58,94], tower:[.13,152], board:[.85,146], tree:[.5,190], forge:[.2,238], tent:[.8,236], pet:[.26,316], fire:[.5,300], you:[.74,316], garden:[.05,378], egg:[.5,372], chest:[.86,372], map:[.72,410] },
  // How far each reaches to the left, up, to the right and down (with its name), so decorations keep clear.
  room:{ tower:[16,48,16,14], board:[17,28,17,14], tree:[20,56,20,14], forge:[18,40,18,14], tent:[24,42,46,14], pet:[25,50,25,2], fire:[17,44,17,14], you:[22,50,22,2], garden:[0,18,42,14], egg:[13,20,13,14], chest:[14,34,34,14], map:[16,28,20,14] },
  spots:[[.27,142],[.67,152],[.05,204],[.95,188],[.35,250],[.63,254],[.06,300],[.94,302],[.1,344],[.9,340],[.31,402],[.05,424],[.93,424],[.68,362],[.34,356]],
  roads:[[8,[.4,96],[.35,130],[.42,170],[.38,215],[.5,262],[.5,300]],[5,[.36,150],[.22,158],[.13,156]],[5,[.4,205],[.3,232],[.2,242]],[6,[.5,290],[.62,262],[.78,240]],[8,[.5,300],[.56,345],[.6,385],[.72,414],[1.02,428]],[5,[.42,170],[.6,168],[.84,152]],[5,[.56,350],[.38,372],[.26,382]]],
  low:{ boss:[.5,94], tower:[.07,113], forge:[.22,113], tent:[.88,113], pet:[.3,143], fire:[.5,137], you:[.69,144], egg:[.85,141], chest:[.09,145], board:[0,0], garden:[0,0] } };
let campH = 0, campFoot = 17;   // the rows of the picture, and how many of them a name under the lowest place needs
const campRow = (y, H) => Math.min(H-campFoot, Math.round(CAMPMAP.top+(y-CAMPMAP.top)*(H-CAMPMAP.top)/CAMPMAP.depth));
// One art pixel is about 5/3 points wide: a whole number of dots on the screen. Smaller where fewer than 290 rows would fit. h: how high the picture is.
const campZoom = h => { const d = devicePixelRatio||1; let n = Math.max(1, Math.round(d*5/3)); while(n>d && h*d/n<290) n--; return n/d; };
// all: how many rows fit on the screen. up: rows of sky above the usual picture, enough for the notch and the buttons at the top.
function campWide(all, z){
  const notch = parseFloat(getComputedStyle(document.documentElement).paddingTop)||0, up = Math.max(16, Math.min(80, Math.ceil((notch+52)/z)-22, all-CAMPMAP.top-170)), H = campH = all-up; campFoot = Math.ceil(22/z)+3;
  return { up, at:Object.fromEntries(Object.entries(CAMPMAP.at).map(([id,[x,y]])=>[id, [x, campRow(y, H)]])) }; }
const campLow = all => ({ up:all-150, at:CAMPMAP.low });
const campRoads = W => CAMPMAP.roads.map(([r,...P])=>[r, ...P.map(([x,y])=>[x*W, campRow(y, campH)])]);
// Every decoration has a spot it likes, so a new one never moves the others unless it needs the room. What hangs at the edge of the trees, or flies, stays where it always was.
function campDecos(shown, W, AT){
  const hit = (a, b) => Math.max(0, Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0, Math.min(a[3],b[3])-Math.max(a[1],b[1])), S = CAMPMAP.spots, taken = Object.entries(CAMPMAP.room).map(([id,[l,t,r,b]])=>{ const x = AT[id][0]*W, y = AT[id][1]; return [x-l, y-t, x+r, y+b]; }).concat(LANTERNS.map(([x,y])=>[x*W-3, campRow(y,campH)-15, x*W+4, campRow(y,campH)]));
  const put = (f, x, y) => { const s = thingSize(f.id), X = Math.max(1-s.x0, Math.min(W-1-s.x0-s.w, Math.round(W*x))); return { f, x:X, y, box:[X+s.x0, y+s.y1-s.h+1, X+s.x0+s.w, y+s.y1+1] }; };
  const own = [];
  return shown.map(f=>{
    if(!roams(f) && f.at[1]<91){ const q = put(f, f.at[0], Math.round(94+(f.at[1]-80)*62/52)); if(f.at[1]<78 || !own.some(b=>hit(b,q.box)>.3*Math.min(...[b,q.box].map(x=>(x[2]-x[0])*(x[3]-x[1]))))){ own.push(q.box); taken.push(q.box); return q; } }   // two that would hang in the same place: the later one moves
    const n = [...String(f.id)].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973, 7)%S.length; let best = null, low = 1e9;
    for(let i=0;i<S.length;i++){ const [x,y] = S[(n+i)%S.length], q = put(f, x, campRow(y, campH)), m = taken.reduce((a,b)=>a+hit(b,q.box),0); if(m<low){ low = m; best = q; } if(!m) break; }
    taken.push(best.box); return best; }); }
// The wagon stands for the map: it is what the camp travels with. In the form of a building, so it is lit and answers a tap like one.
let wagonB = null;
function campWagon(){ if(wagonB) return wagonB; const P = WAR.wagonPx(0), has = new Set(P.map(([x,y])=>x+','+y)), rgb = c => c[0]==='#' ? [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)) : c.match(/\d+/g).slice(0,3).map(Number);
  return wagonB = { lamps:[], px:P.map(([x,y,c])=>[x, y, rgb(c), 0, !has.has((x-1)+','+y) ? -1 : !has.has((x+1)+','+y) ? 1 : 0]) }; }
// Ground marked out with pegs and a rope, where something can be built. None on a first day.
let plotB = null; const campPlots = () => opensOn(2) || state.camp.built.length ? CAMP.filter(b=>b.id!=='fire' && b.id!=='tent' && !campLv(b.id)).map(b=>b.id) : [];
function campPlot(){ if(plotB) return plotB; const M = new Map(), put = (x,y,c) => M.set(x+','+y, [x,y,c,0,0]);
  for(let x=-12;x<=12;x++){ put(x, -8+Math.round(1.4*Math.sin((x+12)/24*Math.PI)), [206,176,124]); put(x, -1+Math.round(1.6*Math.sin((x+12)/24*Math.PI)), [226,196,140]); }
  for(const s of [-1,1]) for(let y=-8;y<0;y++) put(s*12, y, [214,184,130]);
  for(const [x,y] of [[-12,-8],[12,-8],[-12,0],[12,0]]) for(let j=0;j<6;j++){ put(x-1,y-j,[42,24,18]); put(x+1,y-j,[42,24,18]); put(x,y-j,j>3 ? [204,150,92] : [150,98,58]); }
  return plotB = { lamps:[], px:[...M.values()] }; }

// Small lanterns beside the paths, so the corners far from the fire aren't black at night.
let lanternB = null; const LANTERNS = [[.29,168],[.61,212],[.44,232],[.66,336],[.41,366],[.6,404]];
function campLantern(){ if(lanternB) return lanternB; const S = [], put = (x,y,w,h,c,light=0) => { for(let j=0;j<h;j++) for(let i=0;i<w;i++) S.push([x+i,y+j,c,light,0]); };
  put(-1,-8,3,9,[42,24,18]); put(0,-8,1,8,[150,98,58]); put(-3,-15,7,8,[42,24,18]); put(-2,-14,5,1,[150,98,58]); put(-2,-13,5,5,[196,150,84]); put(-1,-12,3,3,[255,226,140],2); put(-2,-8,5,1,[110,72,44]);
  return lanternB = { lamps:[[0,-10,26]], px:S }; }

/* ---- The page ---- */
const TAGS = { tower:'Stars', board:'Bounties', tree:'Your tree', forge:'Forge', tent:'Tent', fire:'Fire', garden:'Garden', egg:'Egg', chest:'Chest', map:'Map' };
let atPlace = '';   // the place whose card is open
function viewCamp(){
  const def = currentCompanion();
  return `<div class="campground"><button class="camp-scene" data-act="scene" aria-label="Your camp${def ? `, with ${esc(petTitle(def))} resting by the fire` : ''}. Opens the list of places."><span class="campslot wide" id="campslot"></span></button>
    <div id="campnames"></div>${bossTagHTML()}
    <div class="camptop">${emberTagHTML()}${tripTagHTML()}<button class="placesbtn" data-act="places"><span class="tag2">All places</span></button></div>
    ${cardHTML()}</div>`; }
// Called by the painter once it knows where everything stands: W art pixels wide, z points each, up rows of sky above row 0.
function campNames(W, z, up, AT){
  const el = $('#campnames'); if(!el) return; const signs = campSigns(), plots = campPlots(), have = { board:R.boss.def || R.boss.quiet, tree:campAt()!=='road' && treeSize(treeYear())>=0, egg:!R.egg.hatched, chest:chestsWaiting().length };
  const html = Object.keys(TAGS).filter(id=>!(id in have) || have[id]).filter(id=>campLv(id) || plots.includes(id) || !['tower','forge','garden'].includes(id)).map(id=>{
    const x = AT[id][0]*W+(id==='garden' ? 20 : 0);
    return `<button class="nametag ${signs.includes(id)?'new':''} ${plots.includes(id)?'plot':''} ${atPlace===id?'on':''}" data-act="place" data-id="${id}" style="left:${Math.round(x*z)}px;top:${Math.round((up+AT[id][1]+(id==='fire' ? 5 : 3))*z)}px"><span ${id==='fire' ? 'id="firepile" class="num" data-name="Fire"' : ''}>${TAGS[id]}</span></button>`; }).join('');
  if(el.dataset.was!==html){ el.dataset.was = html; el.innerHTML = html; showPile(); }
  for(const t of el.children){ t.style.marginLeft = ''; const w = t.offsetWidth/2, x = parseFloat(t.style.left), out = Math.max(0, 4+w-x)-Math.max(0, x+w+4-W*z); if(out) t.style.marginLeft = out+'px'; } }

/* ---- The card of a place ---- */
// Two lines and at most two buttons: what you do there in red, what you can build in gold.
function placeInfo(id){
  const b = CAMP.find(x=>x.id===id), l = b ? campLv(id) : 0, c = b && b.cost[l], next = c ? `<button class="btn gold" data-act="build" data-id="${id}" ${c<=embers() ? '' : 'disabled'} aria-label="${l ? 'Upgrade' : 'Build'} ${b.name} for ${c} embers">${l ? 'Upgrade' : 'Build'}<small><i class="ember"></i>${fmt(c)}</small></button>` : '';
  const go = (act, name, more='') => `<button class="btn primary" data-act="${act}" ${more}>${name}</button>`;
  if(b){ const first = { fire:()=>go('sitby', 'Sit by the fire'), tent:()=>go('tent', 'Go inside'), forge:()=>go('relics', readyToForge() ? 'Forge gear' : 'Relic gear'), tower:()=>go('sky', 'Star map') }[id], art = id==='fire' ? BUILD('fire', l).back : BUILD(id, Math.max(1, l), id==='garden' ? 26 : undefined);
    return { pic:artSVG(art, 60), name:b.name, level:l ? `Level ${l} of ${b.cost.length}` : 'Not built yet', say:[l ? b.eff(l) : '', c ? (l ? `<span>Level ${l+1}:</span> ` : '')+b.eff(l+1) : ''], btns:[first && (l || id==='fire' || id==='tent') ? first() : '', next] }; }
  if(id==='pet'){ const p = currentCompanion(); return p && tripsOpen() ? { pic:petArt(p, 60), name:esc(petTitle(p)), level:loyalName(p), say:[], btns:[go('pet', 'Companion', `data-id="${p.id}"`), '<button class="btn" data-act="trips">Trips</button>'] } : null; }
  if(id==='you') return { pic:heroHead(state.hero, heroGear()), name:esc(state.profile.name || 'Unnamed Hero'), level:esc(currentTitle(R)), say:[], btns:[go('tab', 'Hero page', 'data-id="hero"'), '<button class="btn" data-act="your-look">Change look</button>'] };
  return null; }
const loyalName = p => { const n = R.loyalty[p.id]||0; return LOYALTY.reduce((a,[at,name])=>n>=at ? name : a, 'New companion'); };
function cardHTML(){
  const q = atPlace && placeInfo(atPlace); if(!q) return ''; const up = (CAMPMAP.at[atPlace]||[0,0])[1]>330;   // a place far down gets its card at the top, so it isn't hidden
  return `<section class="placecard ${up?'up':''}" id="placecard" aria-label="${q.name}"><div class="pctop"><div class="pcpic" aria-hidden="true">${q.pic}</div><div><h2>${q.name}</h2><b>${q.level}</b></div><button class="sheetx" data-act="place-off" aria-label="Close">×</button></div>${q.say.filter(Boolean).map(s=>`<p>${s}</p>`).join('')}<div class="btnrow">${q.btns.join('')}</div></section>`; }
function showPlace(id){ atPlace = id; const old = $('#placecard'), g = $('.campground'); if(old) old.remove(); if(!g) return; g.insertAdjacentHTML('beforeend', cardHTML()); g.querySelectorAll('.nametag').forEach(t=>t.classList.toggle('on', t.dataset.id===id)); }
// What a tap on a place does, in the picture or on its name.
function goPlace(id){
  if(id==='fire' && campSync()>=1) return gather(); if(placeInfo(id)) return showPlace(id); showPlace(''); const P = PLACES[id]; if(P) P.go(); }
// Opens the Camp page, with the card of a place if one is given.
function openCamp(id=''){ closeSheet(); view = 'camp'; skillView = null; atPlace = id; try{ sessionStorage.setItem('hcp-view', view); }catch(e){} render(); window.scrollTo(0,0); }
// The dot on the tab: something waits in the camp.
const campWaits = () => campSigns().length>0 || state.trips.out.some(o=>!tripLeft(o));
