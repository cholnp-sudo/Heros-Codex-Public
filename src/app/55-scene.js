/* ============ Campfire scene ============ */
// A small pixel-art canvas (each art pixel is 2 screen pixels, same as the companion). The fire grows with the
// day's medal progress, the sky follows the clock, and the weather follows the season.
const STILL = window.matchMedia('(prefers-reduced-motion:reduce)');
const Camp = (()=>{
  const H = 84, HOR = 60, FPS = 24, PACE = 12/FPS, FW = 17, FH = 30;   // PACE: anything that moves a set step per frame was tuned at 12 frames a second
  // hour, sky top, sky bottom, far hills, trees, darkness 0-1
  const SKY = [
    [0,   [10,14,34],   [28,31,68],    [24,27,56],    [12,15,34],  .92],
    [5,   [14,18,42],   [48,40,80],    [30,31,64],    [14,17,38],  .85],
    [6.8, [58,56,104],  [226,138,92],  [84,68,108],   [38,36,62],  .48],
    [9,   [70,120,164], [176,206,208], [110,140,160], [44,72,66],  .06],
    [15,  [66,114,160], [190,206,196], [108,136,154], [44,70,60],  .06],
    [17,  [72,58,112],  [238,136,78],  [96,66,104],   [44,34,56],  .45],
    [19,  [18,22,54],   [62,42,84],    [38,34,70],    [18,18,42],  .8],
    [21,  [10,14,34],   [28,31,68],    [24,27,56],    [12,15,34],  .92],
    [24,  [10,14,34],   [28,31,68],    [24,27,56],    [12,15,34],  .92],
  ];
  const GROUND = { winter:[204,214,228], spring:[92,128,72], summer:[96,126,60], autumn:[128,96,54] };
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(x=>(x+.5)/16);
  const FIRE = [[6,'#7a1c10'],[12,'#c9301c'],[19,'#ec6a22'],[25,'#f7a531'],[31,'#ffe9a0']];
  // Scenes won from bosses: what they do to the sky, hills, trees and ground.
  const THEMES = { caps:{ sky:[98,58,150], far:[78,58,124], near:[44,36,74], ground:[70,88,92], amt:.42 }, aurora:{ sky:[26,66,104], far:[70,100,140], near:[26,50,70], ground:[204,214,228], amt:.3, season:'winter' }, cinder:{ sky:[140,48,34], far:[74,44,48], near:[36,24,28], ground:[84,66,64], amt:.45 } };
  const HEART = ['.x.x.','xxxxx','xxxxx','.xxx.','..x..'];
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), bg = document.createElement('canvas');
  cv.className = 'campcv'; cv.setAttribute('aria-hidden','true');
  const farCv = document.createElement('canvas'); let theme = '', boss = null, bossKey = '', hitAt = -1e9, hitLen = 520, shots = [];
  let W = 0, shC = null, eggC = null, eggKey = '', bgKey = '', dark = 0, season = 'winter', stars = [], heat = new Uint8Array(FW*FH), ratio = 0, pet = null, petKey = '';
  let parts = [], drift = [], hopAt = -1e9, blinkAt = 0, last = 0, fireAt = 0, flick = 1, gust = 1, pole = null, stack = null, running = false, seen = true;
  const { mix, css } = Scenery;
  const shade = c => mix(c.map(v=>v*(1-dark*.7)), [30,36,80], dark*.22);   // night falls on anything lit by the sky
  const seasonOf = m => m===11||m<2 ? 'winter' : m<5 ? 'spring' : m<8 ? 'summer' : 'autumn';

  function paintBackdrop(){
    const now = new Date(), h = now.getHours() + now.getMinutes()/60;
    const LV = Object.fromEntries(CAMP.map(b=>[b.id, campLv(b.id)])), shown = [...FINDS.filter(f=>state.trips.finds[f.id] && !state.trips.away[f.id]), ...keepsShown(), ...standShown(), ...hoardShown(), ...mountShown()], key = W + bossScene() + '|' + JSON.stringify(LV) + shown.map(f=>f.id) + '|' + now.getMonth() + '|' + Math.floor(h*12); if(key===bgKey) return; bgKey = key;
    theme = bossScene(); const TH = THEMES[theme]; season = TH && TH.season || seasonOf(now.getMonth());
    let i = 0; while(i < SKY.length-2 && SKY[i+1][0] <= h) i++;
    const A = SKY[i], B = SKY[i+1], t = (h-A[0])/(B[0]-A[0]); dark = A[5]+(B[5]-A[5])*t; const dim = c => c.map(v=>v*(1-dark*.62)), [top,bot,far,near] = [1,2,3,4].map(n=>{ const c = mix(A[n],B[n],t); return TH ? mix(c, dim([,TH.sky,TH.sky.map(v=>v*1.25),TH.far,TH.near][n]), n>2 ? .7 : TH.amt) : c; });
    bg.width = W; bg.height = H; const b = bg.getContext('2d'), R1 = seeded('camp'), im = b.createImageData(W,H);
    for(let y=0;y<HOR+4;y++) for(let x=0;x<W;x++){ const q = y/(HOR+4)*12, n = Math.floor(q)+(q%1 > BAYER[(y%4)*4+x%4] ? 1 : 0), c = mix(top,bot,n/12), o = (y*W+x)*4; im.data[o]=c[0]; im.data[o+1]=c[1]; im.data[o+2]=c[2]; im.data[o+3]=255; }
    b.putImageData(im,0,0);
    const disc = (cx,cy,r,col,cut)=>{ b.fillStyle = col; for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++) if(x*x+y*y<=r*r+1 && !(cut && (x-3)*(x-3)+(y+2)*(y+2)<=r*r)) b.fillRect(Math.round(cx)+x,Math.round(cy)+y,1,1); };
    const up = h>=6.5 && h<17.5, sunP = up ? (h-6.5)/11 : ((h+24-17.5)%24)/13, sunX = W*(.08+.84*sunP);
    if(up){ const p = sunP; disc(W*(.08+.84*p), 34-Math.sin(p*Math.PI)*24, 5, css(mix([255,214,130],[255,246,214],Math.sin(p*Math.PI)))); }
    else { const p = sunP; disc(W*(.08+.84*p), 32-Math.sin(p*Math.PI)*20, 6, '#ece6cf', true); }
    const cap = mix(far,[236,240,248],.55-dark*.25);
    Scenery.mountains(b, W, HOR+6, far, bot, cap, sunX); Scenery.makeClouds(top, bot, dark);
    if(theme==='cinder'){ const cx = Math.round(W*.47);   // a volcano on the horizon
      for(let y=15;y<HOR+6;y++){ const w = Math.round(5+(y-15)*.95+Math.sin(y*1.7)); b.fillStyle = css(mix(far,[20,12,16],.45)); b.fillRect(cx-w,y,w*2+1,1); b.fillStyle = css(mix(far,[20,12,16],.2)); b.fillRect(cx-w,y,Math.round(w*.6),1); }
      for(const [dx,len,dir] of [[-3,20,-.5],[1,32,.18],[4,14,.7]]) for(let i=0;i<len;i++){ b.fillStyle = i<len*.3 ? '#ffc861' : i<len*.7 ? '#ec6a22' : '#a5281c'; b.fillRect(Math.round(cx+dx+i*dir+Math.sin(i*.9)),16+i,i<len*.5?2:1,1); }
      b.fillStyle = '#ffe9a0'; b.fillRect(cx-4,15,9,1); for(const [r,a] of [[16,.1],[10,.14],[6,.2]]){ b.fillStyle = `rgba(255,120,40,${a})`; b.beginPath(); b.arc(cx,14,r,0,6.3); b.fill(); } }
    Scenery.mist(b, W, 44, 64, mix(bot,[255,255,255],.12*(1-dark)), .26+.24*dark);
    // everything so far is behind the boss, everything after stands in front
    farCv.width = W; farCv.height = H; farCv.getContext('2d').drawImage(bg,0,0); b.clearRect(0,0,W,H);
    const snowy = season==='winter', drift1 = snowy && mix(near,[220,228,240],.5-dark*.25);
    if(!theme || theme==='aurora') Scenery.backwoods(b, W, HOR+2, mix(near,far,.5), snowy && mix(drift1,far,.45));
    for(let x=-3;x<W+4;){ const th = 11+Math.floor(R1()*13), base = HOR+3;
      if(theme==='caps'){ const cw = 3+Math.floor(R1()*4), hue = R1()<.5, cap = mix(near, hue ? [64,190,190] : [170,84,190], .5), top = base-th; b.fillStyle = css(mix(near,[200,190,220],.35)); b.fillRect(x-1,top+3,3,th-3);
        for(let y=0;y<4;y++){ const w = Math.min(cw+1, Math.round((cw+1)*Math.sqrt((y+1)/4))); b.fillStyle = css(y ? cap : mix(cap,[255,255,255],.25)); b.fillRect(x-w,top+y,w*2+1,1); }
        b.fillStyle = hue ? '#a8fff0' : '#ffc4f6'; b.fillRect(x-cw+1,top+2,1,1); b.fillRect(x+1,top+1,1,1); b.fillRect(x+cw-1,top+3,1,1); x += 6+Math.floor(R1()*6); continue; }
      if(theme==='cinder'){ b.fillStyle = css(near); b.fillRect(x,base-th,1,th); b.fillRect(x-1,base-Math.round(th*.4),3,Math.round(th*.4)); for(const [q,d] of [[.3,1],[.5,-1],[.68,1]]) for(let i=1;i<4;i++) b.fillRect(x+d*i,base-Math.round(th*q)-i,1,1); x += 5+Math.floor(R1()*6); continue; }
      Scenery.pine(b, x, base, th, near, drift1);
      x += 5+Math.floor(R1()*6); }
    const gr = shade(TH ? TH.ground : GROUND[season]);
    Scenery.ground(b, W, H, HOR, gr, snowy, dark);
    // what you have built, back to front
    const box = (x,y,w,h,c,raw)=>{ b.fillStyle = raw ? c : css(shade(c)); b.fillRect(Math.round(x),Math.round(y),w,h); }, WOOD = [124,82,48], WOOD2 = [88,56,34], STONE = [128,128,136], STONE2 = [92,92,102], GOLD = [217,173,85], glowC = dark>.4 ? '#ffc861' : '#8a6a3a';
    const halo = (x,y,r)=>{ if(dark<.4) return; b.fillStyle = `rgba(255,170,70,${.1*dark})`; for(const q of [r,r*.65,r*.35]){ b.beginPath(); b.arc(x,y,q,0,6.3); b.fill(); } };
    const place = front => { for(const f of shown) if(!!f.front===front){ const x = Math.round(W*f.at[0]), y = f.at[1], lamp = f.px.find(p=>p[5]); if(lamp) halo(x, y-7, 9); for(const [dx,dy,w,h,c,glow] of f.px) box(x+dx, y+dy, w, h, glow && dark>.4 ? css(c) : c, glow && dark>.4); } };
    place(false);
    if(LV.tower){ const x = Math.round(W*.43), h = 18+LV.tower*6, top = 67-h; Scenery.shadow(b, x, 67, 8);
      box(x-5,top+7,2,h-7,WOOD2); box(x+4,top+7,2,h-7,WOOD2); for(let y=top+9,i=0;y<64;y+=2,i++){ const o = i%8<4 ? i%4 : 3-i%4; box(x-3+o*2,y,1,1,WOOD); box(x+3-o*2,y,1,1,WOOD); }
      box(x-7,top+6,15,2,WOOD); box(x-7,top+3,1,3,WOOD2); box(x+7,top+3,1,3,WOOD2); for(let i=0;i<4;i++) box(x-6+i*1.6,top-i,13-i*3,1,[150,48,34]); box(x-4,top+1,1,5,WOOD2); box(x+4,top+1,1,5,WOOD2);
      if(LV.tower>1){ halo(x,top+4,11); box(x-1,top+3,2,3,glowC,true); }
      if(LV.tower>2){ box(x,top-9,1,6,WOOD2); box(x+1,top-9,5,1,GOLD); box(x+1,top-8,4,2,GOLD); } }
    if(LV.garden){ const x0 = 2, w = Math.max(12, Math.min(24, Math.round(W*.27)-20-x0)), R3 = seeded('garden');
      for(let r=0;r<2;r++){ box(x0,75+r*5,w,2,[82,54,36]); box(x0,76+r*5,w,1,[60,38,26]);
        for(let x=x0+1;x<x0+w-1;x+=3){ const tall = 1+Math.min(2,LV.garden-1)+(R3()<.5?1:0); box(x,75+r*5-tall,1,tall,[78,140,62]); box(x+1,75+r*5-tall+1,1,1,[104,168,78]);
          if(LV.garden>1 && R3()<.7) box(x,74+r*5-tall,1,1,R3()<.5?[214,64,56]:[240,196,84]); if(LV.garden>2 && r && R3()<.45){ box(x-1,75+r*5-2,3,2,[222,122,40]); box(x,75+r*5-3,1,1,[78,140,62]); } } }
      if(LV.garden>3){ for(let x=x0-1;x<=x0+w;x+=4) box(x,66,1,4,WOOD); box(x0-1,67,w+2,1,WOOD); } }
    stack = LV.forge>1 ? [Math.round(W*.7)+3, 54] : null;
    if(LV.forge){ const x = Math.round(W*.7), y = 73; Scenery.shadow(b, x, y, 9);
      halo(x,y-3,12); box(x-6,y-9,12,9,STONE2); box(x-5,y-10,10,1,STONE); for(const [i,j] of [[-5,-8],[-1,-9],[3,-8],[-6,-5],[4,-4],[-5,-2]]) box(x+i,y+j,2,1,STONE);
      box(x-2,y-5,4,5,'#20100a',true); box(x-2,y-3,4,3,'#ec6a22',true); box(x-1,y-2,2,2,'#ffe9a0',true);
      if(LV.forge>1){ box(x+1,y-17,4,8,STONE2); box(x,y-18,6,1,STONE); box(x-12,y-3,5,1,[70,72,84]); box(x-11,y-2,3,1,[54,56,66]); box(x-12,y-1,5,1,[70,72,84]); }
      if(LV.forge>2){ box(x-6,y-10,12,1,GOLD); box(x,y-18,6,1,GOLD); box(x-6,y-9,1,9,GOLD); box(x+5,y-9,1,9,GOLD); } }
    // tent, larger with every upgrade
    const tx = Math.round(W*.85), ty = 73, th = 23+LV.tent*3; Scenery.shadow(b, tx, ty, 20+LV.tent);
    if(LV.tent>2){ const x = tx+13; for(let y=0;y<18;y++){ const w = Math.round(y*.7); box(x-w,ty-20+y,w*2+1,1,[60,74,120]); box(x-w,ty-20+y,1,1,GOLD); } }
    for(let y=0;y<th;y++){ const w = Math.round(y*.72*(23/th)*(1+LV.tent*.07)), stripe = LV.tent && y%7>4; box(tx-w,ty-th+y,w*2+1,1,stripe?[206,160,96]:[150,48,34]); box(tx+Math.round(w*.35),ty-th+y,w-Math.round(w*.35)+1,1,stripe?[160,118,68]:[112,32,24]); box(tx-w,ty-th+y,1,1,GOLD); box(tx+w,ty-th+y,1,1,GOLD); }
    for(let y=0;y<13;y++){ const w = Math.round(y*.4); b.fillStyle = dark>.4 ? css(mix([120,60,24],[236,160,70],y/13)) : css(shade([48,20,16])); b.fillRect(tx-w-2,ty-13+y,w*2+1,1); }
    pole = LV.tent ? [tx+1, ty-th-6, shade(GOLD)] : null; if(LV.tent) box(tx,ty-th-6,1,6,WOOD2);
    if(LV.tent>1) for(let i=0;i<5;i++){ const x = tx-22+i*4, y = ty-13-i*3+(i%2); box(x,y,1,1,glowC,true); halo(x,y,5); }
    place(true);
    stars = []; const R2 = seeded('stars'); for(let n=0;n<34;n++) stars.push([Math.floor(R2()*W), Math.floor(R2()*36), R2()*6.28, R2()<.2]);
  }

  // The companion, split into the picture itself, its firelit edge and its closed eyes.
  function loadPet(){
    const def = currentCompanion(), key = def ? [def.id, def.sprite, state.profile.starterColor||'', Math.round(dark*20)].join('|') : '';
    if(key===petKey) return; petKey = key; pet = null; if(!def) return;
    if(MODELS[def.sprite]){ petArt(def, 48); const look = petLook(def), F = modelPixels(def.sprite, look, 0), glow = sprSVG.last.glow; pet = { model:def.sprite, look, glow, maxY:F.maxY, ms:MODELS[def.sprite].ms, twinkle: look.shiny ? modelTwinkles(F) : [], frames:[] }; return; }
    petArt(def, 40); const L = sprSVG.last, twinkle = L.out.filter(p=>p[2]==='#fff6b0'), px = L.out.filter(p=>p[2]!=='#fff6b0');
    const layer = ()=>{ const c = document.createElement('canvas'); c.width = c.height = 42; return c; }, has = new Set(px.map(p=>p[0]+','+p[1]));
    const base = layer(), rim = layer(), lids = layer(), b = base.getContext('2d'), r = rim.getContext('2d'), l = lids.getContext('2d');
    let minY = 99, maxY = 0; const at = {};
    for(const [x,y,c] of px){ b.fillStyle = c; b.fillRect(x+1,y+1,1,1); at[x+','+y] = c; minY = Math.min(minY,y); maxY = Math.max(maxY,y); }
    b.globalCompositeOperation = 'source-atop'; b.fillStyle = `rgba(16,18,52,${dark*.34})`; b.fillRect(0,0,42,42);
    r.fillStyle = '#ffb45c'; for(const [x,y,c] of px) if(c!=='#100a08' && at[(x+1)+','+y]==='#100a08' && !has.has((x+2)+','+y)) r.fillRect(x+1,y+1,1,1);
    const eyes = hdGrid(SPR[def.sprite] ? def.sprite : 'slime');
    for(let y=0;y<SPR_N;y++) for(let x=0;x<SPR_N;x++) if(eyes[y][x]==='e'){   // lids take the colour of the fur just above the eye
      let yy = y; while(yy>0 && eyes[yy][x]==='e') yy--; const c = at[x+','+yy]; if(c && eyes[yy][x]!=='.'){ l.fillStyle = c; l.fillRect(x+1,y+1,1,1); } }
    pet = { base, rim, lids, twinkle, glow: L.glow, minY, maxY, split: Math.round(minY+(maxY-minY)*.58) };
  }

  // A redrawn companion moves: each frame is made the first time it is needed, as the picture, its firelit edge, and its open and closed eyes.
  function petFrame(i){
    if(pet.frames[i]) return pet.frames[i]; const P = modelPixels(pet.model, pet.look, i), N = MOD_N+2, layer = px => { const c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'); for(const [x,y,col] of px){ q.fillStyle = col; q.fillRect(x+1,y+1,1,1); } return c; };
    const tint = c => { const q = c.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(16,18,52,${dark*.34})`; q.fillRect(0,0,N,N); return c; }, far = {}; for(const [x,y] of P.out) far[y] = Math.max(far[y]||0, x);
    return pet.frames[i] = { base:tint(layer(P.out)), rim:layer(P.out.filter(([x,y])=>x===far[y]-1).map(([x,y])=>[x,y,'#ffb45c'])), open:layer(P.open), shut:tint(layer(P.shut)) }; }

  // The boss moves like the companions. Each frame is made when first needed: haze over the body, the parts that shine kept bright, and a pale copy for the flash when it is hit.
  function loadBoss(){
    const X = R.boss, key = X.def && !X.dead ? [X.def.id, theme, Math.round(dark*20)].join('|') : ''; if(key===bossKey) return; bossKey = key; boss = null; if(!key) return;
    const model = 'boss_'+X.def.id; boss = { model, ms:MODELS[model].ms, maxY:modelFrame(model, 0, MOD_N).maxY, frames:[] };
  }
  function bossStep(i){
    if(boss.frames[i]) return boss.frames[i]; const P = modelPixels(boss.model, { n:MOD_N }, i), N = MOD_N+2, layer = (px, tint) => { const c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'); for(const [x,y,col] of px){ q.fillStyle = tint||col; q.fillRect(x+1,y+1,1,1); } return c; };
    const base = layer(P.out), q = base.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(18,18,48,${.08+dark*.3})`; q.fillRect(0,0,N,N);
    return boss.frames[i] = { base, shine:layer(P.out.filter(p=>P.glow[p[3]] && p[4]>=0)), eyes:layer(P.open), pale:layer(P.out, '#ffd9c8') };
  }
  const bossX = () => Math.round(W*.72);
  function drawBoss(t, s, moving){
    if(!boss) return; const dt = t-hitAt, hurt = moving && dt<hitLen, F = bossStep(moving ? Math.floor(t/boss.ms*MOD_FRAMES)%MOD_FRAMES : 0), x = bossX()-25+(hurt ? Math.round(Math.sin(dt/28)*(hitLen>520?4:2.4)*(1-dt/hitLen)) : 0), y = HOR-boss.maxY+2-MODELS[boss.model].lift+Math.round((1-R.boss.left/R.boss.hp)*6);   // it sinks behind the trees as it weakens
    g.drawImage(F.base,x,y); g.drawImage(F.shine,x,y); if(!moving || s%5.3>.16) g.drawImage(F.eyes,x,y); if(hurt && dt<130){ g.globalAlpha = .8; g.drawImage(F.pale,x,y); g.globalAlpha = 1; }
  }
  function aurora(s){
    const a = .12+.5*dark; for(const [y0,amp,sp,c1,c2] of [[9,5,.25,'#58f0a8','#3aa0d8'],[17,4,-.18,'#8a7cff','#d070e8']]) for(let x=0;x<W;x++){ const y = y0+amp*Math.sin(x*.045+s*sp)+2*Math.sin(x*.13-s*sp*1.7), k = .55+.45*Math.sin(x*.21+s*.6);
      g.fillStyle = c1; g.globalAlpha = a*k; g.fillRect(x,Math.round(y),1,4); g.globalAlpha = a*k*.55; g.fillRect(x,Math.round(y)+4,1,4); g.fillStyle = c2; g.globalAlpha = a*k*.35; g.fillRect(x,Math.round(y)-5,1,5); } g.globalAlpha = 1;
  }

  function stepFire(){
    const lit = R.camp.lit, fl = campLv('fire'), tall = lit ? 7+fl*.8+ratio*(19-fl*.6) : 3, wide = lit ? 3+fl*.2+ratio*4.5 : 1.5, mid = (FW-1)/2;
    for(let x=0;x<FW;x++) heat[(FH-1)*FW+x] = Math.abs(x-mid)<=wide ? 36 : 0;
    for(let y=0;y<FH-1;y++) for(let x=0;x<FW;x++){
      const from = heat[(y+1)*FW + Math.max(0,Math.min(FW-1, x+Math.floor(Math.random()*3)-1))], edge = Math.abs(x-mid)/(wide+1);
      heat[y*FW+x] = Math.max(0, from - Math.random()*2*36/tall*(.55+edge*.9)); }
  }
  const oval = (x,y,rx,ry,col,a)=>{ g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x,y,rx,ry,0,0,6.3); g.fill(); g.globalAlpha = 1; };
  const spot = (x,y,c,a)=>{ g.globalAlpha = a==null?1:Math.max(0,Math.min(1,a)); g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),1,1); g.globalAlpha = 1; };

  function draw(t){
    if(!W) return; paintBackdrop(); loadPet(); loadBoss();
    const s = t/1000, fx = Math.round(W*.58), fy = 78, moving = !STILL.matches, tick = t-fireAt >= 1000/12-4;   // flames keep their crisp 12 steps a second
    if(tick){ fireAt = t; flick = .9+Math.random()*.2; gust = Math.random(); }
    g.imageSmoothingEnabled = false; g.drawImage(farCv,0,0);
    const sa = Math.max(0,(dark-.42)*2); if(sa) for(const [x,y,p,big] of stars){ const a = sa*(.45+.55*Math.sin(s*1.4+p)); spot(x,y,'#fff',a); if(big && a>.6){ spot(x-1,y,'#fff',a*.3); spot(x+1,y,'#fff',a*.3); spot(x,y-1,'#fff',a*.3); spot(x,y+1,'#fff',a*.3); } }
    if(sa>.3 && moving) Scenery.fallingStar(g, W, s);
    // the constellation you are filling, above the hills at night
    if(sa){ const S = R.sky, p = S.cur && S.cur.lit ? S.cur : [...S.plan].reverse().find(x=>x.lit===x.n) || S.cur; if(p){
      const full = p.lit===p.n, P = starPoints(p.id).map(([x,y])=>[Math.round(W*.33+x*.56), Math.round(y*.56)+13]);
      for(let i=0;i<P.length;i++){ const j = (i+1)%P.length; if(full || (j && j<p.lit)) starLine(P[i],P[j]).forEach(([x,y])=>spot(x,y,'#9fb4ff',sa*.4)); }
      P.forEach(([x,y],i)=>{ const on = i<p.lit, a = sa*(on ? .8+.2*Math.sin(s*1.7+i) : .3); spot(x,y,on?'#fff6d0':'#9fb4ff',a); if(on) for(const [q,r] of [[1,0],[-1,0],[0,1],[0,-1]]) spot(x+q,y+r,'#ffe9a0',a*.35); }); } }
    if(theme==='aurora') aurora(s); Scenery.clouds(g, W, s, dark); if(moving && dark<.4) Scenery.birds(g, W, s); drawBoss(t, s, moving); g.drawImage(bg,0,0);
    if(pole) Scenery.flag(g, pole[0], pole[1], moving?s:0, pole[2], 6);
    if(stack && moving) Scenery.smoke(g, stack[0], stack[1], s, 6, 30, .5, dark);
    // firelight on the ground
    const glow = (.07+.13*ratio)*(.35+.65*dark)*flick; [[52,15],[36,10],[20,6]].forEach(([a,b])=>oval(fx,fy,a*(.6+.4*ratio),b*(.6+.4*ratio),'#ff9a3c',glow));
    // logs, stones, flames
    g.fillStyle = css(shade([92,92,100])); [-10,-7,7,10].forEach((x,i)=>g.fillRect(fx+x-1,fy-1+(i%2),3,2)); g.fillStyle = css(shade([120,120,128])); [-9,8].forEach(x=>g.fillRect(fx+x-1,fy-1,2,1));
    const fl = campLv('fire');   // the fire pit grows too
    if(fl>1){ const c1 = css(shade([74,54,40])); g.fillStyle = c1; for(let i=0;i<17;i++){ g.fillRect(fx-9+Math.round(i*.53),fy-i,1,1); g.fillRect(fx+9-Math.round(i*.53),fy-i,1,1); } g.fillStyle = css(shade([58,60,72])); g.fillRect(fx-3,fy-13,7,4); g.fillRect(fx-2,fy-9,5,1); g.fillStyle = css(shade([120,122,136])); g.fillRect(fx-3,fy-13,7,1); }
    if(fl){ g.fillStyle = css(shade(fl>4 ? [217,173,85] : [120,120,128])); for(let i=-2;i<=2;i++) g.fillRect(fx+i*5-1,fy+2-(Math.abs(i)===2?1:0),3,2); if(fl>3) for(const x of [-14,13]){ g.fillRect(fx+x-1,fy-8,3,2); g.fillStyle = css(shade([74,54,40])); g.fillRect(fx+x,fy-6,1,8); g.fillStyle = (gust*7+x)%1<.5 ? '#f7a531' : '#ffe9a0'; g.fillRect(fx+x,fy-10,1,2); g.fillStyle = '#ec6a22'; g.fillRect(fx+x-1,fy-9,3,1); g.fillStyle = css(shade(fl>4 ? [217,173,85] : [120,120,128])); } }
    g.fillStyle = '#4a2c18'; g.fillRect(fx-7,fy-2,15,2); g.fillStyle = '#6b4224'; g.fillRect(fx-6,fy-3,13,1); g.fillStyle = '#2c190e'; g.fillRect(fx-4,fy,9,1);
    if(moving && R.camp.lit) Scenery.smoke(g, fx, fy-12-ratio*13, s+3, 7, 34, .34, dark);
    if(moving){ if(tick) stepFire(); } else for(let i=0;i<30;i++) stepFire();
    for(let y=0;y<FH;y++) for(let x=0;x<FW;x++){ const v = heat[y*FW+x]; if(v<6) continue; let c = ''; for(const [m,col] of FIRE) if(v>=m) c = col; g.fillStyle = c; g.fillRect(fx-(FW-1)/2+x, fy-1-FH+y, 1, 1); }
    // companion
    if(pet){
      const half = pet.model ? 25 : 21, px0 = Math.round(W*.27)-half, ground = 80, dt = t-hopAt, hop = moving && dt<760 ? Math.round(Math.abs(Math.sin(dt/760*Math.PI*2))*9*(dt<380?1:.6)) : 0;
      const y0 = ground-(pet.maxY+2), y1 = y0-hop, sag = moving && !hop && (s%2.6)>1.5 ? 1 : 0;
      oval(px0+half, ground, (pet.model?16:13)-hop*.5, 2.2, '#000', .32);
      if(pet.glow) [18,13,8].forEach(r=>oval(px0+half, y1+half+1, r, r*.9, pet.glow, .1));
      const put = (c,a)=>{ g.globalAlpha = a; g.drawImage(c,0,pet.split+1,42,42-pet.split-1,px0,y1+pet.split+1,42,42-pet.split-1); g.drawImage(c,0,0,42,pet.split+1,px0,y1+sag,42,pet.split+1); g.globalAlpha = 1; };
      const rimA = Math.min(1,(.2+.55*ratio)*(.35+.65*dark)*flick), blink = moving && t>blinkAt && t<=blinkAt+140; if(moving && t>blinkAt+140) blinkAt = t+2200+Math.random()*3200;
      if(pet.model){ const P = petFrame(moving ? Math.floor(t%pet.ms/pet.ms*MOD_FRAMES) : 0); g.drawImage(P.base,px0,y1); g.globalAlpha = rimA; g.drawImage(P.rim,px0,y1); g.globalAlpha = 1; g.drawImage(blink?P.shut:P.open,px0,y1); }
      else { put(pet.base,1); put(pet.rim, rimA); if(blink) put(pet.lids,1); }
      pet.twinkle.forEach(([x,y],i)=>{ const a = Math.sin(s*2.2+i*1.7); if(a>0) spot(px0+x+1,y1+y+1,'#fff6b0',a); });
    }
    // the companion's attack, on its way to the boss
    shots = shots.filter(o=>t < o.at+SHOT);
    for(const o of shots){ const q = (t-o.at)/SHOT; if(q<0) continue; const [c1,c2,rows] = ALLY_SHOT[o.kind], x0 = W*.27+8, y0 = 54, at = v => [x0+(bossX()-x0)*v, y0+(36-y0)*v-Math.sin(v*Math.PI)*16], [x,y] = at(q);
      for(let i=1;i<5;i++){ const [a,b] = at(Math.max(0,q-i*.05)); spot(a,b,i%2?c1:c2,.8-i*.16); }
      const px = Math.round(x), py = Math.round(y), each = f => rows.forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch!=='.') f(px+i-2, py+j-2, ch); }));
      g.fillStyle = '#100a08'; each((a,b)=>{ g.fillRect(a-1,b,3,1); g.fillRect(a,b-1,1,3); }); each((a,b,ch)=>spot(a, b, ch==='o'?c2:c1)); }
    if(!shC){ shC = document.createElement('canvas'); shC.width = 11; shC.height = 12; const c = shC.getContext('2d'); for(const [x,y,col] of shieldPixels()){ c.fillStyle = col; c.fillRect(x,y,1,1); } }
    for(let i=0;i<R.shield.n;i++){ const x = Math.round(W*.85)+[-18,6,-28,16][i%4]; oval(x+5.5, 79, 6, 1.4, '#000', .3); g.drawImage(shC,x,67); if(dark){ g.globalAlpha = dark*.3; g.fillStyle = '#101234'; g.fillRect(x+1,68,9,7); g.globalAlpha = 1; } }
    // the egg, rocking more often the closer it is to hatching
    if(!R.egg.hatched){
      const key = [R.egg.sprite, R.egg.warm, Math.round(dark*10)].join('|');
      if(key!==eggKey){ eggKey = key; eggC = document.createElement('canvas'); eggC.width = 14; eggC.height = 17; const c = eggC.getContext('2d'); for(const [x,y,col] of eggPixels(R.egg.warm)){ c.fillStyle = col; c.fillRect(x,y,1,1); } c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(16,18,52,${dark*.3})`; c.fillRect(0,0,14,17); }
      const ex = eggX(), beat = 7-R.egg.warm*1.2, ph = s%beat, rock = moving && R.egg.warm && ph<.9 ? Math.round(Math.sin(ph*21)) : 0;
      oval(ex, 80, 7, 1.6, '#000', .32); if(R.egg.today) oval(ex, 74, 11, 10, '#ff9a3c', .13*flick);
      g.drawImage(eggC,0,0,14,9,ex-7+rock,64,14,9); g.drawImage(eggC,0,9,14,8,ex-7,73,14,8);
    }
    if(R.camp.lit) Scenery.firelight(g, fx, fy-4, (.1+.5*dark)*(.5+.5*ratio)*flick);
    if(!moving) return;
    if(Math.random() < (.12+ratio*.6)*PACE) parts.push({ x:fx+(Math.random()-.5)*(4+ratio*8), y:fy-6-ratio*12, vx:(Math.random()-.5)*6, vy:-10-Math.random()*14, life:1.4+Math.random(), c: ratio>=RULES.medals.gold ? '#ffe9a0' : '#f7a531' });
    parts = parts.filter(p=>(p.life -= 1/FPS)>0);
    for(const p of parts){ p.x += p.vx/FPS; p.y += p.vy/FPS; if(p.heart){ g.globalAlpha = Math.min(1,p.life*2); g.fillStyle = p.c; HEART.forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch==='x') g.fillRect(Math.round(p.x)+i,Math.round(p.y)+j,1,1); })); g.globalAlpha = 1; } else spot(p.x,p.y,p.c,p.life); }
    // season
    if(theme==='caps' || theme==='cinder'){   // glowing spores, or ash rising from the volcano
      while(drift.length < 14) drift.push({ x:Math.random()*W, y:Math.random()*H, p:Math.random()*6.28, v:.5+Math.random()*.7 }); drift.length = 14;
      for(const d of drift){ d.x += Math.sin(s*.7+d.p)*.3*PACE; d.y -= d.v*(theme==='caps'?.2:.45)*PACE; if(d.y<0){ d.y = H; d.x = Math.random()*W; } spot(d.x,d.y, theme==='caps' ? (d.v>.85?'#a8fff0':'#ffc4f6') : (d.v>.85?'#f7a531':'#8d8088'), .25+.65*Math.abs(Math.sin(s*1.5+d.p))); }
      return; }
    const want = season==='winter' ? 30 : season==='summer' ? (dark>.4 ? 9 : 0) : 9;
    while(drift.length < want) drift.push({ x:Math.random()*W, y:Math.random()*H, p:Math.random()*6.28, v:.5+Math.random()*.7 }); drift.length = Math.min(drift.length,want);
    for(const d of drift){
      if(season==='summer'){ d.x += Math.sin(s*.7+d.p)*.35*PACE; d.y += Math.cos(s*.9+d.p*2)*.25*PACE; spot(d.x,40+(d.y%38),'#e8f58a',.2+.8*Math.sin(s*2+d.p)); continue; }
      d.y += d.v*(season==='winter'?.75:.6)*PACE; d.x += (Math.sin(s*.9+d.p)*.35-.1)*PACE; if(d.y>H){ d.y = -1; d.x = Math.random()*W; } if(d.x<0) d.x += W; if(d.x>W) d.x -= W;
      spot(d.x,d.y, season==='winter' ? '#fff' : season==='spring' ? '#f4b8cc' : '#d9813a', season==='winter' ? .35+d.v*.45 : .9); }
  }
  function loop(t){ if(!cv.isConnected || STILL.matches || !seen){ running = false; return; } if(t-last >= 1000/FPS-4){ last = t; draw(t); } requestAnimationFrame(loop); }
  function start(){ if(!running && cv.isConnected && seen){ if(STILL.matches) return draw(performance.now()); running = true; requestAnimationFrame(loop); } }
  if(window.IntersectionObserver) new IntersectionObserver(es=>{ seen = es[es.length-1].isIntersecting; start(); }).observe(cv);
  window.addEventListener('resize', ()=>mount());
  function mount(){
    const slot = $('#campslot'); if(!slot) return; if(cv.parentNode!==slot) slot.appendChild(cv);
    const w = Math.max(120, Math.ceil(slot.clientWidth/2)); if(w!==W){ W = w; cv.width = W; cv.height = H; bgKey = ''; drift = []; } else if(cv.height!==H) cv.height = H;
    const d = R.days[viewDate]; ratio = d ? Math.min(1,d.ratio) : 0;
    seen = true; draw(performance.now()); start();
  }
  function cheer(){ if(STILL.matches || !W) return; hopAt = performance.now(); parts = parts.filter(p=>!p.heart); if(pet) for(let i=0;i<3;i++) parts.push({ heart:true, x:W*.27-4+(i-1)*11, y:38+Math.random()*6, vx:(i-1)*3, vy:-13-Math.random()*6, life:1.2+Math.random()*.4, c:'#ff6b78' }); }
  // Your quest lands: the boss flashes and shakes, and the damage floats up. A kept vow makes it a critical hit.
  function hit(n, crit){ const at = pointOf('boss'); if(!at || !W) return; hitAt = performance.now(); hitLen = crit ? 900 : 520; Fx.burst(at.x, at.y, crit ? ['#fff6b0','#f2cd78','#ff7a5c'] : ['#ff7a5c','#ffe9a0','#e5452e'], crit ? 40 : 14, crit ? 340 : 200); damage(at, n, crit ? 'crit' : ''); }
  const SHOT = 560;
  // The companion joins in a moment later with its own attack.
  function strike(kind, n){
    if(!W || !cv.isConnected) return; const wait = STILL.matches ? 0 : 420, fly = STILL.matches ? 0 : SHOT; if(fly) shots.push({ kind, at:performance.now()+wait });
    setTimeout(()=>{ const at = view==='today' && pointOf('boss'); if(!at) return; hitAt = performance.now(); hitLen = 520; const [c1,c2] = ALLY_SHOT[kind]; Fx.burst(at.x, at.y, [c1,c2], 12, 180); damage({ x:at.x-26, y:at.y+6 }, n, 'ally', c1); }, wait+fly); }
  function damage(at, n, cls, col){
    if(at.y>20){ const el = document.createElement('div'); el.className = 'floatxp dmg num '+cls; if(col) el.style.color = col; el.setAttribute('aria-hidden','true'); el.textContent = (cls==='crit' ? 'Critical! −' : '−')+fmt(n); el.style.left = at.x+'px'; el.style.top = (at.y-10)+'px'; document.body.appendChild(el); setTimeout(()=>el.remove(), 1200); } }
  function onBoss(e){ if(!boss || !e || !e.clientX) return false; const r = cv.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*W, y = (e.clientY-r.top)/r.height*H; return Math.abs(x-bossX())<=21 && y<56; }
  const eggX = () => Math.round(W*.27 + (W*.58 - W*.27)*.6);
  function onEgg(e){ if(R.egg.hatched || !e || !e.clientX) return false; const r = cv.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*W, y = (e.clientY-r.top)/r.height*H; return Math.abs(x-eggX())<=11 && y>56; }
  function onTent(e){ if(!e || !e.clientX) return false; const r = cv.getBoundingClientRect(); return (e.clientX-r.left)/r.width > .66; }
  function pointOf(id){ if(!cv.isConnected) return null; const r = cv.getBoundingClientRect(), [x,y] = { fire:[.58,.86], tent:[.85,.72], garden:[.08,.9], forge:[.7,.8], tower:[.43,.6], boss:[.72,.42] }[id]; return { x:r.left+r.width*x, y:r.top+r.height*y }; }
  // where the fire is on screen, so sparks from a finished quest can fly into it
  function firePoint(){ if(!cv.isConnected) return null; const r = cv.getBoundingClientRect(); return r.bottom>40 && r.top<window.innerHeight ? { x:r.left+r.width*.58, y:r.top+r.height*.82 } : null; }
  return { mount, cheer, hit, strike, onBoss, firePoint, onEgg, onTent, pointOf };
})();

