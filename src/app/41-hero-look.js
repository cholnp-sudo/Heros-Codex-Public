/* ============ How your hero looks: the choices, the picture on the Hero tab and the screen to change it ============ */
// state.hero holds only the choices. What it wears is worked out from the gear you forged (26-relics), so the save never says it twice.
function newHero(){ state.hero = { skin:1, hair:'short', tint:2, eyes:0, beard:'none', extra:[], build:'medium', outfit:'tunic', cloth:1, helm:true, set:'' }; }   // set: the day you chose it yourself
function cleanHero(H){ const C = HERO.CHOICES, ids = k => C[k].map(x=>x[0]);
  for(const [k,first] of [['skin',1],['tint',2],['eyes',0],['cloth',1]]) if(!(Number.isInteger(H[k]) && C[k][H[k]])) H[k] = first; for(const [k,first] of [['hair','short'],['beard','none'],['build','medium'],['outfit','tunic']]) if(!ids(k).includes(H[k])) H[k] = first;
  H.extra = Array.isArray(H.extra) ? ids('extra').filter(x=>H.extra.includes(x)) : []; H.helm = H.helm!==false; H.set = DAY_RE.test(H.set||'') ? H.set : ''; }
const heroGear = () => Object.fromEntries(GEAR.map(g=>[g.id, gearLv(g.id)])), heroNow = (pose, bare) => HERO.model(state.hero, bare ? {} : heroGear(), pose);
// Its head alone, for the ring at the top of the Quests page and for the choices below.
function heroHead(look, width, gear={}){
  const P = modelPixels(HERO.model(look, gear), {}, 0), eyes = {}; P.open.forEach(e=>eyes[e[0]+','+e[1]] = e[2]); const x0 = 20, y0 = gear.king ? 15 : 17, n = gear.king ? 27 : 26;
  return `<svg class="herohead" viewBox="${x0} ${y0} ${n} ${n}" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(P.out.filter(([x,y])=>x>=x0&&x<x0+n&&y>=y0&&y<y0+n).map(([x,y,c])=>[x,y,eyes[x+','+y]||c]))}</svg>`; }
// It breathes and blinks on a canvas of its own. z: screen pixels for each of its own.
function heroPicture(box, name, z){
  const N = HERO.N, cv = document.createElement('canvas'), g = cv.getContext('2d'), pics = [], M = MODELS[name]; let last = 0, seen = true, on = false; cv.className = 'petcv'; cv.width = cv.height = N; cv.style.width = cv.style.height = N*z+'px'; cv.setAttribute('aria-hidden','true');
  const pic = (i, shut) => pics[i*2+shut] = pics[i*2+shut] || (()=>{ const P = modelPixels(name, {}, i); return pixelCanvas(P.out.concat(shut ? P.shut : P.open), N); })();
  const paint = t => { g.clearRect(0,0,N,N); g.globalAlpha = .34; g.fillStyle = '#000'; for(let j=-2;j<=2;j++){ const w = Math.round(17*Math.sqrt(1-j*j/6)); g.fillRect(33-w, 61+j, w*2, 1); } g.globalAlpha = 1; g.drawImage(pic(STILL.matches ? 0 : Math.floor(t%M.ms/M.ms*MOD_FRAMES), !STILL.matches && t%4300<140 ? 1 : 0), 0, 0); };
  const loop = t => { if(!cv.isConnected || !seen || STILL.matches){ on = false; return; } if(t-last>=80){ last = t; paint(t); } nextPicture(loop, 12); }, start = () => { if(!on && seen && !STILL.matches){ on = true; requestAnimationFrame(loop); } };
  box.innerHTML = ''; box.appendChild(cv); paint(performance.now()); start(); if(window.IntersectionObserver) new IntersectionObserver(L=>{ seen = L[L.length-1].isIntersecting; if(cv.isConnected) start(); }).observe(cv); }
function lookSheet(){
  const H = state.hero, dots = (k, name, L) => `<div class="field"><label>${name}</label><div class="swatches">${L.map((c,i)=>`<button type="button" class="swatch" aria-pressed="${H[k]===i}" aria-label="${name} ${i+1}" data-look="${k}" data-v="${i}" style="--c:${c.length && k!=='eyes' ? hslc(...c) : `rgb(${c})`}"></button>`).join('')}</div></div>`;
  openSheet(`<h2>Your look</h2><div class="lookshow"><span id="f-you"></span></div>
    <div class="field"><label>Hair</label><div class="hairs">${HERO.CHOICES.hair.map(([h,name])=>`<button type="button" aria-pressed="${H.hair===h}" data-look="hair" data-v="${h}">${heroHead({ ...H, hair:h, extra:[], beard:'none' }, 52)}<span>${name}</span></button>`).join('')}</div></div>
    ${dots('tint','Hair or scarf color',HERO.TINT)}${dots('skin','Skin',HERO.SKIN)}${dots('eyes','Eyes',HERO.EYES)}${dots('cloth','Clothes',HERO.CLOTH)}
    ${switchRow('look-beard',H.beard!=='none','Beard','')}${switchRow('look-specs',H.extra.includes('specs'),'Glasses','')}<button class="btn primary block" id="f-cancel">Done</button>`, root=>{
    heroPicture(root.querySelector('#f-you'), heroNow('idle'), 2.6667); root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelectorAll('[data-look]').forEach(b=>b.onclick = ()=>{ const k = b.dataset.look, v = b.dataset.v; H[k] = k==='hair' ? v : +v; save(); render(); lookSheet(); });
    const flip = { beard:()=>{ H.beard = H.beard==='none' ? 'full' : 'none'; }, specs:()=>{ H.extra = H.extra.includes('specs') ? [] : ['specs']; } }; for(const k in flip){ const b = root.querySelector('#look-'+k); if(b) b.onchange = ()=>{ flip[k](); save(); render(); lookSheet(); }; } }, { same:'look' }); }
