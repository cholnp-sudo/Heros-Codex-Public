/* ============ The hearth: a crackling fire and a quiet piano on the Quests page ============ */
// Everything is made in code, like the other sounds: no recordings, so nothing to license or download, and it works offline.
// It plays only while the Quests page is on screen, and only with sound on in Settings (it has a switch of its own there). A phone allows sound after the first tap, so it starts then.
// The fire is worked out once as FIRE_S seconds that loop without a seam. The piano is our own and never plays the same thing twice: it wanders from chord to chord, a few notes at a time, with long rests where only the fire is left. After dark it plays slower and lower.
const FIRE_S = 14, HEARTH_VOL = .8;
const hearthOn = () => soundOn() && state.settings.hearth !== false;
const Hearth = (()=>{
  // Low roar, soft hiss, and crackles: tiny bursts of noise, many small ones and now and then a loud snap with a few sparks after it.
  function fireBuffer(ctx){
    const sr = 22050, n = Math.floor(sr*FIRE_S), over = sr, L = new Float32Array(n+over), rnd = Math.random; let low = 0, mid = 0, hiss = 0, was = 0;
    for(let i=0;i<L.length;i++){ const w = rnd()*2-1, t = i/sr, sway = .75+.17*Math.sin(t*.9)+.08*Math.sin(t*2.3+1); low += (w-low)*.018; mid += (w-mid)*.09; hiss = .72*(hiss+w-was); was = w; L[i] = (low*1.5+(mid-low)*.16)*sway+hiss*.0045; }
    const pop = (at, loud, len, tone) => { const s = Math.floor(at*sr), m = Math.floor(len*sr); let f = 0; for(let i=0;i<m && s+i<L.length;i++){ f += ((rnd()*2-1)-f)*tone; L[s+i] += f*loud*Math.exp(-i/m*6)*Math.min(1,i/6); } };
    for(let t=0;t<FIRE_S+1;t+=.03+rnd()*rnd()*.42) pop(t, .05+rnd()*rnd()*.2, .004+rnd()*.014, .35+rnd()*.5);
    for(let t=1+rnd()*2;t<FIRE_S;t+=1.6+rnd()*3){ pop(t, .42+rnd()*.25, .02+rnd()*.035, .3+rnd()*.3); for(let i=0;i<2+rnd()*5;i++) pop(t+.03+rnd()*.3, .08+rnd()*.13, .006, .6); }
    const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); for(let i=0;i<n;i++) d[i] = i<over ? L[i]*Math.sqrt(i/over)+L[n+i]*Math.sqrt(1-i/over) : L[i];   // the end melts into the beginning
    return b; }
  // Each chord: the low notes of the left hand, the notes the right hand may choose from, and where the piano may wander next.
  const CHORDS = [
    { low:[38,45,52], high:[66,69,73,74,76,81], to:[1,2,4] },   // home
    { low:[35,42,49], high:[62,66,69,73,74,78], to:[2,3,5] },
    { low:[31,43,50], high:[66,69,71,73,74,78], to:[0,3,4] },
    { low:[40,47,54], high:[62,66,67,71,74,78], to:[2,4,5] },
    { low:[33,45,52], high:[62,64,69,71,76,78], to:[0,1,2] },
    { low:[42,49,57], high:[64,68,69,73,76,80], to:[1,2] } ], NOTE_S = 6, hz = m => 440*2**((m-69)/12), between = (a, b) => a+Math.random()*(b-a), any = L => L[Math.floor(Math.random()*L.length)];
  // One piano note, worked out once and kept: overtones a little sharp, as on real strings, each fading at its own pace, and the soft knock of the hammer.
  const strings = {};
  function note(ctx, m){
    if(strings[m]) return strings[m]; const sr = 24000, n = Math.round(sr*(m>74 ? 3.4 : NOTE_S)), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), f = hz(m), slow = 2**((60-m)/22);
    for(let k=1;k<=9;k++){ const fk = f*k*Math.sqrt(1+.0004*k*k); if(fk>6500) break; const g = .5*Math.exp(-(k-1)*(.62+(m-40)*.008))*(k===2?1.25:1);
      for(const [off, part] of [[-.35,.5],[.35,.5]]){ const w = 2*Math.PI*(fk+off*(k>1?1.3:1)*.6)/sr, c = 2*Math.cos(w); let y1 = -Math.sin(w), y2 = -Math.sin(2*w), e1 = 1, e2 = 1; const q1 = Math.exp(-1/(sr*.5*slow/Math.sqrt(k))), q2 = Math.exp(-1/(sr*2.1*slow/k));   // a quick fade, then a long one
        for(let i=0;i<n;i++){ const y = c*y1-y2; y2 = y1; y1 = y; e1 *= q1; e2 *= q2; d[i] += y*g*part*(.55*e1+.45*e2); } } }
    let knock = 0; for(let i=0;i<sr*.05;i++){ knock += ((Math.random()*2-1)-knock)*.07; d[i] += knock*.16*Math.exp(-i/(sr*.011)); }
    for(let i=0;i<120;i++) d[i] *= i/120; for(let i=0;i<sr;i++) d[n-1-i] *= i/sr; return strings[m] = b; }
  function play(ctx, out, t, m, loud){ const s = ctx.createBufferSource(), v = ctx.createGain(), soft = ctx.createBiquadFilter(); s.buffer = note(ctx, m); soft.type = 'lowpass'; soft.frequency.value = 900+loud*9000; v.gain.value = loud; let to = v; if(ctx.createStereoPanner){ to = ctx.createStereoPanner(); to.pan.value = Math.max(-.45, Math.min(.45, (m-62)/50)); v.connect(to); } s.connect(soft).connect(v); to.connect(out); s.start(t); }
  let bed = null, live = null, timer = 0, touched = false, bar = 0, at = 0, hall = null;
  // The next few notes, and how many seconds until the ones after them. Every fourth time the piano only leaves one low note behind and lets the fire speak.
  function phrase(ctx, out, t, hour = new Date().getHours(), live){   // live: the notes are worked out one at a time, so the screen never stutters
    let asked = 0;
    const night = hour<7 || hour>=20, C = CHORDS[at], down = night ? 12 : 0, pace = night ? 1.3 : 1, hit = (when, m, loud) => { const go = ()=>play(ctx, out, t+when*pace, m, loud*between(.85,1.1)); live ? setTimeout(go, 60*asked++) : go(); }, pick = [...C.high].sort(()=>Math.random()-.5), low = m => m-(m-down>76 ? down : down && m>73 ? 12 : 0);
    const quiet = bar%4===3, kind = quiet ? 'rest' : bar===0 ? 'open' : any(['open','open','run','pair','high']); bar++; at = any(C.to); let end = 0;
    if(kind==='rest'){ hit(0, C.low[0], .16); hit(.9, C.low[1], .1); return between(8,11)*pace; }
    // left hand: rolled slowly, one note after the other
    C.low.slice(0, kind==='high' ? 1 : 3).forEach((m,i)=>hit(i*between(.32,.5), m, .2-.03*i));
    if(kind==='open'){ const two = pick.slice(0,2).sort((a,b)=>a-b); hit(1.5, low(two[0]), .2); hit(2.1, low(two[1]), .23); end = 2.1; if(Math.random()<.6){ hit(4.1, low(pick[2]), .17); end = 4.1; } }
    if(kind==='run'){ const up = [...C.high].slice(0, 3+Math.floor(Math.random()*3)); if(Math.random()<.35) up.reverse(); let w = 1.6; up.forEach((m,i)=>{ hit(w, low(m), .12+.03*i); end = w; w += i===up.length-2 ? .34 : between(.15,.21); }); hit(end+2.2, low(pick[0]), .14); end += 2.2; }   // a quick ripple that comes to rest
    if(kind==='pair') for(const [w,l] of [[1.4,.21],[3.6,.14]]){ hit(w, low(pick[0]), l); hit(w+.42, low(pick[1]), l*.9); end = w+.42; }   // two notes, then the same two from further away
    if(kind==='high'){ const top = Math.max(...C.high)+(night ? 0 : 12); hit(1.2, top, .1); hit(1.75, top-5>84 ? top-12 : pick[0], .09); hit(3.2, low(pick[1]), .16); end = 3.2; }
    return (end+between(3,5.5))*pace; }
  // The echo of a wide valley: noise that dies away over three seconds, a little different on each side.
  function valley(ctx){ if(hall) return hall; const sr = ctx.sampleRate, n = Math.floor(sr*3.2), b = ctx.createBuffer(2, n, sr); for(let c=0;c<2;c++){ const d = b.getChannelData(c); let f = 0; for(let i=0;i<n;i++){ const q = i/n; f += ((Math.random()*2-1)-f)*(.5-.42*q); d[i] = f*Math.exp(-q*5.2)*Math.min(1,i/(sr*.03)); } } return hall = b; }
  // Fire and piano meet here. The piano also goes out into the valley and comes back softly.
  function room(ctx, vol){
    const main = ctx.createGain(), tune = ctx.createGain(), far = ctx.createConvolver(), back = ctx.createGain(), fire = ctx.createGain(), src = ctx.createBufferSource(); main.gain.setValueAtTime(0, ctx.currentTime); main.gain.linearRampToValueAtTime(vol, ctx.currentTime+2);
    tune.gain.value = 1.9; fire.gain.value = .55; far.buffer = valley(ctx); back.gain.value = .55; tune.connect(main); tune.connect(far); far.connect(back); back.connect(main); bed = bed || fireBuffer(ctx); src.buffer = bed; src.loop = true; src.connect(fire); fire.connect(main); src.start(ctx.currentTime, Math.random()*FIRE_S); main.connect(ctx.destination); return { main, tune, src }; }
  function start(){
    const ctx = soundRoom(); if(!ctx) return; live = room(ctx, HEARTH_VOL); const mine = live; let next = ctx.currentTime+2.5;
    const ahead = () => { if(live!==mine) return; if(ctx.currentTime>next-1.8){ next = Math.max(next, ctx.currentTime+.8); next += phrase(ctx, mine.tune, next, undefined, true); } timer = setTimeout(ahead, 700); }; ahead(); }
  function stop(fast){ if(!live) return; const { main, src } = live, ctx = main.context, t = ctx.currentTime, len = fast ? .05 : .9; live = null; clearTimeout(timer); main.gain.cancelScheduledValues(t); main.gain.setValueAtTime(main.gain.value, t); main.gain.linearRampToValueAtTime(0, t+len); src.stop(t+len+.05); setTimeout(()=>main.disconnect(), (len+.2)*1000); }
  // Called on every redraw and tap: starts or stops when that is what should happen, and otherwise does nothing.
  function sync(){ const want = touched && view==='today' && document.visibilityState==='visible' && hearthOn(); try{ if(want && !live) start(); else if(!want && live) stop(document.visibilityState!=='visible'); else if(live && audio.state!=='running') audio.resume(); }catch(e){} }
  document.addEventListener('click', ()=>{ touched = true; setTimeout(sync, 0); }); document.addEventListener('visibilitychange', sync);
  return { sync, playing:()=>!!live, room, phrase };
})();
