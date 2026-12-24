/* ============ The hearth: a crackling fire and a quiet tune on the Quests page ============ */
// Everything is made in code, like the other sounds: no recordings, so nothing to license or download, and it works offline.
// It plays only while the Quests page is on screen, and only with sound on in Settings (it has a switch of its own there). A phone allows sound after the first tap, so it starts then.
// The fire is worked out once as FIRE_S seconds that loop without a seam. The tune is made up as it goes: a slow low chord every BAR seconds with a few plucked notes, and room to breathe in between.
const FIRE_S = 14, BAR = 7.2, HEARTH_VOL = .8;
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
  const CHORDS = [[38,45,54],[35,42,50],[43,50,59],[45,52,57]], NOTES = [62,64,66,69,71,74,76,78], hz = m => 440*2**((m-69)/12);
  let bed = null, live = null, timer = 0, touched = false, bar = 0, step = 4;
  function chord(ctx, out, t, c){ for(const [i,m] of c.entries()) for(const cents of [-4,4]){ const o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = cents; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(i ? .016 : .024, t+2.6); v.gain.linearRampToValueAtTime(0, t+BAR+1.6); o.connect(v).connect(out); o.start(t); o.stop(t+BAR+1.7); } }
  function pluck(ctx, out, t, m, loud){ for(const [k,g,len] of [[1,1,2.6],[2,.28,1.1],[3,.08,.5]]){ const o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'sine'; o.frequency.value = hz(m)*k; v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(loud*g, t+.012); v.gain.exponentialRampToValueAtTime(.0001, t+len); o.connect(v).connect(out); o.start(t); o.stop(t+len+.05); } }
  // One bar: a chord, and three to five notes that wander to a neighbour in the scale. Every fourth bar has no notes.
  function phrase(ctx, out, t){ chord(ctx, out, t, CHORDS[bar%4]); if(bar%4<3){ const n = 3+Math.floor(Math.random()*3); let at = t+.5; for(let i=0;i<n;i++){ step = Math.max(0, Math.min(NOTES.length-1, step+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)])); pluck(ctx, out, at, NOTES[step], .042+Math.random()*.02); at += BAR/8*(1+Math.floor(Math.random()*2)); } } bar++; }
  // Fire and tune meet here. The tune passes through a soft echo.
  function room(ctx, vol){
    const main = ctx.createGain(), tune = ctx.createGain(), soft = ctx.createBiquadFilter(), echo = ctx.createDelay(1), back = ctx.createGain(), src = ctx.createBufferSource(); main.gain.setValueAtTime(0, ctx.currentTime); main.gain.linearRampToValueAtTime(vol, ctx.currentTime+2);
    soft.type = 'lowpass'; soft.frequency.value = 1900; echo.delayTime.value = .46; back.gain.value = .34; tune.connect(soft); soft.connect(main); soft.connect(echo); echo.connect(back); back.connect(echo); back.connect(main); bed = bed || fireBuffer(ctx); src.buffer = bed; src.loop = true; src.connect(main); src.start(ctx.currentTime, Math.random()*FIRE_S); main.connect(ctx.destination); return { main, tune, src }; }
  function start(){
    const ctx = soundRoom(); if(!ctx) return; live = room(ctx, HEARTH_VOL); const mine = live; let next = ctx.currentTime+1.5;
    const ahead = () => { if(live!==mine) return; if(ctx.currentTime>next-1){ next = Math.max(next, ctx.currentTime+.1); phrase(ctx, mine.tune, next); next += BAR; } timer = setTimeout(ahead, 700); }; ahead(); }
  function stop(fast){ if(!live) return; const { main, src } = live, ctx = main.context, t = ctx.currentTime, len = fast ? .05 : .9; live = null; clearTimeout(timer); main.gain.cancelScheduledValues(t); main.gain.setValueAtTime(main.gain.value, t); main.gain.linearRampToValueAtTime(0, t+len); src.stop(t+len+.05); setTimeout(()=>main.disconnect(), (len+.2)*1000); }
  // Called on every redraw and tap: starts or stops when that is what should happen, and otherwise does nothing.
  function sync(){ const want = touched && view==='today' && document.visibilityState==='visible' && hearthOn(); try{ if(want && !live) start(); else if(!want && live) stop(document.visibilityState!=='visible'); else if(live && audio.state!=='running') audio.resume(); }catch(e){} }
  document.addEventListener('click', ()=>{ touched = true; setTimeout(sync, 0); }); document.addEventListener('visibilitychange', sync);
  return { sync, playing:()=>!!live, room, phrase };
})();
