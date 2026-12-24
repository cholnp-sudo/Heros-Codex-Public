/* ============ A companion that lives on a canvas: in the tent (57-tent.js) and on its own page (petSheet) ============ */
// livingPet(def) moves, blinks, reacts in its own way (reactPose in 27) and sleeps at night, like the one in the camp. react(t): something nice happened. draw(g, t, x, y): x, y is the top left of its picture. busy(t): it is in the middle of a move, so draw more often.
// up: false for one that never sleeps (it is out on a trip).
function livingPet(def, up){
  const look = petLook(def), F = modelPixels(def.sprite, look, 0), M = MODELS[def.sprite], move = moveOf(def.sprite), maxY = F.maxY, glow = look.shiny ? F.glowCol : look.aura, stars = look.shiny ? modelTwinkles(F) : [], cols = ALLY_SHOT[allyKind(def.id)], pics = []; let at = -1e9, big = 1, woke = -1e9;
  const pic = (i, shut) => { const k = i*2+(shut ? 1 : 0); if(pics[k]) return pics[k]; const P = modelPixels(def.sprite, look, i); return pics[k] = pixelCanvas(P.out.concat(shut ? P.shut : P.open), MOD_N); };
  const far = t => (t-at)/MOVE_MS[move], asleep = t => up!==false && far(t)>=1 && nightNow() && t-woke>BEDTIME.awake;
  return { move, maxY, asleep, busy: t => far(t)<1,
    react(t, k=1){ if(far(t)>=.55){ at = t; big = k; } woke = t; },   // a tap in the first half of a move doesn't start it again
    draw(g, t, x, y){
      const still = STILL.matches, s = still ? 1 : t/1000, q = still ? 2 : far(t), zzz = asleep(t), o = q<1 && q>=0 ? reactPose(move, q, big) : zzz ? still ? { grow:-6, wide:3 } : sleepPose(s) : {}, mid = x+MOD_N/2+(o.x||0), foot = y+maxY+1, high = o.y||0, a = o.alpha==null ? 1 : o.alpha;
      const dot = (X,Y,c,A=1,w=1,h=1) => { if(A<=0) return; g.globalAlpha = Math.min(1,A); g.fillStyle = c; g.fillRect(Math.round(X),Math.round(Y),w,h); g.globalAlpha = 1; };
      const oval = (X,Y,rx,ry,c,A) => { for(let j=-Math.floor(ry);j<=ry;j++){ const w = Math.round(rx*Math.sqrt(Math.max(0,1-(j/ry)**2))); if(w) dot(X-w, Y+j, c, A, w*2, 1); } };
      if(a>0) oval(mid, foot+1, 16-Math.max(0,high)*.4, 2.2, '#000', .36*a); if(glow) for(const r of [19,14,9]) oval(mid, y+MOD_N*.53-high, r, r*.9, glow, .1*a);
      const i = still ? 0 : Math.floor(((t%M.ms)/M.ms*(zzz ? 0 : 1)+(o.beat||0))*MOD_FRAMES)%MOD_FRAMES; drawPose(g, pic(i, zzz || o.shut || !still && s%5.3<.15), x, y, maxY+1, o);
      stars.forEach(([X,Y],k)=>{ const v = still ? 1 : Math.sin(s*2.2+k*1.7); if(v>0) dot(x+X, y+Y-high, '#fff6b0', v); });
      if(q<1) reactBits(dot, move, q, big, x+MOD_N/2, foot, cols); else if(zzz) drawZ(dot, x+MOD_N/2+9, y+8, s); } }; }

// Its own page: it greets you when the page opens, and answers every tap. Four screen pixels for each of its own. The canvas is bigger than the button, so there is room to jump.
const PAGE_PET = { w:72, h:68, z:4 };
function petPortrait(box, def, up, z=PAGE_PET.z){
  const { w, h } = PAGE_PET, cv = document.createElement('canvas'), g = cv.getContext('2d'), P = livingPet(def, up), y = h-P.maxY-6; let last = 0, seen = true, on = false; cv.className = 'petcv'; cv.width = w; cv.height = h; cv.style.width = w*z+'px'; cv.style.height = h*z+'px'; cv.setAttribute('aria-hidden','true');
  const paint = t => { g.clearRect(0,0,w,h); P.draw(g, t, (w-MOD_N)/2, y); }, loop = t => { if(!cv.isConnected || !seen || STILL.matches){ on = false; return; } const fps = P.busy(t) ? 24 : 12; if(t-last >= 1000/fps-4){ last = t; paint(t); } nextPicture(loop, fps); }, start = () => { if(!on && seen && !STILL.matches){ on = true; requestAnimationFrame(loop); } };
  box.innerHTML = ''; box.appendChild(cv); paint(performance.now()); start(); if(window.IntersectionObserver) new IntersectionObserver(L=>{ seen = L[L.length-1].isIntersecting; if(cv.isConnected) start(); }).observe(cv);
  if(!P.asleep(performance.now())) setTimeout(()=>P.react(performance.now()), 260);
  return { react(){ P.react(performance.now()); paint(performance.now()); } }; }
