/* ============ Boss relics: beat a boss, win its relic, forge it into gear ============ */
// Every win over a boss leaves one relic, and the first also gives its trophy (25). Relics are counted from the wins, so only what you forged is saved.
// Gear works from the day it is forged, like the camp buildings. It never changes XP or levels.
const RELIC = { need:[1,1,2], cost:[150,400,900], rank:['Forged','Improved','Masterwork'] };
const GEAR = [
  { id:'bramble', name:'Thornblade',           relic:'Iron thorn',   eff:l=>`Your quests hit bosses ${4*l}% harder.` },
  { id:'king',    name:'Vowkeeper Helm',       relic:'Hollow gold',  eff:l=>`Critical hits from kept vows are ${20*l}% stronger.` },
  { id:'yeti',    name:'Rimefur Cloak',        relic:'Rime fur',     eff:l=>`The fire holds ${4*l} more hours of embers while you’re away.` },
  { id:'dragon',  name:'Cinderscale Gauntlets',relic:'Cinder scale', eff:l=>`The fire makes ${10*l}% more embers.` },
  { id:'golem',   name:'Runestone Shield',     relic:'Rune shard',   eff:l=>`When a streak shield saves you, you also get ${15*l} embers.` },
  { id:'toad',    name:'Bogwalker Boots',      relic:'Bog leather',  eff:l=>`Expeditions come home ${5*l}% sooner.` },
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
// Same format as SPR in 15-sprite-art.js: the left half of each row, mirrored. y is the metal trim, which changes with every level.
Object.assign(SPR, {
gear_toad: { pal:{a:[96,34,32], d:[88,30,44], x:[104,40,20], y:[30,30,42]}, rows:[
"....yyyyyyyy....","....dddddddd....","....dddddddd....","....aaaaaaaa....","....aaaaaaaa....","....axxaaaaa....","....axxaaaaa....","....aaaaaaaa....","....yyyyyyyy....","....aaaaaaaa....","....aaaaaxxa....","...aaaaaaxxa....","..aaaaaaaaaa....",".aaaaaaaaaaa....",".aadddaaaaaa....",".adddddaaaaa....",".yyyyyyyyyyy....",".nnnnnnnnnnn...."]},
gear_bramble: { pal:{a:[140,14,74], c:[150,16,54], t:[128,36,34], x:[24,40,24], y:[30,30,42], r:[348,70,52]}, rows:[
"...............a","..............aa","..............aa",".............aac",".............aac",".............aac","...........t.aac","...........ttaac","............taac",".............aac",".............aac",".............aac","..........t..aac","..........tttaac","............taac",".............aac",".............aac",".............aac",".......yy....aac",".......yyyyyyyyy","........yyyyyyrr","..........yyyyrr","..............xx","..............xx","..............xx","..............xx","..............xx",".............yyy",".............yrr","..............yy"]},
gear_yeti: { pal:{a:[212,38,40], c:[204,36,84], d:[218,42,24], x:[212,38,31], y:[30,30,42]}, rows:[
"..........cccccc","........cccccccc","......cccccccccc",".....ccccccccccc",".....cccccccccyy","....ccccccccccyy","....accccccccccc","....aaaccccccddd","...aaaaaaacccddd","...aaaaaaaaaaddd","...aaaaaaaaaaddd","...aaaxaaaaaaddd","...aaaxaaaaaaddd","..aaaaxaaaxaaddd","..aaaaxaaaxaaddd","..aaaaxaaaxaaddd","..aaaxxaaaxaaddd","..aaaxaaaaxaaddd",".aaaaxaaaaxaaddd",".aaaaxaaaaxaaddd",".aaaaxaaaaxaaddd",".yyyyyyyyyyyyddd",".ccccccccccccddd",".cccccccccccc.dd","..cc.ccc.cccc..."]},
gear_dragon: { pal:{a:[6,62,42], c:[16,72,54], x:[2,58,26], y:[30,30,42]}, rows:[
"...aa..aa.......","...aaa.aaa.aa...","...aaa.aaa.aaa..","...aaaxaaaxaaa..","...aaaxaaaxaaa..","...aaaxaaaxaaa..",".aaaaaaaaaaaaa..",".aaaaaaaaaaaaa..",".aaaaccaaaccaa..",".aaaaaaaaaaaaa..","..aaccaaaccaa...","...aaaaaaaaaa...","...yyyyyyyyyy...","...yyyyyyyyyy...","...aaccaaccaa...","...aaaaaaaaaa...","..aaccaaccaaaa..","..aaaaaaaaaaaa..","..accaaccaacca..","..aaaaaaaaaaaa..","..yyyyyyyyyyyy.."]},
gear_golem: { pal:{a:[36,8,50], x:[30,10,30], y:[30,30,42]}, e:'#5ff5e0', rows:[
"...........yyyyy","........yyyyyyyy","......yyyyaaaaaa",".....yyyaaaaaaaa","....yyyaaaaaaaaa","....yyaaaaaaaaee","...yyaaaaxaaaaee","...yyaaaaxaaeeaa","...yyaaaaxaaeeaa","...yyaaaaxaaaaee","...yyaaaaxaaaaee","...yyaaaaxaaeeaa","...yyaaaaxaaeeaa","...yyaaaaxaaaaee","...yyaaaaaxaaaee","....yyaaaaxaaaaa","....yyaaaaaxaaaa",".....yyaaaaxaaaa",".....yyyaaaaaaaa","......yyyaaaaaaa","........yyyaaaaa","..........yyyaaa","............yyyy","..............yy"]},
gear_king: { pal:{a:[270,24,44], d:[270,26,28], x:[350,74,46], y:[30,30,42]}, rows:[
"...............y",".......y......yy",".......y...y..yy",".......yy.yyy.yy",".......yyyyyyyyy",".......yxxyyyyxx",".......yyyyyyyyy",".......aaaaaaaaa","......aaaaaaaaaa","......aaaaaaaaaa","......aaaaaaaayy","......aaaaaaaayy","......addddddayy","......adnnnnnnyy","......adnnnnnnyy","......adddddddyy","......aaaaaaaayy","......aaadadaayy","......aaadadaayy","......aaadadaayy",".......aadadaayy",".......yaaaaaayy",".......yyyaaaayy",".........yyyyyyy"]},
});
const TRIM = [null, [30,30,42], [42,72,56], [46,92,66]];   // dull bronze, gold, bright gold
const gearArt = (id, width, l) => sprSVG('gear_'+id, l ? { width, pal:{ y:TRIM[l] }, aura: l>2 ? '#f2cd78' : '' } : { width, locked:true });
// Relics: h is lit, g the middle tone, d the shadow, e glows.
const RELIC_PX = {
  toad:   [['#a3b86a','#71884a','#465a2c','#2e3d1e'], ['hh...hg...gg','hhhhhgggggg.','.hggggggggg.','.hgeggggdgg.','..ggggggddg.','..hggdgggg..','.hggddggdgg.','.hgggggggdg.','hgggggegggdd','hgd.gggd.ddd']],
  bramble:[['#dfe9dc','#8fa58c','#4f6650','#d8405e'], ['..........h.','.........hg.','........hgg.','.......hggd.','......hggd..','....hhggdd..','...hggggd...','..hgggdd....','.eehgdd.....','.eeed.......','..e.........']],
  yeti:   [['#f4faff','#b9d0e6','#7f9cc0','#7af0ff'], ['.....h......','..h.hh..h...','..hhhg.hh.h.','.h.hhghhghg.','.hhhgghggggd','..hhggggggd.','.hhgghggddd.','..hggggggd..','...eeeeee...','...ggdddd...','....gdd.....']],
  dragon: [['#ff9a6a','#c23a26','#7a1c18','#ffc861'], ['.....hh.....','....hggg....','...hggggg...','..hgggeggg..','..hggegegd..','.hggeggged..','.hgggggggdd.','.hggeggeggd.','..hggeegdd..','...hggddd...','....gddd....','.....dd.....']],
  golem:  [['#c6bfb8','#8b847c','#544e48','#5ff5e0'], ['....hhg.....','...hggggd...','..hgggeggd..','..hggeggggd.','.hgggeegggd.','.hggggeeggd.','.hgggggeggd.','..hggeeggdd.','..hgggggdd..','...gggddd...','....ddd.....']],
  king:   [['#ffe9a0','#d9ad55','#8c6a2b','#6a4a92'], ['....hhhh....','..hhggggdd..','.hggeeeeggd.','.hgeeeeeegd.','hgeegeegeegd','hgeegeegeegd','hgeeeeeeeegd','hggeeggeeggd','.hgegeegegd.','.hggeeeeggd.','..ddggggdd..','....dddd....']],
};
function relicArt(id, width, off){
  const [pal, rows] = RELIC_PX[id], at = (x,y)=>((rows[y]||'')[x]||'.')!=='.', px = [];
  for(let y=-1;y<=12;y++) for(let x=-1;x<=12;x++) if(at(x,y)) px.push([x, y, off ? '#2c2522' : pal['hgde'.indexOf(rows[y][x])]]); else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)) px.push([x, y, '#100a08']);
  return `<svg width="${width}" height="${width}" viewBox="-1 -1 14 14" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(px)}</svg>`;
}
// The stand by the fire, in the same format as FINDS (24). It fills up piece by piece: gold trim at level 2, a glint at level 3.
function gearStand(){
  const W1 = [124,82,48], W2 = [88,56,34], GOLD = [222,178,86], GLOW = [255,240,176], L = id => gearLv(id), px = [], put = (id, body, trim, glint)=>{ const l = L(id); if(!l) return; px.push(...body); if(l>1) px.push(...trim.map(t=>[...t,GOLD])); if(l>2) px.push([...glint,1,1,GLOW,1]); };
  px.push([-3,-1,7,1,W2],[-2,-2,5,1,W1],[0,-15,1,13,W1],[-4,-13,9,1,W2]);
  put('yeti', [[-3,-12,7,3,[214,228,242]],[-4,-11,9,1,[214,228,242]],[-4,-10,9,6,[64,86,132]],[-1,-9,1,5,[46,62,102]],[2,-9,1,5,[46,62,102]],[-4,-4,9,1,[214,228,242]]], [[-4,-5,9,1]], [0,-11]);
  put('king', [[-2,-18,5,5,[104,82,130]],[-1,-16,3,1,[24,18,30]],[0,-15,1,2,[60,44,82]],[-2,-19,5,1,[150,112,66]],[-2,-20,1,1,[150,112,66]],[0,-20,1,1,[150,112,66]],[2,-20,1,1,[150,112,66]]], [[-2,-19,5,1],[-2,-20,1,1],[0,-21,1,2],[2,-20,1,1]], [0,-19]);
  put('dragon', [[-6,-13,2,4,[186,52,36]],[5,-13,2,4,[186,52,36]],[-6,-11,2,1,[120,28,24]],[5,-11,2,1,[120,28,24]]], [[-6,-10,2,1],[5,-10,2,1]], [5,-13]);
  put('toad', [[-3,-5,2,4,[92,116,54]],[2,-5,2,4,[92,116,54]],[-4,-2,3,1,[70,90,42]],[2,-2,3,1,[70,90,42]]], [[-3,-5,2,1],[2,-5,2,1]], [2,-3]);
  put('golem', [[-8,-9,6,6,[98,92,86]],[-7,-3,4,1,[98,92,86]],[-6,-2,2,1,[98,92,86]],[-7,-8,4,5,[150,143,134]],[-6,-3,2,1,[150,143,134]],[-6,-8,1,5,[95,245,224]],[-5,-7,1,1,[95,245,224]],[-4,-8,1,1,[95,245,224]],[-5,-5,1,1,[95,245,224]]], [[-8,-9,6,1],[-8,-8,1,5],[-3,-8,1,5]], [-6,-8]);
  put('bramble', [[6,-15,1,11,[206,220,206]],[7,-14,1,10,[132,152,134]],[8,-11,1,1,[70,120,62]],[8,-7,1,1,[70,120,62]],[4,-4,6,1,[150,112,66]],[6,-3,2,2,[96,60,36]],[6,-1,2,1,[150,112,66]]], [[4,-4,6,1],[6,-1,2,1]], [6,-15]);
  return { id:'stand'+GEAR.map(g=>L(g.id)).join(''), at:[.5,64], px };
}
const standShown = () => forged().length && !state.gear.away ? [gearStand()] : [];

/* ---- Screens ---- */
const gearCount = () => GEAR.filter(g=>gearLv(g.id)).length, readyToForge = () => GEAR.find(g=>canForge(g.id));
// On the Quests tab, only while something can be forged.
function relicBarHTML(){ const g = readyToForge(); return g ? `<button class="campbar relicbar can" data-act="relics" aria-label="${g.name} can be ${gearLv(g.id) ? 'improved' : 'forged'}"><span class="di">${relicArt(g.id, 24)}</span><b>${g.name}</b><em>Forge</em></button>` : ''; }
function gearBannerHTML(){
  const n = gearCount(), have = GEAR.reduce((a,g)=>a+relics(g.id),0), g = readyToForge();
  return `<button class="vow gearbanner" data-act="relics">${findArt(gearStand(), 56)}<span class="vm"><b>Relic gear</b><small>${n} of ${GEAR.length} pieces forged${have ? ` · ${have} relic${have===1?'':'s'} to use` : ''}</small></span><em>${g?'Forge':'Open'}${svg('right')}</em></button>`;
}
function relicSheet(){
  const n = Math.max(0, embers()), forge = campLv('forge')>0, made = forged().length;
  openSheet(`<div class="label" style="color:var(--gold)">At the forge</div><h2>Relic gear</h2>
    <div class="gearstand">${findArt(gearStand(), 168)}</div>
    <p class="hint" style="margin:0">Every boss you beat leaves a relic. Forge relics into gear that helps you for good.</p>
    <div class="emberhead"><i class="ember"></i><b class="num">${fmt(n)}</b><span>embers</span></div>
    ${forge ? '' : `<div class="field"><p style="margin:0">You need a <b>Forge</b> at your camp before you can work with relics.</p><button class="btn gold block" data-act="camp">Go to your camp</button></div>`}
    <div class="camplist">${GEAR.map(g=>{ const l = gearLv(g.id), have = relics(g.id), need = RELIC.need[l], cost = RELIC.cost[l], wins = famWins(g.id), ok = canForge(g.id), from = BOSSES.filter(b=>famOf(b)===g.id && R.boss.wins[b.id]).map(b=>b.name).join(' or ');
      return `<div class="camprow gearrow ${l?'own':''}"><div>${gearArt(g.id, 56, l)}</div><div class="cm"><b>${g.name}</b><span class="lvpips" role="img" aria-label="Level ${l} of 3">${RELIC.need.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>
        ${l ? `<p>${g.eff(l)}</p>` : ''}${need ? `<p class="nx"><b>${l?'Next':'Gives'}:</b> ${g.eff(l+1)}</p><p class="need ${have>=need?'met':''}">${relicArt(g.id, 24, !have)}<span>${g.relic} <b class="num">${have} of ${need}</b></span></p>${have>=need ? '' : `<p>${wins ? `Beat ${from} again to win one.` : 'From a boss you haven’t beaten yet.'}</p>`}` : ''}</div>
        ${need ? `<button class="btn ${ok?'primary':''}" data-forge="${g.id}" ${ok?'':'disabled'} aria-label="${l?'Improve':'Forge'} ${g.name} for ${need} ${g.relic} and ${cost} embers">${l?'Improve':'Forge'}<small><i class="ember"></i>${fmt(cost)}</small></button>` : `<span class="maxed">Masterwork</span>`}</div>`; }).join('')}</div>
    ${made ? `<button class="btn block" id="f-stand" aria-pressed="${!state.gear.away}">${state.gear.away ? 'Set the stand by the fire' : 'Put the stand away'}</button><p class="hint" style="margin:0;text-align:center">Your gear helps either way.</p>` : ''}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-forge]').forEach(b=>b.onclick = ()=>forgeGear(b.dataset.forge));
    const s = root.querySelector('#f-stand'); if(s) s.onclick = ()=>{ const G = state.gear; G.away = !G.away; save(); dataDirty = false; render(); s.textContent = G.away ? 'Set the stand by the fire' : 'Put the stand away'; s.setAttribute('aria-pressed', !G.away); };
  });
}
