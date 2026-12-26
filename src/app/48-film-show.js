/* ============ Watching the film of a month, and saving it as a video ============ */
// filmShow(p) fills the screen. The title comes first, while the camp is painted in small steps and the holes are punched into the roll. As soon as the rest can be painted while it plays (inTime()), it begins, by the clock of the sound, or without sound by the clock of the phone.
// Saving plays it once more, this time in the size of the video, and records picture and tune. The tune goes into the video even when the sound of the app is off: then only the phone stays silent.
// FILMSHOW.now: the film that is on, for the tests. FILMSHOW.kinds: what a video can be, best first.
const FILMSHOW = { now:null, kinds:['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.4d0028,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'] };
const videoKind = () => { try{ return window.MediaRecorder && window.MediaStream && document.createElement('canvas').captureStream && (window.AudioContext||window.webkitAudioContext) ? FILMSHOW.kinds.find(k=>MediaRecorder.isTypeSupported(k)) || '' : ''; }catch(e){ return ''; } };
const filmButton = X => !hasFilm(X.p) ? '' : `<button type="button" class="btn ${X.over ? 'gold' : ''} block" data-act="film" data-id="${X.p}">${svg('play')}${X.over ? 'Play the film' : 'Play the film so far'}</button>`;

function filmShow(p){
  if(filming() || celebOpen || !hasFilm(p)) return; celebOpen = true;   // other big moments wait until it is over
  const F = filmOf(p), still = STILL.matches, el = document.createElement('div'), hero = (state.profile.name||'').trim(), kind = videoKind(), long = Math.round(F.tune.length), was = document.activeElement;
  el.className = 'film'; el.tabIndex = -1; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label', `The film of ${F.month} ${F.year}`);
  el.innerHTML = `<div class="filmstage"><canvas aria-hidden="true"></canvas></div><p class="filmsay" aria-live="polite"></p><div class="filmsaving" role="status" hidden></div><div class="filmbox" hidden></div><button type="button" class="filmx" aria-label="Close">\u00d7</button>`;
  document.body.appendChild(el); holdPage(el); el.focus({ preventScroll:true }); Hearth.sync();
  const q = s => el.querySelector(s), cv = q('canvas'), G = cv.getContext('2d', { alpha:false }), box = q('.filmbox'), saving = q('.filmsaving'), say = q('.filmsay');
  let mode = 'ready', t = 0, clock = null, sound = [], whole = false, asked = null, src = null, rec = null, video = null, V = {}, withName = true, timer = 0, gone = false, reel = null, warm = 0, due = 0, waits = 0; const born = performance.now();   // warm: how long the title waited, so nothing jumps when the film begins

  /* ---- Size ---- */
  // On the screen it is as wide as the phone, in whole dots for each art pixel. As a video it is 9 by 16.
  const edge = side => parseFloat(getComputedStyle(el)[side])||0, frameW = () => Math.min(innerWidth, innerHeight*.62), dots = () => window.devicePixelRatio||1, FOOT = 74;
  function fit(){
    if(gone || rec) return; const D = dots(), w = frameW(), z = (n=>n>1 && !reel && w*D/n<204 ? n-1 : n)(Math.max(1, Math.round(w*D/(reel ? reel.W : FILM.wide)))), W = reel ? reel.W : Math.max(190, Math.min(300, Math.ceil(w*D/z))); if(!reel){ const tall = Math.max(innerHeight*D/z, W*16/9)+4; reel = filmReel(F, W, Math.ceil(tall)-158-40, still); }
    const css = Math.abs(W*z/D-w)<z*2 ? W*z/D : w, wide = innerWidth>innerHeight, foot = Math.round((edge('paddingBottom')+(wide ? 8 : FOOT))*W/css), H = Math.min(Math.ceil(innerHeight*W/css), reel.tall+foot); V = { z, H, foot, top:Math.round(edge('paddingTop')*W/css), name:V.name };
    cv.width = W*z; cv.height = H*z; cv.style.width = css+'px'; cv.style.height = css*H/W+'px'; show(); }
  function videoSize(){ const W = reel.W, z = W*5<=1080 ? 5 : 4, w = W*z-W*z%2, h = Math.round(W*16/9*z/2)*2; V = { z, H:h/z, foot:7, top:5, name:V.name }; cv.width = w; cv.height = h; const k = Math.min(innerWidth/w, innerHeight/h); cv.style.width = w*k+'px'; cv.style.height = h*k+'px'; }
  const show = () => { if(!gone) reel.at(G, t, { ...V, name:withName ? hero : '', s:mode==='ready' ? (performance.now()-born)/1000 : warm, bare:mode==='ready' && !reel.first() }); };

  /* ---- Time and sound ---- */
  const time = () => { if(!clock) return t; if(clock.ctx){ if(clock.ctx.state==='running') clock.seen = performance.now(); else if(performance.now()-clock.seen>700){ hush(); clock = { from:performance.now()/1000-t }; return t; } return Math.max(t, clock.ctx.currentTime-clock.from); } return performance.now()/1000-clock.from; };
  // src: what sounds just now. It comes and goes within a blink, because a tune that is cut off clicks.
  const hush = () => { if(!src) return; const { out, on, ctx } = src, at = ctx.currentTime; src = null; out.gain.cancelScheduledValues(at); out.gain.setTargetAtTime(0, at, .008); for(const s of on) try{ s.stop(at+.06); }catch(e){} setTimeout(()=>out.disconnect(), 120); };
  function add(x){ const s = src.ctx.createBufferSource(), now = Math.max(src.ctx.currentTime+.02, src.at), in_ = now-clock.from-x.from; if(in_>=x.buffer.duration) return; s.buffer = x.buffer; s.connect(src.out); if(in_<0) s.start(now-in_); else s.start(now, in_); src.on.push(s); }
  function go(to){   // to: where a recording takes its sound
    hush(); clock = null; const loud = soundOn(), ctx = sound.length && (loud || to) && soundRoom(); if(ctx && t<F.tune.length){ const out = ctx.createGain(), at = ctx.currentTime+.06, g = tuneGain(F.tune); out.gain.setValueAtTime(t>.1 ? 0 : g, at); if(t>.1) out.gain.linearRampToValueAtTime(g, at+.03); if(loud) out.connect(ctx.destination); if(to) out.connect(to); src = { ctx, out, at, on:[] }; clock = { ctx, from:at-t, seen:performance.now() }; sound.forEach(add); } else clock = { from:performance.now()/1000-t }; }
  let strung = 9, slice = 0; const breathe = async () => { if(performance.now()-slice>(mode==='play' ? 5 : 22)){ await new Promise(r=>setTimeout(r, mode==='play' ? 45 : 0)); slice = performance.now(); } return !gone; };   // strung: how many parts of the tune have their strings. Those of the first come before the pictures, so the tune is worked out while those are painted
  const tune = () => asked = asked || (async()=>{ strung = 0; try{ for(const x of tuneParts(F.tune)){ const buffer = await tuneSound(x.S, 24000, breathe, ()=>{ strung++; }); if(gone || !buffer) return; const part = { from:x.from, buffer }; sound.push(part); if(src) add(part); } }catch(e){} finally{ strung = 9; whole = true; } })();

  /* ---- What is on ---- */
  const play = () => { mode = 'play'; box.hidden = true; el.classList.remove('held'); go(); el.focus({ preventScroll:true }); }, again = () => { t = 0; reel.rewind(); play(); };
  const saveButton = () => kind ? '<button type="button" class="btn" data-film="ask">Save as video</button>' : '';
  function panel(html){ box.innerHTML = html; box.hidden = false; const b = box.querySelector('button'); if(b) b.focus({ preventScroll:true }); }
  function hold(){ if(mode!=='play') return; t = time(); hush(); clock = null; mode = 'held'; el.classList.add('held'); panel(`<div class="filmrow"><button type="button" class="btn primary" data-film="on">Go on</button>${saveButton()}</div>`); }
  function over(note=''){ mode = 'end'; panel(`${note ? `<p>${note}</p>` : ''}<div class="filmrow"><button type="button" class="btn primary" data-film="again">Play again</button>${saveButton()}</div>`); }
  function ask(){ hush(); clock = null; mode = 'ask'; el.classList.remove('held'); panel(`<p>Saving takes as long as the film, ${long} seconds. Keep the app open until then. The names of your quests are not in it.${soundOn() ? '' : ' Your sound is off, but the video has its tune.'}</p>${hero ? switchRow('f-filmname', withName, 'Name of your hero', `${esc(hero)}, in the title`) : ''}<div class="filmrow"><button type="button" class="btn primary" data-film="save">Start</button><button type="button" class="btn" data-film="back">Back</button></div>`); const s = q('#f-filmname'); if(s) s.onchange = ()=>{ withName = s.checked; }; }

  /* ---- Saving ---- */
  const drop = () => { if(video){ if(video.url) URL.revokeObjectURL(video.url); video = null; } };
  function stopRec(){ if(!rec) return; const r = rec; rec = null; try{ if(r.m.state!=='inactive') r.m.stop(); }catch(e){} r.stream.getTracks().forEach(x=>x.stop()); if(r.to) r.to.disconnect(); hush(); clock = null; saving.hidden = true; el.classList.remove('saves'); }
  async function save(){
    drop(); mode = 'wait'; box.hidden = true; saving.hidden = false; saving.textContent = 'Getting ready'; soundRoom(); await tune(); while(!gone && mode==='wait' && reel.jobs.length) await new Promise(r=>setTimeout(r, 40)); if(gone || mode!=='wait') return;
    const bits = []; try{
      videoSize(); t = 0; reel.rewind(); show(); const ctx = sound.length===2 && soundRoom(), to = ctx && ctx.createMediaStreamDestination(), pics = cv.captureStream(FILM.fps), stream = new MediaStream([...pics.getVideoTracks(), ...(to ? to.stream.getAudioTracks() : [])]), m = new MediaRecorder(stream, { mimeType:kind, videoBitsPerSecond:FILM.video, audioBitsPerSecond:128000 }), mine = rec = { m, stream, to };
      m.ondataavailable = e => { if(e.data && e.data.size) bits.push(e.data); }; m.onerror = () => { if(rec===mine){ stopRec(); failed(); } };
      m.onstop = () => { if(gone || !mine.done) return; const type = (m.mimeType || kind).split(';')[0], ext = type.includes('mp4') ? 'mp4' : 'webm', blob = new Blob(bits, { type }); if(!blob.size) return failed(); video = { file:new File([blob], `${F.month.toLowerCase()}-${F.year}.${ext}`, { type }) }; ready(); };
      m.start(1000); el.classList.add('saves'); mode = 'save'; go(to); }catch(e){ stopRec(); failed(); } }
  const failed = () => { fit(); over('This phone could not make a video of it.'); }, finish = () => { const r = rec; if(!r) return; r.done = true; stopRec(); mode = 'end'; saving.hidden = false; saving.textContent = 'One moment'; };
  const canShare = f => { try{ return !!(navigator.share && navigator.canShare && navigator.canShare({ files:[f] })); }catch(e){ return false; } };
  function ready(){
    saving.hidden = true; fit(); mode = 'end'; const f = video.file, sends = canShare(f); if(!sends) video.url = URL.createObjectURL(f);
    panel(`<p>Your video is ready.${hero && withName ? ` The title says ${esc(hero)}.` : ''}</p><div class="filmrow">${sends ? '<button type="button" class="btn primary" data-film="share">Share or save</button>' : `<a class="btn primary" download="${f.name}" href="${video.url}">Download</a>`}<button type="button" class="btn" data-film="done">Done</button></div>`); }
  async function shareIt(){ try{ await navigator.share({ files:[video.file] }); }catch(e){ if(e && e.name==='AbortError') return; if(video && !video.url){ video.url = URL.createObjectURL(video.file); panel(`<p>Sharing did not work here.</p><div class="filmrow"><a class="btn primary" download="${video.file.name}" href="${video.url}">Download</a><button type="button" class="btn" data-film="done">Done</button></div>`); } } }

  /* ---- Round and round ---- */
  // Painting ahead. The film begins as soon as the rest can be painted while it plays: every picture before its day comes, with a fifth of the time spent on painting, and none that takes so long that it would be seen as a stop. A slow phone paints nearly everything first.
  // spent and done: how long the pictures took so far, and how much work that was. slow: painting a land takes longer than two pictures of the film.
  let spent = 0, done = 0, todo = 0, painted = 0; const guess = j => j.cost*spent/Math.max(1, done), slow = () => guess({ cost:60 })>=80;
  const inTime = () => { let ms = 0; return reel.first() && (!slow() || !asked || strung>1) && reel.jobs.every(j=>{ ms += guess(j); return j.rank || guess(j)<(j.land ? 80 : 30) && ms<(F.tune.lead+(j.day-.3)*F.tune.beat)*200; }); };
  function step(){
    if(gone) return; if(!reel.jobs.length){ painted = painted || performance.now(); if(mode==='ready' && !waits){ if(inTime() || performance.now()-painted>9000) begin(waits = painted); else setTimeout(step, 60); } return; }   // everything is painted, but a slow phone is still working out the tune: it gets nine seconds more, then the film begins with whatever is there
    const calm = mode!=='play' && mode!=='save' && mode!=='end'; if(!strung && reel.first()) return setTimeout(step, 10); if(!todo) todo = reel.jobs.reduce((n,j)=>n+j.cost, 0);
    const end = performance.now()+(calm ? 22 : 9); do{ const at = performance.now(), j = reel.jobs.shift(); if(!j) break; j(); spent += performance.now()-at; done += j.cost; }while(performance.now()<end);
    if(mode==='ready') reel.punch(done/todo*.7); if(mode==='ready' && reel.first() && slow()) reel.slowly();
    if(mode==='ready' && !waits && inTime()) begin(waits = performance.now()); setTimeout(step, calm ? 0 : slow() ? 120 : 1000/FILM.fps); }
  function begin(since){ if(gone || mode!=='ready') return; if(soundOn() && asked && !sound.length && !whole && performance.now()-since<9000) return setTimeout(()=>begin(since), 60); warm = (performance.now()-born)/1000; play(); }
  function loop(){ if(gone) return; timer = 0; const now = performance.now(), each = 1000/(still && mode!=='save' ? 10 : FILM.fps); if(now>=due-5){ due = Math.max(due+each, now+each/2);
      if(mode==='play' || mode==='save' || mode==='end' && !video && !box.hidden){ if(mode!=='end') t = time(); else t = clock ? time() : t+1/FILM.fps; show(); const w = reel.spoken(Math.min(t, F.tune.length)); if(mode==='play' && say.textContent!==w) say.textContent = w; }
      else if(mode==='ready') show();
      if(mode==='save'){ const left = Math.max(0, Math.ceil(F.tune.length-t)); const w = `Saving, ${left} s`; if(saving.textContent!==w) saving.textContent = w; if(t>=F.tune.length+.15) finish(); } else if(mode==='play' && t>=F.tune.end+3) over(); }
    timer = setTimeout(()=>requestAnimationFrame(loop), Math.max(0, due-performance.now()-14)); }
  const left = () => { if(document.visibilityState==='visible') return; if(mode==='play') hold(); else if(mode==='save' || mode==='wait'){ stopRec(); saving.hidden = true; fit(); t = F.tune.length; over('Saving stopped because the app was left.'); } }, resized = () => fit();
  function close(){
    if(gone) return; gone = true; clearTimeout(timer); stopRec(); hush(); drop(); clock = null; sound = []; document.removeEventListener('visibilitychange', left); removeEventListener('resize', resized); el.remove(); cv.width = cv.height = 1; reel = null; FILMSHOW.now = null; if(was && was.isConnected) was.focus({ preventScroll:true }); Hearth.sync(); quietSoon(); nextCelebration(); }
  const acts = { on:play, again, ask, save, share:shareIt, back:()=>{ t = Math.max(t, F.tune.length); over(); }, done:()=>{ drop(); t = F.tune.length; over(); } };
  el.addEventListener('click', e=>{ const b = e.target.closest('[data-film]'); if(b) return acts[b.dataset.film](); if(e.target.closest('.filmx')){ if(mode==='save' || mode==='wait'){ stopRec(); saving.hidden = true; fit(); t = F.tune.length; return over(); } return close(); } if(e.target.closest('.filmbox')) return; if(mode==='play') hold(); else if(mode==='held') play(); });
  el.addEventListener('keydown', e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); close(); } else if(e.key===' ' && !e.target.closest('button,a,input')){ e.preventDefault(); if(mode==='play') hold(); else if(mode==='held') play(); } });
  document.addEventListener('visibilitychange', left); addEventListener('resize', resized);
  FILMSHOW.now = { F, el, close, get mode(){ return mode; }, get t(){ return t; }, set t(v){ t = v; clock = null; if(mode==='play') go(); else if(mode==='save') clock = { from:performance.now()/1000-v }; }, get video(){ return video; }, get rec(){ return rec; }, get src(){ return src; }, get sound(){ return sound; }, get reel(){ return reel; }, get gone(){ return gone; }, show };
  fit(); loop(); setTimeout(()=>{ if(gone) return; if(soundOn()) tune(); step(); }, 30); }
