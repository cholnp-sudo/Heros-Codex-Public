/* ============ Friends: shared hero cards (Supabase) ============ */
// Only a small card is shared: name, title, portrait thumbnail, level, companion and ability levels.
const SOCIAL = { url: 'https://xkxlbwnnqfolkogobafv.supabase.co', key: 'sb_publishable_Rw7BjTS58lIOIDiedGVmrw_K-tZ_G0B' };
const socialReady = () => /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(SOCIAL.url) && !DEMO;
const CODE_RE = /^[A-Z]{4}-[0-9]{4}$/;
const COLOR_RE = /^(#[0-9a-fA-F]{3,8}|hsl\(\d{1,3} \d{1,3}% \d{1,3}%\))$/;
var friendsMsg = '', friendsBusy = false;
function soc(){ if(!state.social) state.social = { on:false, code:'', secret:'', friends:[], cache:{}, lastPub:0, lastPull:0, gone:[] }; cardsToHide(state.social); return state.social; }
function randCode(){ const L='ABCDEFGHJKLMNPQRSTUVWXYZ', a=new Uint32Array(8); crypto.getRandomValues(a); return [0,1,2,3].map(i=>L[a[i]%L.length]).join('')+'-'+[4,5,6,7].map(i=>a[i]%10).join(''); }
function randSecret(){ const a=new Uint8Array(24); crypto.getRandomValues(a); return [...a].map(b=>b.toString(16).padStart(2,'0')).join(''); }
async function rpc(fn, body){
  const r = await fetch(`${SOCIAL.url}/rest/v1/rpc/${fn}`, { method:'POST', headers:{ 'apikey': SOCIAL.key, 'Content-Type':'application/json' }, body: JSON.stringify(body) });
  if(!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
// Companion as compact pixel data (40x40 grid + colour list) so any version of the app can draw it. Older versions only take 40x40, and at most 70 colours:
// the 70 used most stay, and the rare ones become the nearest of those.
const CARD_N = 40, CARD_COLORS = 70;
function spriteData(def){
  const look = petLook(def), P = modelPixels(def.sprite, { ...look, n:CARD_N }, 0), at = {}, n = {}, inside = v => v>=0 && v<CARD_N, rgb = c => [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), hexOf = {};
  for(const [x,y,c] of [...P.out, ...P.open, ...(look.shiny ? modelTwinkles(P) : [])]) if(inside(x) && inside(y)) at[y*CARD_N+x] = hexOf[c] = hexOf[c] || hex(c);
  for(const k in at) n[at[k]] = (n[at[k]]||0)+1; const all = Object.keys(n).sort((a,b)=>n[b]-n[a]), colors = all.slice(0, CARD_COLORS), idx = {}; colors.forEach((c,i)=>idx[c] = i);
  for(const c of all.slice(CARD_COLORS)){ const a = rgb(c), far = q => rgb(q).reduce((s,v,i)=>s+(v-a[i])**2, 0); idx[c] = idx[colors.reduce((p,q)=>far(q)<far(p) ? q : p)]; }
  return { p: Array.from({length:CARD_N*CARD_N}, (_,i)=>at[i] ? String.fromCharCode(48+idx[at[i]]) : '.').join(''), c: colors, g: look.shiny ? P.glowCol : look.aura, s: CARD_N };
}
// 'hsl(h s% l%)' or '#rrggbb' as '#rrggbb'.
function hex(c){ if(c[0]==='#') return c.length===4 ? '#'+[...c.slice(1)].map(v=>v+v).join('') : c; const [h,s,l] = c.match(/[\d.]+/g).map(Number), a = s*Math.min(l,100-l)/1e4; return '#'+[0,8,4].map(n=>{ const k = (n+h/30)%12; return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0'); }).join(''); }
function spriteFromData(d, width){
  const n = d && d.s===40 ? 40 : 32;
  if(!d || typeof d.p!=='string' || d.p.length!==n*n || !Array.isArray(d.c) || d.c.length>70 || !d.c.every(c=>typeof c==='string' && COLOR_RE.test(c))) return '';
  const px = [];
  for(let i=0;i<n*n;i++){ const ch = d.p.charCodeAt(i); if(ch===46) continue; const c = d.c[ch-48]; if(!c) continue; px.push([i%n, (i/n)|0, c]); }
  let glow = '';
  if(typeof d.g==='string' && COLOR_RE.test(d.g)){ const gid = 'fg'+(++sprSVG.n); glow = `<defs><radialGradient id="${gid}"><stop offset="0" stop-color="${d.g}" stop-opacity=".45"/><stop offset="1" stop-color="${d.g}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${n/2}" cy="${n*17/32}" rx="${n/2}" ry="${n*15/32}" fill="url(#${gid})"/>`; }
  return `<svg viewBox="0 0 ${n} ${n}" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${glow}${pixelPaths(px)}</svg>`;
}
function thumbPortrait(){
  return new Promise(res=>{
    const src = state.profile.portrait; if(!src) return res('');
    const img = new Image(); img.onload = ()=>{ const cv = document.createElement('canvas'); cv.width = cv.height = 72; cv.getContext('2d').drawImage(img,0,0,72,72); res(cv.toDataURL('image/jpeg',.7)); }; img.onerror = ()=>res(''); img.src = src;
  });
}
function showcaseBadges(){
  const ids = (state.profile.showcase || []).filter(id=>R.ach[id]).slice(0,3);
  return ids.map(id=>{ const d = R.defs.find(x=>x.id===id); return d ? { id:d.id, n:d.name, t:d.tier, i:d.icon, d:String(d.desc||'').slice(0,120), k:R.ach[id] } : null; }).filter(Boolean);
}
// Badge details shown on friend cards, looked up when one is tapped (rebuilt on every draw).
let fbadgeStore = [];
function achDate(k){ return `${niceDate(k)}, ${parseKey(k).getFullYear()}`; }
function achSheet(b){
  // b: { n, t, i, d, k, who } - who is empty for your own achievements
  const tiers = ['bronze','silver','gold','red'], tier = tiers.includes(b.t) ? b.t : 'bronze';
  openSheet(`<div class="label" style="color:var(--gold)">${b.who ? esc(b.who) + '\u2019s achievement' : 'Achievement'}</div>
    <div class="ach got t-${tier} achbig"><div class="badge">${svg(b.i)}</div></div>
    <h2 style="text-align:center;margin:0">${esc(b.n)}</h2>
    <div class="field"><label>How it\u2019s earned</label><p style="margin:0">${b.d ? esc(b.d) : '<span class="muted">Not shared on this card yet.</span>'}</p></div>
    <div class="field"><label>Earned</label><p style="margin:0">${b.k ? esc(achDate(b.k)) : '<span class="muted">Date not shared on this card yet.</span>'}</p></div>
    <button class="btn block" id="f-cancel">Close</button>`, root=>{ root.querySelector('#f-cancel').onclick = closeSheet; });
}
function badgesHTML(list, who){
  if(!Array.isArray(list) || !list.length) return '';
  const tiers = ['bronze','silver','gold','red'];
  return `<div class="fbadges">${list.slice(0,3).map(b=>{ if(!b || typeof b!=='object') return '';
    const tier = tiers.includes(b.t) ? b.t : 'bronze', icon = Object.prototype.hasOwnProperty.call(ICONS, b.i) ? b.i : 'star';
    const key = 'fb' + (fbadgeStore.length); fbadgeStore.push({ n:String(b.n||'').slice(0,40), t:tier, i:icon, id:typeof b.id==='string' ? b.id : '', d:typeof b.d==='string' ? b.d.slice(0,120) : '', k:typeof b.k==='string' && /^\d{4}-\d{2}-\d{2}$/.test(b.k) ? b.k : '', who:String(who||'').slice(0,40) });
    return `<button type="button" class="fbadge ach got t-${tier}" data-act="fbadge-info" data-id="${key}"><div class="badge">${svg(icon)}</div><span>${esc(String(b.n||'').slice(0,40))}</span></button>`; }).join('')}</div>`;
}
// An emoji is two characters, and a name cut at 40 can end between them. The database refuses a card with such a half, and the card would stop updating without a word, so halves are left out.
const wholeText = x => typeof x==='string' ? x.replace(/[\u0000\uD800-\uDFFF]/gu, '') : Array.isArray(x) ? x.map(wholeText) : isObj(x) ? Object.fromEntries(Object.entries(x).map(([k,v])=>[k, wholeText(v)])) : x;
function buildCard(pic){
  const comp = currentCompanion(), ab = {};
  for(const [k] of ABILITIES){ const A = R.abilities[k]; ab[k] = { l:A.level, i:A.into, n:A.need }; }
  return wholeText({ v:1, app:APP_KIND, name: (state.profile.name||'Unnamed Hero').slice(0,40), title: cardTitle(), lvl:R.char.level, xi:R.char.into, xn:R.char.need,
    pic: pic||'', comp: comp ? { name: cardPetName(comp).slice(0,60), s: spriteData(comp) } : null, ab, badges: showcaseBadges(),
    pq: publicQuests().slice(0,60).map(t=>{ const d = lastDone(t.id); return { id:String(t.id).slice(0,40), n:String(t.name).slice(0,40), i:skillById(t.skill).icon, d, t: d ? thumbCount(String(t.id).slice(0,40), d) : 0 }; }) });
}
// Public quests: chosen quests appear on your friend card with when you last did them. Friends can give a thumbs up.
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function lastDone(tid){ const today = todayKey(); let best = ''; for(const k in state.log){ if(k <= today && k > best && ((state.log[k]||{})[tid]||0) > 0) best = k; } return best; }
function publicQuests(){ const ids = state.profile.publicQuests || []; return state.tasks.filter(t=>!t.deleted && !t.retired && ids.includes(t.id)); }
function thumbCount(q, d){ return ((soc().thumbs)||[]).filter(x=>x.q===q && x.d===d).length; }
function doneWhen(d){ if(!d) return 'Not done yet'; if(d===R.today) return 'Done today'; if(d===addDays(R.today,-1)) return 'Done yesterday'; const x = parseKey(d); return `Done ${MON[x.getMonth()]} ${x.getDate()}`; }
function publicQuestsHTML(c, key){
  const list = Array.isArray(c.pq) ? c.pq.filter(q=>q && typeof q==='object').slice(0,60) : [];
  if(!list.length) return '';
  const S = soc(), code = key==='me' ? '' : key.slice(0,4)+'-'+key.slice(4), oldest = addDays(R.today, -30);
  return `<div class="fquests"><span class="label">Public quests</span>${list.map(q=>{
    const id = String(q.id||'').slice(0,40), d = typeof q.d==='string' && DAY_RE.test(q.d) ? q.d : '';
    const icon = Object.prototype.hasOwnProperty.call(ICONS, q.i) ? q.i : 'star', given = !!(code && S.given && S.given[code+'|'+id+'|'+d]);
    const n = Math.max(Math.max(0, Math.min(999, Math.round(Number(q.t)||0))), given ? 1 : 0);
    let thumb = '';
    if(d && code && S.on && d >= oldest) thumb = `<button type="button" class="fthumb ${given?'on':''}" data-act="thumb" data-id="${esc(code+'|'+id+'|'+d)}" ${given?'disabled':''} aria-label="${given?'You gave a thumbs up':'Give a thumbs up'}">${svg('thumb')}${n?`<span class="num">${n}</span>`:''}</button>`;
    else if(d && n) thumb = `<span class="fthumb on">${svg('thumb')}<span class="num">${n}</span></span>`;
    return `<div class="fq ${d?'done':''}"><span class="fqi">${svg(icon)}</span><span class="fqn"><b>${esc(String(q.n||'').slice(0,40))}</b><span>${esc(doneWhen(d))}</span></span>${thumb}</div>`; }).join('')}</div>`;
}
function publicQuestSheet(){
  const ids = new Set(state.profile.publicQuests || []), tasks = state.tasks.filter(t=>!t.deleted && !t.retired);
  openSheet(`<div class="label" style="color:var(--gold)">Friend card</div><h2>Public quests</h2>
    <p class="hint" style="margin:0">Friends see these quests on your card, with when you last completed them, and can give you a thumbs up. Nothing else about your quests is shared. \u201cShow all\u201d leaves out quests that may be about your health. You can still show one by itself.</p>
    <div class="pqlist">${tasks.map(t=>`<button type="button" class="pqrow ${ids.has(t.id)?'on':''}" data-pq="${esc(t.id)}" aria-pressed="${ids.has(t.id)}"><span class="sigil">${svg(skillById(t.skill).icon)}</span><b>${esc(t.name)}</b><span class="pqbox">${ids.has(t.id)?'Public':'Private'}</span></button>`).join('')}</div>
    <div class="btnrow"><button class="btn" id="f-pqall">Show all</button><button class="btn" id="f-pqnone">Hide all</button></div>
    <button class="btn primary block" id="f-cancel">Done</button>`, root=>{
    const sync = ()=>{ state.profile.publicQuests = tasks.map(t=>t.id).filter(id=>ids.has(id)); save(); render();
      root.querySelectorAll('[data-pq]').forEach(b=>{ const on = ids.has(b.dataset.pq); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('.pqbox').textContent = on ? 'Public' : 'Private'; }); };
    root.querySelectorAll('[data-pq]').forEach(b=>b.onclick = ()=>{ const id = b.dataset.pq; ids.has(id) ? ids.delete(id) : ids.add(id); sync(); });
    root.querySelector('#f-pqall').onclick = ()=>{ tasks.forEach(t=>{ if(!aboutHealth(t)) ids.add(t.id); }); sync(); };
    root.querySelector('#f-pqnone').onclick = ()=>{ ids.clear(); sync(); };
    root.querySelector('#f-cancel').onclick = closeSheet; });
}
async function giveThumb(key){
  const S = soc(); if(!S.on){ toast('Thumbs up', 'Create your friend card first, so friends know who it’s from.', 'thumb'); return; }
  const [code, q, d] = key.split('|'); S.given = S.given || {}; if(S.given[key]) return;
  S.given[key] = Date.now(); save(); render();
  const f = S.cache[code], who = f && f.card && f.card.name ? String(f.card.name).slice(0,40) : code;
  try{
    const ok = await rpc('give_thumb', { p_code:S.code, p_secret:S.secret, p_to:code, p_quest:q, p_day:d });
    if(ok === false) throw new Error('refused');
    toast('Thumbs up sent', who, 'thumb');
  }catch(e){ delete S.given[key]; save(); render(); toast('Thumbs up', 'Couldn’t send it. Check your connection and try again.', 'thumb'); }
}
var thumbsBusy = false;
async function pullThumbs(){
  const S = soc(); if(!S.on || !socialReady() || thumbsBusy) return; thumbsBusy = true;
  try{
    const rows = await rpc('get_thumbs', { p_code:S.code, p_secret:S.secret });
    const list = (Array.isArray(rows) ? rows : []).filter(r=>r && typeof r.quest==='string' && DAY_RE.test(String(r.day||''))).map(r=>({ f:String(r.from_code||'').slice(0,9), n:String(r.from_name||'').slice(0,40), q:r.quest.slice(0,40), d:String(r.day) }));
    const seen = new Set(S.seenThumbs || []), fresh = list.filter(x=>!seen.has(x.f+'|'+x.q+'|'+x.d));
    const changed = JSON.stringify(list) !== JSON.stringify(S.thumbs || []);
    S.thumbs = list; S.seenThumbs = list.map(x=>x.f+'|'+x.q+'|'+x.d);
    const oldest = Date.now() - 60*864e5; if(S.given) for(const k in S.given) if(S.given[k] < oldest) delete S.given[k];
    const qname = id => { const t = state.tasks.find(x=>x.id===id); return t ? t.name : 'a quest'; };
    if(fresh.length === 1) toast('Thumbs up!', `${fresh[0].n || 'A friend'} cheered you on for ${qname(fresh[0].q)}`, 'thumb');
    else if(fresh.length > 1) toast(`${fresh.length} thumbs up!`, [...new Set(fresh.map(x=>x.n || 'A friend'))].slice(0,3).join(', ') + ' cheered you on', 'thumb');
    if(fresh.length && view!=='friends'){ S.unread = true; const el = $('.corners'); if(el) el.outerHTML = cornersHTML(); }
    if(changed) save(); else storeQuietly();
    if(changed && view==='friends') render();
  }catch(e){}
  thumbsBusy = false;
}
var pubTimer = null, pubTries = 0;
function schedulePublish(){ const S = state.social; if(!S || !S.on || !socialReady()) return; clearTimeout(pubTimer); pubTimer = setTimeout(publishCard, 3000); }
async function publishCard(){
  const S = soc(); if(!S.on || !socialReady()) return false;
  try{
    const pic = await thumbPortrait(); if(!S.on) return false; const { code, secret } = S, ok = await rpc('publish_card', { p_code:code, p_secret:secret, p_card: buildCard(pic) });
    if(!S.on || S.code!==code){ if(!S.gone.some(x=>x.code===code)) S.gone.push({ code, secret }); storeQuietly(); hideCards(); return false; }   // stopped sharing while this was on its way
    if(ok === false && !S.lastPub && pubTries++ < 5){ S.code = randCode(); save(); return publishCard(); }   // code already taken: pick another
    if(ok === false) return false;
    S.lastPub = Date.now(); pubTries = 0; storeQuietly();
    return true;
  }catch(e){ return false; }
}
async function refreshFriends(force){
  const S = soc(); if(!socialReady() || !S.friends.length) return;
  if(!force && Date.now() - S.lastPull < 30000) return;
  try{
    const rows = await rpc('get_cards', { p_codes: S.friends });
    for(const r of rows) if(r && S.friends.includes(r.code)) S.cache[r.code] = { card:fitCard(r.card), at:String(r.updated_at||'').slice(0,40) };
    S.lastPull = Date.now(); friendsMsg = ''; save();
  }catch(e){ friendsMsg = 'Couldn’t reach the server. Showing the last cards you loaded.'; }
  if(view==='friends') render();
}
function ago(ts){ const t = Date.parse(ts); if(!t) return ''; const m = Math.round((Date.now()-t)/60000); if(m<2) return 'just now'; if(m<60) return m+' min ago'; const h = Math.round(m/60); if(h<24) return h+' hr ago'; const d = Math.round(h/24); return d===1 ? 'yesterday' : d+' days ago'; }
function friendCardHTML(c, key, foot){
  if(!c || typeof c!=='object' || c.hidden) return `<div class="fcard hiddencard"><span class="muted">This hero isn’t sharing a card right now.</span>${foot||''}</div>`;
  const num = x => { const v = Number(x); return isFinite(v) ? Math.max(0, Math.min(1e9, v)) : 0; };
  const name = esc(String(c.name||'Unnamed Hero').slice(0,40)), title = esc(String(c.title||'').slice(0,40));
  const pic = typeof c.pic==='string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.pic) && c.pic.length < 40000 ? c.pic : '';
  const lvl = Math.max(1, Math.round(num(c.lvl))), xpct = num(c.xn) ? num(c.xi)/num(c.xn)*100 : 0;
  const comp = c.comp && typeof c.comp==='object' ? spriteFromData(c.comp.s, 64) : '';
  const abs = ABILITIES.map(([k,label])=>{ const a = (c.ab && c.ab[k]) || {}; const l = Math.max(1, Math.round(num(a.l))), pct = num(a.n) ? num(a.i)/num(a.n)*100 : 0;
    return `<div class="fab" style="${abVar(k)}"><div class="fabtop"><span class="abbr sm">${k}</span><b class="num">${l}</b></div>${bar('fa-'+key+k, pct, 'thin abfill')}</div>`; }).join('');
  return `<div class="frame gold fcard"><div class="in">
    <div class="fhead"><div class="portrait fp"><div ${pic ? `style="background-image:url('${pic}')"` : ''}>${pic ? '' : esc(name.charAt(0)||'?')}</div></div>
      <div class="fname"><b>${name}</b><span>${title}</span></div>
      <div class="lvl-shield sm"><span><span class="l">LEVEL</span><span class="n num">${lvl}</span></span></div></div>
    ${comp ? `<div class="fcomp">${comp}<span><span class="label">Traveling with</span><br>${esc(String(c.comp.name||'').slice(0,40))}</span></div>` : ''}
    ${bar('fx-'+key, xpct, 'thin')}
    <div class="fabs">${abs}</div>
    ${badgesHTML(c.badges, key==='me' ? '' : c.name)}
    ${publicQuestsHTML(c, key)}
    ${foot||''}
  </div></div>`;
}
let myCardOpen = false;
function viewFriends(){
  const S = soc();
  if(!socialReady()) return `<div class="rule">Friends</div><p class="hint" style="text-align:center">${DEMO ? 'Friends are turned off in the sample preview. They work in the installed app.' : 'Friends aren’t connected yet.'}</p>`;
  const waiting = S.gone.length ? `<p class="hint" role="status" style="margin:0;text-align:center;color:var(--gold)">Your ${S.on ? 'old ' : ''}card is still online. It comes down as soon as this phone reaches the server.</p>` : '';
  const me = S.on ? `${waiting}
    ${friendCardHTML(buildCard(state.profile.portrait), 'me')}
    ${(state.profile.showcase||[]).filter(id=>R.ach[id]).length ? '' : `<p class="hint" style="margin:0;text-align:center">Show off up to 3 achievements on your card: choose them in the Hero tab.</p>`}
    <button class="btn gold block pqbtn" data-act="pq-edit">${svg('thumb')} Public quests · ${publicQuests().length} shown</button>
    <div class="codebox"><span class="label">Your friend code</span><b class="num" id="mycode">${esc(S.code)}</b>
      <div class="btnrow"><button class="btn gold" data-act="copy-code">Copy code</button><button class="btn" data-act="share-code">Share</button></div>
      <span class="hint">${S.lastPub ? 'Card updated '+ago(new Date(S.lastPub).toISOString()) : 'Publishing your card…'}. It updates whenever your progress changes.</span>
      <div class="btnrow" style="justify-content:space-evenly"><button class="linkbtn" style="min-height:44px" data-act="new-code">Get a new code</button><button class="linkbtn" style="min-height:44px" data-act="social-off">Stop sharing my card</button></div></div>
      <p class="hint" style="margin:0;text-align:center">${cardFacts} Your journal and conditions are never shared.</p>`
    : `${waiting}
       <p class="hint" style="margin:0;text-align:center">Create a friend card to share your progress with friends you choose. ${cardFacts} Your journal and conditions are never shared. The card is kept in an online database run by the maker of the original Hero\u2019s Codex.</p>
       <button class="btn primary block" data-act="social-on">Create my friend card</button>`;
  const list = S.friends.map(code=>{ const f = S.cache[code];
    const foot = `<div class="ffoot"><span class="muted num">${esc(code)}${f && f.at ? ' · updated '+esc(ago(f.at)) : ''}</span><button class="linkbtn" data-act="remove-friend" data-id="${esc(code)}">Remove</button></div>`;
    return f ? friendCardHTML(f.card, code.replace('-',''), foot) : `<div class="fcard hiddencard"><span class="muted">Loading ${esc(code)}…</span>${foot}</div>`; }).join('');
  return `<div class="rule">Friends · ${S.friends.length}</div>
  <div class="addfriend"><input id="f-fcode" placeholder="ABCD-1234" autocomplete="off" autocapitalize="characters" maxlength="9" aria-label="Friend code"><button class="btn primary" data-act="add-friend">${friendsBusy?'Adding…':'Add friend'}</button></div>
  ${friendsMsg ? `<p class="hint" style="margin:0;color:var(--err)">${esc(friendsMsg)}</p>` : ''}
  ${list || `<p class="hint" style="text-align:center;margin:0">No friends yet. Ask a friend for their code, from the Friends page in their app.</p>`}
  <details class="mycard" id="mycard" ${myCardOpen?'open':''}><summary><span class="sectitle">Your friend card</span><span class="seccount">${S.on ? esc(S.code) : S.gone.length ? 'Coming down' : 'Not shared'}</span>${svg('chevron','chev')}</summary>
    <div class="mybody">${me}</div></details>`;
}
async function addFriend(){
  const S = soc(), el = $('#f-fcode'); let code = (el ? el.value : '').trim().toUpperCase().replace(/\s+/g,'');
  if(/^[A-Z]{4}[0-9]{4}$/.test(code)) code = code.slice(0,4)+'-'+code.slice(4);
  if(!CODE_RE.test(code)){ friendsMsg = 'Friend codes look like ABCD-1234.'; return render(); }
  if(code === S.code){ friendsMsg = 'That’s your own code.'; return render(); }
  if(S.friends.includes(code)){ friendsMsg = 'You’ve already added that friend.'; return render(); }
  friendsBusy = true; render();
  try{
    const rows = await rpc('get_cards', { p_codes:[code] }); friendsBusy = false;
    if(!rows.length){ friendsMsg = 'No hero has that code. Check it with your friend.'; return render(); }
    S.friends.push(code); S.cache[code] = { card: fitCard(rows[0].card), at: String(rows[0].updated_at||'').slice(0,40) }; friendsMsg = ''; save(); render();
    toast('Friend added', String((rows[0].card && rows[0].card.name) || code).slice(0,40), 'heart');
  }catch(e){ friendsBusy = false; friendsMsg = 'Couldn’t reach the server. Check your connection and try again.'; render(); }
}

