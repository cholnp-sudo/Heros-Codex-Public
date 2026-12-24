/* ============ The hearth: a crackling fire and a quiet piano on the Quests page ============ */
// Everything is made in code, like the other sounds: no recordings, so nothing to license or download, and it works offline.
// It plays only while the Quests page is on screen, and only with sound on in Settings (it has a switch of its own there). A phone allows sound after the first tap, so it starts then.
// The fire is worked out once as FIRE_S seconds that loop without a seam. The piano is our own piece: 32 bars, about three minutes, written so that the last bar leads into the first. It goes round without an end, a little different each time. After dark it plays slower and lower.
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
  // The piece. Each bar: the chord for the left hand, then the tune as [eighth, note]. Every eighth bar leans on A, which wants to go home to D: that is what carries one part into the next and the end into the beginning.
  const PARTS = {
    A:[ [[38,45,54],[[2,69],[3,73],[4,76],[6,74]]], [[35,42,50],[[1,73],[3,69],[6,66]]], [[31,43,50],[[2,71],[3,74],[4,78],[6,76]]], [[33,45,52],[[1,74],[4,73],[6,69],[7,71]]],
        [[38,45,54],[[2,69],[3,73],[4,76],[5,81]]], [[42,49,57],[[1,80],[3,76],[6,73]]], [[31,43,50],[[1,74],[3,71],[5,69],[6,66]]], [[33,45,50],[[2,67],[4,69],[6,71],[7,73]]] ],
    B:[ [[40,47,55],[[0,74],[3,71],[4,66],[6,67]]], [[33,45,52],[[1,69],[3,73],[6,76]]], [[42,49,57],[[0,76],[2,73],[5,69]]], [[35,42,50],[[1,73],[3,74],[4,78],[7,76]]],
        [[31,43,50],[[1,74],[4,71],[6,69]]], [[42,50,57],[[1,66],[3,69],[5,74]]], [[40,47,55],[[0,78],[2,76],[4,71],[6,74]]], [[33,45,50],[[2,74],[4,71],[6,69],[7,66]]] ],
    C:[ [[34,41,50],[[1,69],[3,72],[4,74],[6,77]]], [[36,43,52],[[1,76],[3,74],[6,67]]], [[38,45,54],[[1,69],[2,73],[3,76],[4,81]]], [[35,42,50],[[2,78],[5,73]]],
        [[31,43,50],[[1,71],[3,74],[6,78]]], [[40,47,55],[[1,76],[3,71],[5,67]]], [[31,43,58],[[1,70],[3,74],[5,76]]], [[33,45,50],[[1,74],[4,73],[6,69],[7,71]]] ] }, SONG = [...PARTS.A, ...PARTS.B, ...PARTS.A, ...PARTS.C], BAR_S = 5.6;
  const NOTE_S = 6, hz = m => 440*2**((m-69)/12), between = (a, b) => a+Math.random()*(b-a);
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
  let bed = null, live = null, timer = 0, touched = false, bar = 0, hall = null;
  // A held chord under the piano, like strings far away. It swells slowly and is still fading when the next one is already there, so the music never falls silent.
  function hold(ctx, out, t, notes, len){
    const v = ctx.createGain(), soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 620; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.034, t+len*.45); v.gain.setValueAtTime(.034, t+len*.8); v.gain.linearRampToValueAtTime(0, t+len*1.5); soft.connect(v).connect(out);
    notes.forEach((m,i)=>{ for(const off of [-1.6,1.6]){ const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m+(m<45 ? 12 : 0)); o.detune.value = off*(2+i); o.connect(soft); o.start(t); o.stop(t+len*1.5+.05); } }); }
  // One bar, and how many seconds until the next.
  function phrase(ctx, out, t, hour = new Date().getHours(), live){   // live: the notes are worked out one at a time, so the screen never stutters
    let asked = 0; const night = hour<7 || hour>=20, len = BAR_S*(night ? 1.25 : 1), n = bar%SONG.length, [low, tune] = SONG[n], again = bar>=SONG.length || n>=16; bar++;
    const hit = (eighth, m, loud) => { const when = Math.max(0, eighth*len/8+between(-.03,.03)), go = ()=>play(ctx, out, t+when, m, loud*between(.86,1.1)); live ? setTimeout(go, 60*asked++) : go(); };
    hold(ctx, out, t, low, len);
    // left hand: up through the chord and back, so something is always moving
    const roll = n%4===3 ? [0,1,2,1,2] : n%2 ? [0,1,2,2] : [0,1,2,1]; roll.forEach((c,i)=>hit([0,1,2.5,4.5,6.5][i], low[c], [.2,.13,.13,.1,.09][i]));
    // right hand. Once the piece has come round, a note may answer from further up, or be left out. The last notes of a bar always sound: they lead on.
    tune.forEach(([e,m],i)=>{ const last = i===tune.length-1; if(again && !last && i && Math.random()<.16) return; hit(e, m-(night ? 12 : 0), last ? .19 : .17+.02*Math.min(i,3)); if(again && last && e<7 && Math.random()<.3) hit(e+.75, m+(night ? 0 : 12), .07); });
    return len; }
  // The echo of a wide valley: noise that dies away over three seconds, a little different on each side.
  function valley(ctx){ if(hall) return hall; const sr = ctx.sampleRate, n = Math.floor(sr*3.2), b = ctx.createBuffer(2, n, sr); for(let c=0;c<2;c++){ const d = b.getChannelData(c); let f = 0; for(let i=0;i<n;i++){ const q = i/n; f += ((Math.random()*2-1)-f)*(.5-.42*q); d[i] = f*Math.exp(-q*5.2)*Math.min(1,i/(sr*.03)); } } return hall = b; }
  // Fire and piano meet here. The piano also goes out into the valley and comes back softly.
  function room(ctx, vol){
    const main = ctx.createGain(), tune = ctx.createGain(), far = ctx.createConvolver(), back = ctx.createGain(), fire = ctx.createGain(), src = ctx.createBufferSource(); main.gain.setValueAtTime(0, ctx.currentTime); main.gain.linearRampToValueAtTime(vol, ctx.currentTime+2);
    tune.gain.value = 1.9; fire.gain.value = .55; far.buffer = valley(ctx); back.gain.value = .55; tune.connect(main); tune.connect(far); far.connect(back); back.connect(main); bed = bed || fireBuffer(ctx); src.buffer = bed; src.loop = true; src.connect(fire); fire.connect(main); src.start(ctx.currentTime, Math.random()*FIRE_S); main.connect(ctx.destination); return { main, tune, src, fire }; }
  function start(){
    const ctx = soundRoom(); if(!ctx) return; live = room(ctx, HEARTH_VOL); bar = [0,8,24][Math.floor(Math.random()*3)]; const mine = live; let next = ctx.currentTime+2.5;
    const ahead = () => { if(live!==mine) return; if(ctx.currentTime>next-1.8){ next = Math.max(next, ctx.currentTime+.8); next += phrase(ctx, mine.tune, next, undefined, true); } timer = setTimeout(ahead, 700); }; ahead(); }
  function stop(fast){ if(!live) return; const { main, src } = live, ctx = main.context, t = ctx.currentTime, len = fast ? .05 : 2.4; live = null; clearTimeout(timer); main.gain.cancelScheduledValues(t); main.gain.setValueAtTime(main.gain.value, t); main.gain.linearRampToValueAtTime(0, t+len); src.stop(t+len+.05); setTimeout(()=>main.disconnect(), (len+.2)*1000); }
  // Called on every redraw and tap: starts or stops when that is what should happen, and otherwise does nothing.
  function sync(){ const want = touched && view==='today' && document.visibilityState==='visible' && hearthOn(); try{ if(want && !live) start(); else if(!want && live) stop(document.visibilityState!=='visible'); else if(live && audio.state!=='running') audio.resume(); }catch(e){} }
  document.addEventListener('click', ()=>{ touched = true; setTimeout(sync, 0); }); document.addEventListener('visibilitychange', sync);
  return { sync, playing:()=>!!live, room, phrase, bars:SONG.length, seek:n=>{ bar = n; } };
})();
