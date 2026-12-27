/* ============ The hearth: a crackling fire and a quiet piano that follow you around the app ============ */
// Everything is made in code, like the other sounds: no recordings, so nothing to license or download, and it works offline.
// It plays while the app is on screen, and only with sound on in Settings (it has a switch of its own there). One piece goes on through every page; only the room around it changes: see MOODS. A phone allows sound after the first tap, so it starts then.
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
  // How each place sounds. veil: how much of the fire's brightness gets through. tune, fire, all: how loud. war: the drums of a boss fight.
  const MOODS = { camp:{ all:1, tune:1.9, fire:.55, veil:20000, war:0 }, tent:{ all:1, tune:2.15, fire:.75, veil:480, war:0 }, fight:{ all:1, tune:1.7, fire:.2, veil:3000, war:1 }, away:{ all:.5, tune:1.9, fire:.25, veil:2500, war:0 } };
  const moodNow = () => sitting() ? 'camp' : view==='trophies' ? 'tent' : view==='boss' ? (R.boss.def && !R.boss.dead ? 'fight' : 'camp') : view==='today' ? 'camp' : 'away';
  function moodTo(L, name, s = 1.6){ if(L.mood===name) return; L.mood = name; const M = MOODS[name], t = L.main.context.currentTime, go = (p, v) => { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t+s); }; go(L.main.gain, L.vol*M.all); go(L.tune.gain, M.tune); go(L.fire.gain, M.fire); go(L.war.gain, M.war); go(L.veil.frequency, M.veil); }
  // The fight: a deep drum, and low strings that press on under the same tune. [eighth, loudness] in each bar. Both are worked out once and kept.
  const DRUMS = [[0,1],[1.5,.4],[2,.55],[4,.85],[5.5,.4],[6,.6],[7,.35]], PRESS = [0,1,2,3,4,5,6,7], kept = {};
  function made(ctx, id, len, f){ if(kept[id]) return kept[id]; const sr = 24000, n = Math.round(sr*len), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); f(d, sr, n); for(let i=0;i<400;i++) d[n-1-i] *= i/400; return kept[id] = b; }
  const drum = ctx => made(ctx, 'drum', 1.3, (d, sr) => { let p = 0, k = 0; for(let i=0;i<d.length;i++){ const t = i/sr; p += 2*Math.PI*(58+75*Math.exp(-t*28))/sr; k += ((Math.random()*2-1)-k)*.12; d[i] = Math.min(1,i/40)*(Math.sin(p)*Math.exp(-t*4.2)*.75+Math.sin(p*2.02)*Math.exp(-t*9)*.3+k*1.3*Math.exp(-t*26)); } });
  const press = (ctx, m) => made(ctx, 'low'+m, .6, (d, sr) => { const f = hz(m); for(let k=1;k<=9;k++) for(let i=0;i<d.length;i++) d[i] += Math.sin(2*Math.PI*f*k*i/sr+k)*.32/k*Math.exp(-(k-1)*.16); for(let i=0;i<d.length;i++) d[i] *= Math.min(1,i/500)*Math.exp(-i/sr*7.5); });
  const strike = (ctx, out, b, t, loud) => { const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; v.gain.value = loud; s.connect(v).connect(out); s.start(t); };
  // Every hit that falls between two moments, on the beat of the bars the piano is playing. bars: the last few that were laid out.
  let bars = [];
  function battle(ctx, out, from, to){ for(const { t, len, low } of bars){ const at = e => t+e*len/8, due = e => at(e)>=from && at(e)<to; for(const [e, loud] of DRUMS) if(due(e)) strike(ctx, out, drum(ctx), at(e), loud*.5); for(const e of PRESS) if(due(e)) strike(ctx, out, press(ctx, low[0]+(e%4===3 ? 19 : 12)), at(e), e%2 ? .13 : .2); } }
  let bed = null, live = null, timer = 0, touched = false, bar = 0; const halls = {};
  // A held chord under the piano, like strings far away. It swells slowly and is still fading when the next one is already there, so the music never falls silent.
  function hold(ctx, out, t, notes, len){
    const v = ctx.createGain(), soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 620; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.034, t+len*.45); v.gain.setValueAtTime(.034, t+len*.8); v.gain.linearRampToValueAtTime(0, t+len*1.5); soft.connect(v).connect(out);
    notes.forEach((m,i)=>{ for(const off of [-1.6,1.6]){ const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m+(m<45 ? 12 : 0)); o.detune.value = off*(2+i); o.connect(soft); o.start(t); o.stop(t+len*1.5+.05); } }); }
  // One bar, and how many seconds until the next.
  function phrase(ctx, out, t, hour = new Date().getHours(), live){   // live: the notes are worked out one at a time, so the screen never stutters
    let asked = 0; const night = hour<7 || hour>=20, len = BAR_S*(night ? 1.25 : 1), n = bar%SONG.length, [low, tune] = SONG[n], again = bar>=SONG.length || n>=16; bar++; bars = [...bars.slice(-2), { t, len, low }];
    const hit = (eighth, m, loud) => { const when = Math.max(0, eighth*len/8+between(-.03,.03)), go = ()=>play(ctx, out, t+when, m, loud*between(.86,1.1)); live ? setTimeout(go, 60*asked++) : go(); };
    hold(ctx, out, t, low, len);
    // left hand: up through the chord and back, so something is always moving
    const roll = n%4===3 ? [0,1,2,1,2] : n%2 ? [0,1,2,2] : [0,1,2,1]; roll.forEach((c,i)=>hit([0,1,2.5,4.5,6.5][i], low[c], [.2,.13,.13,.1,.09][i]));
    // right hand. Once the piece has come round, a note may answer from further up, or be left out. The last notes of a bar always sound: they lead on.
    tune.forEach(([e,m],i)=>{ const last = i===tune.length-1; if(again && !last && i && Math.random()<.16) return; hit(e, m-(night ? 12 : 0), last ? .19 : .17+.02*Math.min(i,3)); if(again && last && e<7 && Math.random()<.3) hit(e+.75, m+(night ? 0 : 12), .07); });
    return len; }
  // The echo of a wide valley: noise that dies away over three seconds, a little different on each side.
  function valley(ctx){ const sr = ctx.sampleRate; if(halls[sr]) return halls[sr]; const n = Math.floor(sr*3.2), b = ctx.createBuffer(2, n, sr); for(let c=0;c<2;c++){ const d = b.getChannelData(c); let f = 0; for(let i=0;i<n;i++){ const q = i/n; f += ((Math.random()*2-1)-f)*(.5-.42*q); d[i] = f*Math.exp(-q*5.2)*Math.min(1,i/(sr*.03)); } } return halls[sr] = b; }
  // Fire and piano meet here. The piano also goes out into the valley and comes back softly.
  function room(ctx, vol){
    const main = ctx.createGain(), tune = ctx.createGain(), far = ctx.createConvolver(), back = ctx.createGain(), fire = ctx.createGain(), src = ctx.createBufferSource(), veil = ctx.createBiquadFilter(), war = ctx.createGain(); main.gain.value = 0; main.gain.setValueAtTime(0, ctx.currentTime); main.gain.linearRampToValueAtTime(vol, ctx.currentTime+2);
    tune.gain.value = MOODS.camp.tune; fire.gain.value = MOODS.camp.fire; veil.type = 'lowpass'; veil.Q.value = -3; veil.frequency.value = MOODS.camp.veil; war.gain.value = 0; war.connect(main); far.buffer = valley(ctx); back.gain.value = .55; tune.connect(main); tune.connect(far); far.connect(back); back.connect(main); bed = bed || fireBuffer(ctx); src.buffer = bed; src.loop = true; src.connect(veil); veil.connect(fire); fire.connect(main); src.start(ctx.currentTime, Math.random()*FIRE_S); main.connect(ctx.destination); return { main, tune, src, fire, veil, war, vol, mood:'camp' }; }
  // While a fight is on, the hits of the next moment are laid out, each once.
  let drummed = 0; function drums(){ if(!live || live.mood!=='fight') return; const ctx = live.main.context, from = Math.max(drummed, ctx.currentTime+.06), to = ctx.currentTime+1.6; if(to>from){ battle(ctx, live.war, from, to); drummed = to; } }
  function start(){
    const ctx = soundRoom(); if(!ctx) return; live = room(ctx, HEARTH_VOL); moodTo(live, moodNow(), 2); bars = []; drummed = 0; bar = [0,8,24][Math.floor(Math.random()*3)]; const mine = live; let next = ctx.currentTime+2.5;
    const ahead = () => { if(live!==mine) return; if(ctx.currentTime>next-1.8){ next = Math.max(next, ctx.currentTime+.8); next += phrase(ctx, mine.tune, next, undefined, true); } drums(); timer = setTimeout(ahead, 700); }; ahead(); }
  function stop(fast){ if(!live) return; const { main, src } = live, ctx = main.context, t = ctx.currentTime, len = fast ? .05 : 2.4; live = null; clearTimeout(timer); main.gain.cancelScheduledValues(t); main.gain.setValueAtTime(main.gain.value, t); main.gain.linearRampToValueAtTime(0, t+len); src.stop(t+len+.05); setTimeout(()=>main.disconnect(), (len+.2)*1000); quietSoon(fast ? 400 : undefined); }
  // Called on every redraw and tap: starts or stops when that is what should happen, and otherwise does nothing.
  function sync(){ const want = touched && document.visibilityState==='visible' && hearthOn() && !filming(); try{ if(want && !live) start(); else if(!want && live) stop(document.visibilityState!=='visible'); else if(live){ if(audio.state!=='running') audio.resume(); moodTo(live, moodNow()); drums(); } }catch(e){} }
  document.addEventListener('click', ()=>{ touched = true; setTimeout(sync, 0); }); document.addEventListener('visibilitychange', ()=>{ sync(); if(audio && document.visibilityState!=='visible') quietSoon(400); });
  // The tune of a month (48-film-tune): a list of notes, chords and drums, played by the same piano in the same valley. string() works out one note ahead of time.
  function perform(ctx, out, S){ const main = ctx.createGain(), far = ctx.createConvolver(), back = ctx.createGain(); main.gain.value = 1.5; back.gain.value = .55; far.buffer = valley(ctx); main.connect(out); main.connect(far); far.connect(back); back.connect(out);
    for(const c of S.chords) hold(ctx, main, c.t, c.low, c.len); 
    const ways = {}, way = (f, p) => ways[f+'|'+p] = ways[f+'|'+p] || (()=>{ const soft = ctx.createBiquadFilter(), to = ctx.createStereoPanner(); soft.type = 'lowpass'; soft.frequency.value = f; to.pan.value = p; soft.connect(to).connect(main); return soft; })();   // as play() does it, but notes that sound alike share their way out, or working it out ahead takes five times as long
    for(const n of S.notes){ const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = note(ctx, n.m); v.gain.value = n.v; s.connect(v).connect(way(Math.round((900+n.v*9000)/200)*200, Math.round(Math.max(-.45, Math.min(.45, (n.m-62)/50))*10)/10)); s.start(n.t); }
    for(const d of S.drums) strike(ctx, main, drum(ctx), d.t, d.v); }
  return { sync, PARTS, perform, string:note, playing:()=>!!live, mood:()=>live ? live.mood : '', awake:()=>!!audio && audio.state==='running', room, phrase, battle, moodTo, bars:SONG.length, seek:n=>{ bar = n; } };
})();
