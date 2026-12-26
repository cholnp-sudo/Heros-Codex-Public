/* ============ The screen of a town ============ */
// Opened from the Camp screen, from the map and by a tap on the houses behind the camp. Its pictures are painted one after the other, so the screen itself opens at once. Those painted before are there right away.
let townAt = '', townShots = {};
const townPips = id => { const l = townLv(id); return `<span class="lvpips" role="img" aria-label="Step ${l} of ${TOWN.cost.length}">${TOWN.cost.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>`; };
// The town up close: the middle of a picture of its place, w by h art pixels. from: how wide that picture is.
function townView(id, w, h, from, hour){ const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(Camp.view(id, from, hour), Math.round(w/2-from*.51), h-103); return c; }
// Puts a picture in its frame. ready: only one that was painted before. False when there is none.
function townShot(x, ready){ const now = new Date(), { pic, w } = x.dataset, key = [pic, townLv(pic), w, now.getHours(), now.getMonth()].join(); if(!townShots[key]){ if(ready) return false; if(Object.keys(townShots).length>30) townShots = {}; townShots[key] = +w>100 ? townView(pic, +w, 81, 252) : townView(pic, +w, 78, 186); } x.append(townShots[key]); return true; }
function townSheet(id){
  const T = state.trail; if(!townsOpen()) return; sawTown(); townAt = id && T.found[id] ? id : T.found[townAt] ? townAt : T.at;
  const at = townAt, S = TOWNS[at], l = townLv(at), c = townBill(at), who = S.who[l], ok = canBuildTown(at), n = Math.max(0, embers()), gate = gateNext(at), row = ([sprite,name,say]) => `<li>${sprSVG(sprite,{ width:48 })}<span><b>${name}</b><small>${say}</small></span></li>`;
  openSheet(`<div class="label townof">${stopById(at).name}</div><h2>${S.name}</h2>
    <div class="townpic" data-pic="${at}" data-w="180" aria-hidden="true"></div>
    <div class="emberhead"><i class="ember"></i><b class="num">${fmt(n)}</b><span>embers</span></div>
    ${c ? `<div class="camprow own townnext"><span>${sprSVG(who[0],{ width:48 })}</span><div class="cm"><b>${townStep(at,l)}</b>${townPips(at)}<p>${who[1]} moves in.${gate ? ' The gate lets you choose a new place on the map.' : ''}</p>${ok ? '' : bar('town-'+at, n/c*100, 'goldfill')}</div>
      <button class="btn ${ok?'primary':''}" id="f-build" ${ok?'':'disabled'} aria-label="Build ${esc(townStep(at,l))} for ${c} embers"><span>Build</span><small><i class="ember"></i>${fmt(c)}</small></button></div>` : '<p class="hint" style="margin:0">The town is finished.</p>'}${toChoose() ? '<button class="btn gold block" data-act="trail">Choose a new place to explore</button>' : ''}
    ${l ? `<div class="field"><span class="label">Who lives here</span><ul class="townfolk">${S.who.slice(0,l).reverse().map(row).join('')}</ul></div>` : '<p class="hint" style="margin:0;text-align:center">Nobody lives here yet.</p>'}
    <div class="field"><span class="label">Your towns</span><div class="towns9">${foundStops().map(p=>`<button type="button" data-town="${p.id}" aria-pressed="${p.id===at}"><i data-pic="${p.id}" data-w="96" aria-hidden="true"></i><b>${TOWNS[p.id].name}</b>${townPips(p.id)}</button>`).join('')}</div>${unfound() ? `<p class="hint" style="margin:0">${many(STOPS.length-foundStops().length,'place')} still to be found.</p>` : ''}</div>
    ${how('Every place you have found has room for a town. You can build there wherever the camp is.', `A town has five steps, from ${fmt(TOWN.cost[0])} to ${fmt(TOWN.cost[4])} embers. Someone moves in with each one.`, unfound() && 'The third step is a gate. It lets you choose a new place on the map, once for each town.', 'The fifth step is different in every town, and it brings a title.')}
    <button class="btn block" id="f-cancel">Close</button>`, root=>{
    const q = x => root.querySelector(x), slots = [...root.querySelectorAll('[data-pic]')].filter(x=>!townShot(x, true)), next = ()=>{ const x = root.isConnected && slots.shift(); if(!x) return; townShot(x); if(slots.length) setTimeout(next, 30); }; setTimeout(next, 0);
    q('#f-cancel').onclick = closeSheet; root.querySelectorAll('[data-town]').forEach(x=>x.onclick = ()=>{ sfx('tap'); townSheet(x.dataset.town); $('#sheet .sheet').scrollTop = 0; });
    const b = q('#f-build'); if(b) b.onclick = ()=>{ if(c>=TOWN.sure && !(performance.now()-b.dataset.sure > 400)){ b.dataset.sure = b.dataset.sure || performance.now(); b.firstChild.textContent = 'Confirm'; b.setAttribute('aria-label', `Confirm, ${c} embers`); return; } if(buildTown(at)) townSheet(at); }; }, { same:'town' }); }   // the dear ones take weeks of embers, so they ask once more, and a quick double tap is not a yes
// The way there from the Camp screen.
function townRow(){
  if(!townsOpen()) return ''; const id = state.trail.at, l = townLv(id), c = townBill(id), step = c && townStep(id, l);
  return `<div class="camprow own"><div class="sigil">${svg('home')}</div><div class="cm"><b>${TOWNS[id].name}</b>${townPips(id)}<p>${c ? `A town in ${inText(id)}. Next: ${step[0].toLowerCase()+step.slice(1)}.` : 'The town is finished.'}</p></div><button class="btn ${c && embers()>=c ? 'primary' : ''}" data-act="town" data-id="${id}">View${c ? `<small><i class="ember"></i>${fmt(c)}</small>` : ''}</button></div>`; }
