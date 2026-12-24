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
  showCelebration({ kind:'gold', kicker:RELIC.rank[l-1], art:`${gearShow(id, l, 192)}`, what:g.name, more:[g.eff(l), ...(forged().length ? [] : ['Your gear hangs on a stand by the fire.'])] });
  mutate(()=>{ state.gear.made.push({ id, l, k:todayKey(), c:RELIC.cost[l-1], r:RELIC.need[l-1] }); });
}

/* ---- Pictures: drawn in 26-relic-art ---- */
// Widths of 64, 128 or 192 keep the pixels sharp. Level 0 is only a dark shape.
const gearMemo = {};
function gearArt(id, width, l){
  const k = id+l; if(!gearMemo[k]) gearMemo[k] = pixelPaths(l ? GEAR_ART(id, l) : GEAR_ART(id, 1).map(([x,y,c])=>[x, y, c==='#0c080e' ? '#000000' : '#2c2522']));
  return `<svg class="gearpic" viewBox="0 0 64 64" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${gearMemo[k]}</svg>`; }
// The big picture, with a light behind it and, for a masterwork, sparks around it.
const gearShow = (id, l, width=128) => `<div class="gearshow l${l}">${gearArt(id, width, l)}${l>2 ? '<i></i><i></i><i></i><i></i>' : ''}</div>`;
// The stand by the fire, drawn in 55-items. It fills up piece by piece: gold trim at level 2, a glint at level 3.
const gearStand = () => ({ id:'stand'+GEAR.map(g=>gearLv(g.id)).join(''), at:[.72,98] });
const standShown = () => forged().length && !state.gear.away ? [gearStand()] : [];

/* ---- Screens ---- */
const gearCount = () => GEAR.filter(g=>gearLv(g.id)).length, readyToForge = () => GEAR.find(g=>canForge(g.id));
// On the Quests tab, only while something can be forged.
function gearBannerHTML(){
  const n = gearCount(), have = GEAR.reduce((a,g)=>a+relics(g.id),0), g = readyToForge();
  return `<button class="vow gearbanner" data-act="relics">${gearArt((GEAR.slice().sort((a,b)=>gearLv(b.id)-gearLv(a.id))[0]).id, 64, Math.max(...GEAR.map(g=>gearLv(g.id))))}<span class="vm"><b>Relic gear</b><small>${n} of ${GEAR.length} pieces forged${have ? ` · ${have} material${have===1?'':'s'} to use` : ''}</small></span><em>${g?'Forge':'Open'}${svg('right')}</em></button>`;
}
// Where the next piece of a material can be won: the nearest places you have found with a boss that leaves it.
function whereOre(id){
  const at = state.trail.at, L = BOSSES.filter(b=>famOf(b)===id && !R.boss.wins[b.id]), near = foundStops().filter(p=>L.some(b=>b.place===p.id)).sort((a,b)=>(b.id===at)-(a.id===at)).slice(0,2).map(p=>inText(p.id));
  return near.length ? `Bosses in ${near.join(' and ')} leave it.` : 'Bosses further along the trail leave it.'; }
let gearOpen = '';   // the piece you opened last
function relicSheet(){
  const n = Math.max(0, embers()), forge = campLv('forge')>0, made = forged().length;
  const first = readyToForge(), open = gearOpen || (first ? first.id : '');
  openSheet(`<div class="label" style="color:var(--gold)">At the forge</div><h2>Relic gear</h2>
    <div class="emberhead"><i class="ember"></i><b class="num">${fmt(n)}</b><span>embers</span></div>
    ${forge ? '' : `<div class="field"><p style="margin:0">You need a <b>Forge</b> at your camp before you can craft.</p><button class="btn gold block" data-act="camp">Go to your camp</button></div>`}
    <div class="gearlist">${GEAR.map(g=>{ const l = gearLv(g.id), have = relics(g.id), need = RELIC.need[l], cost = RELIC.cost[l], ok = canForge(g.id);
      return `<details class="unfold gearrow ${ok?'ready':''}" data-gear="${g.id}" ${g.id===open?'open':''}><summary>${gearArt(g.id, 64, l)}<b>${g.name}<i class="lvpips" role="img" aria-label="Level ${l} of 3">${RELIC.need.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</i></b><span class="${ok || !need ? 'on' : ''}">${ok ? l ? 'Can improve' : 'Can be forged' : !need ? 'Masterwork' : have<need ? `${have} of ${need} ${g.ore.toLowerCase()}` : forge ? 'Needs embers' : 'Needs a forge'}</span>${svg('right')}</summary><div class="unfolded subform">${gearShow(g.id, l)}
        <div class="gearsay">${l ? `<p>${g.eff(l)}</p>` : ''}${need ? `<p><b>${l?'Next':'Gives'}:</b> ${g.eff(l+1)}</p>` : ''}</div>
        ${need ? `<p class="need ${have>=need?'met':''}">${matArt(g.id, 51, !have)}<span>${g.ore} <b class="num">${have} of ${need}</b>${have>=need ? '' : `<br>${whereOre(g.id)}`}</span></p>
        <button class="btn block ${ok?'primary':''}" data-forge="${g.id}" ${ok?'':'disabled'} aria-label="${l?'Improve':'Forge'} ${g.name} for ${need} ${g.ore} and ${cost} embers">${l?'Improve':'Forge'} <i class="ember"></i>${fmt(cost)}</button>` : ''}</div></details>`; }).join('')}</div>
    ${how('Every boss you beat leaves something to craft with. Forge it into gear that helps you for good.', made ? 'The stand by the fire is only for show. Your gear helps either way.' : '')}
    ${made ? `<button class="btn block" id="f-stand" aria-pressed="${!state.gear.away}">${state.gear.away ? 'Set the stand by the fire' : 'Put the stand away'}</button>` : ''}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{ oneOpen(root, '.gearrow'); root.querySelectorAll('.gearrow').forEach(d=>d.addEventListener('toggle', ()=>{ if(d.open) gearOpen = d.dataset.gear; else if(gearOpen===d.dataset.gear) gearOpen = ''; }));
    root.querySelector('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-forge]').forEach(b=>b.onclick = ()=>forgeGear(b.dataset.forge));
    const s = root.querySelector('#f-stand'); if(s) s.onclick = ()=>{ const G = state.gear; G.away = !G.away; save(); dataDirty = false; render(); s.textContent = G.away ? 'Set the stand by the fire' : 'Put the stand away'; s.setAttribute('aria-pressed', !G.away); };
  });
}
