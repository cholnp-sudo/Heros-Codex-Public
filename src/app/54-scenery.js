/* ============ Scenery: the land behind the camp ============ */
// Painting helpers for the campfire canvas in 55-scene.js. Everything is drawn in whole art pixels, with dithering instead of blur.
// "Still" parts are painted into the backdrop every few minutes. "Moving" parts are drawn every frame and placed by the clock, so they never pile up.
const Scenery = (()=>{
  const mix = (a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), css = c=>`rgb(${c.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join(',')})`;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(x=>(x+.5)/16), dith = (x,y)=>BAYER[(y&3)*4+(x&3)];
  const WHITE = [255,255,255], BLACK = [0,0,0];

  /* ---- Still ---- */
  // One range of peaks. The side facing the sun or moon is lit, the other side is in shade.
  function range(b, W, H, seed, gap, hMin, hMax, base, body, cap, sunX){
    const rnd = seeded(seed), peaks = []; for(let x=-12; x<W+34; x+=gap*(.65+rnd()*.7)){ const h = hMin+rnd()*(hMax-hMin); peaks.push({ x, h, w:h*(1.05+rnd()*.5) }); }
    const lit = css(mix(body,WHITE,.1)), dark = css(mix(body,BLACK,.16)), capL = cap && css(cap), capD = cap && css(mix(cap,body,.42));
    for(let x=0;x<W;x++){
      let p = null, top = 0; for(const q of peaks){ const v = q.h*(1-Math.abs(x-q.x)/q.w); if(v>top){ top = v; p = q; } } if(!p) continue;
      const y0 = Math.round(base-top+Math.sin(x*1.9)*.8);
      for(let y=y0;y<H;y++){ const d = y-(base-p.h), ridge = p.x+Math.sin(d*.5+p.x)*2+d*.12, l = (x<ridge)===(sunX<p.x), snow = cap && p.h>hMax*.55 && d < p.h*.3+(x*7%4)+Math.sin(x*.9)*1.5;
        b.fillStyle = snow ? (l?capL:capD) : l?lit:dark; b.fillRect(x,y,1,1); } }
  }
  function mountains(b, W, H, far, sky, cap, sunX){
    range(b, W, H, 'range-far', 25, 20, 33, 54, mix(far,sky,.34), cap && mix(cap,sky,.35), sunX);
    range(b, W, H, 'range-near', 31, 11, 25, 57, far, cap, sunX); }
  // Mist lying between the hills and the forest.
  function mist(b, W, y0, y1, col, amt){ const m = (y0+y1)/2, r = (y1-y0)/2; b.fillStyle = css(col); for(let y=y0;y<=y1;y++) for(let x=0;x<W;x++) if((1-Math.abs(y-m)/r)*amt+Math.sin(x*.05+y*.4)*.08 > dith(x,y)) b.fillRect(x,y,1,1); }
  function pine(b, x, base, th, col, snow){
    const l = css(mix(col,WHITE,.09)), m = css(col), d = css(mix(col,BLACK,.24));
    for(let y=0;y<th;y++){ const w = Math.floor((y%5)*.7+y*.27), yy = base-th+y; b.fillStyle = y%5===4 ? d : m; b.fillRect(x-w,yy,w*2+1,1); if(y%5<4){ b.fillStyle = l; b.fillRect(x-w,yy,Math.max(1,w>>1),1); b.fillStyle = d; b.fillRect(x+Math.ceil(w*.45),yy,w-Math.ceil(w*.45)+1,1); }
      if(snow && y%5===0 && y>0){ b.fillStyle = css(snow); b.fillRect(x-w-1,yy-1,2+w,1); } } }
  // A paler row of trees behind the first, so the forest has depth.
  function backwoods(b, W, base, col, snow){ const rnd = seeded('backwoods'); for(let x=-2;x<W+4;x+=4+Math.floor(rnd()*5)) pine(b, x, base, 9+Math.floor(rnd()*8), col, snow); }
  function ground(b, W, H, top, gr, snowy, dark){
    const rnd = seeded('ground'), hi = css(mix(gr,WHITE,.14)), lo = css(mix(gr,snowy?[92,112,156]:BLACK,.2)), path = css(mix(gr,[96,66,44],snowy?.26:.34)), blade = css(mix(gr,snowy?[70,60,60]:[210,230,120],snowy?.45:.26));
    for(let x=0;x<W;x++){ const y0 = top+Math.round(1.5*Math.sin(x*.06)+1); b.fillStyle = css(gr); b.fillRect(x,y0,1,H-y0); b.fillStyle = hi; b.fillRect(x,y0,1,1);
      b.fillStyle = lo; for(let y=y0+2;y<H;y++) if((y-top)/(H-top)*.5-.1+Math.sin(x*.045+y*.3)*.09 > dith(x,y)) b.fillRect(x,y,1,1); }
    // the worn path from the tent to the fire
    b.fillStyle = path; for(let x=Math.round(W*.5);x<W*.86;x++){ const m = 79-Math.sin((x/W-.5)/.36*Math.PI)*2.5; for(let y=Math.round(m-2);y<=m+2;y++) if(dith(x,y) < .8-Math.abs(y-m)*.22) b.fillRect(x,y,1,1); }
    for(let n=0;n<W*.32;n++){ const x = Math.floor(rnd()*W), y = top+6+Math.floor(rnd()*(H-top-8)), k = rnd();
      if(k<.6){ b.fillStyle = blade; b.fillRect(x,y-1,1,2); b.fillRect(x+2,y,1,1); if(k<.25) b.fillRect(x+1,y-2,1,2); } else if(snowy){ b.fillStyle = hi; b.fillRect(x,y,4,1); b.fillRect(x+1,y-1,2,1); } else { b.fillStyle = css(mix(gr,[150,150,158],.5)); b.fillRect(x,y,2,1); b.fillStyle = lo; b.fillRect(x,y+1,2,1); } } }
  // A soft patch of shade so buildings stand on the ground instead of floating.
  function shadow(b, x, y, r){ b.fillStyle = 'rgba(8,8,24,.26)'; for(let j=-1;j<=1;j++){ const w = j ? r-2 : r; b.fillRect(Math.round(x-w),y+j,w*2+1,1); } }

  /* ---- Moving ---- */
  let puffs = [], glowCv = null;
  function makeClouds(top, bot, dark){
    const rnd = seeded('clouds'), white = mix(bot,WHITE,.62*(1-dark)+.07), body = mix(bot,WHITE,.36*(1-dark)+.03), shade = mix(bot,top,.42);
    puffs = [0,1,2,3,4].map(i=>{ const w = 24+Math.floor(rnd()*26), h = 7+Math.floor(rnd()*5), c = document.createElement('canvas'), n = 3+Math.floor(w/11); c.width = w; c.height = h; const p = c.getContext('2d'), D = [];
      for(let j=0;j<n;j++){ const r = 2.5+rnd()*(h-4)*(1-Math.abs(j/(n-1)-.5)*1.1); D.push([4+(w-8)*j/(n-1), h-1-r*.35, r]); }
      const inside = (x,y)=>D.some(([a,q,r])=>(x-a)**2/1.7+(y-q)**2<=r*r);
      for(let x=0;x<w;x++) for(let y=0;y<h;y++) if(inside(x,y)){ p.fillStyle = css(!inside(x-1,y-2) ? white : y>=h-2 || (y>=h-4 && dith(x,y)<.5) ? shade : body); p.fillRect(x,y,1,1); }
      return { c, w, x:rnd()*400, y:3+Math.round(i*4.5+rnd()*4), v:.7+rnd()*1.1 }; }); }
  function clouds(g, W, s, dark){ g.globalAlpha = .92-dark*.45; for(const p of puffs) g.drawImage(p.c, Math.round((p.x+s*p.v)%(W+p.w+40))-p.w, p.y); g.globalAlpha = 1; }
  // Every so often a few birds cross by day, and a star falls by night.
  function birds(g, W, s){ const q = s%47; if(q>17) return; g.fillStyle = 'rgba(28,32,48,.8)'; const n = Math.floor(s/47), y0 = 12+n*7%14; [[0,0],[-7,3],[-13,-1],[-17,5]].forEach(([dx,dy],i)=>{ const x = Math.round(q/17*(W+34)+dx-4), y = Math.round(y0+dy+Math.sin(s*1.2+i)*1.4), up = Math.sin(s*9+i*1.9)>0; g.fillRect(x,y,1,1); g.fillRect(x-1,y+(up?-1:0),1,1); g.fillRect(x+1,y+(up?-1:0),1,1); g.fillRect(x-2,y+(up?-1:1),1,1); g.fillRect(x+2,y+(up?-1:1),1,1); }); }
  function fallingStar(g, W, s){ const q = s%23/.9; if(q>1) return; const n = Math.floor(s/23), x0 = (n*53%60+20)/100*W, y0 = 3+n*11%12; for(let i=0;i<11;i++){ const v = q*34-i; if(v<0) break; g.globalAlpha = (1-i/11)*(1-q*q); g.fillStyle = i<2 ? '#fff' : '#b8c8ff'; g.fillRect(Math.round(x0+v),Math.round(y0+v*.42),1,1); } g.globalAlpha = 1; }
  // Smoke climbs, sways and thins out.
  function smoke(g, x, y, s, n, tall, a, dark){ g.fillStyle = dark>.5 ? '#8a90b4' : '#e6e4e4'; for(let i=0;i<n;i++){ const q = (s*.2+i/n)%1, w = q<.3 ? 1 : q<.65 ? 2 : 3; g.globalAlpha = a*Math.sin(Math.min(1,q*4)*1.57)*(1-q); g.fillRect(Math.round(x+Math.sin(q*5+i*2.1+s*.4)*(1+q*5)+q*6), Math.round(y-q*tall), w, w>1?2:1); } g.globalAlpha = 1; }
  // A swallow-tailed flag: outlined, lit along the top, darker in the folds.
  function flag(g, x, y, s, col, w){ const at = i => y+Math.round(Math.sin(s*4-i*.9)*Math.min(1,i*.4)), long = j => j===1||j===2 ? w-2 : w; g.fillStyle = css(mix(col,[14,8,14],.86)); for(let i=0;i<w;i++) for(let j=0;j<4;j++) if(i<long(j)){ g.fillRect(x+i,at(i)+j-1,1,3); g.fillRect(x+i+1,at(i)+j,1,1); }
    for(let i=0;i<w;i++) for(let j=0;j<4;j++) if(i<long(j)){ const fold = Math.sin(s*4-i*.9)*.16; g.fillStyle = css(mix(col, j<1 || fold>.08 ? [255,244,206] : [50,20,56], j<1 ? .4 : Math.abs(fold)+(j>2?.16:0))); g.fillRect(x+i,at(i)+j,1,1); } }
  // A soft light around a lamp, dithered so it stays made of pixels.
  function glow(b, x, y, r, col, a){ for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){ const n = Math.floor((1-Math.hypot(i,j)/r)*4+dith(x+i&3,y+j&3)-.1); if(n>0){ b.fillStyle = `rgba(${col.join()},${n*a*.3})`; b.fillRect(x+i,y+j,1,1); } } }
  // Warm light from the fire that falls on everything near it.
  function firelight(g, x, y, a){
    if(a<=.01) return; if(!glowCv){ glowCv = document.createElement('canvas'); glowCv.width = 121; glowCv.height = 81; const c = glowCv.getContext('2d'); for(let j=0;j<81;j++) for(let i=0;i<121;i++){ const v = 1-Math.hypot((i-60)/60,(j-50)/(j<50?50:30)), n = Math.floor(v*5+dith(i,j)-.2); if(n>0){ c.fillStyle = `rgba(255,136,44,${n*.13})`; c.fillRect(i,j,1,1); } } }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1,a); g.drawImage(glowCv, x-60, y-50); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  return { mix, css, mountains, mist, pine, backwoods, ground, shadow, makeClouds, clouds, birds, fallingStar, smoke, flag, glow, firelight };
})();
