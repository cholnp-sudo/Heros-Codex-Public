/* ============ The tune of a month: what the needle plays on the music roll ============ */
// Written in the voice of the campfire piece (58-hearth): its chords, its key and its strings, one beat for each day and four days to a bar, so a month is eight bars long.
// A bar brings its chord and its own few notes of melody. What was done decides how much of it is heard: every hole sounds a note that belongs to the chord, the rare quests high and the everyday ones low, and the highest hole of the day carries the melody. A day without a hole keeps one soft note.
// The first and the second half of the tune are picked by the month, so nine months go by before the same two meet again. Nothing here is random: the same month always sounds the same.
// day: { on:[rows done, 0 is the lowest], gold, boss (beaten that day), friend (a new companion) }. Times are in seconds from the start of the film.
const TUNE = { beat:.8, lead:3.6, tail:5.6, voices:6, home:[38,45,54], scale:[2,4,6,7,9,11,1] };
function monthTune(p, days, rows){
  const { beat, lead } = TUNE, P = Object.values(Hearth.PARTS), nr = +p.slice(0,4)*12+ +p.slice(5), one = P[nr%3], two = P[(nr+Math.floor(nr/3))%3], nb = Math.max(1, Math.ceil(days.length/4)), bars = [...one.slice(0, Math.max(0, nb-4)), ...two.slice(8-Math.min(4, nb))];
  const S = { beat, lead, bars:nb, notes:[], chords:[], drums:[], hits:[] }, rnd = seeded('tune'+p), near = () => (rnd()-.5)*.022, put = (t, m, v, from) => S.notes.push({ t:Math.max(0, t), m, v, from });   // from: the strings a note may move to
  // before the first day: an open chord that could lead anywhere
  S.chords.push({ t:.05, low:[38,45,52], len:lead }); [[.1,38,.17],[.9,45,.12],[1.7,57,.12],[2.5,64,.11],[3.05,62,.08]].forEach(([t,m,v])=>put(t, m, v));
  const left = [[0,1,2,1],[0,2,1,2],[0,1,2,2]][nr%3];
  bars.forEach(([low, tune], b)=>{
    const t0 = lead+b*4*beat, pc = m => m%12, chord = new Set(low.map(pc)), root = pc(low[0]), sung = new Set(tune.map(x=>pc(x[1]))), rubs = (c, L) => [...L].some(x=>[1,11].includes((x-c+12)%12));
    if(![3,4].some(d=>chord.has((root+d)%12))) chord.add(TUNE.scale.includes((root+4)%12) ? (root+4)%12 : (root+3)%12);
    const pool = new Set([...chord].filter(c=>!rubs(c, sung))); for(const d of [2,9,7]){ const c = (root+d)%12; if(TUNE.scale.includes(c) && !rubs(c, chord) && !rubs(c, sung)) pool.add(c); }
    const strings = []; for(let m=55;m<=86;m++) if(pool.has(pc(m)) && !(m<60 && low.some(x=>Math.abs(x-m)<3 && x!==m))) strings.push(m);
    S.chords.push({ t:t0, low, len:4*beat });
    for(let i=0;i<4;i++){
      const n = b*4+i, D = days[n], t = t0+i*beat, bass = low[left[i]]; if(!D){ put(t+near(), bass, .12-.02*i); continue; }   // the month is over before the bar is: the left hand goes on alone
      const k = D.on.length; put(t+near()*.5, bass, k ? i ? .15 : .2 : .13); if(!k) continue;
      if(k>=3) put(t+beat/2+near(), low[(left[i]+1)%3], .09);
      const song = tune.find(x=>x[0]>>1===i), top = song ? song[1] : 0, high = strings.filter(m=>!top || m<=top-3), on = [...D.on].sort((a,z)=>a-z), at = q => high[Math.round(q/Math.max(1, rows-1)*(high.length-1))];
      const voices = []; on.forEach((q, j)=>{ const m = top && j===on.length-1 ? top : at(q), v = voices.find(x=>x.m===m); if(v) v.q.push(q); else voices.push({ m, q:[q], lead:m===top }); });
      while(voices.length>TUNE.voices){ const j = 1+(voices.length*7+n)%(voices.length-2); voices[j-1].q.push(...voices[j].q); voices.splice(j, 1); }   // more than two hands can play: some holes share a string
      // up to four steps in a day. The melody has its own, the others run up, down or both ways around it.
      const own = song ? song[0]&1 ? 2 : 0 : -1, rest = voices.filter(x=>!x.lead), way = Math.floor(rnd()*3); if(way===1) rest.reverse(); if(way===2) rest.sort((a,z)=>(a.m%5)-(z.m%5)||a.m-z.m);
      const steps = [0,2,1,3].filter(s=>s!==own).slice(0, Math.max(1, rest.length)).sort((a,z)=>a-z);
      voices.filter(x=>x.lead).forEach(x=>{ x.s = own; x.v = .19; }); rest.forEach((x, j)=>{ x.s = steps[j%steps.length]; x.v = (.135-.008*Math.min(5, k-1))*(x.s ? 1 : 1.12); });
      for(const x of voices){ const when = t+x.s*beat/4+near(); put(when, x.m, x.v, x.lead ? undefined : strings); for(const q of x.q) S.hits.push({ t:when, day:n, q }); }
      if(D.gold){ if(low[0]>35) put(t+.01, low[0], .12); const bell = strings.filter(m=>m>=79).pop() || strings[strings.length-1]; put(t+beat*.75+near(), bell, .055, strings); }
      if(D.boss) for(const [e, v] of [[0,.42],[.5,.2],[.75,.3]]) S.drums.push({ t:t+e*beat, v });
      if(D.friend) [0,1,2].forEach(j=>put(t+beat*(.5+j/6), strings.filter(m=>m>=70)[j*2] || strings[strings.length-1], .06, strings)); } });
  // Two notes a half step apart, or one and an octave, rub when they sound together, as can happen where two bars meet. The one that isn't part of the melody or the bass moves to the nearest string that fits, or stays silent.
  const rub = (n, x) => x!==n && Math.abs(x.t-n.t)<.32 && [1,13].includes(Math.abs(x.m-n.m)); for(const n of S.notes.filter(n=>n.from).sort((a,z)=>a.t-z.t)) if(S.notes.some(x=>rub(n, x))){ const m = [...n.from].sort((a,z)=>Math.abs(a-n.m)-Math.abs(z-n.m)).find(m=>!S.notes.some(x=>rub({ ...n, m }, x) && x!==n || x!==n && x.m===m && Math.abs(x.t-n.t)<.1)); if(m) n.m = m; else n.v = 0; }
  S.notes = S.notes.filter(n=>n.v>0).map(({ t, m, v })=>({ t, m, v }));
  // home: the chord the piece always wants to go to, from the lowest string to the highest
  S.end = lead+nb*4*beat+.12; S.chords.push({ t:S.end, low:TUNE.home, len:3.4 }); S.last = [38,45,54,57,62,66,69,74,78,81].map((m, i)=>({ t:S.end+i*.125+i*i*.006, m, v:i ? .16-.009*i : .24 })); S.last.forEach(x=>put(x.t, x.m, x.v)); put(S.end+2.5, 86, .05); put(S.end+2.5, 62, .07);
  S.length = S.end+TUNE.tail; S.notes.sort((a,z)=>a.t-z.t); S.hits.sort((a,z)=>a.t-z.t); return S; }
// The tune as sound, worked out ahead in the background. It comes in two parts: the title with the first bar, so the film can begin, and the rest while that plays. What rings on over the cut is in the first part, so together they are the whole tune, note for note.
const tuneParts = S => { const cut = S.lead+4*S.beat-.1, of = (a, b, len) => ({ from:a, S:Object.assign({ length:len }, ...['notes','chords','drums'].map(k=>({ [k]:S[k].filter(x=>x.t>=a && x.t<b).map(x=>({ ...x, t:x.t-a })) }))) }); return [of(0, cut, Math.min(S.length, cut+9.2)), of(cut, 1e9, S.length-cut)]; };
// How loud to play it, so that every month is equally loud, whether little or much was done. Told from the notes, because the film begins before the whole tune is there: deep strings ring longer, and the same string struck twice at once adds up. .39: what came out of months of every kind, a tenth more or less.
function tuneGain(S){ let sum = 0; const N = S.notes; N.forEach((n, i)=>{ let v = n.v; for(let j=i-1;j>=0 && n.t-N[j].t<.06;j--) if(N[j].m===n.m) v += 2*N[j].v; sum += n.v*v*2**((62-n.m)/22); }); return FILM.loud/(.39*Math.sqrt(sum/S.length)); }
// pause: a promise to wait for between two strings, so the screen stays quick. strung: called when the strings are ready and the rest goes on beside the app.
async function tuneSound(S, rate, pause, strung){
  const A = window.OfflineAudioContext || window.webkitOfflineAudioContext; if(!A) return null; const room = r => new A(2, Math.ceil(S.length*r), r); let ctx; try{ ctx = room(rate); }catch(e){ ctx = room(44100); }   // some older phones only know the usual rate
  for(const m of new Set(S.notes.map(n=>n.m))){ Hearth.string(ctx, m); if(pause && await pause()===false) return null; } const out = ctx.createGain(); out.gain.setValueAtTime(1, S.length-.5); out.gain.linearRampToValueAtTime(0, S.length-.02); out.connect(ctx.destination); Hearth.perform(ctx, out, S); const going = ctx.startRendering(); if(strung) strung(); return going; }
