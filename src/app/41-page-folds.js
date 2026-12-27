/* ============ Long lists on a page fold into groups ============ */
// foldHTML(id, icon, name, count, body, open): one line that says how much is in a group, and opens it. body is a function, called once the group is open for the first time, so a page full of closed groups opens quickly.
// pageOpen remembers which ones you opened or closed, until the app closes.
const pageOpen = {}, foldBody = {};
function foldHTML(id, icon, name, count, body, open=false){
  const on = id in pageOpen ? pageOpen[id] : open; foldBody[id] = body;
  return `<details class="fold pagefold" data-pagefold="${id}" ${on?'open':''}><summary>${svg(icon)}<b>${name}</b><span class="num">${count}</span>${svg('right')}</summary><div class="foldin">${on ? body() : ''}</div></details>`; }
document.addEventListener('toggle', e=>{ const d = e.target, id = d.dataset && d.dataset.pagefold; if(!id) return; pageOpen[id] = d.open; const box = d.querySelector('.foldin'); if(d.open && !box.firstChild){ box.innerHTML = foldBody[id](); markTent(); } }, true);

/* ---- The tent: companions and achievements. What you got last stays in sight, everything else is one fold (all-...) with the groups inside ---- */
const petDay = p => R.pets[p.id]||'', latest = (L, day, n) => L.map((x,i)=>[x,i]).sort((a,b)=>day(b[0]).localeCompare(day(a[0])) || b[1]-a[1]).slice(0,n).map(x=>x[0]);
function petsHTML(){
  const pets = petDefs().filter(p=>!p.needs || R.pets[p.needs]), own = pets.filter(p=>R.pets[p.id]);   // ability shinies stay hidden until their normal form is found
  const card = p => { const got = !!R.pets[p.id];
    return `<button class="pet ${got?'got':''} ${p.form}" data-act="pet" data-id="${p.id}"><div class="petart">${got && p.rare ? `<i class="luck">${svg('star')}</i>` : ''}${p.group==='egg' && !got ? (E=>eggArt(50, eggStage(E), p.sprite, E.kind))(R.eggs.find(x=>x.id===p.id)||{ warm:0, need:1 }) : petArt(p, 80, !got)}</div><div class="pn">${got ? esc(petTitle(p)) : '???'}</div><div class="ph">${got ? esc(petOrigin(p)) : esc(p.how)}</div></button>`; };
  const group = (g, icon, name, four) => { const L = pets.filter(p=>(p.group==='egg' ? 'starter' : p.group)===g); return foldHTML('pets-'+g, icon, name, `${L.filter(p=>R.pets[p.id]).length} of ${L.length}`, ()=>`<div class="pets ${four?'pets4':''}">${L.map(card).join('')}</div>`); };
  return `<div class="rule">Companions · ${own.length}/${pets.length}</div>
  <div class="pets newest">${latest(own, petDay, 3).map(card).join('')}</div>
  <div class="folds">${foldHTML('all-pets', 'paw', 'All companions', '', ()=>`${group('starter','paw','Starter and eggs')}${group('skill','skills','From your skills',1)}${group('ability','star','From your abilities')}${how('Each skill has companions at levels 5, 10 and 15, plus an elusive shiny that may appear when you complete its quests.', 'Each ability has its own companions at levels 5, 10 and 15, and some say rarer things follow once you find them.', { guide:'finding' })}`)}</div>`; }
const ACH_GROUPS = [
  ['days','flame','Streaks and days', d=>/^(streak|days)\d/.test(d.id)], ['skill','skills','Skills', d=>d.id.startsWith('q_')], ['side','quests','Weekly and side quests', d=>/^(side|ws)\d/.test(d.id)],
  ['camp','home','Camp, bosses and companions', d=>d.meta], ['medal','shield','Medals and levels', ()=>true] ];   // the last one takes everything else
const achGroup = d => ACH_GROUPS.find(g=>g[3](d))[0];
function achsHTML(){
  const defs = R.defs, got = defs.filter(d=>R.ach[d.id]), tile = d => { const inner = `<div class="badge">${svg(d.icon)}</div><div class="an">${esc(d.name)}</div><div class="ad">${esc(d.desc)}</div>`;
    return R.ach[d.id] ? `<button type="button" class="ach t-${d.tier} got" data-act="ach-info" data-id="${esc(d.id)}" aria-label="${esc(d.name)}: earned">${inner}</button>` : `<div class="ach t-${d.tier}">${inner}</div>`; };
  return `<div class="rule">Achievements · ${got.length}/${defs.length}</div>${got.length ? `<div class="achs newest">${latest(got, d=>R.ach[d.id], 3).map(tile).join('')}</div>` : ''}
  <div class="folds">${foldHTML('all-achs', 'medal', 'All achievements', '', ()=>['days','medal','skill','side','camp'].map(id=>{ const [,icon,name] = ACH_GROUPS.find(g=>g[0]===id), L = defs.filter(d=>achGroup(d)===id); return foldHTML('ach-'+id, icon, name, `${L.filter(d=>R.ach[d.id]).length} of ${L.length}`, ()=>`<div class="achs">${L.map(tile).join('')}</div>`); }).join(''))}</div>`; }
