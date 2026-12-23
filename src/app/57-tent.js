/* ============ Inside the tent ============ */
// A small canvas on top of the tent page, drawn at the size of the camp. Striped canvas walls, a swinging lantern, your medals, what you put away on the shelf, and your companion on the rug.
const Tent = (()=>{
  const Z = devicePixelRatio>1 && Math.round(devicePixelRatio*4/3)/devicePixelRatio || 4/3, H = 104, FLOOR = 74, FPS = 12, { mix, css, ramp } = Scenery;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), bg = document.createElement('canvas'); cv.className = 'campcv tentcv'; cv.style.height = H*Z+'px'; cv.setAttribute('aria-hidden','true');
  let W = 0, last = 0, on = false, pal = null, key = '';
  const RED = [150,44,40], CREAM = [206,176,128], WOOD = [122,78,46], DITH = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
  const put = (b, A, x, y) => { for(const [i,j,c,light] of A.px){ b.fillStyle = css(light ? c : mix(c,[30,14,34],.12)); b.fillRect(x+i, y+j, 1, 1); } };
  function paint(){
    bg.width = W; bg.height = H; const b = bg.getContext('2d'), cx = W/2, R0 = ramp(RED,.3), C0 = ramp(campLv('tent') ? CREAM : [168,62,52],.3), F = ramp([112,74,50],.4), G = ramp([196,146,66],.2), U = ramp([64,78,140],.3), cloth = [R0,C0];
    const tone = (T, v, x, y) => T[Math.max(0,Math.min(5,Math.floor(v*6+DITH[(y&3)*4+(x&3)]*.9)))];
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){
      const lamp = Math.max(0, 1-Math.hypot((x-cx)*.75, y-30)/(W*.42)); let c;
      if(y<FLOOR){ const a = (x-cx)/(y+46), i = Math.floor(a*11+100), f = a*11+100-i; c = tone(cloth[i&1], .1+lamp*.72-(f<.12||f>.9?.16:0)+Math.sin(f*3.14)*.08, x, y); }
      else { const d = Math.hypot((x-cx)/(W*.4), (y-FLOOR-15)/13), ring = d<1 ? (d>.88 ? G : d>.74 ? R0 : d>.66 ? G : U) : F; c = tone(ring, (d<1 ? .34 : .16)+lamp*.6-(d>=1 && (y-FLOOR)%7===6 ? .16 : 0), x, y); }
      b.fillStyle = c; b.fillRect(x,y,1,1); }
    b.fillStyle = 'rgba(16,6,12,.55)'; b.fillRect(0,FLOOR-1,W,1);
    const T = ramp(WOOD,.3), wood = (x,y,w,h)=>{ for(let j=0;j<h;j++) for(let i=0;i<w;i++){ b.fillStyle = j===h-1 ? T[0] : j===0 ? T[5] : T[(i*7+j)%11<2 ? 2 : 3]; b.fillRect(x+i,y+j,1,1); } };
    // medals on ribbons, one of each kind you have won
    ['bronze','silver','gold'].filter(m=>R.c.medals[m]).forEach((m,i)=>{ const x = Math.round(W*.09)+i*17, y = 26+(i===1?4:0), K = { bronze:[190,116,62], silver:[176,186,196], gold:[240,190,70] }[m], M = ramp(K,0);
      for(let j=0;j<10;j++){ b.fillStyle = j%3===2 ? U[2] : U[4]; b.fillRect(x-2,y+j,2,1); b.fillStyle = R0[4]; b.fillRect(x,y+j,1,1); b.fillStyle = U[1]; b.fillRect(x+1,y+j,2,1); }
      for(let j=-6;j<=6;j++) for(let k=-6;k<=6;k++){ const d = k*k+j*j; if(d>40) continue; b.fillStyle = d>30 ? '#1a0d10' : M[Math.max(0,Math.min(5,Math.floor(3.2-(k+j)*.26+(d>17?1:0))))]; b.fillRect(x+k,y+15+j,1,1); } });
    // the shelf: what you have put away waits here
    const sx = Math.round(W*.62), sw = Math.round(W*.32), sy = 50; wood(sx,sy,sw,3); wood(sx+4,sy+3,2,5); wood(sx+sw-6,sy+3,2,5); let x = sx+3;
    for(const q of decoOwned().filter(q=>q.away[q.f.id])){ const A = ITEMS(q.f), X = A.px.map(p=>p[0]), Y = A.px.map(p=>p[1]), x0 = Math.min(...X), w = Math.max(...X)-x0+1; if(w>18 || Math.max(...Y)-Math.min(...Y)>25) continue; if(x+w>sx+sw-1) break; put(b, A, x-x0, sy-1-Math.max(...Y)); x += w+3; }
    // on the floor: relic gear or a chest, and the trophy from your camp
    put(b, ITEMS(forged().length ? gearStand() : { id:'hoard1' }), Math.round(W*.7), FLOOR+9); if(bossMount()) put(b, ITEMS(mountPole(bossMount())), Math.round(W*.17), FLOOR+8);
  }
  function loadPal(){ const def = currentCompanion(), k = def ? def.id+(state.profile.starterColor||'') : ''; if(pal && pal.k===k) return; pal = { k }; if(def && MODELS[def.sprite]) Object.assign(pal, { sprite:def.sprite, look:petLook(def), ms:MODELS[def.sprite].ms, frames:[], maxY:modelPixels(def.sprite, petLook(def), 0).maxY }); }
  function frame(i){ if(pal.frames[i]) return pal.frames[i]; const P = modelPixels(pal.sprite, pal.look, i), c = document.createElement('canvas'); c.width = c.height = MOD_N; const q = c.getContext('2d'); for(const [x,y,col] of P.out.concat(P.open)){ q.fillStyle = col; q.fillRect(x,y,1,1); } return pal.frames[i] = c; }
  function draw(t){
    const s = STILL.matches ? 0 : t/1000, cx = Math.round(W/2), sway = Math.round(Math.sin(s*1.1)*2); g.imageSmoothingEnabled = false; g.drawImage(bg,0,0);
    // the lantern on its cord
    g.fillStyle = '#1a0d10'; for(let y=0;y<16;y++) g.fillRect(cx+Math.round(sway*y/16),y,1,1); const lx = cx+sway; Scenery.glow(g, lx, 23, 34, [255,190,96], .2+.03*Math.sin(s*7)); g.fillStyle = '#1a0d10'; g.fillRect(lx-5,16,11,14); g.fillStyle = '#5b5f74'; g.fillRect(lx-3,15,7,2); g.fillRect(lx-4,28,9,1); g.fillStyle = '#f2a53a'; g.fillRect(lx-3,18,7,9); g.fillStyle = '#ffe08a'; g.fillRect(lx-2,20,5,7); g.fillStyle = '#fffbe0'; g.fillRect(lx-1,22,3,4);
    if(pal && pal.sprite){ const x = Math.round(W*.36)-24, y = H-7-pal.maxY; g.globalAlpha = .34; g.fillStyle = '#000'; g.fillRect(x+9,H-8,30,2); g.fillRect(x+13,H-9,22,4); g.globalAlpha = 1; g.drawImage(frame(STILL.matches ? 0 : Math.floor(t%pal.ms/pal.ms*MOD_FRAMES)), x, y); }
  }
  function loop(t){ if(!cv.isConnected || STILL.matches){ on = false; return; } if(t-last >= 1000/FPS-4){ last = t; draw(t); } requestAnimationFrame(loop); }
  function mount(){ const slot = $('#tentslot'); if(!slot) return; slot.appendChild(cv); W = Math.max(120, Math.ceil(slot.clientWidth/Z)); cv.width = W; cv.height = H; cv.style.width = W*Z+'px'; paint(); loadPal(); draw(performance.now()); if(!on && !STILL.matches){ on = true; requestAnimationFrame(loop); } }
  window.addEventListener('resize', ()=>{ if(cv.isConnected) mount(); });
  return { mount };
})();
