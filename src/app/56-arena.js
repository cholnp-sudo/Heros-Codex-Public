/* ============ The arena: the battle on the Boss tab ============ */
// A pixel canvas (2 screen pixels to one art pixel). The boss stands on the right, the party on the left. play(hits) shows hits you have not seen yet, one after another,
// and the health bar drops with each. Between hits the party keeps sparring, without numbers. A beaten boss sleeps.
// Companions are drawn at three quarters of their camp size here (PAL), so the boss towers over them.
const Arena = (()=>{
  const H = 132, HOR = 74, FPS = 24, LEN = 1050, OWN = 1350, HIT = .5, PAL = 36, PN = PAL+2, { mix, css } = Scenery, WHITE = [240,244,250];
  // sky top, sky bottom, far hills, trees, ground, what the ground looks like, what grows there
  // Bosses who came with the trail fight in front of their own place instead (54-trail-lands).
  const LAND = {
    toad:[[40,34,84],[126,134,160],[72,66,122],[48,44,84],[64,92,84],'caps','shroom'], bramble:[[62,34,60],[214,122,92],[104,66,86],[52,50,48],[104,92,52],'autumn','leafy'],
    yeti:[[28,62,110],[156,196,214],[96,130,160],[40,66,92],[204,214,228],'aurora','pine'], golem:[[52,84,116],[196,190,162],[118,122,120],[56,76,62],[108,116,72],'plain','pine'],
    dragon:[[60,20,30],[232,116,58],[92,48,52],[38,24,30],[92,64,60],'cinder','burnt'], king:[[18,28,36],[84,124,104],[46,66,66],[24,34,38],[74,88,72],'plain','burnt'],
    tower:[[26,14,24],[186,78,44],[66,38,44],[30,20,26],[82,62,60],'cinder','burnt'], lich:[[28,16,52],[136,78,156],[70,48,104],[38,28,62],[84,72,104],'plain','pine'],
    storms:[[22,30,54],[116,136,166],[66,80,108],[36,46,66],[84,98,92],'plain','pine'], deep:[[8,32,48],[64,142,144],[34,84,98],[18,50,62],[72,104,98],'plain',''] };
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), bg = document.createElement('canvas'); cv.className = 'arenacv'; cv.setAttribute('aria-hidden','true');
  let tries = {}, W = 0, bgKey = '', team = [], boss = null, bossKey = '', queue = [], act = null, shown = null, idleAt = 0, turn = 0, hurtAt = -1e9, hurtLen = 500, lungeAt = -1e9, bits = [], running = false, seen = true, last = 0; const pals = {};

  function paint(){
    const id = R.boss.def.id, key = W+id; if(key===bgKey) return; bgKey = key; if(!LAND[id]){ bg.width = W; bg.height = H; return void bg.getContext('2d').drawImage(Camp.view(R.boss.def.place, W, 17.5), 0, 0); } const [top,bot,far,near,ground,kind,grow] = LAND[id], b = bg.getContext('2d'), rnd = seeded('arena-'+id), dark = .4, D = HOR-60;
    bg.width = W; bg.height = H; Scenery.sky(b, W, HOR+4, top, bot, 0); b.save(); b.translate(0, D);
    Scenery.mountains(b, W, 66, far, bot, kind==='aurora' ? mix(far,WHITE,.6) : null, W, dark); if(kind==='cinder') Scenery.volcano(b, Math.round(W*.3), 19, 66, mix(far,[20,12,16],.35), dark);
    Scenery.mist(b, W, 45, 62, mix(bot,WHITE,.1), .34); const snow = kind==='aurora' && mix(near,[220,228,240],.5); if(grow==='pine' || grow==='leafy') Scenery.backwoods(b, W, 62, mix(near,far,.5), snow, dark);
    for(let x=-3,n=0;grow && x<W+4;n++){ const th = 12+Math.floor(rnd()*13), hue = rnd()<.5;
      if(grow==='shroom') Scenery.shroom(b, x, 63, th+2, 4+Math.floor(rnd()*4), mix(near,[206,196,226],.42), mix(near, hue ? [54,196,196] : [186,84,206], .5), hue ? '#b4fff2' : '#ffd0f8', 1, dark);
      else if(grow==='burnt') Scenery.burnt(b, x, 63, th, near, id==='king' ? '#7dffa0' : '#ff9c3a', 1, n); else if(grow==='leafy') Scenery.leafy(b, x, 63, 11+Math.round(th*.3), mix(near, hue ? [190,64,52] : [206,120,52], .4), 1, dark, n); else Scenery.pine(b, x, 63, th, near, snow, 1, dark);
      x += (grow==='pine' ? 5 : 7)+Math.floor(rnd()*6); }
    b.restore(); Scenery.ground(b, W, H, HOR, ground, kind, c=>c, dark);
  }
  // Where everyone stands: the leader in front, the two others behind.
  const spots = () => { const k = Math.min(1, W/179); return [[Math.round(43*k), 125],[Math.round(18*k)+1, 106],[Math.round(66*k), 109]]; }, bossAt = () => [W-Math.round(Math.min(52, W*.29)), 120];
  const layer = (n, px, one) => pixelCanvas(px, n, 1, one);
  let made = false; const ready = (m, i) => { if(!m.frames[m.was]) i = 0; else if(!m.frames[i]){ if(made) return m.was; made = true; } return m.was = i; };   // at most one new frame for each picture, as in the camp
  function loadTeam(){
    team = partyNow().map(def=>{ const key = def.id+(state.profile.starterColor||'')+shines(def.id); return pals[key] = pals[key] || { id:def.id, kind:allyKind(def.id), sprite:def.sprite, move:moveOf(def.sprite), throws:throwOf(def.sprite), look:petLook(def), ms:MODELS[def.sprite].ms, frames:[], maxY:modelFrame(def.sprite, 0, PAL).maxY }; });
  }
  function palFrame(p, i){ if(p.frames[i]) return p.frames[i]; const P = modelPixels(p.sprite, { ...p.look, n:PAL }, i); return p.frames[i] = { open:layer(PN, P.out.concat(P.open)), shut:layer(PN, P.out.concat(P.shut)) }; }
  // The boss is drawn at twice the size it has in the camp, with the same proportions: its eyes are placed by hand, so they are doubled too.
  function loadBoss(){
    const X = R.boss, N = W<165 ? 80 : 96, key = [X.def.id, N, X.dead].join('|'); if(key===bossKey) return; bossKey = key; const model = 'boss_'+X.def.id; boss = { model, N, ms:MODELS[model].ms, dead:X.dead, move:bossMove(X.def.id), maxY:modelFrame(model, 0, N).maxY, minY:modelFrame(model, 0, N).out.reduce((m,p)=>Math.min(m,p[1]), N), frames:[] };
  }
  function bossFrame(i){
    if(boss.frames[i]) return boss.frames[i]; const { model, N } = boss, P = modelPixels(model, { n:N }, i), n = N+2, fit = MODELS[model].fit||1, u = 100*fit/N, eyes = { px:[], lid:[] }; let pale = null;
    for(const e of MODELS[model].f(i/MOD_FRAMES).eyes||[]) for(const k of ['px','lid']){ const X = Math.round((e.x-50+50*fit)/u-e.px[0].length), Y = Math.round((e.y-96+96*fit)/u-e.px.length); e[k].forEach((r,j)=>[...r].forEach((ch,x)=>{ if(ch!=='.') for(const [a,c] of [[0,0],[1,0],[0,1],[1,1]]) eyes[k].push([X+x*2+a, Y+j*2+c, css(e.col[ch])]); })); }
    const F = { open:layer(n, P.out.concat(eyes.px)), shut:layer(n, P.out.concat(eyes.lid)), get pale(){ return pale = pale || layer(n, P.out, '#ffd9c8'); } };
    if(boss.dead) for(const c of [F.shut]){ const q = c.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(40,38,62,.5)'; q.fillRect(0,0,n,n); }
    return boss.frames[i] = F;
  }

  /* ---- Small drawing tools ---- */
  const dot = (x,y,c,a=1,w=1,h=1) => { if(a<=0) return; g.globalAlpha = Math.min(1,a); g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),w,h); g.globalAlpha = 1; };
  const line = (x0,y0,x1,y1,c,w,a) => { const n = Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))); for(let i=0;i<=n;i++) dot(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n, c, a, w, w); };
  const ring = (x,y,r,c,a,gap) => { const n = Math.ceil(r*7); for(let i=0;i<n;i++){ const v = i/n*6.283; if(gap && Math.abs(Math.sin(v*2))<.3) continue; dot(x+Math.cos(v)*r, y+Math.sin(v)*r, c, a); } };
  const oval = (x,y,rx) => { for(let j=-2;j<=2;j++){ const w = Math.round(rx*Math.sqrt(1-j*j/7)); dot(x-w, y+j, '#000', .3, w*2+1); } };
  const burst = (x,y,cols,n,v) => { for(let i=0;i<n;i++){ const a = Math.random()*6.283, s = v*(.4+Math.random()*.6); bits.push({ x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s-v*.3, life:.4+Math.random()*.4, c:cols[i%cols.length] }); } };
  const glyph = (rows,x,y,c1,c2) => { const each = f => rows.forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch!=='.') f(Math.round(x)+i-2, Math.round(y)+j-2, ch); })); each((a,b)=>{ dot(a-1,b,'#100a08',1,3,1); dot(a,b-1,'#100a08',1,1,3); }); each((a,b,ch)=>dot(a,b,ch==='o'?c2:c1)); };
  const ease = q => q<.5 ? 2*q*q : 1-2*(1-q)*(1-q), arc = (a,b,q,up) => [a[0]+(b[0]-a[0])*q, a[1]+(b[1]-a[1])*q-Math.sin(q*Math.PI)*up];

  // How far a fighter has moved from its place, q of the way through its attack.
  function step(kind, q, from, to){
    const gap = to[0]-32-from[0], up = to[1]-from[1];
    if(kind==='STR'){ const v = q<HIT ? ease(q/HIT) : 1-ease((q-HIT)/(1-HIT)); return [gap*v, up*v*.4-Math.sin(v*Math.PI)*(q<HIT?34:14)]; }
    if(kind==='DEX'){ const v = q<.3 ? ease(q/.3) : q<.78 ? 1 : 1-ease((q-.78)/.22); return [gap*v+(v===1 ? Math.sin(q*50)*3 : 0), up*v*.4]; }
    if(kind==='CON'){ const v = q<HIT ? (q/HIT)**2 : 1-ease((q-HIT)/(1-HIT)); return [gap*.75*v, up*v*.3]; }
    return [q<HIT ? -Math.sin(q/HIT*Math.PI)*3 : Math.sin((q-HIT)/(1-HIT)*Math.PI)*4, q>HIT ? -Math.abs(Math.sin((q-HIT)*9))*3 : 0];
  }
  // What each kind throws, over everyone.
  function effect(kind, q, from, to, crit){
    const [c1,c2,rows] = ALLY_SHOT[kind]||[], T = [to[0]-4, to[1]-46], late = (q-HIT)/(1-HIT), day = R.days[R.today]||{};
    if(!kind){ const v = (q-.22)/.4, r = crit ? 40 : 30; if(v>0 && v<1.5) for(let i=0;i<44;i++){ const p = i/44; if(p>v || p<v-.75) continue; const a = -2.5+p*3.3, w = Math.sin(p*Math.PI)*(crit?7:5); for(let j=0;j<w;j++) dot(T[0]+Math.cos(a)*(r-j), T[1]+Math.sin(a)*(r-j)*1.05, j<1 ? '#fff' : j<3 ? '#ffe9a0' : crit ? '#ff7a5c' : '#f2cd78', 1.4-(v-p)*1.5, 2, 1); } return; }
    if(kind==='STR'){ if(late>0 && late<.45) for(let i=0;i<8;i++){ const a = i*.785+.3, r = 8+late*50; line(T[0]+Math.cos(a)*r*.6, T[1]+10+Math.sin(a)*r*.6, T[0]+Math.cos(a)*r, T[1]+10+Math.sin(a)*r, i%2?c2:'#fff', 2, 1-late*2.2); } }
    else if(kind==='DEX'){ for(let i=0;i<6;i++){ const v = (q-.28-i*.08)/.13; if(v<0 || v>1.6) continue; const s = i%2?1:-1, x = T[0]+((i*13)%26)-13, y = T[1]+((i*17)%30)-8, e = Math.min(1,v); for(const o of [-3,0,3]) line(x-s*9+o, y-8, x-s*9+s*18*e+o, y-8+16*e, o ? c1 : c2, 1, 1.6-v); } }
    else if(kind==='CON'){ const run = Math.max(0,...Object.values(R.cur)), r = 7+Math.min(7, Math.floor(run/3)), [dx,dy] = step(kind,q,from,to), x = from[0]+dx+15, y = from[1]+dy-16, a = q<.12 ? q/.12 : q>.8 ? (1-q)/.2 : 1; if(a>0) for(let j=-r;j<=r+2;j++){ const w = Math.round(j<r*.2 ? r*.75 : r*.75*Math.sqrt(Math.max(0,1-((j-r*.2)/(r*.8+2))**2))); dot(x-w-1,y+j,'#3a1c08',a,w*2+3); dot(x-w,y+j, j<-r+1 ? c2 : c1, a, w*2+1); if(w>2) dot(x-w+1,y+j,c2,a,1); if(Math.abs(j)<r*.6) dot(x,y+j,c2,a); }
      if(late>0 && late<.5) ring(T[0]-10, T[1]+18, 6+late*50, c2, 1-late*2); }
    else if(kind==='INT'){ const n = Object.keys(R.boss.pals).length ? Math.min(6, Math.max(0, 7-R.boss.days)) : 0, base = 8+n*2, r = q<HIT ? base+26*(1-q/HIT) : base; const a = q>.8 ? (1-q)/.2 : Math.min(1,q*5); ring(T[0], T[1], r, c1, a, true); ring(T[0], T[1], r-1, c2, a*.8, true); if(q>.3) for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]) line(T[0]+x*4, T[1]+y*4, T[0]+x*(base-2), T[1]+y*(base-2), '#fff', 1, a); if(late>0 && late<.3) line(from[0]+9, from[1]-20, T[0], T[1], c2, 2, 1-late*3); }
    else if(kind==='WIS'){ const M = { bronze:['#d08a52','#ffe0b8'], silver:['#b8c8dc','#ffffff'], gold:['#f2cd78','#fff6c8'] }[day.medal]||[c1,c2], S = [from[0]+9, from[1]-23]; if(q<HIT){ ring(S[0], S[1], 9*(1-q/HIT)+1, M[0], 1); dot(S[0]-1,S[1]-1,M[1],1,3,3); } else { const w = Math.round(6*Math.sin(Math.min(1,late*1.3)*Math.PI)); if(w>0){ line(S[0],S[1]-w/2,T[0],T[1]-w/2,M[0],w+2,.55); line(S[0],S[1]-w/4,T[0],T[1]-w/4,M[1],Math.max(1,w>>1),.95); } } }
    else if(kind==='CHA'){ const n = Math.max(2, Math.min(5, new Set(state.tasks.filter(t=>((day.items||{})[t.id]||{}).val>0).map(t=>t.skill)).size)), S = [from[0]+8, from[1]-24]; for(let i=0;i<n;i++){ const v = (q-.05-i*.07)/.45; if(v<0 || v>1) continue; const [x,y] = arc(S,[T[0],T[1]+i*5-10],v,10); glyph(['..xo.','..x.x','..x..','xxx..','xxx..'], x, y+Math.sin(v*11+i)*4, c1, c2); } }
    else { const v = q/HIT; if(v<1){ const S = [from[0]+8, from[1]-21], P = arc(S,T,v,24); for(let i=1;i<6;i++){ const [x,y] = arc(S,T,Math.max(0,v-i*.05),24); dot(x,y,i%2?c1:c2,.9-i*.15,2,2); } glyph(rows, P[0], P[1], c1, c2); } }
  }

  // A hit lands: the boss flinches, sparks fly, and a hit you had not seen shows its number and takes its share of the health bar.
  function land(a, t){
    const to = bossAt(), [c1,c2] = a.kind ? ALLY_SHOT[a.kind] : a.crit ? ['#fff6b0','#ff7a5c'] : ['#ffe9a0','#ff7a5c']; hurtAt = t; hurtLen = a.crit ? 800 : a.n ? 520 : 300; burst(to[0]-6, to[1]-44, [c1,c2,'#fff'], a.n ? 22 : 9, a.n ? 60 : 38);
    if(!a.n) return; shown = Math.max(R.boss.left, shown-a.n); const r = cv.getBoundingClientRect(), y = r.top+(to[1]-88)/H*r.height;
    if(y>20 && y<window.innerHeight){ const el = document.createElement('div'); el.className = 'floatxp dmg num '+(a.crit ? 'crit' : a.kind ? 'ally' : ''); if(a.kind) el.style.color = c1; el.setAttribute('aria-hidden','true'); el.textContent = (a.crit ? 'Critical! −' : '−')+fmt(a.n); el.style.left = r.left+(to[0]-(a.crit?20:6))/W*r.width+'px'; el.style.top = y+'px'; document.body.appendChild(el); setTimeout(()=>el.remove(), 1200); }
    showLeft(); sfx('check'); }
  function showLeft(){ const X = R.boss, id = 'arena-'+X.wk, n = $('#arenahp'), i = document.querySelector(`[data-bar="${id}"]`), pct = left()/X.hp*100; barMem[id] = pct; if(n) n.textContent = fmt(left()); if(i){ i.dataset.w = pct; i.style.width = pct+'%'; } }
  const left = () => shown==null ? R.boss.left : shown;

  function draw(t){
    if(!W || !R.boss.def || !boss) return; made = false; const s = t/1000, moving = !STILL.matches, P = spots(), to = bossAt(), dead = boss.dead;
    if(moving && !dead){
      if(act && t-act.at >= act.len){ act = null; idleAt = t+(queue.length ? 60 : 1500+Math.random()*1200); if(!queue.length && shown!=null){ shown = null; showLeft(); } }
      if(!act && t>=idleAt && t-lungeAt>BOSS_BLOW){ const h = queue.shift(); if(h) act = { ...h, at:t }; else if(turn%4===3){ lungeAt = t; turn++; idleAt = t+BOSS_BLOW+900; } else if(team.length){ act = { who:turn%team.length, n:0, at:t }; turn++; } if(act){ act.kind = act.who<0 ? '' : (team[act.who]||{}).kind; if(act.kind===undefined) act.kind = '';   // a companion takes turns: its own way of attacking, then the one that belongs to its ability
        act.own = !!act.kind && (tries[act.who] = (tries[act.who]||0)+1)%2===1; act.len = act.own ? OWN : LEN; } }
      if(act && !act.hit && t-act.at >= act.len*HIT){ act.hit = true; land(act, t); } }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(bg,0,0);
    const lq = (t-lungeAt)/BOSS_BLOW, lunge = moving && !dead && lq<1, brace = lunge ? hump(part(lq, BLOW_AT-.1, BLOW_AT+.22)) : 0, shots = [], blow = lunge ? blowPose(boss.move, lq) : {}, d = t-hurtAt, hurt = moving && !dead && d<hurtLen+300; let shake = blow.shake||0; if(hurt && hurtLen>700 && d<260) shake = 2;
    const fighter = i => { const p = team[i]; if(!p) return; const mine = moving && act && act.who===i, q = mine ? (t-act.at)/act.len : 0, own = mine && act.own, gap = to[0]-32-P[i][0], up = to[1]-P[i][1]; let o = {};
      if(own){ o = fightPose(p.move, q, gap, up, p.throws==='claw'); if(o.shake) shake = o.shake; } else if(mine){ const [dx,dy] = step(p.kind, q, P[i], to); o = { x:dx, y:-dy }; } else if(brace) o = p.move==='heavy' || p.move==='coil' ? { grow:-7*brace, wide:4*brace } : p.move==='ghost' ? { alpha:1-Math.round(brace*3)/5, wave:2*brace, phase:lq*30 } : { x:-7*brace, y:13*brace, lean:-3*brace };
      else if(moving && dead) o = reactPose(p.move, (s*1000+i*900)%2700/MOVE_MS[p.move], .6);
      const F = palFrame(p, ready(p, moving ? Math.floor(((t+i*400)/p.ms+(o.beat||0))*MOD_FRAMES)%MOD_FRAMES : 0)), shut = moving && (s+i*1.7)%4.1<.14, img = shut?F.shut:F.open, x = P[i][0]-PN/2, y = P[i][1]-p.maxY-2, mid = P[i][0]+(o.x||0);
      const wave = () => { for(let k=-20;k<=20;k++){ const h = Math.round((o.y+9)*Math.max(0,1-(k/20.5)**2)**.8+Math.sin(k*.55-s*13)*1.7), X = mid+k-2, Y = P[i][1]+2; if(h<1) continue; dot(X, Y-h, '#2f78c0', 1, 1, h); dot(X, Y-h, '#ffffff', 1, 1, k%4 ? 1 : 2); dot(X, Y-h+2, '#8fd0f6', 1, 1, Math.min(2,h)); if((k+Math.floor(s*16))%6===0) dot(X, Y-h*.55, '#5cb0ea', 1, 3, 1); if((k+Math.floor(s*11))%9===0) dot(X, Y-h*.25, '#1f5a9c', 1, 4, 1); } };
      if(o.rune>.1) for(let k=0;k<26;k++){ const a = k*.2417+s*3; dot(P[i][0]+Math.cos(a)*18*o.rune, P[i][1]+Math.sin(a)*5*o.rune, k%2 ? ALLY_SHOT[p.kind][0] : ALLY_SHOT[p.kind][1], 1, k%4 ? 1 : 2, 1); }
      if(o.alpha!==0) oval(mid, P[i][1], Math.max(5, 11-Math.max(0,o.y||0)*.12)); if(o.trail) for(const k of [2,1]) drawPose(g, img, x, y, p.maxY+1, { ...o, x:o.x-k*8, y:o.y-k*2, alpha:.36-k*.1 }); if(o.surf>.05) wave(); drawPose(g, img, x, y, p.maxY+1, o);
      if(own && q>=.18) shots.push(()=>drawThrow(dot, p.throws, [mid+10, P[i][1]-18-(o.y||0)], [to[0]-6, to[1]-44], (q-.18)/(HIT-.18), to[1])); };
    const drawBoss = () => { const F = bossFrame(ready(boss, moving ? Math.floor(t/boss.ms*(dead?.5:1)*MOD_FRAMES)%MOD_FRAMES : 0)), x = to[0]-boss.N/2-1, y = to[1]-boss.maxY-2, tired = R.boss.left<R.boss.hp*.3, o = !moving ? {} : dead ? { grow:-3+Math.round(Math.sin(s*1.2)*2) } : addPose(lunge ? blow : bossIdle(boss.move, s, tired), hurt ? hurtPose(d, hurtLen>700) : {});
      if(o.y>0) o.y = Math.min(o.y, Math.max(3, y+boss.minY-(o.grow||0)));   // its head stays in the picture
      oval(to[0]+(o.x||0), to[1], Math.max(12, boss.N*.36-Math.max(0,o.y||0)*.5)); drawPose(g, dead || hurt && d<240 || moving && s%5.3<.16 ? F.shut : F.open, x, y, boss.maxY+1, o); if(hurt && d<110 && hurtLen>300) drawPose(g, F.pale, x, y, boss.maxY+1, { ...o, alpha:.7 });
      if(moving && tired && !dead) for(let j=0;j<2;j++){ const p = (s*.9+j*.5)%1; dot(to[0]-16+j*34+p*(j?6:-6), to[1]-boss.N*.72+p*p*16, '#bfe6ff', 1-p, 1, 2); }   // drops of sweat: nearly there
      if(dead) drawZ(dot, to[0]+10, to[1]-boss.N*.8, moving ? s : 1); };
    fighter(1); fighter(2); drawBoss(); if(act && act.who>0) fighter(act.who); fighter(0);
    if(lunge) blowBits(dot, boss.move, lq, [to[0]-4+(blow.x||0), to[1]-42], [P[0][0], P[0][1]-14], to[1]+2, MOTES[R.boss.def.id].slice(1)); shots.forEach(f=>f());
    if(moving && act && !act.own) effect(act.kind, (t-act.at)/act.len, P[Math.max(0,act.who)], to, act.crit);
    if(shake && moving){ const dx = Math.round(Math.sin(t/17)*shake), dy = Math.round(Math.cos(t/23)*shake*.6); g.drawImage(cv, dx, dy); }
    if(!moving) return; const [way,c1,c2] = MOTES[R.boss.def.id]; for(let j=0;j<14;j++){ const p = (s/(4+j%3)+j*.37)%1; dot(((j*31+7)%100)/100*W+Math.sin(s*1.3+j*2)*3, (way>0 ? p : 1-p)*H, j%2?c1:c2, Math.min(1,p*6,(1-p)*4)*.7); }
    bits = bits.filter(b=>(b.life -= 1/FPS)>0); for(const b of bits){ b.vy += 130/FPS; b.x += b.vx/FPS; b.y += b.vy/FPS; dot(b.x,b.y,b.c,b.life*3,b.life>.35?2:1,b.life>.35?2:1); }
  }
  function loop(t){ if(!cv.isConnected || STILL.matches || !seen){ running = false; return; } if(t-last < 1000/FPS-4) return requestAnimationFrame(loop); last = t; if(!covered(cv)) draw(t); nextPicture(loop, FPS); }
  function start(){ if(!running && cv.isConnected && seen){ if(STILL.matches) return draw(performance.now()); running = true; requestAnimationFrame(loop); } }
  if(window.IntersectionObserver) new IntersectionObserver(es=>{ seen = es[es.length-1].isIntersecting; start(); }).observe(cv);
  window.addEventListener('resize', ()=>{ if(cv.isConnected) mount(); });
  cv.addEventListener('click', e=>{ const r = cv.getBoundingClientRect(); if(!STILL.matches && boss && !boss.dead && (e.clientX-r.left)/r.width > .5){ hurtAt = performance.now(); hurtLen = 400; sfx('undo'); } });
  function mount(){
    const slot = $('#arenaslot'); if(!slot || !R.boss.def) return; if(cv.parentNode!==slot) slot.appendChild(cv);
    const w = Math.max(120, Math.ceil(slot.clientWidth/2)); if(w!==W){ W = w; cv.width = W; cv.height = H; } if(R.boss.dead){ queue = []; act = null; shown = null; }
    paint(); loadBoss(); loadTeam(); seen = true; draw(performance.now()); start();
  }
  // Hits wait in line. Without movement they simply count at once.
  function play(hits){ if(!hits.length || STILL.matches) return; if(shown==null) shown = R.boss.left; else shown = Math.max(shown, R.boss.left); shown = Math.min(R.boss.hp, shown+hits.reduce((a,h)=>a+h.n,0)); queue.push(...hits); if(act && !act.n){ if(act.kind) tries[act.who]--; act = null; } idleAt = performance.now()+700; }
  function rest(){ tries = {}; queue = []; act = null; shown = null; bits = []; idleAt = 0; }
  // For the tests and the moving pictures: the boss attacks now.
  function strikeNow(){ lungeAt = performance.now(); act = null; idleAt = lungeAt+BOSS_BLOW+900; }
  return { mount, play, left, rest, strikeNow };
})();
