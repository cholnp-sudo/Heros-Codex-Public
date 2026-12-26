/* ============ The arena: the battle on the Boss tab ============ */
// A pixel canvas (2 screen pixels to one art pixel). The boss stands on the right, the party on the left. play(hits) shows hits you have not seen yet, one after another,
// and the health bar drops with each. Between hits the party keeps sparring, without numbers. A beaten boss sleeps.
// Companions are drawn at three quarters of their camp size here (PAL), so the boss towers over them.
const Arena = (()=>{
  const H = 132, HOR = 74, FPS = 24, LEN = 1050, OWN = 1350, BIG = 1500, HIT = .5, PAL = 36, PN = PAL+2, { mix, css } = Scenery, WHITE = [240,244,250];
  // sky top, sky bottom, far hills, trees, ground, what the ground looks like, what grows there
  // Bosses who came with the trail fight in front of their own place instead (54-trail-lands).
  const LAND = {
    toad:[[40,34,84],[126,134,160],[72,66,122],[48,44,84],[64,92,84],'caps','shroom'], bramble:[[62,34,60],[214,122,92],[104,66,86],[52,50,48],[104,92,52],'autumn','leafy'],
    yeti:[[28,62,110],[156,196,214],[96,130,160],[40,66,92],[204,214,228],'aurora','pine'], golem:[[52,84,116],[196,190,162],[118,122,120],[56,76,62],[108,116,72],'plain','pine'],
    dragon:[[60,20,30],[232,116,58],[92,48,52],[38,24,30],[92,64,60],'cinder','burnt'], king:[[18,28,36],[84,124,104],[46,66,66],[24,34,38],[74,88,72],'plain','burnt'],
    tower:[[26,14,24],[186,78,44],[66,38,44],[30,20,26],[82,62,60],'cinder','burnt'], lich:[[28,16,52],[136,78,156],[70,48,104],[38,28,62],[84,72,104],'plain','pine'],
    storms:[[22,30,54],[116,136,166],[66,80,108],[36,46,66],[84,98,92],'plain','pine'], deep:[[8,32,48],[64,142,144],[34,84,98],[18,50,62],[72,104,98],'plain',''] };
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), bg = document.createElement('canvas'); cv.className = 'arenacv'; cv.setAttribute('aria-hidden','true');
  // What gives light (54-light): its colour, how strong and how far. Everything else only flashes when it lands.
  const GLOW = { flame:[[255,142,54],1.38,64], bolt:[[176,206,255],1.5,110], star:[[255,214,110],1.1,50], wisp:[[160,140,255],1.1,50], heart:[[255,130,160],.8,42], note:[[255,150,190],.8,42], INT:[[110,170,255],1.2,56], WIS:[[200,160,255],1.3,60], CHA:[[255,140,180],.9,46], HEARTH:[[255,170,70],1.1,50] }, DUSK = [12,10,40];
  let tries = {}, W = 0, bgKey = '', team = [], boss = null, bossKey = '', queue = [], act = null, shown = null, idleAt = 0, turn = 0, hurtAt = -1e9, hurtLen = 500, lungeAt = -1e9, flash = null, bits = [], running = false, held = false, seen = true, last = 0; const pals = {};

  function paint(){
    const id = R.boss.def.id, key = W+id+townLv(R.boss.def.place); if(key===bgKey) return; bgKey = key; if(!LAND[id]){ bg.width = W; bg.height = H; return void bg.getContext('2d').drawImage(Camp.view(R.boss.def.place, W, 17.5), 0, 0); } const [top,bot,far,near,ground,kind,grow] = LAND[id], b = bg.getContext('2d'), rnd = seeded('arena-'+id), dark = .4, D = HOR-60;
    bg.width = W; bg.height = H; Scenery.sky(b, W, HOR+4, top, bot, 0); b.save(); b.translate(0, D);
    Scenery.mountains(b, W, 66, far, bot, kind==='aurora' ? mix(far,WHITE,.6) : null, W, dark); if(kind==='cinder') Scenery.volcano(b, Math.round(W*.3), 19, 66, mix(far,[20,12,16],.35), dark);
    Scenery.mist(b, W, 45, 62, mix(bot,WHITE,.1), .34); const snow = kind==='aurora' && mix(near,[220,228,240],.5); if(grow==='pine' || grow==='leafy') Scenery.backwoods(b, W, 62, mix(near,far,.5), snow, dark);
    for(let x=-3,n=0;grow && x<W+4;n++){ const th = 12+Math.floor(rnd()*13), hue = rnd()<.5;
      if(grow==='shroom') Scenery.shroom(b, x, 63, th+2, 4+Math.floor(rnd()*4), mix(near,[206,196,226],.42), mix(near, hue ? [54,196,196] : [186,84,206], .5), hue ? '#b4fff2' : '#ffd0f8', 1, dark);
      else if(grow==='burnt') Scenery.burnt(b, x, 63, th, near, id==='king' ? '#7dffa0' : '#ff9c3a', 1, n); else if(grow==='leafy') Scenery.leafy(b, x, 63, 11+Math.round(th*.3), mix(near, hue ? [190,64,52] : [206,120,52], .4), 1, dark, n); else Scenery.pine(b, x, 63, th, near, snow, 1, dark);
      x += (grow==='pine' ? 5 : 7)+Math.floor(rnd()*6); }
    b.restore(); Scenery.ground(b, W, H, HOR, ground, kind, c=>c, dark);
  }
  // Where everyone stands (the middle of the feet). The boss has the right side, and what is left of it is for four: your hero in front and nearest to it, your leader beside you, and the two others in a row behind (one alone stands between you two). Even over the tallest helm you see more than their heads.
  // 73 pixels are just enough for that (a phone 375 wide). spare() is what a wider screen adds, or what an old one lacks.
  const bossAt = () => [W-Math.round(Math.min(52, W*.29)), 120], bossSize = () => W<165 ? 80 : 96, spare = () => bossAt()[0]-bossSize()/2-73;
  const place = (x, y, more, less) => { const f = spare(); return [Math.max(PN/2, x+Math.round(f*(f>0 ? more : less))), y]; }, youAt = () => place(61, 128, .6, 1), spots = () => [place(21, 126, .4, .2), team.length<3 ? place(34, 80, .3, .1) : place(47, 78, .35, .1), place(PN/2, 84, .2, 0)];
  const hitAt = () => { const to = bossAt(); return [to[0]+boss.hit[0], to[1]-boss.hit[1]]; };
  const layer = (n, px) => pixelCanvas(px, n, 1), TURN = Math.PI*2;
  let made = false; const ready = (m, i) => { if(!m.frames[m.was]) i = 0; else if(!m.frames[i]){ if(made) return m.was; made = true; } return m.was = i; };   // at most one new frame for each picture, as in the camp
  // The pictures of one frame: eyes open and shut. eo and es are the eyes alone, for a figure that is lit again; they are made when a light first needs them.
  const pics = (n, out, open, shut) => { let eo = null, es = null; return { open:layer(n, out.concat(open)), shut:layer(n, out.concat(shut)), get eo(){ return eo = eo || layer(n, open); }, get es(){ return es = es || layer(n, shut); } }; };
  function loadTeam(){
    team = partyNow().map(def=>{ const key = def.id+(state.profile.starterColor||'')+shines(def.id); return pals[key] = pals[key] || { id:def.id, kind:allyKind(def.id), model:def.sprite, move:moveOf(def.sprite), throws:throwOf(def.sprite), look:petLook(def), n:PAL, ms:MODELS[def.sprite].ms, frames:[], maxY:modelFrame(def.sprite, 0, PAL).maxY, mouth:mouthOf(def.sprite) }; });
  }
  // Breath comes out of the mouth: a little below the eyes and in front of them.
  const mouthOf = sprite => { const F = modelFrame(sprite, 0, PAL), E = F.open; return E.length ? [Math.max(...E.map(e=>e[0]))+3, Math.round(E.reduce((a,e)=>a+e[1],0)/E.length)+6] : [PN/2+8, F.maxY-18]; };
  function palFrame(p, i){ if(p.frames[i]) return p.frames[i]; const P = modelPixels(p.model, { ...p.look, n:PAL }, i); return p.frames[i] = pics(PN, P.out, P.open, P.shut); }

  /* ---- You (19-model-hero), in what you forged ---- */
  // The swing is a drawing of its own, twelve pictures long. While the blade comes down there is one more between two of them. They are made ahead, one at a time, so the first strike is as smooth as the next.
  const CUTS = [6,5.5,5,4.5,4,3,2,1,0,7,8,9,10,11], cutAt = q => { const v = q*MOD_FRAMES; return v>=4 && v<6 ? Math.floor(v*2)/2 : Math.max(0, Math.min(MOD_FRAMES-1, Math.floor(v))); };
  let you = null, youKey = ''; const SLASH = [['#fff3d0','#e0b070','#a87840'],['#eafff0','#7be0a4','#2f9a68'],['#fff8d0','#a8f0a0','#e0b040'],['#ffffff','#8dffd0','#2fd09a']], GOLD = ['#ffffff','#fff0a0','#ffb03a'];
  function loadYou(){ const m = heroNow('idle'); if(m===youKey) return; youKey = m; const n = HERO.N; you = { idle:{ model:m, n, frames:[] }, swing:{ model:heroNow('swing'), n, frames:[], tips:[], arcs:{} }, maxY:modelFrame(m, 0).maxY, sword:gearLv('bramble') }; you.idle.maxY = you.swing.maxY = you.maxY; }
  function youFrame(p, i){ if(p.frames[i]) return p.frames[i]; const P = modelPixels(p.model, {}, i); return p.frames[i] = pics(HERO.N+2, P.out, P.open, P.shut); }
  const strikeReady = () => CUTS.every(i=>you.swing.frames[i]);
  function prepare(){ const i = made ? undefined : CUTS.find(i=>!you.swing.frames[i]); if(i!==undefined){ made = true; youFrame(you.swing, i); } }
  // The tip of the blade as seen from your chest: its angle and how far it is, read from the pixels of the picture itself. The letters are those of the blade in 19-model-hero.
  function tipOf(i){ const S = you.swing; if(S.tips[i]) return S.tips[i]; const F = modelFrame(S.model, i), cx = HERO.N/2, cy = you.maxY-22; let far = 0, a = 0; for(const [x,y,m,k] of F.out) if(k>=0 && 'WgGcQ'.includes(m)){ const d = Math.hypot(x-cx,y-cy); if(d>far){ far = d; a = Math.atan2(y-cy,x-cx); } }
    return S.tips[i] = far>12 ? [a,far] : [i<4.5 ? -2.9 : i<5.5 ? -1 : .3, 32]; }
  // The path of the blade in one picture: it ends exactly at the tip, begins where the tip was up to two pictures ago, and once the blade rests it closes up behind it. Drawn once for each picture.
  const ARC = HERO.N+16; function arcOf(i, big){ const A = you.swing.arcs, key = i+(big ? '!' : ''); if(A[key]) return A[key];
    const from = Math.max(4, i<=6 ? i-2 : 4+(i-6)*1.1), to = Math.min(6, i), pts = []; let last = null; for(let k=from;k<=to+.01;k+=.5){ const u = Math.min(to,k), lo = Math.floor(u*2)/2, [a0,r0] = tipOf(lo), [a1,r1] = tipOf(Math.min(6,lo+.5)), p = (u-lo)*2; let da = a1-a0; while(da<-.6) da += TURN; let a = a0+da*p; if(last!=null) while(a<last-.01) a += TURN; pts.push([last = a, r0+(r1-r0)*p]); }
    if(pts.length<2) return null; const T0 = pts[0][0], T1 = last, fade = i<=6 ? 1 : Math.max(.2, 1-(i-6)*.4), wide = (big ? 13 : you.sword>1 ? 9 : 7)*fade, [c0,c1,c2] = (big ? GOLD : SLASH[you.sword]).map(c=>[...Light.rgb(c),1]), cx = HERO.N/2+8, cy = you.maxY-22+8; if(T1-T0<.05) return null;
    return A[key] = Light.pic(ARC, ARC, (x,y)=>{ const dx = x-cx, dy = y-cy, r = Math.hypot(dx,dy); if(r<16) return; let a = Math.atan2(dy,dx); while(a<T0) a += TURN; if(a>T1) return; const u = (a-T0)/(T1-T0); let k = 1; while(k<pts.length-1 && pts[k][0]<a) k++;
      const p = Math.max(0,Math.min(1,(a-pts[k-1][0])/(pts[k][0]-pts[k-1][0]||1))), deep = pts[k-1][1]+(pts[k][1]-pts[k-1][1])*p-r, w = wide*Math.pow(u,.7); if(deep<-.5 || deep>w || u<.45 && Light.DITH[(y&3)*4+(x&3)]+.5>u*2.6*fade) return; return deep<1 ? c0 : deep<w*.5 ? c1 : c2; }); }
  // Your strike, q of the way. He bends his knees, leaps at the boss, strikes with both feet on the ground and leaps back: sideways he only ever moves through the air, so his feet never slide.
  const leapPose = (q, gap, big) => { const a = part(q,.1,.46), b = part(q,.7,.95); return { x:gap*(smooth(a)-smooth(b)), y:hump(a)*(big ? 26 : 14)+hump(b)*10, lean:4*hump(a)-2*hump(b), grow:q<.1 ? -4*q/.1 : q<.16 ? -4*(1-part(q,.1,.16)) : -2*hump(part(q,.46,.62))-3*hump(part(q,.94,1)) }; };
  // The boss is drawn at twice the size it has in the camp, with the same proportions: its eyes are placed by hand, so they are doubled too.
  function loadBoss(){
    const X = R.boss, N = bossSize(), key = [X.def.id, N, X.dead].join('|'); if(key===bossKey) return; bossKey = key; const model = 'boss_'+X.def.id, F = modelFrame(model, 0, N), minY = F.out.reduce((m,p)=>Math.min(m,p[1]), N), h = F.maxY-minY, rows = {};
    // Blows land on the front of its body, at half its height: a little inside the edge that most rows there have.
    for(const [x,y,,tone] of F.out) if(tone>=0 && y>F.maxY-h*.62 && y<F.maxY-h*.34) rows[y] = Math.min(y in rows ? rows[y] : N, x); const edge = Object.values(rows).sort((a,b)=>a-b);
    boss = { model, N, n:N, ms:MODELS[model].ms, dead:X.dead, move:bossMove(X.def.id), maxY:F.maxY, minY, hit:[Math.round(Math.min(-4, edge[edge.length>>1]+N/6-N/2)), Math.round(h*.48)], frames:[] };
  }
  function bossFrame(i){
    if(boss.frames[i]) return boss.frames[i]; const { model, N } = boss, P = modelPixels(model, { n:N }, i), n = N+2, fit = MODELS[model].fit||1, u = 100*fit/N, eyes = { px:[], lid:[] };
    for(const e of MODELS[model].f(i/MOD_FRAMES).eyes||[]) for(const k of ['px','lid']){ const X = Math.round((e.x-50+50*fit)/u-e.px[0].length), Y = Math.round((e.y-96+96*fit)/u-e.px.length); e[k].forEach((r,j)=>[...r].forEach((ch,x)=>{ if(ch!=='.') for(const [a,c] of [[0,0],[1,0],[0,1],[1,1]]) eyes[k].push([X+x*2+a, Y+j*2+c, css(e.col[ch])]); })); }
    const F = pics(n, P.out, eyes.px, eyes.lid);
    if(boss.dead) for(const c of [F.shut]){ const q = c.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(40,38,62,.5)'; q.fillRect(0,0,n,n); }
    return boss.frames[i] = F;
  }

  /* ---- Small drawing tools ---- */
  const dot = (x,y,c,a=1,w=1,h=1) => { if(a<=0) return; g.globalAlpha = Math.min(1,a); g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),w,h); g.globalAlpha = 1; };
  const line = (x0,y0,x1,y1,c,w,a) => { const n = Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))); for(let i=0;i<=n;i++) dot(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n, c, a, w, w); };
  const ring = (x,y,r,c,a,gap) => { const n = Math.ceil(r*7); for(let i=0;i<n;i++){ const v = i/n*6.283; if(gap && Math.abs(Math.sin(v*2))<.3) continue; dot(x+Math.cos(v)*r, y+Math.sin(v)*r, c, a); } };
  const ovals = {}, oval = (x,y,rx) => { rx = Math.round(rx); const c = ovals[rx] = ovals[rx] || Light.pic(rx*2+1, 5, (i,j)=>Math.abs(i-rx)<=Math.round(rx*Math.sqrt(1-(j-2)*(j-2)/7)) && [0,0,0,.3]); g.drawImage(c, Math.round(x)-rx, Math.round(y)-2); };
  const burst = (x,y,cols,n,v) => { for(let i=0;i<n;i++){ const a = Math.random()*6.283, s = v*(.4+Math.random()*.6); bits.push({ x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s-v*.3, life:.4+Math.random()*.4, c:cols[i%cols.length] }); } };
  const glyph = (rows,x,y,c1,c2) => { const each = f => rows.forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch!=='.') f(Math.round(x)+i-2, Math.round(y)+j-2, ch); })); each((a,b)=>{ dot(a-1,b,'#100a08',1,3,1); dot(a,b-1,'#100a08',1,1,3); }); each((a,b,ch)=>dot(a,b,ch==='o'?c2:c1)); };
  const ease = q => q<.5 ? 2*q*q : 1-2*(1-q)*(1-q), arc = (a,b,q,up) => [a[0]+(b[0]-a[0])*q, a[1]+(b[1]-a[1])*q-Math.sin(q*Math.PI)*up];

  // How far a fighter has moved from its place, q of the way through its attack: x towards the boss, y how high above the ground.
  function step(kind, q, gap){
    if(kind==='STR'){ const v = q<HIT ? ease(q/HIT) : 1-ease((q-HIT)/(1-HIT)); return { x:gap*v, y:Math.sin(v*Math.PI)*(q<HIT?34:14) }; }
    if(kind==='DEX'){ const v = q<.3 ? ease(q/.3) : q<.78 ? 1 : 1-ease((q-.78)/.22); return { x:gap*v+(v===1 ? Math.sin(q*50)*3 : 0), y:0 }; }
    if(kind==='CON') return { x:gap*(q<HIT ? (q/HIT)**2 : 1-ease((q-HIT)/(1-HIT))), y:0 };
    return { x:q<HIT ? -Math.sin(q/HIT*Math.PI)*3 : Math.sin((q-HIT)/(1-HIT)*Math.PI)*4, y:q>HIT ? Math.abs(Math.sin((q-HIT)*9))*3 : 0 };
  }
  const cuts = [], cutOf = w => cuts[w] = cuts[w] || Light.pic(60, 62, (x,y)=>{ const u = (y-31)/30, k = 1-u*u, h = k*.75*w, d = Math.abs(x-30-u*23); return k<=0 || d>h+1 ? null : d>h ? [122,29,16,1] : h>1 && d<h*.5 ? [255,255,255,1] : [255,176,58,1]; });
  // What each kind throws, over everyone. S: in front of the fighter, now: where it is at this moment, T: where the blow lands, M: the middle of the boss.
  function effect(kind, q, S, now, T, M, crit){
    const [c1,c2,rows] = ALLY_SHOT[kind]||[], late = (q-HIT)/(1-HIT), day = R.days[R.today]||{};
    // Your own blow lands as a short bright star. A critical one also leaves a long cut across the boss, which opens and closes again.
    if(!kind){ const v = (q-HIT)/(crit ? .3 : .2), n = 8; if(v>=0 && v<1) for(let i=0;i<n;i++){ const a = i*TURN/n+.35, long = i%2 ? 1 : .55, r0 = 3+v*(crit ? 14 : 8), r1 = (crit ? 25 : 13)*long*Math.min(1,.4+v*3); if(r1>r0) line(T[0]+Math.cos(a)*r0, T[1]+Math.sin(a)*r0, T[0]+Math.cos(a)*r1, T[1]+Math.sin(a)*r1, i%2 ? '#ffffff' : crit ? '#ffb45c' : '#ffe9a0', 1, 1.5-v*1.3); }
      const w = crit && late>0 ? Math.round(6*(1-smooth(part(late,.24,.8)))) : 0, down = Math.min(62, Math.ceil(late*560)); if(w>0 && down>0) g.drawImage(cutOf(w), 0, 0, 60, down, Math.round(M[0])-32, Math.round(M[1])-27, 60, down); return; }
    if(kind==='STR'){ if(late>0 && late<.45) for(let i=0;i<8;i++){ const a = i*.785+.3, r = 8+late*50; line(T[0]+Math.cos(a)*r*.6, T[1]+Math.sin(a)*r*.6, T[0]+Math.cos(a)*r, T[1]+Math.sin(a)*r, i%2?c2:'#fff', 2, 1-late*2.2); } }
    else if(kind==='DEX'){ for(let i=0;i<6;i++){ const v = (q-.28-i*.08)/.13; if(v<0 || v>1.6) continue; const s = i%2?1:-1, x = T[0]+2+((i*13)%26)-13, y = T[1]+((i*17)%30)-15, e = Math.min(1,v); for(const o of [-3,0,3]) line(x-s*9+o, y-8, x-s*9+s*18*e+o, y-8+16*e, o ? c1 : c2, 1, 1.6-v); } }
    else if(kind==='CON'){ const run = Math.max(0,...Object.values(R.cur)), r = 7+Math.min(7, Math.floor(run/3)), x = now[0]+15, y = now[1]-16, a = q<.12 ? q/.12 : q>.8 ? (1-q)/.2 : 1; if(a>0) for(let j=-r;j<=r+2;j++){ const w = Math.round(j<r*.2 ? r*.75 : r*.75*Math.sqrt(Math.max(0,1-((j-r*.2)/(r*.8+2))**2))); dot(x-w-1,y+j,'#3a1c08',a,w*2+3); dot(x-w,y+j, j<-r+1 ? c2 : c1, a, w*2+1); if(w>2) dot(x-w+1,y+j,c2,a,1); if(Math.abs(j)<r*.6) dot(x,y+j,c2,a); }
      if(late>0 && late<.5) ring(T[0], T[1]+6, 6+late*50, c2, 1-late*2); }
    else if(kind==='INT'){ const n = Object.keys(R.boss.pals).length ? Math.min(6, Math.max(0, 7-R.boss.days)) : 0, base = 8+n*2, r = q<HIT ? base+26*(1-q/HIT) : base; const a = q>.8 ? (1-q)/.2 : Math.min(1,q*5); ring(M[0], M[1], r, c1, a, true); ring(M[0], M[1], r-1, c2, a*.8, true); if(q>.3) for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]) line(M[0]+x*4, M[1]+y*4, M[0]+x*(base-2), M[1]+y*(base-2), '#fff', 1, a); if(late>0 && late<.3) line(S[0], S[1], M[0], M[1], c2, 2, 1-late*3); }
    else if(kind==='WIS'){ const C = { bronze:['#d08a52','#ffe0b8'], silver:['#b8c8dc','#ffffff'], gold:['#f2cd78','#fff6c8'] }[day.medal]||[c1,c2]; if(q<HIT){ ring(S[0], S[1], 9*(1-q/HIT)+1, C[0], 1); dot(S[0]-1,S[1]-1,C[1],1,3,3); } else { const w = Math.round(6*Math.sin(Math.min(1,late*1.3)*Math.PI)); if(w>0){ line(S[0],S[1]-w/2,T[0]+6,T[1]-w/2,C[0],w+2,.55); line(S[0],S[1]-w/4,T[0]+6,T[1]-w/4,C[1],Math.max(1,w>>1),.95); } } }
    else if(kind==='CHA'){ const n = Math.max(2, Math.min(5, new Set(state.tasks.filter(t=>((day.items||{})[t.id]||{}).val>0).map(t=>t.skill)).size)); for(let i=0;i<n;i++){ const v = (q-.05-i*.07)/.45; if(v<0 || v>1) continue; const [x,y] = arc(S,[T[0]+4,T[1]+i*5-10],v,10); glyph(['..xo.','..x.x','..x..','xxx..','xxx..'], x, y+Math.sin(v*11+i)*4, c1, c2); } }
    else { const v = q/HIT; if(v<1){ const Z = [T[0]+4,T[1]], C = arc(S,Z,v,24); for(let i=1;i<6;i++){ const [x,y] = arc(S,Z,Math.max(0,v-i*.05),24); dot(x,y,i%2?c1:c2,.9-i*.15,2,2); } glyph(rows, C[0], C[1], c1, c2); } }
  }

  /* ---- Whose turn it is ---- */
  // How far along an attack is. A critical one stands still for a moment as it lands. when() is the other way round, for pictures of one moment.
  const HOLD = [.44,.54], along = t => { const v = (t-act.at)/act.len; return !act.crit ? v : v<HOLD[0] ? v/HOLD[0]*HIT : v<HOLD[1] ? HIT+.001 : HIT+.001+(v-HOLD[1])/(1-HOLD[1])*(1-HIT); }, when = (q, a) => a.len*(!a.crit ? q : q<=HIT ? q/HIT*HOLD[0] : HOLD[1]+(q-HIT)/(1-HIT)*(1-HOLD[1]));
  // A companion takes turns: its own way of attacking, then the one that belongs to its ability.
  const begin = (h, t) => { const p = team[h.who], kind = h.who<0 || !p ? '' : h.kind||p.kind, own = !kind ? false : h.own!=null ? h.own : (tries[h.who] = (tries[h.who]||0)+1)%2===1; return { ...h, at:t, kind, own, hit:false, len:h.crit ? BIG : own ? OWN : LEN }; };
  // Hits you have not seen come first. Then the party spars, and every fourth turn the boss strikes.
  function onward(t){
    if(act && along(t)>=1){ act = null; idleAt = t+(queue.length ? 60 : 1500+Math.random()*1200); if(!queue.length && shown!=null){ shown = null; showLeft(); } }
    if(!act && t>=idleAt && t-lungeAt>BOSS_BLOW){
      if(!queue.length && turn%4===3){ lungeAt = t; turn++; idleAt = t+BOSS_BLOW+900; }
      else { const h = queue[0] || { who:turn%(team.length+1)-1, n:0 }; if(h.who<0 && !strikeReady()) return prepare(); if(!queue.shift()) turn++; act = begin(h, t); } }
    if(act && !act.hit && along(t)>=HIT){ act.hit = true; land(act, t); }
  }
  // A hit lands: the boss flinches, sparks fly, and a hit you had not seen shows its number, lights up the scene and takes its share of the health bar.
  function land(a, t){
    const to = bossAt(), T = hitAt(), [c1,c2] = a.kind ? ALLY_SHOT[a.kind] : a.crit ? ['#fff6b0','#ff7a5c'] : ['#ffe9a0','#ff7a5c']; hurtAt = t; hurtLen = a.crit ? 800 : a.n ? 520 : 300; burst(T[0]+4, T[1], [c1,c2,'#fff'], a.crit ? 34 : a.n ? 22 : 9, a.crit ? 84 : a.n ? 60 : 38);
    if(!a.n) return; const G = GLOW[lightOf(a)]; flash = { at:t, len:a.crit ? 860 : 560, s:a.crit ? 2.3 : 1.55, c:G ? G[0] : a.kind ? Light.rgb(c2) : a.crit ? [255,238,190] : [255,206,130], dim:G ? DIM : a.crit ? 1 : 0 };
    if(held) return; shown = Math.max(R.boss.left, shown-a.n); const r = cv.getBoundingClientRect(), y = r.top+(to[1]-88)/H*r.height;
    if(y>20 && y<window.innerHeight){ const el = document.createElement('div'); el.className = 'floatxp dmg num '+(a.crit ? 'crit' : a.kind ? 'ally' : ''); if(a.kind) el.style.color = c1; el.setAttribute('aria-hidden','true'); el.textContent = (a.crit ? 'Critical! −' : '−')+fmt(a.n); el.style.left = r.left+(to[0]-(a.crit?20:6))/W*r.width+'px'; el.style.top = y+'px'; document.body.appendChild(el); setTimeout(()=>el.remove(), 1200); }
    showLeft(); sfx('check'); }
  function showLeft(){ const X = R.boss, id = 'arena-'+X.wk, n = $('#arenahp'), i = document.querySelector(`[data-bar="${id}"]`), pct = left()/X.hp*100; barMem[id] = pct; if(n) n.textContent = fmt(left()); if(i){ i.dataset.w = pct; i.style.width = pct+'%'; } }
  const left = () => shown==null ? R.boss.left : shown;

  /* ---- The light of a hit ---- */
  // Only a hit that counts has it; while they spar the scene stays as it is. It grows a little darker as the blow comes, the blow lights it up at once, and from then on the light only fades: one change from dark to bright, never a flicker.
  // Light goes in twelve steps a second, counted from the blow, and only whoever it reaches is worked out again. A flash stays where it is, so that is done once, and then the lit picture fades (fade) into the usual one.
  const BEAT = 1000/12, DIM = .8, DARK = .56, lightOf = a => a.own ? team[a.who].throws : a.kind;
  function lights(t, P, T){
    const L = []; let dim = 0, key = '', fade = 0; const lamp = (x,y,z,[c,s,r],k=1) => { if(s*k>.05) L.push({ x, y, z, c, r, s:s*k, full:s*(fade ? 1 : k), cast:true }); };
    if(flash && t-flash.at<flash.len){ const n = Math.max(0, Math.floor((t-flash.at)/BEAT)), k = 1-n*BEAT/flash.len; key = 'f'+flash.at+'|'+n; dim = flash.dim*[.45,.15][n] || 0; fade = k**1.4; lamp(T[0]+4, T[1]-8, 26, [flash.c,flash.s,84], fade); }
    else if(act && act.n && !act.hit){ const n = Math.floor((t-act.at)/BEAT), q = along(act.at+n*BEAT), G = GLOW[lightOf(act)]; key = 'a'+act.at+'|'+n;
      if(act.crit) dim = smooth(part(q,.04,.36));
      else if(G){ const p = team[act.who], v = (q-.18)/(HIT-.18), A = act.own ? startOf(p, P[act.who]) : [P[act.who][0]+9, P[act.who][1]-22], at = u => [A[0]+(T[0]-A[0])*u, A[1]+(T[1]-A[1])*u], name = lightOf(act); dim = DIM*smooth(part(q,.04,.24));
        if(name==='flame'){ const [x,y] = at(Math.min(1,v*1.7)*.7); lamp(x, y+2, 30, G, Math.min(1,v*3)); }   // in the middle of the fire, and steady
        else if(name==='bolt') lamp(T[0]+6, T[1]-30, 26, G, v<.55 ? 0 : 1);
        else { const u = act.own ? Math.max(0,v) : 0, [x,y] = at(u); lamp(x, y-(act.own && (THROWS[name]||[])[4]==='arc' ? hump(u)*28 : 0), 30, G, act.own ? part(v,0,.15) : part(q,0,.2)); } } }
    return { L, dim:Math.round(dim*6)/6*DARK, key, fade };
  }
  const NIGHT = css(DUSK);
  // The scene behind everyone, a little darker and with its pools of light. It is kept until the light takes its next step.
  const stage = document.createElement('canvas'), sg = stage.getContext('2d'); let stageKey = '', lastKey = ''; function litScene(L, dim, key, ground){ if(stageKey===key+bgKey) return stage; stageKey = key+bgKey; if(stage.width!==W || stage.height!==H){ stage.width = W; stage.height = H; } sg.globalAlpha = 1; sg.drawImage(bg,0,0); if(dim){ sg.globalAlpha = dim; sg.fillStyle = NIGHT; sg.fillRect(0,0,W,H); }
    for(const l of L){ const k = Math.min(1,l.s/2); if(k<.06) continue; Light.pool(sg, l.x, l.y, l.r*.6, l.c, .5*k, 1); Light.pool(sg, l.x, ground, l.r*1.05, l.c, .85*k); } return stage; }
  // A figure's picture mixed with something: the dusk, or the light that is fading from it.
  const mixed = (m, key, img, f) => { if(!m.mix || m.mix.canvas.width!==img.width){ const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; m.mix = c.getContext('2d'); m.mixKey = ''; } const q = m.mix; if(m.mixKey===key && m.mixOf===img) return q.canvas; m.mixKey = key; m.mixOf = img; q.globalAlpha = 1; q.globalCompositeOperation = 'copy'; q.drawImage(img,0,0); q.globalCompositeOperation = 'source-atop'; f(q); return q.canvas; };
  const dusk = (m, img, a) => mixed(m, 'd'+a, img, q=>{ q.globalAlpha = a; q.fillStyle = NIGHT; q.fillRect(0,0,img.width,img.height); });
  const startOf = (p, at, o={}) => p.throws==='flame' ? [at[0]-PN/2+p.mouth[0]+(o.x||0)+(o.lean||0)*.6, at[1]-p.maxY-2+p.mouth[1]-(o.y||0)] : [at[0]+10+(o.x||0), at[1]-18-(o.y||0)];   // where what it throws leaves it

  /* ---- The picture ---- */
  let shownNow = [];   // who was drawn and where, from the back to the front, for the tests
  function draw(t){
    if(!W || !R.boss.def || !boss) return; made = false; const s = t/1000, moving = !STILL.matches, dead = boss.dead, to = bossAt(), P = spots(), T = hitAt(), M = [to[0]-4, to[1]-Math.round(46*boss.N/96)];
    if(moving && !dead && !held) onward(t); if(queue.length && queue[0].who<0) prepare();
    const q = moving && act ? along(t) : -1, lq = (t-lungeAt)/BOSS_BLOW, lunge = moving && !dead && lq>=0 && lq<1, brace = lunge ? hump(part(lq, BLOW_AT-.1, BLOW_AT+.22)) : 0, blow = lunge ? blowPose(boss.move, lq) : {}, d = t-hurtAt, hurt = moving && !dead && d<hurtLen+300; let shake = blow.shake||0; if(hurt && hurtLen>700 && d<260) shake = 2;
    const { L, dim, key, fade } = moving && !dead ? lights(t, P, T) : { L:[], dim:0 };
    g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(key ? litScene(L, dim, key, to[1]-2) : bg, 0, 0);
    const fresh = key!==lastKey; lastKey = key;   // when the light takes a step, the boss and whoever attacks are lit anew at once and the others one picture later, so no picture takes long
    // One figure in this light: lit again where a light reaches it, in the dusk where none does, and otherwise just its picture. m: what it is made of, F: its pictures, at: the middle of its feet, bright: it stays clear while the scene grows dark.
    const figure = (m, F, i, shut, x, y, o, at, half, first, bright) => { const img = shut ? F.shut : F.open, foot = m.maxY+1; if(!key) return drawPose(g, img, x, y, foot, o);
      const plain = dim && !bright ? dusk : (m,img) => img;
      if(!L.some(l=>l.s/(1+(Math.max(0, Math.hypot(l.x-at[0], l.y-at[1]+half)-half)/l.r)**2)>(fade ? .2 : .75))) return drawPose(g, plain(m, img, dim), x, y, foot, o);
      const B = m.lit = m.lit || Light.body(m.model, m.look||{}, m.n), now = fade ? 'f'+flash.at+(m===boss || m.kind ? '' : '|'+i) : key; if(B.now!==now){ if(fresh && !first) return drawPose(g, plain(m, img, dim), x, y, foot, o); B.now = now; B.key = ''; B.of = img; const x0 = x+1+Math.round(o.x||0), y0 = y+1-Math.round(o.y||0); Light.paint(B, i, L.map(l=>({ ...l, s:l.full, x:l.x-x0, y:l.y-y0 })), fade ? 0 : dim, DUSK); B.g.drawImage(shut ? F.es : F.eo, 0, 0); }
      drawPose(g, fade ? mixed(m, key, plain(m.dim = m.dim||{}, B.of, dim), q=>{ q.globalAlpha = fade; q.drawImage(B.cv,0,0); }) : B.cv, x, y, foot, o); };
    const all = [], shots = [], shadow = (x, y, half) => { for(const l of L){ if(l.s<.5) continue; const w = x<l.x ? -1 : 1, far = Math.round(Math.min(34, half*1.6*Math.min(1.4,l.s))); for(let k=0;k<far;k+=2){ const n = k<far*.55 ? 1 : 0; dot(x+w*(half*.5+k)-(w<0 ? 1 : 0), y-n, '#05040f', .34*(1-k/far), 2, n*2+1); } } };
    // Nobody steps out of the picture on the left, however little room there is.
    const inside = (o, x) => { const room = x-PN/2; if(o.lean<0) o.lean = Math.max(o.lean, -room); o.x = Math.max(o.x||0, (o.wide||0)/2-room-(o.lean<0 ? o.lean : 0)); return o; };
    team.forEach((p, i)=>{ const at = P[i]; if(!at) return; const mine = q>=0 && act.who===i, own = mine && act.own, gap = T[0]-PN/2+1-at[0]; let o = {};
      if(own){ o = fightPose(p.move, q, gap, 0, p.throws==='claw'); if(o.shake) shake = o.shake; } else if(mine) o = step(act.kind, q, gap); else if(brace) o = p.move==='heavy' || p.move==='coil' ? { grow:-7*brace, wide:4*brace } : p.move==='ghost' ? { alpha:1-Math.round(brace*3)/5, wave:2*brace, phase:lq*30 } : { x:-7*brace, y:13*brace, lean:-3*brace };
      else if(moving && dead) o = reactPose(p.move, (s*1000+i*900)%2700/MOVE_MS[p.move], .6);
      inside(o, at[0]); const y0 = at[1]+Math.round((to[1]-at[1])*.6*Math.max(0, Math.min(1, o.x/gap))), feet = [at[0]+o.x, y0], fi = ready(p, moving ? Math.floor(((t+i*400)/p.ms+(o.beat||0))*MOD_FRAMES)%MOD_FRAMES : 0), F = palFrame(p, fi), x = at[0]-PN/2, y = y0-p.maxY-2;   // the closer to the boss, the closer to the line it stands on
      const wave = () => { for(let k=-20;k<=20;k++){ const h = Math.round((o.y+9)*Math.max(0,1-(k/20.5)**2)**.8+Math.sin(k*.55-s*13)*1.7), X = feet[0]+k-2, Y = y0+2; if(h<1) continue; dot(X, Y-h, '#2f78c0', 1, 1, h); dot(X, Y-h, '#ffffff', 1, 1, k%4 ? 1 : 2); dot(X, Y-h+2, '#8fd0f6', 1, 1, Math.min(2,h)); if((k+Math.floor(s*16))%6===0) dot(X, Y-h*.55, '#5cb0ea', 1, 3, 1); if((k+Math.floor(s*11))%9===0) dot(X, Y-h*.25, '#1f5a9c', 1, 4, 1); } };
      all.push({ who:i, z:mine ? 999 : y0, x:x+Math.round(o.x), y:y-Math.round(o.y||0), img:F.open, ground(){ if(o.alpha===0) return; shadow(feet[0], y0, 11); oval(feet[0], y0, Math.max(5, 11-Math.max(0,o.y||0)*.12)); },
        body(){ const shut = moving && (s+i*1.7)%4.1<.14; if(o.rune>.1) for(let k=0;k<26;k++){ const a = k*.2417+s*3; dot(at[0]+Math.cos(a)*18*o.rune, y0+Math.sin(a)*5*o.rune, k%2 ? ALLY_SHOT[p.kind][0] : ALLY_SHOT[p.kind][1], 1, k%4 ? 1 : 2, 1); }
          if(o.trail) for(const k of [2,1]) drawPose(g, F.open, x, y, p.maxY+1, { ...o, x:o.x-k*8, y:o.y-k*2, alpha:.36-k*.1 }); if(o.surf>.05) wave(); figure(p, F, fi, shut, x, y, o, [feet[0], y0-(o.y||0)], 18, mine); } });
      if(own && q>=.18) shots.push(()=>drawThrow(dot, p.throws, startOf(p, [at[0], y0], o), T, (q-.18)/(HIT-.18), to[1])); else if(mine) shots.push(()=>effect(act.kind, q, [at[0]+9, at[1]-22], [feet[0], y0-(o.y||0)], T, M)); });
    { const at = youAt(), mine = q>=0 && act.who<0, big = mine && act.crit, gap = Math.max(8, T[0]-20-at[0]), o = mine ? leapPose(q, gap, big) : brace ? { grow:-4*brace, lean:-3*brace } : moving && dead ? reactPose('hop', (s*1000)%2600/MOVE_MS.hop, .7) : {}, m = mine ? you.swing : you.idle, i = mine ? key && act.hit ? Math.floor(cutAt(q)) : cutAt(q) : ready(m, moving ? Math.floor(t/2800*MOD_FRAMES)%MOD_FRAMES : 0), F = youFrame(m, i), y0 = at[1]-Math.round(3*Math.max(0,Math.min(1,(o.x||0)/gap))), x = at[0]-HERO.N/2-1, y = y0-you.maxY-2, X = at[0]+(o.x||0);
      all.push({ who:-1, z:mine ? 999 : y0, x:x+Math.round(o.x||0), y:y-Math.round(o.y||0), img:F.open, ground(){ shadow(X, y0, 13); oval(X, y0, Math.max(7, 13-Math.max(0,o.y||0)*.2)); if(mine) for(const [a,X0] of [[.46,X],[.95,at[0]]]){ const v = (q-a)/.13; if(v>0 && v<1) for(let k=0;k<6;k++){ const e = k%2 ? 1 : -1; dot(X0+e*(8+v*(5+k*2)), y0-hump(v)*(2+k%3), '#d8c8a8', 1-v, 2, 1); } } },
        body(){ if(mine && q>.16 && q<.46) for(const k of big ? [3,2,1] : [2,1]){ const was = leapPose(q-k*(big ? .035 : .028), gap, big); drawPose(g, F.open, x, y, you.maxY+1, { ...o, x:was.x, y:was.y, alpha:(big ? .5 : .34)-k*.1 }); }   // where he was a moment ago
          figure(m, F, i, moving && (s+.9)%4.7<.14, x, y, o, [X, y0-(o.y||0)], 24, mine, big && !act.hit); const cut = mine && cutAt(q)>4 && cutAt(q)<8 && arcOf(cutAt(q), big); if(cut) g.drawImage(cut, Math.round(x+o.x)-7, Math.round(y-o.y)-7); } });
      if(mine) shots.push(()=>effect('', q, null, null, T, M, act.crit)); }
    { const fi = ready(boss, moving ? Math.floor(t/boss.ms*(dead?.5:1)*MOD_FRAMES)%MOD_FRAMES : 0), F = bossFrame(fi), x = to[0]-boss.N/2-1, y = to[1]-boss.maxY-2, tired = R.boss.left<R.boss.hp*.3, o = !moving ? {} : dead ? { grow:-3+Math.round(Math.sin(s*1.2)*2) } : addPose(lunge ? blow : bossIdle(boss.move, s, tired), hurt ? hurtPose(d, hurtLen>700) : {});
      if(o.y>0) o.y = Math.min(o.y, Math.max(3, y+boss.minY-(o.grow||0)));   // its head stays in the picture
      all.push({ who:'boss', z:to[1], x:x+Math.round(o.x||0), y:y-Math.round(o.y||0), img:F.open, ground(){ shadow(to[0]+(o.x||0), to[1], boss.N*.36); oval(to[0]+(o.x||0), to[1], Math.max(12, boss.N*.36-Math.max(0,o.y||0)*.5)); },
        body(){ figure(boss, F, fi, dead || hurt && d<240 || moving && s%5.3<.16, x, y, o, [to[0]+(o.x||0), to[1]-(o.y||0)], boss.N*.44, true);
          if(moving && tired && !dead) for(let j=0;j<2;j++){ const p = (s*.9+j*.5)%1; dot(to[0]-16+j*34+p*(j?6:-6), to[1]-boss.N*.72+p*p*16, '#bfe6ff', 1-p, 1, 2); }   // drops of sweat: nearly there
          if(dead) drawZ(dot, to[0]+10, to[1]-boss.N*.8, moving ? s : 1); } }); }
    // Shadows lie under everyone. Then from the back to the front, and whoever attacks comes last, in front of all.
    all.sort((a,b)=>a.z-b.z).forEach(f=>f.ground()); all.forEach(f=>f.body()); shownNow = all;
    if(lunge){ const y = youAt(), p = P[0]; blowBits(dot, boss.move, lq, [to[0]-4+(blow.x||0), to[1]-42], [team.length ? (p[0]+y[0])/2 : y[0], y[1]-14], to[1]+2, MOTES[R.boss.def.id].slice(1)); } shots.forEach(f=>f());
    if(shake && moving){ const dx = Math.round(Math.sin(t/17)*shake), dy = Math.round(Math.cos(t/23)*shake*.6); g.drawImage(cv, dx, dy); }
    if(!moving) return; const [way,c1,c2] = MOTES[R.boss.def.id]; for(let j=0;j<14;j++){ const p = (s/(4+j%3)+j*.37)%1; dot(((j*31+7)%100)/100*W+Math.sin(s*1.3+j*2)*3, (way>0 ? p : 1-p)*H, j%2?c1:c2, Math.min(1,p*6,(1-p)*4)*.7); }
    bits = bits.filter(b=>(b.life -= 1/FPS)>0); for(const b of bits){ b.vy += 130/FPS; b.x += b.vx/FPS; b.y += b.vy/FPS; dot(b.x,b.y,b.c,b.life*3,b.life>.35?2:1,b.life>.35?2:1); }
    if(!made) prepare();   // nothing else to make: the next picture of your strike
  }
  function loop(t){ if(!cv.isConnected || !seen || held){ running = false; return; } if(STILL.matches){ running = false; rest(); return draw(t); } if(t-last < 1000/FPS-4) return requestAnimationFrame(loop); last = t; if(!covered(cv)) draw(t); nextPicture(loop, FPS); }
  function start(){ if(!running && !held && cv.isConnected && seen){ if(STILL.matches) return draw(performance.now()); running = true; requestAnimationFrame(loop); } }
  if(window.IntersectionObserver) new IntersectionObserver(es=>{ seen = es[es.length-1].isIntersecting; start(); }).observe(cv);
  window.addEventListener('resize', ()=>{ if(cv.isConnected) mount(); });
  cv.addEventListener('click', e=>{ const r = cv.getBoundingClientRect(); if(!STILL.matches && boss && !boss.dead && (e.clientX-r.left)/r.width > .5){ hurtAt = performance.now(); hurtLen = 400; sfx('undo'); } });
  function mount(){
    const slot = $('#arenaslot'); if(!slot || !R.boss.def) return; if(cv.parentNode!==slot) slot.appendChild(cv);
    const w = Math.max(120, Math.ceil(slot.clientWidth/2)); if(w!==W){ W = w; cv.width = W; cv.height = H; } if(R.boss.dead){ queue = []; act = null; shown = null; }
    paint(); loadBoss(); loadTeam(); loadYou(); seen = true; if(!held) draw(performance.now()); start();
  }
  // Hits wait in line. Without movement they simply count at once.
  function play(hits){ if(!hits.length || STILL.matches) return; if(shown==null) shown = R.boss.left; else shown = Math.max(shown, R.boss.left); shown = Math.min(R.boss.hp, shown+hits.reduce((a,h)=>a+h.n,0)); queue.push(...hits); if(act && !act.n){ if(act.kind) tries[act.who]--; act = null; } idleAt = performance.now()+700; }
  function rest(){ tries = {}; queue = []; act = null; shown = null; flash = null; bits = []; idleAt = 0; }
  // For the tests and for pictures: one moment, held still. who: -1 you, 0 to 2 the party, 'boss' its attack, nothing: they all wait. q: how far along. n: what a hit takes (none while they spar). crit, own, kind: which attack. Without a moment the fight goes on.
  function moment(m){ held = !!m; rest(); hurtAt = lungeAt = -1e9; if(!m) return start(); const t = performance.now(); if(m.who==='boss') lungeAt = t-m.q*BOSS_BLOW; else if(m.who!=null){ act = begin({ n:0, ...m }, t); act.at = t-when(m.q, act); if(m.q>=HIT){ act.hit = true; land(act, act.at+act.len*(act.crit ? HOLD[0] : HIT)); } } draw(t); }
  return { mount, play, left, rest, moment, figures:()=>shownNow, strikeReady };
})();
