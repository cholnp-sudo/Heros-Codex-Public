/* ============ Campfire scene ============ */
// A small pixel-art canvas. One art pixel is Z screen pixels, a whole number of dots on the phone's screen. The fire grows with the
// day's medal progress, the sky follows the clock, and the weather follows the season.
const STILL = window.matchMedia('(prefers-reduced-motion:reduce)');
// A picture rests only when nothing of it can be seen: behind the book of the year, or a pop-up that hides all of it. What still shows beside a pop-up keeps moving (owner's choice).
// Asked for every picture, so it uses lists the browser keeps up to date by itself instead of searching the page each time.
const LAYER = Object.fromEntries(['yearbook','film','sitby'].map(c=>[c, document.getElementsByClassName(c)]));
const covered = cv => { if(LAYER.yearbook.length || LAYER.film.length) return true; const f = LAYER.sitby[0]; if(f) return !f.contains(cv); const bd = document.getElementById('sheet'), s = bd && bd.querySelector('.sheet'); if(!s) return false; const a = s.getBoundingClientRect(), b = cv.getBoundingClientRect(); return a.top<=Math.max(0,b.top) && a.bottom>=Math.min(innerHeight,b.bottom) && a.left<=b.left && a.right>=b.right; };
// The next picture of a moving scene. Waiting with a timer lets the phone rest in between, instead of asking at every refresh of the screen.
const nextPicture = (loop, fps) => setTimeout(()=>requestAnimationFrame(loop), 1000/fps-4);
// stage: a second camp for the film of a month (48-film). It is never on a page and only paints the camp as it stood on some day: see past and still().
const makeCamp = stage => {
  const Z = devicePixelRatio>1 && Math.round(devicePixelRatio*4/3)/devicePixelRatio || 4/3, FPS = 24, PACE = 12/FPS, FW = 17, FH = 30;   // PACE: anything that moves a set step per frame was tuned at 12 frames a second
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
  const FIRE = [[6,'#7a1c10'],[12,'#c9301c'],[19,'#ec6a22'],[25,'#f7a531'],[31,'#ffe9a0']];
  // Scenes won from bosses: what they do to the sky, hills, trees and ground.
  const THEMES = { caps:{ sky:[98,58,150], far:[78,58,124], near:[44,36,74], ground:[70,88,92], amt:.42 }, aurora:{ sky:[26,66,104], far:[70,100,140], near:[26,50,70], ground:[204,214,228], amt:.3, season:'winter' }, cinder:{ sky:[140,48,34], far:[74,44,48], near:[36,24,28], ground:[84,66,64], amt:.45 } };
  // Where everything stands: how far across, and the line it stands on. Two rows with open ground between them, and a clearing for the boss.
  const NEAR = { tower:[.09,110], board:[.195,90], forge:[.37,111], boss:[.62,94], tent:[.865,115], garden:[0,151], pet:[.255,151], fire:[.475,144], you:[.625,152], egg:[.76,147], chest:[.845,155] };
  // The same camp in two other shapes: wide on the Camp page, spread over the whole screen, and low, the strip on the Quests page, with only the fire, everyone around it and a smaller boss far off. Both layouts are in 59-camp-page. up is below zero in the strip: that many rows of sky are cut off.
  let AT = NEAR, wide = false, low = false, roads = null, zoom = 0;
  const ax = id => Math.round(W*AT[id][0]), ay = id => AT[id][1];
  const SIGN = ['.ooooooo.','oyyyyyyyo','ogggkgggo','ogggkgggo','ogggkgggo','ogggggggo','odddkdddo','.ooodooo.','...odo...','....o....'], SIGNC = { o:'#100a08', y:'#ffe9a0', g:'#f2b63c', d:'#c9862a', k:'#3a1a10' };
  const HEART = ['.x.x.','xxxxx','xxxxx','.xxx.','..x..'];
  let H = 158, HOR = 94;   // the picture's height and where the ground starts. picture() paints those of other screens 132 high.
  // Sitting by the fire (48-sit) the camp fills the whole screen: sit is what 48-sit asks for (see SITTING there), up how many art pixels of sky lie above the picture. More ground lies below it, for the buttons.
  // There it is always night, the fire always burns, you sit beside it, and neither the boss nor any sign is in sight.
  let sit = null, up = 0; const skyCv = document.createElement('canvas'), burns = () => past ? past.burns : R.camp.lit || !!sit;
  // past: the day the film shows, instead of now: { W, up, h, month, day, place, theme, LV, shown, egg, board, burns }.
  let past = null; const fireLevel = () => past ? past.LV.fire : campLv('fire'), hasEgg = () => past ? past.egg : !R.egg.hatched;
  const down = y => Math.round(94+(y-80)*62/52);   // decorations are placed in the numbers of a camp 132 high
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), bg = document.createElement('canvas');
  if(!stage) document.documentElement.style.setProperty('--camph', H*Z+'px'); cv.className = 'campcv'; cv.setAttribute('aria-hidden','true');
  const farCv = document.createElement('canvas'), pitCv = document.createElement('canvas'), potCv = document.createElement('canvas'), nestC = document.createElement('canvas'), fireCv = document.createElement('canvas'), signC = pixelCanvas(SIGN.flatMap((r,y)=>[...r].map((ch,x)=>[x,y,SIGNC[ch]])).filter(p=>p[2]), 10); let theme = '', land = null, light = null, movers = [], boss = null, bossKey = '', nestDark = -1, hitAt = -1e9, hitLen = 520, shots = [];
  let youAt = -1e9, dozing = false, petUp = 0, petOff = 0, hopKind = '', hopBig = 1, wokeAt = -1e9, W = 0, things = [], signs = [], poked = null, eggAt = -1e9, chestAt = -1e9, dropAt = -1e9, chestC = null, bossAt = -1e9, shC = null, shDark = -1, eggC = null, eggKey = '', bgKey = '', dark = 0, season = 'winter', stars = [], heat = new Uint8Array(FW*FH), ratio = 0, pet = null, petKey = '';
  let parts = [], drift = [], hopAt = -1e9, blinkAt = 0, last = 0, fireAt = 0, flick = 1, gust = 1, pole = [], stack = null, pit = null, running = false, seen = true;
  const { mix, css } = Scenery;
  /* ---- Real light (54-light): the fire and the moon fall on whatever stands around them ---- */
  // owner: the line on which the thing at this pixel of the backdrop stands (0: open ground). turned: which way it faces. feet: what throws a shadow. oldPics: shown until the new ones are painted.
  const FIRELIGHT = [255,146,58], MOONLIGHT = [132,166,255], NIGHT = [14,17,54], NIGHTFALL = [30,36,80], TONE = Array.from({ length:9 }, (_,i)=>1.02*(i/8)**1.15); let owner = null, turned = null, feet = [], litPics = [], oldPics = [], litKey = '', fireLv = 1, flareAt = -1e9, moonAt = null, litMemo = {}, bgData = null;
  // New things (a frame of movement, a creature or the ground in another strength of light) are made in the pauses between two pictures, so no picture takes long. Until then it shows what it has.
  // have: what to show meanwhile. Without it, or without movement (when no other picture follows), it is made at once.
  let fest = null, missed = [], pausing = 0, turn = 0; const make = (have, f) => { if(!have || STILL.matches) return f(); missed.push(f); return have; };
  function pause(){ pausing = 0; const end = performance.now()+6; while(missed.length){ missed.splice(turn++%missed.length, 1)[0](); if(performance.now()>=end) break; } }   // the list may be empty by now: the scene starts a new one when it is set up again
  // It comes up softly at dusk: power() starts at nothing, and soft() is how far it has taken the place of the evening look (0 to 1).
  let unlit = false; const lit = () => !unlit && dark>.2 && burns(), soft = () => Math.max(0,Math.min(1,(dark-.2)/.3)), power = () => Math.min(1,Math.max(0,(dark-.2)/.5))*(.62+.5*ratio+.02*fireLevel()), SWELL = [.76,.92,1.07,1.22,1.75], fireX = k => ax('fire')+[-1,1,0,-1,0][k], fireH = k => 13+k+ratio*9;
  function claim(B, x, y){
    if(!B.turn){ const lo = {}, hi = {}; for(const [dx,dy] of B.px){ lo[dy] = Math.min(dx, lo[dy]==null ? 99 : lo[dy]); hi[dy] = Math.max(dx, hi[dy]==null ? -99 : hi[dy]); } B.turn = B.px.map(([dx,dy])=>hi[dy]>lo[dy] ? Math.round(((dx-lo[dy])/(hi[dy]-lo[dy])*2-1)*90) : 0); }
    B.px.forEach(([dx,dy],i)=>{ const X = x+dx, Y = y+dy; if(X>=0 && X<W && Y>=0 && Y<H){ owner[Y*W+X] = y; turned[Y*W+X] = B.turn[i]; } }); if(Math.abs(x-ax('fire'))>6) footOf(B, x, y); }
  function footOf(B, x, y){ if(!B.foot){ const xs = B.px.map(p=>p[0]), ys = B.px.map(p=>p[1]); B.foot = { l:Math.min(...xs), r:Math.max(...xs), h:-Math.min(...ys) }; } feet.push({ x:x+(B.foot.l+B.foot.r)/2, y:y-1, hw:(B.foot.r-B.foot.l)/2*.82, h:B.foot.h }); }
  // The flame at strength k: side() is what reaches a point of something standing (nx: which way it faces, from -100 to 100, foot: its line), warm() paints that much light on a pixel, in eight dithered steps.
  const FACING = Array.from({ length:201 }, (_,i)=>Math.sqrt(1-((i-100)/100)**2)); let warmth = [], warmAt = -1;   // warmth: for each step and each of the three colours, what every value from 0 to 255 turns into
  function flame(k){
    if(warmAt!==dark){ warmAt = dark; const n1 = 1-.7*dark, n2 = .22*dark; warmth = TONE.flatMap(G=>[0,1,2].map(j=>Uint8ClampedArray.from({ length:256 }, (_,v)=>v+Math.max(0,Math.min(255,(v-NIGHTFALL[j]*n2)/(1-n2)/n1))*G*FIRELIGHT[j]/255))); }
    const fx = fireX(k), fy = ay('fire'), h = fireH(k), P = power()*SWELL[k]*1.12, R2 = (44+26*ratio)**2, D = Light.DITH;
    return { fx, fy, h, P, R2, side(x, y, nx, foot){ const dx = fx-x, dy = fy-h-y, dz = (fy-foot)*2.1+7, d2 = dx*dx+dy*dy+dz*dz, v = nx/100*dx-.1*dy+FACING[nx+100]*dz; return v>0 ? v/Math.sqrt(d2)*P/(1+d2/R2) : 0; },
      warm(A, a, v, x, y){ const s = Math.min(8, v*8+.5+D[(y&3)*4+(x&3)]*.44|0)*3; if(s<3) return; A[a] = warmth[s][A[a]]; A[a+1] = warmth[s+1][A[a+1]]; A[a+2] = warmth[s+2][A[a+2]]; } }; }
  // The backdrop in firelight, in five strengths, each painted once: the flicker only picks one. The flame stands a little differently in each, so the shadows sway.
  const firelit = k => litPics[k] || make(litPics.find(Boolean) || oldPics.find(Boolean), ()=>litPics[k] = litPics[k] || paintLit(k));
  function paintLit(k){
    const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), I = new ImageData(new Uint8ClampedArray(bgData = bgData || bg.getContext('2d').getImageData(0,0,W,H).data), W, H), A = I.data, F = flame(k), { fx, fy, h, P, R2 } = F, back = HOR+4;
    const all = feet.concat(you ? { x:ax('you'), y:ay('you')-1, hw:sit ? 14 : 10, h:sit ? 38 : 44 } : [], pet ? { x:ax('pet'), y:ay('pet')-1, hw:12, h:40 } : [], hasEgg() ? { x:eggX(), y:ay('egg')-1, hw:8, h:13 } : [], PILE.slice(0,chestN()).filter(p=>!p[1]).map(([x])=>({ x:ax('chest')+x, y:ay('chest')-1, hw:9, h:14 })));
    // How much reaches the open ground, by distance, and which of it lies in a shadow: from the foot of each thing a wedge runs away from the fire, so only that is looked at.
    const up = (h+12)**2, reach = [], shadow = new Uint8Array(W*H); for(let d=16;d<W*W+(H*2.1)**2+32;d+=32) reach.push((up/(d+up))**.55*P/(1+d/R2));
    for(const f of all){ const cx = f.x-fx, cz = (f.y-fy)*2.1, far = Math.hypot(cx,cz); if(far<=f.hw) continue; const half = Math.asin(f.hw/far), mid = Math.atan2(cz,cx);
      for(let y=back;y<H;y++){ const z = (y-fy)*2.1||.1, m = z>0 ? mid<-1.6 ? mid+6.2832 : mid : mid>1.6 ? mid-6.2832 : mid, lo = Math.max(m-half, z>0 ? .001 : -3.1406), hi = Math.min(m+half, z>0 ? 3.1406 : -.001); if(lo>=hi) continue;
        const x1 = Math.max(0, Math.ceil(fx+z/Math.tan(z>0 ? hi : lo))), x2 = Math.min(W-1, Math.floor(fx+z/Math.tan(z>0 ? lo : hi))); for(let x=x1;x<=x2;x++){ const dx = x-fx, g2 = dx*dx+z*z, u = (cx*dx+cz*z)/g2; if(g2>60 && u>.03 && u<.97 && h*u<f.h*(1-(cx*z-cz*dx)**2/g2/f.hw**2*.6)) shadow[y*W+x] = 1; } } }
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const p = y*W+x, a = p*4; if(A[a+3]<120) continue; const foot = owner[p];
      F.warm(A, a, foot ? F.side(x, y, turned[p], foot) : y<back ? F.side(x, y, 0, back)*1.15 : reach[((x-fx)**2+((y-fy)*2.1)**2)>>5]*(shadow[p] ? .12 : 1), x, y); }
    q.putImageData(I,0,0); return c; }
  // When the fire grows or something new throws a shadow, the pictures are painted again, one at a time.
  function freshLight(){ const key = [Math.round(ratio*20), campLv('fire'), !!pet, !!R.egg.hatched, chestN()].join('|'); if(key===litKey) return; litKey = key; if(litPics.length) oldPics = litPics; litPics = []; litMemo = {}; }
  // The same light on what is drawn anew for every picture: the windmill, the shields, whatever you tap. One picture for each strength. foot: the line it stands on.
  const once = (name, f, k) => { const L = litMemo[name] = litMemo[name] || []; return L[k] || make(L.find(Boolean), ()=>L[k] = L[k] || f()); };
  const litThing = (name, c, x0, y0, foot, k=fireLv) => !lit() ? c : once(name, ()=>{
    const w = c.width, h = c.height, out = document.createElement('canvas'), { A, nx } = c.round = c.round || Light.rounded(c), F = flame(k); out.width = w; out.height = h; const q = out.getContext('2d'), I = q.createImageData(w,h); I.data.set(A);
    for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++) if(A[i*4+3]>120) F.warm(I.data, i*4, F.side(x+x0, y+y0, Math.round(nx[i]*100), foot), x+x0, y+y0); q.putImageData(I,0,0); return out; }, k);
  // Round things: the egg, its nest, the chests. near: how far the fire is in front of them.
  const roundLit = (name, c, x, y, near=6, k=fireLv) => !lit() ? c : once(name, ()=>Light.round(c, [{ x:fireX(k)-x, y:ay('fire')-fireH(k)-y, z:near, r:44+40*ratio, c:FIRELIGHT, s:1.2*power()*SWELL[k] }]), k);
  // The fire and the moon as seen by a creature whose picture starts at x0, y0.
  const lightsFor = (x0, y0, near, reach, s) => { const L = [{ x:fireX(fireLv)-x0, y:ay('fire')-fireH(fireLv)-y0, z:near, r:reach, c:FIRELIGHT, s:s*power()*SWELL[fireLv], cast:true }]; if(moonAt) L.push({ x:(moonAt[0]-x0)*4, y:(moonAt[1]-y0)*4, z:-130, r:1e6, c:MOONLIGHT, s:.95*dark*soft() }); return L; };
  // A creature (m) in real light, in frame i. m.lately: the frame it shows, which is the one before until there is time for a new picture.
  function inLight(m, i, L, a){ const c = Light.kept(m.lit, i, L, a) || make(m.last, ()=>Light.keep(m.lit, i, L, a, NIGHT)); if(c!==m.last){ m.last = c; m.lately = i; } return c; }
  // Small movements don't move the light, so its pictures can be used again.
  const calm = v => Math.round((v||0)/4)*4;
  // How much night lies over a creature: by day as painted, in real light a little more, since the light brings its shape out.
  const veil = (day, more) => Math.round((dark*day+dark*more*soft())*50)/50;
  const shade = c => mix(c.map(v=>v*(1-dark*.7)), [30,36,80], dark*.22);   // night falls on anything lit by the sky
  const dusk = c => mix(c.map(v=>v*(1-dark*.6)), [40,44,100], dark*.2);   // buildings keep a little more light, so their shapes show at night
  const seasonNow = () => season;

  // Paints a drawing from 55-buildings or 55-items: darker at night, warm where it faces the fire. at is where it really stands, when q is a canvas of its own. shine: how much brighter, while it answers a tap.
  function stamp(B, x, y, q=bg.getContext('2d'), at, shine=0){
    if(!at && !shine && owner && q===bg.getContext('2d')) claim(B, x, y); const side = (at||x)<ax('fire') ? 1 : -1; if(!at && dark>=.4) for(const [dx,dy,r] of B.lamps) Scenery.glow(q, x+dx, y+dy, r, [255,170,80], .3*dark);
    for(const [dx,dy,c,light,edge] of B.px){ const lit = light===1 || dark>.4 && light, col = light===3 && lit ? mix([112,50,26],[255,190,88],Math.max(0,1+dy/18)) : lit ? c : mix(dusk(c), [255,150,70], edge===side ? dark*.42 : 0); q.fillStyle = css(shine ? mix(col, [255,236,170], shine) : col); q.fillRect(x+dx, y+dy, 1, 1); } }

  // The land without the camp: the sky and everything behind the boss go on b0, the rest on b. place is a stop on the trail, scene a scene won from a boss, which hides it.
  // air: where the sky goes when it is wanted alone, without sun and moon.
  function paintLand(b0, b, w, place, scene, h, month, day, air){
    const L = !scene && LANDS[place] || null, TH = THEMES[scene] || L && L.look; season = THEMES[scene] && TH.season || seasonOf(month);
    let i = 0; while(i < SKY.length-2 && SKY[i+1][0] <= h) i++;
    const A = SKY[i], B = SKY[i+1], t = (h-A[0])/(B[0]-A[0]); dark = L && L.dark || A[5]+(B[5]-A[5])*t; const dim = c => c.map(v=>v*(1-dark*.62)), [top,bot,far,near] = [1,2,3,4].map(n=>{ const c = mix(A[n],B[n],t); return TH ? mix(c, dim([,TH.sky,TH.sky.map(v=>v*1.25),TH.far,TH.near][n]), n>2 ? .7 : TH.amt) : c; });
    const R1 = seeded('camp'), snowy = season==='winter';
    const up = h>=6.5 && h<17.5, sunP = up ? (h-6.5)/11 : ((h+24-17.5)%24)/13, sunX = w*(.08+.84*sunP), arc = Math.sin(sunP*Math.PI), low = Math.max(0, 1-Math.abs(h-17.1)/1.7, 1-Math.abs(h-6.7)/1.6)*(THEMES[scene] ? .4 : 1);
    const E = { W:w, H, HOR, dark, season, sunX, up, low, moonY:42-arc*24, top, bot, far, near, shade };
    if(!(L && L.inside)){ Scenery.sky(air||b0, w, HOR+4, top, bot, low); if(air) ; else if(up) Scenery.sun(b0, sunX, 44-arc*30, arc); else Scenery.moon(b0, sunX, 42-arc*24, top); }
    if(L){ L.far(b0, E); Scenery.makeClouds(top, bot, dark, low); if(!L.inside) Scenery.mist(b0, w, HOR-9, HOR+2, mix(bot,[255,255,255],.12*(1-dark)), .22+.1*dark); L.near(b, E); }
    else {
      b0.save(); b0.translate(0, HOR-60); Scenery.mountains(b0, w, 66, far, bot, scene==='cinder' ? null : mix(far,[236,240,248],.62-dark*.25), sunX, dark); if(scene==='cinder') Scenery.makeClouds(top, mix(bot,[34,24,30],.6), Math.max(dark,.85), 0); else Scenery.makeClouds(top, bot, dark, low);
      if(scene==='cinder') Scenery.volcano(b0, Math.round(w*.45), 19, 66, mix(far,[20,12,16],.35), dark); b0.restore();
      Scenery.mist(b0, w, HOR-20, HOR+2, mix(bot,[255,255,255],.12*(1-dark)), .34+.14*dark);
      const snow = snowy && mix(near,[220,228,240],.62-dark*.28), leaves = { spring:[[238,160,190],[128,176,84]], summer:[[88,146,70],[112,160,72]], autumn:[[214,104,40],[190,52,44],[230,176,58]] }[season];
      if(!scene || scene==='aurora') Scenery.backwoods(b, w, HOR+2, mix(near,far,.5), snow && mix(snow,far,.45), dark);
      for(let x=-3,n=0,lv=0;x<w+4;n++){ const th = 12+Math.floor(R1()*13), base = HOR+3, side = sunX<x ? -1 : 1, k = R1();
        if(scene==='caps'){ const hue = k<.5; Scenery.shroom(b, x, base, th+2, 4+Math.floor(R1()*4), mix(near,[206,196,226],.42), mix(near, hue ? [54,196,196] : [186,84,206], .62), hue ? '#b4fff2' : '#ffd0f8', side, dark); x += 7+Math.floor(R1()*6); continue; }
        if(scene==='cinder'){ Scenery.burnt(b, x, base, th, near, '#ff9c3a', side, n); x += 5+Math.floor(R1()*6); continue; }
        if(leaves && !scene && k<.34){ Scenery.leafy(b, x, base, 11+Math.round(th*.3), mix(near, leaves[lv++%leaves.length], .62-dark*.36), side, dark, n); x += 7+Math.floor(R1()*5); continue; }
        Scenery.pine(b, x, base, th, near, snow, side, dark); x += 5+Math.floor(R1()*6); }
    }
    Scenery.ground(b, w, H, HOR, shade(L && (L.ground||{})[season] || (TH ? TH.ground : GROUND[season])), L ? L.kind(season) : scene || season, shade, dark, roads);
    if(L) TOWNART.town(b, E, place, townLv(place, day));
    return E;
  }
  // A picture of a place for the map and the journey (Camp.view), w art pixels wide. h: the hour it shows, or now. month: 0 to 11, or this one. day: its town as it stood that day. Not called view in here: that is the page the app shows.
  function picture(place, w, h, month, day){
    const now = new Date(), was = [dark, season, H, HOR, roads], back = Scenery.keep(); H = 132; HOR = 80; roads = null; const c = document.createElement('canvas'), n = document.createElement('canvas'); c.width = n.width = w; c.height = n.height = H;
    paintLand(c.getContext('2d'), n.getContext('2d'), w, place, '', h==null ? now.getHours()+now.getMinutes()/60 : h, month==null ? now.getMonth() : month, day); c.getContext('2d').drawImage(n,0,0); [dark, season, H, HOR, roads] = was; back(); return c; }

  // Everything that stands in the camp: buildings, decorations, the fire pit.
  function furnish(b, { LV, shown, egg, board, tree }){
    // what you have built, back to front
    const box = (x,y,w,h,c,raw)=>{ b.fillStyle = raw ? c : css(shade(c)); b.fillRect(Math.round(x),Math.round(y),w,h); }, WOOD2 = [88,56,34], GOLD = [217,173,85];
    const treeX = AT.tree ? ax('tree') : Math.round((ax('board')+ax('forge'))/2), treeY = AT.tree ? ay('tree') : 100, spots = (wide ? campDecos(shown, W, AT) : decoSpots(shown, W, [...(egg ? [[eggX()-10, 105, eggX()+10, 124]] : []), ...(tree ? [[treeX-10, 60, treeX+10, 86]] : [])])).map(q=>({ ...q, y:wide ? q.y : down(q.y), front:wide ? q.y>ay('fire') : q.f.moves || roams(q.f) ? q.y>104 : !!q.f.front })); movers = spots.filter(q=>q.f.moves).map(q=>({ ...q, frames:[] })); movers.forEach(q=>footOf(ITEMS(q.f), q.x, q.y));
    const place = front => { for(const { f, x, y, front:near } of spots) if(near===front){ if(!f.moves || past) stamp(ITEMS(f), x, y); else if(dark>=.4) for(const [dx,dy,r] of ITEMS(f).lamps) Scenery.glow(b, x+dx, y+dy, r, [255,170,80], .3*dark); } };   // the ones that move are drawn every frame, by drawMovers
    place(false);
    const stand = (id, B, x, y) => { stamp(B, x, y); things.push({ id, B, x, y, top:y+Math.min(...B.px.map(p=>p[1])) }); };   // something you can tap
    if(tree){ Scenery.shadow(b, treeX, treeY, 3+tree[0]); stand('tree', YEARTREE.get(...tree), treeX, treeY); }   // the tree of the year (41-year-tree)
    if(wide){ const M = campWagon(); Scenery.shadow(b, ax('map')+2, ay('map'), 13); stand('map', M, ax('map'), ay('map')); for(const [x,y] of LANTERNS) stamp(campLantern(), Math.round(x*W), campRow(y, H)); for(const id of campPlots()) stand(id, campPlot(), ax(id)+(id==='garden' ? 20 : 0), ay(id)); }
    if(board) stand('board', ITEMS({ id:'board' }), ax('board'), ay('board'));
    const flags = [], raise = (id,B,x,y,col)=>{ if(B.flag) flags.push([x+B.flag[0]+1, y+B.flag[1], shade(col), id]); };
    if(LV.tower){ const x = ax('tower'), y = ay('tower'), B = BUILD('tower', LV.tower); Scenery.shadow(b, x, y+1, 11); stand('tower', B, x, y); raise('tower', B, x, y, [214,70,52]); }
    if(LV.garden){ stand('garden', BUILD('garden', LV.garden, wide ? 40 : 26), wide ? ax('garden') : 2, ay('garden')); }
    pit = BUILD('fire', LV.fire); stamp(pit.back, ax('fire'), ay('fire'));
    stack = null; if(LV.forge){ const x = ax('forge'), y = ay('forge'), B = BUILD('forge', LV.forge); Scenery.shadow(b, x, y, 11); stand('forge', B, x, y); if(B.stack) stack = [x+B.stack[0], y+B.stack[1]]; }
    const tx = ax('tent'), ty = ay('tent'), T = BUILD('tent', LV.tent); Scenery.shadow(b, tx+1, ty, 22+LV.tent); if(T.flag) box(tx+T.flag[0], ty+T.flag[1], 1, 7, WOOD2); stand('tent', T, tx, ty); raise('tent', T, tx, ty, GOLD); pole = flags;
    // the front of the fire pit and the pot are drawn around the moving flames
    [pitCv, potCv].forEach((c,i)=>{ c.width = 48; c.height = 40; stamp(i ? pit.pot : pit.front, 24, 30, c.getContext('2d'), ax('fire')); });
    place(true);
  }
  // Who is here and what stands where is only looked up when something was worked out anew (R), the page was drawn (paint) or five minutes have passed.
  let seenR = null, seenAt = -1; const same = () => { const now = Math.floor(Date.now()/3e5); if(seenR===R && seenAt===now) return true; seenR = R; seenAt = now; return false; };
  function paintBackdrop(){
    const now = new Date(), h = awayAt(R.today) || sit ? 22.5 : now.getHours() + now.getMinutes()/60;   // the camp sleeps under the stars while you are away
    const LV = Object.fromEntries(CAMP.map(b=>[b.id, low && b.id==='garden' ? 0 : campLv(b.id)])), shown = low ? [] : [...FINDS.filter(f=>state.trips.finds[f.id] && !state.trips.away[f.id]), ...keepsShown(), ...FEST_KEEPS.filter(f=>state.fests.won[f.id] && !state.fests.away[f.id]), ...standShown(), ...hoardShown(), ...mountShown()], size = low || campAt()==='road' ? -1 : treeSize(treeYear(now)), tree = size<0 ? null : [size, seasonOf(now.getMonth())], key = W + (wide ? campPlots()+'wide' : low ? 'low' : '') + bossScene() + '|' + tree + '|' + campAt() + '|' + townLv(campAt()) + '|' + !!R.egg.hatched + JSON.stringify(LV) + shown.map(f=>f.id) + '|' + now.getMonth(), time = key + '|' + up + '|' + Math.floor(h*12) + (awayAt(R.today) ? 'away' : ''); if(time===bgKey) return; if(!bgKey.startsWith(key+'|')) litPics = oldPics = [];   // something else stands there: the old pictures would still show what was
    bgKey = time;
    theme = bossScene(); land = !theme && LANDS[campAt()] || null; things = [];
    bg.width = farCv.width = W; bg.height = farCv.height = H; owner = new Int16Array(W*H); turned = new Int8Array(W*H); feet = []; if(litPics.length) oldPics = litPics; litPics = []; litMemo = {}; bgData = null; const b = bg.getContext('2d'); light = paintLand(farCv.getContext('2d'), b, W, campAt(), theme, h, now.getMonth()); moonAt = light.up || land && land.inside ? null : [light.sunX, light.moonY];
    furnish(b, { LV, shown, egg:!R.egg.hatched, board:!low && (R.boss.def || R.boss.quiet), tree });
    stars = []; const R2 = seeded('stars'); for(let n=0;n<70;n++) { const p = [Math.floor(R2()*W), Math.floor(R2()*66), R2()*6.28, R2()<.2]; if(p[1]<Scenery.skyline(p[0])+HOR-61) stars.push(p); }   // in the cave these are glowworms
    if(up>0) skyAbove(R2, q=>paintLand(q, q, W, campAt(), theme, h, now.getMonth()));
  }

  // The sky goes on above the picture, a little darker towards the top. In the cave it is the rock overhead. place: paints the land once more, for whatever reaches up here, such as the crowns of the old trees.
  function skyAbove(rnd, place){
    skyCv.width = W; skyCv.height = up; const q = skyCv.getContext('2d'), cave = land && land.inside, low = cave ? [58,55,97] : light.top, high = mix(low, [4,5,16], cave ? .86 : .5), C = Array.from({ length:8 }, (_,i)=>css(mix(low, high, i/7)));
    for(let y=0;y<up;y++) for(let x=0;x<W;x++){ const v = (up-1-y)/Math.max(up,150); q.fillStyle = C[Scenery.step(cave ? v*1.1+.08+Math.sin(x*.05+Math.sin(y*.045)*2.4)*.05+Math.sin(y*.13+Math.sin(x*.03)*3)*.05 : v, 8, x, y, .8)]; q.fillRect(x,y,1,1); }
    // Its lower edge is uneven, so the stalactites grow out of rock and not out of a straight line.
    if(cave){ const f = farCv.getContext('2d'); for(let x=0;x<W;x++){ const n = Math.max(1, Math.round(4+Math.sin(x*.13)*1.7+Math.sin(x*.37+1)*1.4+Math.sin(x*.05+2)*1.6)); f.fillStyle = C[0]; f.fillRect(x,0,1,n); f.fillStyle = C[2]; f.fillRect(x,n-1,1,1); f.fillStyle = css(mix(low,[10,10,30],.62)); f.fillRect(x,n,1,1); } }
    { const all = H; H = HOR+8; q.translate(0, up); place(q); H = all; } for(let n=Math.round(W*up/380);n>0;n--) stars.push([Math.floor(rnd()*W), -1-Math.floor(rnd()*up), rnd()*6.28, rnd()<.06]); }

  // Which frame of movement m shows: i, or the one before until i has been made. f: makes it.
  const ready = (m, i, f) => { if(m.was==null) i = 0; if(!m.frames[i]) make(m.was!=null, ()=>f(i)); return m.was = m.frames[i] ? i : m.was; };
  function loadPet(){
    const def = currentCompanion(), key = def ? [def.id, def.sprite, state.profile.starterColor||'', shines(def.id), Math.round(dark*20)].join('|') : '';
    if(key===petKey) return; petKey = key; pet = null; if(!def) return;
    const look = petLook(def), F = modelPixels(def.sprite, look, 0); pet = { model:def.sprite, move:moveOf(def.sprite), throws:throwOf(def.sprite), look, glow: look.shiny ? F.glowCol : look.aura, maxY:F.maxY, ms:MODELS[def.sprite].ms, twinkle: look.shiny ? modelTwinkles(F) : [], frames:[], lit:Light.body(def.sprite, look) };
  }

  // They move: each frame is made the first time it is needed, and so is each part of it: the picture, its firelit edge (side: where the fire is), its open and closed eyes. In real light only the eyes are.
  function partsOf(name, look, i, side){
    const F = modelFrame(name, i, look.n), N = F.N+2, done = {}, part = (k, f) => done[k] = done[k] || f(), layer = px => pixelCanvas(px, N, 1), out = () => part('out', ()=>modelPixels(name, look, i).out);
    const tint = c => { const q = c.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(16,18,52,${dark*.34})`; q.fillRect(0,0,N,N); return c; };
    const it = { get base(){ return part('base', ()=>tint(layer(out()))); }, get open(){ return part('open', ()=>layer(F.open)); }, get shut(){ return part('shut', ()=>tint(layer(F.shut))); },
      get rim(){ return part('rim', ()=>{ const far = {}; for(const [x,y] of F.out) far[y] = far[y]==null || (x-far[y])*side>0 ? x : far[y]; return layer(F.out.filter(([x,y])=>x===far[y]-side).map(([x,y])=>[x,y,'#ffb45c'])); }); } };
    it.open; if(!lit()) it.base; if(!lit() || soft()<1) it.rim; return it; }
  const petFrame = i => pet.frames[i] = pet.frames[i] || partsOf(pet.model, pet.look, i, 1);

  // You, across the fire from your companion, looking into it. Whatever you forged is on you, so no stand is needed.
  let you = null, youKey = '';
  // While you are away nobody stands there: your hero is in the tent.
  function loadYou(){ if(awayAt(R.today) && !sit){ you = null; youKey = ''; return; } const m = heroNow(sit ? SIT.pose() : 'rest<'), key = m+Math.round(dark*20); if(key===youKey) return; youKey = key; you = { m, frames:[], maxY:modelFrame(m, 0).maxY, ms:MODELS[m].ms, lit:Light.body(m, {}, HERO.N) }; }
  const youFrame = i => you.frames[i] = you.frames[i] || partsOf(you.m, {}, i, -1);

  // The boss moves like the companions. Each frame is made when first needed: haze over the body, the parts that shine kept bright, and a pale copy for the flash when it is hit.
  function loadBoss(){
    const X = R.boss, key = X.def && !X.dead && !sit ? [X.def.id, theme, Math.round(dark*20), BN].join('|') : ''; if(key===bossKey) return; bossKey = key; boss = null; if(!key) return;
    const model = 'boss_'+X.def.id; boss = { model, ms:MODELS[model].ms, maxY:modelFrame(model, 0, BN).maxY, move:bossMove(X.def.id), minY:Math.min(...modelFrame(model, 0, BN).out.map(p=>p[1])), frames:[], lit:Light.body(model, {}, BN) };
  }
  function bossStep(i){
    if(boss.frames[i]) return boss.frames[i]; const F = modelFrame(boss.model, i, BN), N = BN+2, done = {}, part = (k, f) => done[k] = done[k] || f(), out = () => part('out', ()=>modelPixels(boss.model, { n:BN }, i).out), layer = (px, one) => pixelCanvas(px, N, 1, one);
    const it = boss.frames[i] = { get base(){ return part('base', ()=>{ const c = layer(out()), q = c.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(18,18,48,${.08+dark*.3})`; q.fillRect(0,0,N,N); return c; }); },
      get shine(){ return part('shine', ()=>layer(out().filter(p=>F.glow[p[3]] && p[4]>=0))); }, get eyes(){ return part('eyes', ()=>layer(F.open)); }, get pale(){ return part('pale', ()=>layer(F.out, '#ffd9c8')); } }; it.eyes; if(!lit()) it.base && it.shine; return it;
  }
  let BN = 72; const volcanoX = () => Math.round(W*.45), bossX = () => ax('boss');   // the boss is drawn with more pixels, so it still towers over the camp
  const bossY = () => HOR-boss.maxY+2-Math.round(MODELS[boss.model].lift*(low ? .8 : 1.5))+Math.round((1-R.boss.left/R.boss.hp)*8), bossTop = () => Math.max(0, bossY()+boss.minY);   // it sinks behind the trees as it weakens
  // The health tag floats just over its head.
  function placeTag(){ const el = $('#bosstag'); if(!el) return; const over = +el.dataset.over; el.style.top = (boss && over ? Math.max(low ? 0 : 8, Math.round((bossTop()+up)*zoom)-over) : wide ? Math.round((up+HOR-46)*zoom) : 8)+'px'; el.style.left = ax('boss')*zoom+'px'; }
  function drawBoss(t, s, moving){
    if(!boss) return; const dt = t-hitAt, hurt = moving && dt<hitLen+300, fi = ready(boss, moving ? Math.floor(t/boss.ms*MOD_FRAMES)%MOD_FRAMES : 0, bossStep), x = bossX()-BN/2-1, y = bossY(), tap = moving && t-bossAt<420 ? { y:Math.sin((t-bossAt)/420*Math.PI)*4 } : {};
    const o = moving ? addPose(bossIdle(boss.move, s, R.boss.left<R.boss.hp*.3, true), tap, hurt ? hurtPose(dt, hitLen>520) : {}) : {}, put = img => drawPose(g, img, x, y, boss.maxY+1, o); let F = bossStep(fi);
    if(lit()){ const L = lightsFor(x+1+calm(o.x), y+1-calm(o.y), 40, 104+20*ratio, 1.6); if(hurt) L.push({ x:BN*.42, y:BN*.42, z:34, r:60, c:[255,226,176], s:(hitLen>520 ? 3.2 : 2.2)*Math.exp(-dt/130) }); const a = Math.round((.08+veil(.3,.16))*50)/50; if(hurt) boss.lately = fi; put(hurt ? Light.paint(boss.lit, fi, L, a, NIGHT) : inLight(boss, fi, L, a)); F = bossStep(boss.lately); } else { put(F.base); put(F.shine); } if(!moving || s%5.3>.16) put(F.eyes); if(hurt && dt<130 && !lit()){ g.globalAlpha = .8; put(F.pale); g.globalAlpha = 1; }
  }
  // Decorations that move. Each step is painted the first time it is needed, and again when the light changes.
  function drawMovers(t, moving){
    for(const { f, x, y, frames } of movers){ const i = moving ? Math.floor(t%f.moves/f.moves*MOVE_STEPS) : 0; if(!frames[i]){ const c = frames[i] = document.createElement('canvas'); c.width = 36; c.height = 40; stamp(ITEMS(f, i), 18, 34, c.getContext('2d'), x); } g.drawImage(litThing(f.id+i, frames[i], x-18, y-34, y, fireLv&6), x-18, y-34); } }   // three strengths are enough for these
  // Curtains of light, two pixels wide, fading upwards in steps.
  function aurora(s){
    const a = .1+.5*dark; for(const [y0,amp,sp,c1,c2,len] of [[26,7,.25,'#58f0a8','#3aa0d8',18],[38,6,-.18,'#8a7cff','#d070e8',14]]) for(let x=0;x<W;x+=2){ const y = Math.round(y0+amp*Math.sin(x*.045+s*sp)+2*Math.sin(x*.13-s*sp*1.7)), k = .4+.35*Math.sin(x*.21+s*.6)+.25*Math.sin(x*.53-s*.9), n = Math.round(len*(.6+.4*Math.sin(x*.33+s*.4)));
      if(k<=.05) continue; for(let i=0;i<4;i++){ const h = Math.ceil(n/4), q = Math.round(k*(1-i*.24)*6)/6; if(q<=0) continue; g.globalAlpha = a*q; g.fillStyle = i<2 ? c1 : c2; g.fillRect(x,y-(i+1)*h,2,h); } g.globalAlpha = a*k*.4; g.fillStyle = c1; g.fillRect(x,y,2,1); } g.globalAlpha = 1;
  }

  function stepFire(){
    const lit = burns(), fl = fireLevel(), up = performance.now()-flareAt<520 ? .45 : 0, tall = lit ? 9+fl*.8+(ratio+up)*(26-fl*.6) : 3, wide = lit ? 3+fl*.15+Math.min(1.1,ratio+up)*3.4 : 1.5, mid = (FW-1)/2;
    for(let x=0;x<FW;x++) heat[(FH-1)*FW+x] = Math.abs(x-mid)<=wide ? 36 : 0;
    for(let y=0;y<FH-1;y++) for(let x=0;x<FW;x++){
      const from = heat[(y+1)*FW + Math.max(0,Math.min(FW-1, x+Math.floor(Math.random()*3)-1))], edge = Math.abs(x-mid)/(wide+1);
      heat[y*FW+x] = Math.max(0, from - Math.random()*2*36/tall*(.42+edge*1.25)); }
  }
  let firePic = null, fireDots = null; const FIREDOT = FIRE.map(([m,c])=>[m, (255<<24|parseInt(c.slice(5,7),16)<<16|parseInt(c.slice(3,5),16)<<8|parseInt(c.slice(1,3),16))>>>0]);   // the flames go down as one picture, not dot by dot
  function paintFire(){ if(!firePic){ fireCv.width = FW; fireCv.height = FH; firePic = fireCv.getContext('2d').createImageData(FW,FH); fireDots = new Uint32Array(firePic.data.buffer); } for(let i=0;i<FW*FH;i++){ const v = heat[i]; let c = 0; for(const [m,col] of FIREDOT) if(v>=m) c = col; fireDots[i] = c; } fireCv.getContext('2d').putImageData(firePic,0,0); }
  const oval = (x,y,rx,ry,col,a)=>{ g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x,y,rx,ry,0,0,6.3); g.fill(); g.globalAlpha = 1; };
  const spot = (x,y,c,a)=>{ g.globalAlpha = a==null?1:Math.max(0,Math.min(1,a)); g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),1,1); g.globalAlpha = 1; };

  function draw(t){
    if(!W) return; missed = []; if(!same()){ fest = festNow(); paintBackdrop(); loadPet(); loadYou(); loadBoss(); } freshLight();
    const s = t/1000, fx = ax('fire'), fy = ay('fire'), moving = !STILL.matches, tick = t-fireAt >= 1000/12-4;   // flames keep their crisp 12 steps a second
    if(tick){ fireAt = t; flick = .9+Math.random()*.2; gust = Math.random(); fireLv = moving ? Math.max(0,Math.min(3,Math.round(1.5+1.15*Math.sin(s*1.9)+.7*Math.sin(s*4.7+1)+(gust-.5)*1.5))) : 2; const fl = t-flareAt; if(moving && fl<900) fireLv = fl<520 ? 4 : 3; }
    g.imageSmoothingEnabled = false; g.setTransform(1,0,0,1,0,up); if(up>0) g.drawImage(skyCv,0,-up); g.drawImage(farCv,0,0);
    const sa = Math.max(0,(dark-.42)*2); if(sa) for(const [x,y,p,big] of stars){ const a = sa*(.45+.55*Math.sin(s*1.4+p))*(sit ? .55 : 1); spot(x,y,land && land.inside ? '#8ff7e0' : '#fff',a); if(big && a>(sit ? .33 : .6)){ spot(x-1,y,'#fff',a*.3); spot(x+1,y,'#fff',a*.3); spot(x,y-1,'#fff',a*.3); spot(x,y+1,'#fff',a*.3); } }
    const open = !(land && land.inside); if(open && sa>.3 && moving) Scenery.fallingStar(g, W, s);
    // the constellation you are filling, above the hills at night
    if(sa && !sit && !low){ const S = R.sky, p = S.cur && S.cur.lit ? S.cur : [...S.plan].reverse().find(x=>x.lit===x.n) || S.cur; if(p){
      const full = p.lit===p.n, P = starPoints(p.id).map(([x,y])=>[Math.round(W*.3+x*.58), Math.round(y*.58)+22]);
      for(let i=0;i<P.length;i++){ const j = (i+1)%P.length; if(full || (j && j<p.lit)) starLine(P[i],P[j]).forEach(([x,y])=>spot(x,y,'#9fb4ff',sa*.4)); }
      P.forEach(([x,y],i)=>{ const on = i<p.lit, a = sa*(on ? .8+.2*Math.sin(s*1.7+i) : .3); spot(x,y,on?'#fff6d0':'#9fb4ff',a); if(on) for(const [q,r] of [[1,0],[-1,0],[0,1],[0,-1]]) spot(x+q,y+r,'#ffe9a0',a*.35); }); } }
    if(fest && fest.sky && open && !low) NIGHTS.fireworks(g, W, up, HOR, s, { still:!moving, peak:fest.peak });
    if(sit) sit.stars(g, W, up, s); if(theme==='aurora') aurora(s); if(theme==='cinder' && moving) Scenery.smoke(g, volcanoX(), HOR-42, s*.6, 9, 17, .42, dark); if(open) Scenery.clouds(g, W, s, dark); if(land && land.move) land.move(g, light, moving ? s : 0); if(open && moving && dark<.4) Scenery.birds(g, W, s); drawBoss(t, s, moving); g.drawImage(lit() ? firelit(fireLv) : bg,0,0); drawMovers(t, moving);
    // what you just tapped stretches and shines for a moment, with its light and its flag
    let lift = 0; if(poked){ const q = (t-poked.at)/420; if(q>=1) poked = null; else if(q>=0){ lift = Math.round(Math.sin(Math.min(1,q*1.4)*Math.PI)*4); g.globalAlpha = q>.6 ? .5 : 1; const { c, top, foot } = poked; g.drawImage(c, 0, top, W, foot-top, 0, top-lift, W, foot-top+lift); g.drawImage(c, 0, foot, W, H-foot, 0, foot, W, H-foot); g.globalAlpha = 1; } }
    if(fest){ if(wide) g.translate(0, ay('fire')-NEAR.fire[1]-40); NIGHTS.strings(g, W, dark, moving ? s : 0); if(wide) g.setTransform(1,0,0,1,0,up); }
    pole.forEach(([x,y,col,id],i)=>Scenery.flag(g, x, y-(poked && poked.id===id ? lift : 0), moving?s+i*1.7:0, col, 8));
    if(stack && moving) Scenery.smoke(g, stack[0], stack[1], s, 6, 30, .5, dark);
    // firelight on the ground
    const glow = (.07+.13*ratio)*(.35+.65*dark)*flick; { const k = lit() ? 1-soft() : 1; if(k) [[52,15],[36,10],[20,6]].forEach(([a,b])=>oval(fx,fy,a*(.6+.4*ratio),b*(.6+.4*ratio),'#ff9a3c',glow*k)); }
    // torches, flames, and the pit around them
    for(const [x,y] of pit.back.torch){ const f = (gust*7+x)%1<.5 ? 1 : 0; g.fillStyle = '#ec6a22'; g.fillRect(fx+x-1,fy+y-1,3,2); g.fillStyle = '#f7a531'; g.fillRect(fx+x-f,fy+y-2,2,2); g.fillStyle = '#ffe9a0'; g.fillRect(fx+x,fy+y-3-f,1,3); }
    if(moving && burns()) Scenery.smoke(g, fx, fy-12-ratio*13, s+3, 7, 34, .34, dark);
    if(moving){ if(tick) stepFire(); } else for(let i=0;i<30;i++) stepFire();
    if(tick || !moving) paintFire(); g.drawImage(fireCv, fx-(FW-1)/2, fy-1-pit.hi-FH);
    g.drawImage(pitCv,fx-24,fy-30); if(moving && burns() && pit.pot.px.length) Scenery.smoke(g, fx, fy-21, s+1, 4, 14, .3, dark); g.drawImage(potCv,fx-24,fy-30);
    // companion
    if(pet){
      // It moves in its own way when it is glad (27-movement), sleeps at night, and stretches when you first look in the morning.
      const half = 25, px0 = ax('pet')-half, ground = ay('pet'), dt = t-hopAt, mood = hopKind || pet.move, q = moving ? dt/(MOVE_MS[mood]*(hopBig>1 ? 1.25 : 1)) : 2, asleep = q>=1 && nightNow() && t-wokeAt>BEDTIME.awake, o = q<1 ? reactPose(mood, q, hopBig) : asleep ? moving ? sleepPose(s) : { grow:-6, wide:3 } : {}, y1 = ground-(pet.maxY+2), up = o.y||0, mid = px0+half+(o.x||0); if(q>=1) hopKind = ''; dozing = asleep; petUp = up; petOff = o.x||0;
      if(o.alpha!==0) oval(mid, ground, 16-Math.max(0,up)*.4, 2.2, '#000', .32);
      if(pet.glow) [18,13,8].forEach(r=>oval(mid, y1-up+half+1, r, r*.9, pet.glow, .1*(o.alpha==null ? 1 : o.alpha)));
      const rimA = Math.min(1,(.2+.55*ratio)*(.35+.65*dark)*flick), blink = asleep || o.shut || moving && t>blinkAt && t<=blinkAt+140; if(moving && t>blinkAt+140) blinkAt = t+2200+Math.random()*3200;
      let pi = ready(pet, moving ? Math.floor(((t%pet.ms)/pet.ms*(asleep ? 0 : 1)+(o.beat||0))*MOD_FRAMES)%MOD_FRAMES : 0, petFrame), P = petFrame(pi); const put = (img,a) => drawPose(g, img, px0, y1, pet.maxY+1, a==null ? o : { ...o, alpha:a*(o.alpha==null ? 1 : o.alpha) }); if(lit()){ put(inLight(pet, pi, lightsFor(px0+1+calm(o.x), y1+1-calm(up), 15, 64+26*ratio, 1.8), veil(.34,.2))); P = petFrame(pet.lately); } else put(P.base); if(!lit() || soft()<1) put(P.rim, rimA*(lit() ? 1-soft() : 1)); put(blink?P.shut:P.open);
      const dab = (x,y,c,a=1,w=1,h=1) => { if(a<=0) return; g.globalAlpha = Math.min(1,a); g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),w,h); g.globalAlpha = 1; }; if(q<1) reactBits(dab, mood, q, hopBig, px0+half, ground, ALLY_SHOT[allyKind(state.profile.pet||'')]); else if(asleep) drawZ(dab, px0+half+9, y1+8, moving ? s : 1);
      pet.twinkle.forEach(([x,y],i)=>{ const a = Math.sin(s*2.2+i*1.7); if(a>0) spot(px0+x+1+(o.x||0),y1+y+1-up,'#fff6b0',a); });
    }
    // you
    if(you){ const n = HERO.N+2, X = ax('you'), Y = ay('you'), yi = ready(you, moving ? Math.floor((t%you.ms)/you.ms*MOD_FRAMES) : 0, youFrame), d = t-youAt, hop = moving && d<800 ? reactPose('hop', d/800, .6) : {}, put = (img,a) => { const was = g.globalAlpha; g.globalAlpha = a==null ? 1 : a; drawPose(g, img, X-n/2, Y-you.maxY-2, you.maxY+1, hop); g.globalAlpha = was; };
      let F = youFrame(yi); oval(X, Y, (sit ? 17 : 14)-Math.max(0,hop.y||0)*.3, 2.2, '#000', .32); if(lit()){ put(inLight(you, yi, lightsFor(X-n/2+1, Y-you.maxY-1-calm(hop.y), 15, 64+26*ratio, 1.8), veil(.34,.2))); F = youFrame(you.lately); } else put(F.base); if(!lit() || soft()<1) put(F.rim, Math.min(1,(.2+.55*ratio)*(.35+.65*dark)*flick)*(lit() ? 1-soft() : 1)); put(moving && (s+2.1)%4.9<.15 ? F.shut : F.open); }
    // the companion's attack, on its way to the boss
    shots = shots.filter(o=>t < o.at+SHOT);
    for(const o of shots){ const q = (t-o.at)/SHOT; if(q<0) continue; const x0 = ax('pet')+10+petOff, y0 = ay('pet')-26-petUp, at = v => [x0+(bossX()-x0)*v, y0+(HOR-(low ? 18 : 32)-y0)*v];
      drawThrow((x,y,c,a=1,w=1,h=1)=>{ if(a<=0) return; g.globalAlpha = Math.min(1,a); g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),w,h); g.globalAlpha = 1; }, pet ? pet.throws : 'pebble', at(0), at(1), q, ay('pet'), true); }
    if(!shC || shDark!==Math.round(dark*50)){ shDark = Math.round(dark*50); shC = document.createElement('canvas'); shC.width = 11; shC.height = 12; const c = shC.getContext('2d'); for(const [x,y,col] of shieldPixels()){ c.fillStyle = col; c.fillRect(x,y,1,1); } if(dark){ c.fillStyle = `rgba(16,18,52,${dark*.3})`; c.fillRect(1,1,9,7); } }
    for(let i=0;i<R.shield.n;i++){ const x = W-14-i*(R.shield.n<3?12:8), y = ay('tent')-1; oval(x+5.5, y, 6, 1.4, '#000', .3); g.drawImage(litThing('shield'+i, shC, x, y-12, y), x, y-12); }
    // the egg, rocking more often the closer it is to hatching
    if(!R.egg.hatched){
      const key = [R.egg.sprite, R.egg.warm, Math.round(dark*10)].join('|');
      if(key!==eggKey){ eggKey = key; eggC = document.createElement('canvas'); eggC.width = 14; eggC.height = 17; const c = eggC.getContext('2d'); for(const [x,y,col] of eggPixels(R.egg.warm)){ c.fillStyle = col; c.fillRect(x,y,1,1); } c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(16,18,52,${dark*.3})`; c.fillRect(0,0,14,17); }
      if(nestDark!==Math.round(dark*10)){ nestDark = Math.round(dark*10); nestC.width = 24; nestC.height = 14; stamp(ITEMS({ id:'nest' }), 12, 11, nestC.getContext('2d'), eggX()); }
      const ex = eggX(), ey = ay('egg'), beat = 7-R.egg.warm*1.2, ph = t-eggAt<900 ? (t-eggAt)/1000 : R.egg.warm ? s%beat : 9, rock = moving && ph<.9 ? Math.round(Math.sin(ph*21)) : 0;
      oval(ex, ey, 7, 1.6, '#000', .32); if(R.egg.today) oval(ex, ey-6, 11, 10, '#ff9a3c', .13*flick);
      const eC = roundLit('egg'+eggKey, eggC, ex-7, ey-16); g.drawImage(eC,0,0,14,9,ex-7+rock,ey-16,14,9); g.drawImage(eC,0,9,14,8,ex-7,ey-7,14,8);
      g.drawImage(roundLit('nest', nestC, ex-12, ey-9),ex-12,ey-9);
    }
    drawChests(t, s, moving);
    if(burns()) Scenery.firelight(g, fx, fy-4, (.1+.5*dark)*(.5+.5*ratio)*(lit() ? 1-.5*soft() : 1)*flick);
    // a sign over whatever has something waiting
    signs.forEach((q,i)=>{ if(q.id==='chest'){ const n = chestN(); if(!n || moving && t-dropAt<FALL) return; q.x = ax('chest')+(n>1 ? 10 : 0); q.y = ay('chest')-(n>2 ? 44 : 30); } const y = q.y+(moving ? Math.round(Math.sin(s*3.2+i*1.3)) : 0); g.drawImage(signC, Math.round(q.x-4), Math.round(y)); });
    if(!moving) return;
    if(lit()) for(let k=0;k<4;k++) firelit(k);   // the other strengths of the fire
    if(missed.length && !pausing) pausing = setTimeout(pause, 0);
    if(Math.random() < (.12+ratio*.6)*PACE) parts.push({ x:fx+(Math.random()-.5)*(4+ratio*8), y:fy-6-ratio*12, vx:(Math.random()-.5)*6, vy:-10-Math.random()*14, life:1.4+Math.random(), c: ratio>=RULES.medals.gold ? '#ffe9a0' : '#f7a531' });
    parts = parts.filter(p=>(p.life -= 1/FPS)>0);
    for(const p of parts){ p.x += p.vx/FPS; p.y += p.vy/FPS; if(p.heart){ g.globalAlpha = Math.min(1,p.life*2); g.fillStyle = p.c; HEART.forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch==='x') g.fillRect(Math.round(p.x)+i,Math.round(p.y)+j,1,1); })); g.globalAlpha = 1; } else spot(p.x,p.y,p.c,p.life); }
    // season
    const many = n => Math.round(n*(H+up)/H);   // as thick in a tall sky as in a low one
    if(theme==='caps' || theme==='cinder'){   // glowing spores, or ash rising from the volcano
      const n14 = many(14); while(drift.length < n14) drift.push({ x:Math.random()*W, y:Math.random()*(H+up)-up, p:Math.random()*6.28, v:.5+Math.random()*.7 }); drift.length = n14;
      for(const d of drift){ d.x += Math.sin(s*.7+d.p)*.3*PACE; d.y -= d.v*(theme==='caps'?.2:.45)*PACE; if(d.y<-up){ d.y = H; d.x = Math.random()*W; } spot(d.x,d.y, theme==='caps' ? (d.v>.85?'#a8fff0':'#ffc4f6') : (d.v>.85?'#f7a531':'#8d8088'), .25+.65*Math.abs(Math.sin(s*1.5+d.p))); }
      return; }
    const air = land && land.drift; if(air==='none'){ drift.length = 0; return; }
    if(Array.isArray(air)){   // glowing motes, sand on the wind, or rain
      const n = many(air[2]==='rain' ? 26 : 16);
      while(drift.length < n) drift.push({ x:Math.random()*W, y:Math.random()*(H+up)-up, p:Math.random()*6.28, v:.5+Math.random()*.7 }); drift.length = n;
      for(const d of drift){ if(air[2]==='rain'){ d.y += (4+d.v*3)*PACE; d.x -= PACE; if(d.y>H){ d.y = -4-up; d.x = Math.random()*(W+20); } for(let i=0;i<4;i++) spot(d.x-Math.floor(i/3),d.y+i,air[i&1],.4); continue; } const wind = air[2]==='wind'; if(wind){ d.x += d.v*1.5*PACE; d.y += Math.sin(s*1.1+d.p)*.2*PACE; if(d.x>W){ d.x = -1; d.y = HOR-24+Math.random()*(H-HOR+20); } } else { d.x += Math.sin(s*.7+d.p)*.3*PACE; d.y -= d.v*.2*PACE; if(d.y<-up){ d.y = H; d.x = Math.random()*W; } } const a = wind ? .4 : .25+.65*Math.abs(Math.sin(s*1.5+d.p)); spot(d.x,d.y,air[d.v>.85?0:1],a); if(wind) spot(d.x-1,d.y,air[1],a*.6); }
      return; }
    const season = air==='snow' ? 'winter' : seasonNow();
    const want = season==='summer' ? (dark>.4 ? 9 : 0) : many(season==='winter' ? 30 : 9);
    while(drift.length < want) drift.push({ x:Math.random()*W, y:Math.random()*(H+up)-up, p:Math.random()*6.28, v:.5+Math.random()*.7 }); drift.length = Math.min(drift.length,want);
    for(const d of drift){
      if(season==='summer'){ d.x += Math.sin(s*.7+d.p)*.35*PACE; d.y += Math.cos(s*.9+d.p*2)*.25*PACE; spot(d.x,HOR-14+(d.y+up)%(H-HOR+14),'#e8f58a',.2+.8*Math.sin(s*2+d.p)); continue; }
      d.y += d.v*(season==='winter'?.75:.6)*PACE; d.x += (Math.sin(s*.9+d.p)*.35-.1)*PACE; if(d.y>H){ d.y = -1-up; d.x = Math.random()*W; } if(d.x<0) d.x += W; if(d.x>W) d.x -= W;
      spot(d.x,d.y, season==='winter' ? '#fff' : season==='spring' ? '#f4b8cc' : '#d9813a', season==='winter' ? .35+d.v*.45 : .9); }
  }
  // Chests from feats of strength: up to three are piled on the open ground, glowing. A new one falls from the sky and lands with a thump.
  const PILE = [[0,0],[20,0],[10,-14]], FALL = 620, chestN = () => Math.min(PILE.length, Math.max(0, chestsWaiting().length-falling));
  function drawChests(t, s, moving){
    const n = chestN(); if(!n) return; if(!chestC) chestC = picOf('feat-chest'); const x0 = ax('chest'), y0 = ay('chest'), dt = t-dropAt;
    for(let i=0;i<n;i++){ const [dx,dy] = PILE[i], newest = moving && i===n-1 && dt<FALL+900, q = Math.min(1,Math.max(0,dt)/FALL), after = dt-FALL, high = !newest ? 0 : q<1 ? (1-q*q)*(y0+16) : after<260 ? Math.sin(after/260*Math.PI)*7 : after<420 ? Math.sin((after-260)/160*Math.PI)*2 : 0, poked = moving && t-chestAt<420 ? Math.round(Math.sin((t-chestAt)/52)*2) : 0, x = x0+dx, y = y0+dy;
      if(!dy) oval(x, y, 11-Math.min(7,high*.08), 2.2, '#000', .36); if(!(newest && q<1)) Scenery.glowing(g, x, y-9, 19+(moving ? Math.sin(s*2.1+i)*2.5 : 0), [140,200,255], .3+.1*dark); else for(let j=1;j<9;j++) spot(x+(j%3-1)*4, y-high-14-j*4, j%2?'#ffe9a0':'#9fe0ff', .9-j*.1);
      g.drawImage(roundLit('chest'+i, chestC.c, Math.round(x-chestC.w/2), y-chestC.h+1), Math.round(x-chestC.w/2)+poked, Math.round(y-chestC.h-high)+1);
      if(moving && !newest) for(let j=0;j<3;j++){ const a = Math.sin(s*2.4+j*2.1+i); if(a>.2){ const px = x-8+((j*7+i*5+Math.floor((s*2.4+j*2.1+i)/6.283)*3)%17), py = y-6-(j*5+i*3)%10; spot(px,py,'#ffffff',a); for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]) spot(px+u,py+v,'#ffe9a0',a*.5); } }
      if(newest && after>0 && after<420) for(let j=0;j<10;j++){ const k = after/420, side = j%2?1:-1; spot(x+side*(9+k*(6+j*1.6)), y-1-Math.sin(k*3.14)*(j%5), '#d8c8a8', 1-k); } } }
  function drop(){ if(STILL.matches || !W || !chestN()) return draw(performance.now()); dropAt = performance.now()+120; sfxLater('thump', FALL+120); start(); setTimeout(()=>{ const at = onScene() && pointOf('chest'); if(!at) return; cv.classList.remove('thump'); void cv.offsetWidth; cv.classList.add('thump'); Fx.burst(at.x, at.y+6, ['#ffe9a0','#9fe0ff','#d8c8a8'], 26, 260); }, FALL+120); }
  const sfxLater = (name, ms) => setTimeout(()=>{ if(onScene()) sfx(name); }, ms);
  function loop(t){ if(!cv.isConnected || STILL.matches || !seen){ running = false; return; } if(t-last < 1000/FPS-4) return requestAnimationFrame(loop); last = t; if(!covered(cv)) draw(t); nextPicture(loop, FPS); }
  function start(){ if(!running && cv.isConnected && seen){ if(STILL.matches) return draw(performance.now()); running = true; requestAnimationFrame(loop); } }
  if(window.IntersectionObserver && !stage) new IntersectionObserver(es=>{ seen = es[es.length-1].isIntersecting; start(); }).observe(cv);
  if(!stage) window.addEventListener('resize', ()=>mount());
  // The Camp page fills whatever room there is, and an iPhone gives it more a moment after opening, not always with a resize.
  let roomH = 0, room = null; const roomer = window.ResizeObserver && !stage ? new ResizeObserver(()=>{ if(wide && !sit && room && room.isConnected && room.clientHeight!==roomH) mount(); }) : null;
  const watchRoom = slot => { roomH = slot.clientHeight; if(roomer && room!==slot){ roomer.disconnect(); room = slot; roomer.observe(slot); } };
  // Drawing the camp is most of the work of opening the app, so then the page shows first and the camp follows a moment later. Whatever needs the camp before that draws it at once.
  let opening = true, due = false; setTimeout(()=>{ opening = false; }, 0);
  const drawNow = () => { if(due){ due = false; paint(); } }, withCamp = f => (...a) => { drawNow(); return f(...a); };
  function mount(){ if(!opening) return due ? drawNow() : paint(); due = true; requestAnimationFrame(()=>setTimeout(drawNow, 0)); setTimeout(drawNow, 300); }   // no picture comes round while the app is hidden, hence the second one
  function paint(){
    const slot = sit ? sit.el : $('#campslot'); if(!slot) return; wide = !sit && slot.classList.contains('wide'); low = !sit && !wide; if(cv.parentNode!==slot) slot.prepend(cv);
    const z = zoom = sit ? sit.zoom(slot.clientWidth, slot.clientHeight) : wide ? campZoom(slot.clientHeight) : Z, all = Math.ceil(slot.clientHeight/z), M = sit ? null : wide ? campWide(all, z) : campLow(all); BN = low ? 40 : 72; AT = M ? M.at : NEAR;
    if(sit){ H = 158+Math.round(sit.below(slot.clientWidth, slot.clientHeight)/z); up = Math.max(0, all-H); } else { up = M.up; H = all-up; }
    const w = Math.max(120, Math.ceil(slot.clientWidth/z)), size = w+'|'+(H+up)+'|'+up+'|'+z; if(cv.dataset.size!==size){ cv.dataset.size = size; W = w; cv.width = W; cv.height = H+up; cv.style.width = W*z+'px'; cv.style.height = (H+up)*z+'px'; bgKey = ''; drift = []; litKey = ''; }
    const d = R.days[viewDate]; ratio = Math.max(sit ? .4 : 0, d ? Math.min(1,d.ratio) : 0);
    roads = wide ? campRoads(W, AT) : null; paintBackdrop(); loadBoss(); placeTag(); signs = (sit || low ? [] : campSigns()).map(id=>{ if(id==='chest') return { id, x:-99, y:0 }; if(id==='town') return land && { id, x:Math.round(W*.46), y:HOR-15 }; const q = things.find(x=>x.id===id); return q && { id, x:q.x+(id==='garden' ? 12 : id==='tent' ? -6 : id==='map' ? -2 : 0), y:Math.max(22, q.top-12) }; }).filter(Boolean);
    if(wide){ campNames(W, zoom, up, AT); watchRoom(slot); } seen = true; seenR = null; draw(performance.now()); morning(); start();
  }
  // light(): real light on or off, for the tests that compare the two. photo(): a still of the camp for the Decorate screen.
  function photo(c){ if(!W) return; seenR = null; draw(performance.now()); c.width = W; c.height = H+up; c.getContext('2d').drawImage(cv,0,0); }
  function cheer(big){ if(STILL.matches || !W) return; hopAt = wokeAt = flareAt = performance.now(); hopKind = ''; hopBig = big ? 1.6 : 1; parts = parts.filter(p=>!p.heart); const many = big ? 7 : 3; if(pet) for(let i=0;i<many;i++) parts.push({ heart:true, x:ax('pet')-4+(i-(many-1)/2)*(big ? 7 : 11), y:ay('pet')-42+Math.random()*6, vx:(i-1)*3, vy:-13-Math.random()*6, life:1.2+Math.random()*.4, c:'#ff6b78' }); }
  // Your quest lands: the boss flashes and shakes, and the damage floats up. A kept vow makes it a critical hit.
  function hit(n, crit){ const at = pointOf('boss'); if(!at || !W) return; hitAt = performance.now(); hitLen = crit ? 900 : 520; Fx.burst(at.x, at.y, crit ? ['#fff6b0','#f2cd78','#ff7a5c'] : ['#ff7a5c','#ffe9a0','#e5452e'], crit ? 40 : 14, crit ? 340 : 200); damage(at, n, crit ? 'crit' : ''); }
  const SHOT = 560;
  // The companion joins in a moment later with its own attack.
  function strike(kind, n){
    if(!W || !cv.isConnected) return; const wait = STILL.matches ? 0 : 420, fly = STILL.matches ? 0 : SHOT; if(fly) shots.push({ kind, at:performance.now()+wait });
    setTimeout(()=>{ const at = onScene() && pointOf('boss'); if(!at) return; hitAt = performance.now(); hitLen = 520; const [c1,c2] = ALLY_SHOT[kind]; Fx.burst(at.x, at.y, [c1,c2], 12, 180); damage({ x:at.x-26, y:at.y+6 }, n, 'ally', c1); }, wait+fly); }
  function damage(at, n, cls, col){
    if(at.y>20){ const el = document.createElement('div'); el.className = 'floatxp dmg num '+cls; if(col) el.style.color = col; el.setAttribute('aria-hidden','true'); el.textContent = (cls==='crit' ? 'Critical! −' : '−')+fmt(n); el.style.left = at.x+'px'; el.style.top = (at.y-10)+'px'; document.body.appendChild(el); setTimeout(()=>el.remove(), 1200); } }
  // The first look of the day, until noon: it stretches.
  function morning(){ const h = new Date().getHours(); if(sit || STILL.matches || !pet || h<BEDTIME.to || h>=12 || state.look.woke===R.today) return; state.look.woke = R.today; storeQuietly(); hopKind = 'stretch'; hopBig = 1; hopAt = performance.now()+900; }
  const eggX = () => ax('egg');
  // What a tap landed on: the nearest thing you can use, within a finger's width. Decorations never count, so they can't get in the way.
  function whatAt(e){
    const r = cv.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*W, y = (e.clientY-r.top)/r.height*(H+up)-up, box = (x0,y0,x1,y1) => Math.max(x0-x, x-x1, y0-y, y-y1, 0), L = signs.map(q=>[q.id, box(q.x-5,q.y-1,q.x+5,q.y+10)]);
    if(!R.egg.hatched) L.push(['egg', box(eggX()-9, ay('egg')-16, eggX()+9, ay('egg'))]); if(pet) L.push(['pet', box(ax('pet')-15, ay('pet')-40, ax('pet')+15, ay('pet'))]); if(you) L.push(['you', box(ax('you')-13, ay('you')-46, ax('you')+13, ay('you'))]); L.push(['fire', box(ax('fire')-12, ay('fire')-24, ax('fire')+12, ay('fire'))]);
    PILE.slice(0,chestN()).forEach(([dx,dy])=>L.push(['chest', box(ax('chest')+dx-10, ay('chest')+dy-15, ax('chest')+dx+10, ay('chest')+dy)]));
    for(const q of things) L.push([q.id, q.B.px.reduce((m,[a,b])=>Math.min(m, Math.max(Math.abs(q.x+a-x), Math.abs(q.y+b-y))), 99)]); if(boss) L.push(['boss', box(bossX()-28, bossTop(), bossX()+28, HOR)]);
    if(land && townLv(campAt())) L.push(['town', box(W*.24, HOR-13, W*.81, HOR+4)+4]);   // whatever stands in front of the houses comes first
    const best = L.reduce((a,b)=>b[1]<a[1] ? b : a, ['',99]); return best[1]<=9 ? best[0] : y<HOR-26 ? 'sky' : ''; }
  // It answers: buildings stretch and shine, the boss and your companion hop, the egg rocks.
  function poke(id){
    const now = performance.now(), q = things.find(x=>x.id===id); if(id==='pet'){ hopAt = wokeAt = now; hopKind = ''; hopBig = 1; } if(id==='egg') eggAt = now; if(id==='you') youAt = now; if(id==='chest') chestAt = now; if(id==='boss') bossAt = now; if(!q) return;
    const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = W; c.height = H; if(id==='tent' && q.B.flag){ k.fillStyle = css(shade([88,56,34])); k.fillRect(q.x+q.B.flag[0], q.y+q.B.flag[1], 1, 7); } stamp(q.B, q.x, q.y, k, undefined, .28); poked = { id, c, at:now, top:Math.max(4, q.top-8), foot:q.y+1 }; }
  function pointOf(id){ if(!cv.isConnected) return null; const r = cv.getBoundingClientRect(), [x,y] = AT[id]; return { x:r.left+r.width*(id==='garden' ? wide ? x+.08 : .06 : x), y:r.top+r.height*(y+up-(id==='boss' ? low ? 18 : 30 : 12))/(H+up) }; }
  // where the fire is on screen, so sparks from a finished quest can fly into it
  function firePoint(){ if(!cv.isConnected) return null; const r = cv.getBoundingClientRect(); return r.bottom>40 && r.top<window.innerHeight ? { x:r.left+r.width*AT.fire[0], y:r.top+r.height*(AT.fire[1]+up-8)/(H+up) } : null; }
  // The land of one hour of a past day, for the film of a month: the sky alone, and the hills with whatever reaches up into it. In three steps of about the same length, so the film can paint ahead while it plays. lands: the painted ones so far, which many days share.
  const landKey = q => [q.place, q.theme, q.h, townLv(q.place, q.day)].join('|'), sheetOf = h => { const c = document.createElement('canvas'); c.width = W; c.height = h; return c; };
  function landStep(q, lands, n){
    past = q; W = q.W; const key = landKey(q), L = lands[key] = lands[key] || { steps:0 }, tall = q.up; if(L.steps!==n) return; L.steps++; const back = Scenery.keep(), none = sheetOf(1).getContext('2d'); land = !q.theme && LANDS[q.place] || null; const cave = land && land.inside;
    if(n===0){ L.near = sheetOf(H); L.floor = sheetOf(H); up = 0; L.E = paintLand(L.floor.getContext('2d'), L.near.getContext('2d'), W, q.place, q.theme, q.h, q.month, q.day, none); L.clouds = Scenery.keep(); L.season = season;
      L.stars = []; const rnd = seeded('stars'); for(let n=0;n<(W*(tall+66))/260;n++){ const p = [Math.floor(rnd()*W), Math.floor(rnd()*(tall+66))-tall, rnd()*6.28, rnd()<.12]; if(p[1]<0 || p[1]<Scenery.skyline(p[0])+HOR-61) L.stars.push(p); }
      const f = L.floor.getContext('2d'); if(cave) for(let x=0;x<W;x++) f.clearRect(x,0,1,Math.max(1, Math.round(4+Math.sin(x*.13)*1.7+Math.sin(x*.37+1)*1.4+Math.sin(x*.05+2)*1.6))); }   // an uneven edge, so the stalactites grow out of rock
    if(n===1){ const E = L.E, low = cave ? [58,55,97] : E.top, high = mix(low, [4,5,16], cave ? .86 : .5), C = Array.from({ length:8 }, (_,i)=>mix(low, high, i/7)), rosy = mix(mix(E.top,E.bot,.52),[206,78,124],E.low*.42), end = mix(E.bot,[255,190,104],E.low*.45), D = Array.from({ length:15 }, (_,n)=>{ const v = n/14; return v<.6 ? mix(E.top,rosy,v/.6) : mix(rosy,end,(v-.6)/.4); });
      L.sky = Light.pic(W, tall+HOR+4, (x, y)=>{ const v = (tall-1-y)/Math.max(tall,150); return [...(y<tall || cave ? C[Scenery.step(cave ? v*1.1+.08+Math.sin(x*.05+Math.sin(y*.045)*2.4)*.05+Math.sin(y*.13+Math.sin(x*.03)*3)*.05 : v, 8, x, y, .8)] : D[Scenery.step((y-tall)/(HOR+4), 15, x, y, .8)]), 1]; }); }
    if(n===2){   // Crowns and towers that reach above the picture: the land is painted once more for them.
      L.far = sheetOf(tall+H); up = 0; const t = L.far.getContext('2d'), cut = [L.floor, L.near].some(c=>{ const A = c.getContext('2d').getImageData(0,0,W,1).data; for(let i=3;i<A.length;i+=4) if(A[i]>200) return true; }); if(tall && cut && !cave){ t.save(); t.beginPath(); t.rect(0,0,W,tall); t.clip(); t.translate(0,tall); paintLand(t, t, W, q.place, q.theme, q.h, q.month, q.day, none); t.restore(); } t.drawImage(L.floor,0,tall); delete L.floor; }
    back(); }
  // The camp of that hour, in layers: its land, the ground with everything on it, and the same in firelight.
  function still(q, lands, wantLit){
    for(let n=0;n<3;n++) landStep(q, lands, n); past = q; W = q.W; up = q.up; ratio = .8; const back = Scenery.keep(), L = lands[landKey(q)];
    dark = L.E.dark; season = L.season; light = L.E; land = !q.theme && LANDS[q.place] || null; things = []; owner = new Int16Array(W*H); turned = new Int8Array(W*H); feet = []; litMemo = {}; bgData = null; bg.width = W; bg.height = H; const b = bg.getContext('2d'); b.drawImage(L.near,0,0); furnish(b, q);
    const copy = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c,0,0); return o; }, near = copy(bg); let warm = null; if(wantLit){ you = q.you; pet = q.pet; litPics = oldPics = []; warm = paintLit(2); }
    const out = { sky:L.sky, far:L.far, near, warm, E:L.E, dark, season, stars:L.stars, clouds:L.clouds, flags:pole, stack, pit:copy(pitCv), pot:copy(potCv), torch:pit.back.torch, hi:pit.hi, land }; back(); return out; }
  // The lights that fall on a creature whose picture starts at x0, y0, and the flames, one step further. q: the day; heat: 0 to 1, how much was done.
  const lightsAt = (x0, y0, near, reach, s, q) => { past = q; W = q.W; dark = .9; ratio = .8; fireLv = 2; return [{ x:fireX(2)-x0, y:ay('fire')-fireH(2)-y0, z:near, r:reach, c:FIRELIGHT, s:s*power()*SWELL[2], cast:true }]; };
  const flames = (q, heat01) => { past = q; ratio = heat01; stepFire(); paintFire(); return fireCv; };
  // on: SITTING (48-sit), or nothing to go back to its place on the Quests page.
  function sitBy(on){ sit = on || null; drift = []; parts = []; poked = null; bgKey = ''; if(!sit){ cv.remove(); up = 0; H = 158; AT = NEAR; } paint(); }
  if(stage) return { still, landStep, landKey, lightsAt, flames, AT:NEAR, NIGHT, BN, H, HOR, FW, FH };
  return { sitBy, SIGN, SIGNC, resting:()=>dozing, mount, view:picture, light:on=>{ unlit = !on; bgKey = ''; }, ...Object.fromEntries(Object.entries({ cheer, hit, strike, whatAt, poke, photo, firePoint, pointOf, drop }).map(([k,f])=>[k, withCamp(f)])) };
};
const Camp = makeCamp();
