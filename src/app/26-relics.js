/* ============ Relic gear: beat a boss, win crafting material, forge it into gear ============ */
// Every win over a boss leaves one piece of material (ore) and its trophy (25). Material is counted from the wins, so only what you forged is saved.
// In the code material is still called relics(). There are at least 12 bosses for each kind, and a piece of gear needs 4 for all its levels, so beating each boss once is plenty.
// Gear works from the day it is forged, like the camp buildings. It never changes XP or levels.
const RELIC = { need:[1,1,2], cost:[150,400,900], rank:['Forged','Improved','Masterwork'] };
const GEAR = [
  { id:'bramble', name:'Thornblade',           ore:'Adamantite ore', eff:l=>`Your quests hit bosses ${4*l}% harder.` },
  { id:'king',    name:'Vowkeeper Helm',       ore:'Gold ore',       eff:l=>`Critical hits from kept oaths are ${20*l}% stronger.` },
  { id:'yeti',    name:'Rimefur Cloak',        ore:'Moonsilk',       eff:l=>`The fire holds ${4*l} more hours of embers while you’re away.` },
  { id:'dragon',  name:'Cinderscale Gauntlets',ore:'Mithril ore',    eff:l=>`The fire makes ${10*l}% more embers.` },
  { id:'golem',   name:'Runestone Shield',     ore:'Orichalcum ore', eff:l=>`When a streak shield saves you, you also get ${15*l} embers.` },
  { id:'toad',    name:'Bogwalker Boots',      ore:'Thick hide',     eff:l=>`Expeditions come home ${5*l}% sooner.` },
];
const gearById = id => GEAR.find(g=>g.id===id);
function newGear(){ state.gear = { made:[], away:false }; }   // made: every forging, with its day (k), embers (c) and relics (r)
function cleanGear(G){ G.made = G.made.filter(m=>isObj(m) && gearById(m.id) && [1,2,3].includes(m.l) && typeof m.k==='string' && m.c>=0 && m.r>=0 && isFinite(m.c) && isFinite(m.r)); }
const forged = () => (state.gear||{}).made || [];
// A piece's level on day k, so forging never changes days that are already over.
const gearLv = (id, k) => forged().reduce((n,m)=>m.id===id && (!k || m.k<=k) ? Math.max(n,m.l) : n, 0);
const gearSpent = () => forged().reduce((a,m)=>a+m.c, 0);
const relics = id => Math.max(0, famWins(id) - forged().reduce((a,m)=>a+(m.id===id ? m.r : 0), 0));
const canForge = id => { const l = gearLv(id); return l<3 && campLv('forge')>0 && relics(id)>=RELIC.need[l] && embers()>=RELIC.cost[l]; };
function forgeGear(id){
  if(!canForge(id)) return; const g = gearById(id), l = gearLv(id)+1; closeSheet(); view = 'today'; skillView = null; window.scrollTo(0,0);
  showCelebration({ kind:'gold', kicker:RELIC.rank[l-1], art:`<div class="bosswon">${gearArt(id, 180, l)}</div>`, what:g.name, more:[g.eff(l), ...(forged().length ? [] : ['Your gear hangs on a stand by the fire.'])] });
  mutate(()=>{ state.gear.made.push({ id, l, k:todayKey(), c:RELIC.cost[l-1], r:RELIC.need[l-1] }); });
}

/* ---- Pictures ---- */
// Text grids: the left half of each row, mirrored, with a letter for each colour (e is the colour of what glows). y is the metal trim, which changes with every level.
const GEAR_PX = {
toad: { pal:{a:[96,34,32], d:[88,30,44], x:[104,40,20], y:[30,30,42]}, rows:[
"....yyyyyyyy....","....dddddddd....","....dddddddd....","....aaaaaaaa....","....aaaaaaaa....","....axxaaaaa....","....axxaaaaa....","....aaaaaaaa....","....yyyyyyyy....","....aaaaaaaa....","....aaaaaxxa....","...aaaaaaxxa....","..aaaaaaaaaa....",".aaaaaaaaaaa....",".aadddaaaaaa....",".adddddaaaaa....",".yyyyyyyyyyy....",".nnnnnnnnnnn...."]},
bramble: { pal:{a:[140,14,74], c:[150,16,54], t:[128,36,34], x:[24,40,24], y:[30,30,42], r:[348,70,52]}, rows:[
"...............a","..............aa","..............aa",".............aac",".............aac",".............aac","...........t.aac","...........ttaac","............taac",".............aac",".............aac",".............aac","..........t..aac","..........tttaac","............taac",".............aac",".............aac",".............aac",".......yy....aac",".......yyyyyyyyy","........yyyyyyrr","..........yyyyrr","..............xx","..............xx","..............xx","..............xx","..............xx",".............yyy",".............yrr","..............yy"]},
yeti: { pal:{a:[212,38,40], c:[204,36,84], d:[218,42,24], x:[212,38,31], y:[30,30,42]}, rows:[
"..........cccccc","........cccccccc","......cccccccccc",".....ccccccccccc",".....cccccccccyy","....ccccccccccyy","....accccccccccc","....aaaccccccddd","...aaaaaaacccddd","...aaaaaaaaaaddd","...aaaaaaaaaaddd","...aaaxaaaaaaddd","...aaaxaaaaaaddd","..aaaaxaaaxaaddd","..aaaaxaaaxaaddd","..aaaaxaaaxaaddd","..aaaxxaaaxaaddd","..aaaxaaaaxaaddd",".aaaaxaaaaxaaddd",".aaaaxaaaaxaaddd",".aaaaxaaaaxaaddd",".yyyyyyyyyyyyddd",".ccccccccccccddd",".cccccccccccc.dd","..cc.ccc.cccc..."]},
dragon: { pal:{a:[6,62,42], c:[16,72,54], x:[2,58,26], y:[30,30,42]}, rows:[
"...aa..aa.......","...aaa.aaa.aa...","...aaa.aaa.aaa..","...aaaxaaaxaaa..","...aaaxaaaxaaa..","...aaaxaaaxaaa..",".aaaaaaaaaaaaa..",".aaaaaaaaaaaaa..",".aaaaccaaaccaa..",".aaaaaaaaaaaaa..","..aaccaaaccaa...","...aaaaaaaaaa...","...yyyyyyyyyy...","...yyyyyyyyyy...","...aaccaaccaa...","...aaaaaaaaaa...","..aaccaaccaaaa..","..aaaaaaaaaaaa..","..accaaccaacca..","..aaaaaaaaaaaa..","..yyyyyyyyyyyy.."]},
golem: { pal:{a:[36,8,50], x:[30,10,30], y:[30,30,42]}, e:'#5ff5e0', rows:[
"...........yyyyy","........yyyyyyyy","......yyyyaaaaaa",".....yyyaaaaaaaa","....yyyaaaaaaaaa","....yyaaaaaaaaee","...yyaaaaxaaaaee","...yyaaaaxaaeeaa","...yyaaaaxaaeeaa","...yyaaaaxaaaaee","...yyaaaaxaaaaee","...yyaaaaxaaeeaa","...yyaaaaxaaeeaa","...yyaaaaxaaaaee","...yyaaaaaxaaaee","....yyaaaaxaaaaa","....yyaaaaaxaaaa",".....yyaaaaxaaaa",".....yyyaaaaaaaa","......yyyaaaaaaa","........yyyaaaaa","..........yyyaaa","............yyyy","..............yy"]},
king: { pal:{a:[270,24,44], d:[270,26,28], x:[350,74,46], y:[30,30,42]}, rows:[
"...............y",".......y......yy",".......y...y..yy",".......yy.yyy.yy",".......yyyyyyyyy",".......yxxyyyyxx",".......yyyyyyyyy",".......aaaaaaaaa","......aaaaaaaaaa","......aaaaaaaaaa","......aaaaaaaayy","......aaaaaaaayy","......addddddayy","......adnnnnnnyy","......adnnnnnnyy","......adddddddyy","......aaaaaaaayy","......aaadadaayy","......aaadadaayy","......aaadadaayy",".......aadadaayy",".......yaaaaaayy",".......yyyaaaayy",".........yyyyyyy"]},
};
const TRIM = [null, [30,30,42], [42,72,56], [46,92,66]];   // dull bronze, gold, bright gold
const gearArt = (id, width, l) => gearSVG(id, l ? { width, pal:{ y:TRIM[l] }, aura: l>2 ? '#f2cd78' : '' } : { width, locked:true });
// The 32x32 grid is smoothed (Scale3x) and folded to 40x40, then lit from the upper left.
const GRID_N = 40, gridCache = {};
function gearGrid(id){
  if(gridCache[id]) return gridCache[id];
  const N = 32, M = 96, T = GRID_N, rows = GEAR_PX[id].rows.map(r => r + [...r].reverse().join('')), top = N - 2 - rows.length, g = Array.from({length:N}, (_,y)=>[...(rows[y-top] || '.'.repeat(N))]);
  const at = (x,y) => (x<0||y<0||x>=N||y>=N) ? '.' : g[y][x];
  const big = Array.from({length:M}, ()=>Array(M).fill('.'));
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const A=at(x-1,y-1),B=at(x,y-1),C=at(x+1,y-1),D=at(x-1,y),E=at(x,y),F=at(x+1,y),G=at(x-1,y+1),H=at(x,y+1),I=at(x+1,y+1), o=[E,E,E,E,E,E,E,E,E];
    if(B!==H && D!==F){
      o[0]= D===B?D:E; o[1]=(D===B&&E!==C)||(B===F&&E!==A)?B:E; o[2]= B===F?F:E;
      o[3]=(D===B&&E!==G)||(D===H&&E!==A)?D:E; o[5]=(B===F&&E!==I)||(H===F&&E!==C)?F:E;
      o[6]= D===H?D:E; o[7]=(D===H&&E!==I)||(H===F&&E!==G)?H:E; o[8]= H===F?F:E;
    }
    for(let i=0;i<9;i++) big[y*3+(i/3|0)][x*3+i%3] = o[i];
  }
  const st = M / T, out = Array.from({length:T}, ()=>Array(T).fill('.'));
  for(let y=0;y<T;y++) for(let x=0;x<T;x++){
    const c = {}; let n = 0;
    for(let j=0;j<3;j++) for(let i=0;i<3;i++){ const ch = big[Math.min(M-1,Math.floor((y+(j+.5)/3)*st))][Math.min(M-1,Math.floor((x+(i+.5)/3)*st))]; c[ch]=(c[ch]||0)+1; n++; }
    const solid = Object.entries(c).filter(([k])=>k!=='.').sort((a,b)=>b[1]-a[1]);
    out[y][x] = solid.length && n-(c['.']||0) >= 4 ? solid[0][0] : '.';
    if(out[y][x]!=='.'){ if(c.e>=2) out[y][x]='e'; else if((c.n||0)>=3) out[y][x]='n'; else if((c.w||0)>=3) out[y][x]='w'; }
  }
  // keep left/right symmetric creatures symmetric after the uneven rescale
  let mn=N, mx=-1; for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(g[y][x]!=='.'){ mn=Math.min(mn,x); mx=Math.max(mx,x); }
  const cs = mn+mx; let sym = mx>=0; for(let y=0;y<N&&sym;y++) for(let x=mn;x<=mx;x++) if(g[y][x]!==g[y][cs-x]){ sym=false; break; }
  if(sym){ const c2 = Math.round((cs+2)*T/N-1); for(let y=0;y<T;y++) for(let x=0;2*x<c2;x++) if(c2-x<T) out[y][c2-x] = out[y][x]; }
  return gridCache[id] = out;
}
function gearSVG(id, { width, locked, pal:trim, aura }){
  const N = GRID_N, k5 = N/32, sp = GEAR_PX[id], g = gearGrid(id), pal = { ...sp.pal, ...trim }, flat = { e:sp.e || '#120c0a', n:'#1a1110' };
  const tone = (ch, k) => { const [h,s,l] = pal[ch]; return hslc(h - k*7, s + (k<0 ? -k*4 : k*3), l - k*10); }, solid = (x,y) => y>=0 && y<N && x>=0 && x<N && g[y][x] !== '.';
  const out = []; let minX = N, maxX = 0, maxY = 0;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const ch = g[y][x];
    if(ch==='.'){ if(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)) out.push([x,y, locked?'#000':'#100a08']); continue; }
    minX=Math.min(minX,x); maxX=Math.max(maxX,x); maxY=Math.max(maxY,y);
    let col;
    if(locked) col = '#2c2522';
    else if(pal[ch]){
      let nx=0, ny=0, edge=9;   // which way this pixel faces, from the empty space around it
      for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){ if(!dx&&!dy) continue; const d=Math.hypot(dx,dy); if(d>4.2 || solid(x+dx,y+dy)) continue; nx+=dx/d; ny+=dy/d; edge=Math.min(edge,d); }
      const nl = Math.hypot(nx,ny) || 1; let v = (nx*-0.55 + ny*-0.83)/nl * Math.min(1, nl/2.5);
      if(edge>=4) v += 0.12;
      if(edge<=1.01 && v>0.25) v += 0.5;
      const below = solid(x,y+1) ? g[y+1][x] : '.', right = solid(x+1,y) ? g[y][x+1] : '.';
      if((below!=='.' && below!==ch && pal[below]) || (right!=='.' && right!==ch && pal[right])) v -= 0.6;   // line where two parts meet
      if(!solid(x,y+1)) v -= 0.35;
      let k = Math.max(-1, Math.min(1, Math.round(-v*1.6))); if(edge<=1.01 && v>0.6) k = -2;
      col = tone(ch, k);
    } else {
      col = flat[ch];
      if(ch==='e' && !(solid(x-1,y-1) && g[y-1][x-1]==='e') && g[y][x+1]==='e' && g[y+1] && g[y+1][x]==='e') col = '#ffffff';   // glint
    }
    out.push([x,y,col]);
  }
  const halo = aura ? 'la'+(++sprSVG.n) : '', glow = aura ? `<defs><radialGradient id="${halo}"><stop offset="0" stop-color="${aura}" stop-opacity=".42"/><stop offset="1" stop-color="${aura}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${16*k5}" cy="${17*k5}" rx="${16*k5}" ry="${15*k5}" fill="url(#${halo})"/>` : '';
  return `<svg viewBox="0 0 ${N} ${N}" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${glow}<ellipse cx="${(minX+maxX+1)/2}" cy="${maxY+1.8}" rx="${Math.max(5,(maxX-minX+1)*0.4)}" ry="1.5" fill="#000" opacity=".38"/>${pixelPaths(out)}</svg>`;
}
// Crafting materials: h is lit, g the middle tone, d the shadow, e shines. In ore, s, t and u are the stone around it, from light to dark.
const STONE = ['#a39a94','#736a68','#48403f'], ORE = [
  ['....sss.....','..ssshhgt...','..sthhggdt..','.sstheggdtt.','.stttggdttt.','sshhttttthgu','sheggttthggd','thggddtteggd','tuggdtuttgdu','.uttuuutttu.','..uuu.uuuu..'],
  ['.....hh.....','..s.hhgg....','.sssheggd...','sstthgggdts.','sttttggdtttu','shhttttttttu','hheggttthhgu','hgggdtthhegd','tggdduttgggd','.uduuuutgdu.','...uu.uuuu..'],
  ['...ssss.....','.sssttttss..','.sthhttttts.','sshhegttthhu','sthggggthegd','sttggddtgggd','ttttddtttddu','thhgttthgtuu','uheggtuggdu.','.uggduuuuu..','..uu..uu....'],
  ['......ss....','...hhssst...','..hhegsttt..','.shgggdttts.','sstggddthhtu','sttttttheggu','shhtttuggggd','hheggtuuggdu','hgggduuttuu.','tggdduttuu..','.uuu..uuu...'],
], ORE_PX = {
  bramble:[['#a8f7c4','#3fbf86','#1f7458','#f2fff6', ...STONE], ORE[0]],
  king:   [['#ffe28a','#e0a83c','#99682a','#fffbe0', ...STONE], ORE[1]],
  dragon: [['#d4ecff','#86b6e8','#4a70ac','#ffffff', ...STONE], ORE[2]],
  golem:  [['#ffc0a0','#e07a5c','#98443e','#fff1e2', ...STONE], ORE[3]],
  yeti:   [['#f4f0ff','#c4b8ec','#8478b8','#ffffff','#c89058','#94603a','#5e3a28'], ['.ssst.......','stttuhhhhg..','.tuuhhhhhgg.','..ghhegggggd','..gheggggggd','..ghggggggdd','..gggggggddd','..gddddddddu','.stthgggddtu','stttugggd.u.','.uuu.ggd....','......d.....']],
  toad:   [['#dca878','#ad744a','#744830','#f6d2a6','#c08c5e','#d0a274','#5e3a28'], ['.hh..gg..gd.','.hheghhgggd.','..hehgggdd..','..hggggggd..','..hgsssggd..','..hssttsgd..','..hssttsgd..','..hgsssggd..','..hggggggd..','.hhgggggddd.','.hgd.gd.gdd.','.gd..d...dd.']],
};
function relicArt(id, width, off){
  const [pal, rows] = ORE_PX[id], at = (x,y)=>((rows[y]||'')[x]||'.')!=='.', px = [];
  for(let y=-1;y<=12;y++) for(let x=-1;x<=12;x++) if(at(x,y)) px.push([x, y, pal['hgdestu'.indexOf(rows[y][x])]]); else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)) px.push([x, y, '#100a08']);
  return `<svg width="${width}" height="${width}" viewBox="-1 -1 14 14" shape-rendering="crispEdges" aria-hidden="true"${off ? ' opacity=".4"' : ''}>${pixelPaths(px)}</svg>`;
}
// The stand by the fire, drawn in 55-items. It fills up piece by piece: gold trim at level 2, a glint at level 3.
const gearStand = () => ({ id:'stand'+GEAR.map(g=>gearLv(g.id)).join(''), at:[.72,98] });
const standShown = () => forged().length && !state.gear.away ? [gearStand()] : [];

/* ---- Screens ---- */
const gearCount = () => GEAR.filter(g=>gearLv(g.id)).length, readyToForge = () => GEAR.find(g=>canForge(g.id));
// On the Quests tab, only while something can be forged.
function relicBarHTML(){ const g = readyToForge(); return g ? `<button class="campbar relicbar can" data-act="relics" aria-label="${g.name} can be ${gearLv(g.id) ? 'improved' : 'forged'}"><span class="di">${relicArt(g.id, 24)}</span><b>${g.name}</b><em>Forge</em></button>` : ''; }
function gearBannerHTML(){
  const n = gearCount(), have = GEAR.reduce((a,g)=>a+relics(g.id),0), g = readyToForge();
  return `<button class="vow gearbanner" data-act="relics">${findArt(gearStand(), 56)}<span class="vm"><b>Relic gear</b><small>${n} of ${GEAR.length} pieces forged${have ? ` · ${have} material${have===1?'':'s'} to use` : ''}</small></span><em>${g?'Forge':'Open'}${svg('right')}</em></button>`;
}
// Where the next piece of a material can be won: the nearest places you have found with a boss that leaves it.
function whereOre(id){
  const at = state.trail.at, L = BOSSES.filter(b=>famOf(b)===id && !R.boss.wins[b.id]), near = foundStops().filter(p=>L.some(b=>b.place===p.id)).sort((a,b)=>(b.id===at)-(a.id===at)).slice(0,2).map(p=>inText(p.id));
  return near.length ? `Bosses in ${near.join(' and ')} leave it.` : 'Bosses further along the trail leave it.'; }
function relicSheet(){
  const n = Math.max(0, embers()), forge = campLv('forge')>0, made = forged().length;
  openSheet(`<div class="label" style="color:var(--gold)">At the forge</div><h2>Relic gear</h2>
    <div class="gearstand">${findArt(gearStand(), 168)}</div>
    <p class="hint" style="margin:0">Every boss you beat leaves something to craft with. Forge it into gear that helps you for good.</p>
    <div class="emberhead"><i class="ember"></i><b class="num">${fmt(n)}</b><span>embers</span></div>
    ${forge ? '' : `<div class="field"><p style="margin:0">You need a <b>Forge</b> at your camp before you can craft.</p><button class="btn gold block" data-act="camp">Go to your camp</button></div>`}
    <div class="camplist">${GEAR.map(g=>{ const l = gearLv(g.id), have = relics(g.id), need = RELIC.need[l], cost = RELIC.cost[l], ok = canForge(g.id);
      return `<div class="camprow gearrow ${l?'own':''}"><div>${gearArt(g.id, 56, l)}</div><div class="cm"><b>${g.name}</b><span class="lvpips" role="img" aria-label="Level ${l} of 3">${RELIC.need.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>
        ${l ? `<p>${g.eff(l)}</p>` : ''}${need ? `<p class="nx"><b>${l?'Next':'Gives'}:</b> ${g.eff(l+1)}</p><p class="need ${have>=need?'met':''}">${relicArt(g.id, 24, !have)}<span>${g.ore} <b class="num">${have} of ${need}</b></span></p>${have>=need ? '' : `<p>${whereOre(g.id)}</p>`}` : ''}</div>
        ${need ? `<button class="btn ${ok?'primary':''}" data-forge="${g.id}" ${ok?'':'disabled'} aria-label="${l?'Improve':'Forge'} ${g.name} for ${need} ${g.ore} and ${cost} embers">${l?'Improve':'Forge'}<small><i class="ember"></i>${fmt(cost)}</small></button>` : `<span class="maxed">Masterwork</span>`}</div>`; }).join('')}</div>
    ${made ? `<button class="btn block" id="f-stand" aria-pressed="${!state.gear.away}">${state.gear.away ? 'Set the stand by the fire' : 'Put the stand away'}</button><p class="hint" style="margin:0;text-align:center">Your gear helps either way.</p>` : ''}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-forge]').forEach(b=>b.onclick = ()=>forgeGear(b.dataset.forge));
    const s = root.querySelector('#f-stand'); if(s) s.onclick = ()=>{ const G = state.gear; G.away = !G.away; save(); dataDirty = false; render(); s.textContent = G.away ? 'Set the stand by the fire' : 'Put the stand away'; s.setAttribute('aria-pressed', !G.away); };
  });
}
