/* ============ Scenery: the land behind the camp ============ */
// Painting helpers for the campfire canvas in 55-scene.js. Everything is drawn in whole art pixels, with dithering instead of blur.
// "Still" parts are painted into the backdrop every few minutes. "Moving" parts are drawn every frame and placed by the clock, so they never pile up.
const Scenery = (()=>{
  const mix = (a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), css = c=>`rgb(${c.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join(',')})`;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(x=>(x+.5)/16), dith = (x,y)=>BAYER[(y&3)*4+(x&3)];
  const WHITE = [255,255,255];

  const rnd2 = (x,y) => { const v = Math.sin(x*127.1+y*311.7)*43758.5453; return v-Math.floor(v); };
  // Six tones of a colour, from cool shadow to warm light. Night takes the warmth out of the light.
  const ramp = (c, dark) => [[[16,14,46],.5],[[16,14,46],.28],[[20,18,50],.12],[c,0],[mix([255,240,186],[150,170,230],dark),.17-dark*.05],[mix([255,246,206],[170,190,240],dark),.36-dark*.14]].map(([m,t])=>css(mix(c,m,t)));
  const step = (v, n, x, y, soft=.5) => Math.max(0,Math.min(n-1,Math.floor(v*n+(dith(x&3,y&3)-.5)*soft)));   // a tone from 0 to n-1, dithered only where two meet

  /* ---- Still ---- */
  // low: how close the sun is to the horizon, which turns the sky pink and gold.
  function sky(b, W, H, top, bot, low){
    const mid = mix(mix(top,bot,.52),[206,78,124],low*.42), end = mix(bot,[255,190,104],low*.45), N = 15, C = Array.from({length:N},(_,n)=>{ const q = n/(N-1); return css(q<.6 ? mix(top,mid,q/.6) : mix(mid,end,(q-.6)/.4)); });
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){ b.fillStyle = C[step(y/H, N, x, y, .8)]; b.fillRect(x,y,1,1); } }
  function sun(b, x, y, noon){ x = Math.round(x); y = Math.round(y); glow(b, x, y, 17, noon>.5 ? [255,248,214] : [255,196,110], .34); for(let j=-6;j<=6;j++) for(let i=-6;i<=6;i++){ const d = i*i+j*j; if(d<=37){ b.fillStyle = css(mix(d>26 ? [255,206,110] : i+j>3 ? [255,228,150] : [255,247,212], [255,150,84], (1-noon)*(d>26?.5:.22))); b.fillRect(x+i,y+j,1,1); } } }
  function moon(b, x, y, top){ x = Math.round(x); y = Math.round(y); glow(b, x, y, 16, [176,196,255], .26); for(let j=-6;j<=6;j++) for(let i=-6;i<=6;i++){ const d = i*i+j*j; if(d>37) continue; const cut = (i-3)*(i-3)+(j+2)*(j+2)<=33, spot = [[-4,1],[-3,1],[-2,4],[-4,-2]].some(([a,c])=>a===i&&c===j); b.fillStyle = css(cut ? mix(top,[120,130,180],.2) : spot ? [196,190,186] : d>27 ? [214,208,200] : [246,240,220]); b.fillRect(x+i,y+j,1,1); } }

  // One range of peaks, the tall ones at the back. Each has a wandering ridge: the side facing the light is bright, the other in shade, with ribs of rock running down and snow lying between them.
  let line = [];   // the skyline: the highest rock in each column, so no star shines through a mountain
  const skyline = x => line[x] == null ? 99 : line[x];
  const flat = () => { line = []; }, mark = (x, y) => { if(line[x]==null || y<line[x]) line[x] = y; };   // for the painters of the trail (54-trail-lands)
  function range(b, W, H, seed, gap, hMin, hMax, base, body, cap, sunX, dark){
    const rnd = seeded(seed), peaks = []; for(let x=-10; x<W+30; x+=gap*(.65+rnd()*.7)) peaks.push({ x, h:hMin+rnd()*(hMax-hMin), l:.85+rnd()*.5, r:.85+rnd()*.5, k:rnd()*9 });
    const T = ramp(body, dark), S = cap && ramp(cap, dark);
    for(const p of peaks.sort((a,c)=>c.h-a.h)){ const y0 = Math.round(base-p.h), left = sunX<p.x; let jl = 0, jr = 0;
      for(let y=y0;y<H;y++){ const d = y-y0; if(rnd()<.4) jl = Math.round(rnd()*2-1); if(rnd()<.4) jr = Math.round(rnd()*2-1);
        const a = Math.round(p.x-d*p.l-(d?jl:0)), c = Math.round(p.x+d*p.r+(d?jr:0)), ridge = p.x+Math.sin(d*.42+p.k)*1.6+d*(left?.16:-.16);
        for(let x=Math.max(0,a);x<=Math.min(W-1,c);x++){ const lit = (x<ridge)===left, u = Math.abs(x-ridge)/((x<ridge ? ridge-a : c-ridge)||1), rib = Math.sin(u*8+d*(lit?.34:.5)+p.k*3+Math.sin(d*.8)*.5);
          const snow = S && p.h>hMin+(hMax-hMin)*.3 && d < p.h*.24+Math.abs((u*5+p.k)%2-1)*p.h*.24, t = lit ? (Math.abs(x-ridge)<1.3 ? 5 : rib>.72 ? 2 : rib<-.35 ? 4 : 3) : (rib>.5 ? 2 : rib<-.6 ? 0 : 1);
          b.fillStyle = snow ? S[lit ? (rib>.6 ? 3 : 5) : rib>.2 ? 2 : 1] : T[t]; b.fillRect(x,y,1,1); if(line[x]==null || y<line[x]) line[x] = y; } } } }
  function mountains(b, W, H, far, sky, cap, sunX, dark){ line = [];
    range(b, W, H, 'range-far', 25, 20, 34, 54, mix(far,sky,.42), cap && mix(cap,sky,.3), sunX, dark);
    range(b, W, H, 'range-near', 31, 11, 25, 57, far, cap, sunX, dark); }
  // Mist lying between the hills and the forest, in soft layers with a rolling edge.
  function mist(b, W, y0, y1, col, amt){ b.fillStyle = css(col); for(let k=0;k<3;k++){ b.globalAlpha = Math.min(1,amt*.55); for(let x=0;x<W;x++){ const y = Math.round(y0+(y1-y0)*(.2+k*.2)+Math.sin(x*.07+k*2.1)*1.6+Math.sin(x*.19+k)*.8); b.fillRect(x,y,1,y1+3-y); } } b.globalAlpha = 1; }

  // Trees stand on base. side: -1 when the light comes from the left.
  function pine(b, x, base, th, col, snow, side, dark){
    const T = ramp(col, dark), S = snow && ramp(snow, dark), n = Math.max(3,Math.round(th/4.2)), top = base-th; b.fillStyle = T[0]; b.fillRect(x,base-3,1,3);
    for(let i=0;i<n;i++){ const y0 = top+Math.round(i*(th-2)/n), rows = Math.ceil((th-2)/n)+1, w = 1.1+(i+1)*(th*.27+1)/n;   // each layer of branches hangs over the next
      for(let j=0;j<rows;j++){ const q = (j+1)/rows, half = Math.round(w*(.35+q*.65)), last = j===rows-1; for(let k=-half;k<=half;k++){ if(last && (k+x+i&1) && Math.abs(k)<half) continue; const u = k/(half||1)*-side;
        b.fillStyle = S && j<2 && u>-.75 && rnd2(x+k,i)<.72 ? S[u>.1 ? 5 : u>-.3 ? 3 : 2] : T[last ? 0 : u>.45 ? (j?4:5) : u>-.1 ? 3 : u>-.6 ? 2 : 1]; b.fillRect(x+k,y0+j+(Math.abs(k)===half&&j?1:0),1,1); } } } }
  // A leafy tree: a few round clumps, each lit like a ball.
  function leafy(b, x, base, th, col, side, dark, seed){
    const T = ramp(col, dark), rnd = seeded('leaf'+seed), r = th*.3, L = [[0,-th+r,r],[-r*.85,-th*.52,r*.82],[r*.85,-th*.56,r*.86],[0,-th*.45,r*.9]]; b.fillStyle = css(mix(col,[44,24,26],.72)); b.fillRect(x,base-Math.round(th*.4),2,Math.round(th*.4)); b.fillRect(x-1,base-1,4,1);
    for(const [cx,cy,q] of L.sort((a,c)=>a[1]-c[1])) for(let j=-Math.ceil(q);j<=q;j++) for(let i=-Math.ceil(q);i<=q;i++){ const d = (i*i+j*j)/(q*q); if(d>1 || d>.72 && rnd()<.22) continue; const l = .5+(i*side*-1)/q*-.28-j/q*.34+(rnd2(x+i,j+cy)-.5)*.26; b.fillStyle = T[step(l,6,x+i,base+j,.4)]; b.fillRect(Math.round(x+cx+i),Math.round(base+cy+j),1,1); } }
  function backwoods(b, W, base, col, snow, dark){ const rnd = seeded('backwoods'); for(let x=-2;x<W+4;x+=4+Math.floor(rnd()*5)) pine(b, x, base, 9+Math.floor(rnd()*8), col, snow, -1, dark); }
  // The mushroom forest: tall caps with gills below and glowing spots.
  function shroom(b, x, base, th, w, stem, cap, spot, side, dark){
    const S = ramp(stem, dark), C = ramp(cap, dark), top = base-th, h = Math.max(4,Math.round(w*.85)); for(let y=top+h-1;y<base;y++){ const q = (y-top)/th, k = q>.85 ? 2 : 1; for(let i=-k;i<=k;i++){ b.fillStyle = S[y<top+h+2 ? 0 : i*side>0 ? 4 : i ? 1 : 3]; b.fillRect(x+i,y,1,1); } }
    for(let j=0;j<h;j++){ const half = Math.round(w*Math.sqrt(1-((h-1-j)/h)**2)); for(let i=-half;i<=half;i++){ const u = i/(w||1)*side; b.fillStyle = C[j===h-1 ? (i&1 ? 0 : 1) : step(.5+u*.34-(j/h-.4)*.42,6,x+i,top+j,.4)]; b.fillRect(x+i,top+j,1,1); } }
    b.fillStyle = spot; for(const [i,j,k] of [[-.5,.55,1],[.1,.25,2],[.55,.6,1]]) b.fillRect(Math.round(x+i*w),top+Math.round(j*h),k,1); }
  // A burnt tree: forked, leaning, sometimes still glowing.
  function burnt(b, x, base, th, col, ember, side, seed){
    const rnd = seeded('burnt'+seed), lit = css(mix(col,[255,150,90],.2)), body = css(col), lean = (rnd()-.5)*.3, at = y => Math.round(x+(base-y)*lean); for(let y=base-th;y<base;y++){ const w = base-y<th*.35 ? 2 : 1; b.fillStyle = body; b.fillRect(at(y),y,w,1); if(w>1 && y%3){ b.fillStyle = lit; b.fillRect(at(y)+(side>0?1:0),y,1,1); } }
    for(let k=0;k<4;k++){ const y0 = base-Math.round(th*(.38+k*.15)), d = k&1 ? 1 : -1, len = 2+Math.floor(rnd()*3); for(let i=1;i<=len;i++){ b.fillStyle = body; b.fillRect(at(y0)+d*i,y0-Math.floor(i*.8),1,1); if(i===len && rnd()<.35){ b.fillStyle = ember; b.fillRect(at(y0)+d*i,y0-Math.floor(i*.8)-1,1,1); } } } }
  // The volcano: a cone of ribbed rock with a broken rim, and lava that finds its own way down.
  function volcano(b, cx, top, H, col, dark){
    const T = ramp(col, dark), rnd = seeded('volcano'); glow(b, cx, top-1, 22, [255,96,40], .3); let jl = 0, jr = 0;
    for(let y=top;y<H;y++){ const d = y-top; if(rnd()<.45) jl = Math.round(rnd()*2-1); if(rnd()<.45) jr = Math.round(rnd()*2-1); const l = Math.round(6+d*.72+d*d*.009)+jl, r = Math.round(6+d*.72+d*d*.009)+jr; for(let x=-l;x<=r;x++){ const u = x/(l+3), rib = Math.sin(u*13+d*.12*(u<0?-1:1)+Math.sin(d*.5)*.6), rim = d<2 && Math.abs(x)<5; if(d===0 && rnd2(x,3)<.35) continue; b.fillStyle = rim ? '#ff9c3a' : T[Math.max(0,Math.min(5,(u<-.35?3:u<.1?2:1)+(rib>.55?1:rib<-.6?-1:0)))]; b.fillRect(cx+x,y,1,1); if(line[cx+x]==null || y<line[cx+x]) line[cx+x] = y; } }
    for(const [x0,len,dir,w0] of [[-4,24,-.62,2],[0,40,.1,3],[4,19,.66,2]]){ let x = cx+x0; for(let i=0;i<len;i++){ x += dir+Math.sin(i*.7+x0)*.55; const q = i/len, w = q<.55 ? w0 : q<.85 ? Math.max(1,w0-1) : 1, X = Math.round(x), y = top+1+i; if(y>=H) break; b.fillStyle = q<.5 ? '#c93a1c' : '#7c1f1a'; b.fillRect(X-1,y,w+2,1); b.fillStyle = q<.3 ? '#ffe08a' : q<.6 ? '#ff9c3a' : q<.85 ? '#ec5a22' : '#b8321c'; b.fillRect(X,y,w,1); } } }

  // Paths trodden between places (the Camp page): each is [how wide, ...the points it runs through], wider towards you, with a ragged edge.
  function trodden(b, W, H, top, roads, dirt, rnd){
    for(const [wide,...P] of roads){ const n = P.length-1, seen = new Map(), at = t => { const i = Math.min(n-1,Math.floor(t*n)), u = t*n-i, p = k => P[Math.max(0,Math.min(n,k))], [a,q,c,d] = [p(i-1),p(i),p(i+1),p(i+2)]; return [0,1].map(k=>.5*(2*q[k]+(c[k]-a[k])*u+(2*a[k]-5*q[k]+4*c[k]-d[k])*u*u+(3*q[k]-a[k]-3*c[k]+d[k])*u*u*u)); }, far = P.reduce((m,p,i)=>i ? m+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]) : 0, 0), steps = Math.ceil(far/1.4);
      for(let s=0;s<=steps;s++){ const t = s/steps, [cx,cy] = at(t), r = wide*(.55+.45*Math.min(1,(cy-top)/(H-top)*1.4))+Math.sin(t*far*.12)*.6; for(let y=-Math.ceil(r);y<=r;y++) for(let x=-Math.ceil(r*1.5);x<=r*1.5;x++){ const d = Math.hypot(x/1.5,y)/r, X = Math.round(cx+x), Y = Math.round(cy+y); if(d>1 || Y<=top+1 || Y>=H || X<0 || X>=W) continue; const k = X+Y*W, was = seen.get(k); if(was===undefined || was>d) seen.set(k,d); } }
      for(const [k,d] of seen){ const X = k%W, Y = (k-X)/W; if(d>.8 && rnd()<(d-.75)*2.4) continue; b.fillStyle = dirt[d>.86 ? 2 : rnd()<.07 ? 1 : rnd()<.1 ? 5 : (X+Y*3)%7<2 ? 4 : 3]; b.fillRect(X,Y,1,1); } } }
  // Grass, snow, moss, sand, rock or ash: patches of light and dark, a worn path, and what grows or lies there. kind is a boss scene or a season; tint(c) turns a day colour into the light of now.
  const FLOWERS = { spring:[[244,170,200],[250,240,236],[248,214,96],[180,150,236]], summer:[[250,240,236],[248,214,96],[226,96,84]], autumn:[[222,120,46],[196,70,44],[232,178,70]] };
  function ground(b, W, H, top, gr, kind, tint, dark, roads){
    const rnd = seeded('ground'), snowy = kind==='winter' || kind==='aurora', bare = ['cinder','sand','dune','cave','cobble','crag'].includes(kind), T = ramp(gr, dark), edge = x => top+Math.round(1.6*Math.sin(x*.06)+.8*Math.sin(x*.17+1)+1), dot = (x,y,c,w=1,h=1) => { b.fillStyle = c; b.fillRect(x,y,w,h); };
    for(let x=0;x<W;x++) for(let y=edge(x);y<H;y++){ const d = (y-top)/(H-top), v = .6-d*.2+Math.sin(x*.052+y*.3)*.09+Math.sin(x*.021-y*.36+2)*.09+Math.sin(x*.13+y*.7)*.035+(y===edge(x)?.3:0); dot(x,y,T[step(snowy?v+.12:v,6,x,y,.45)]); }
    if(kind==='cobble') for(let y=top+3,h=2,n=0;y<H;y+=h,n++){ h = 3+Math.floor((y-top)/20); const w = h*2+2; for(let x=-(n&1?w>>1:0),k=0;x<W;k++){ const q = w+Math.floor(rnd2(k,n)*3)-1, v = .5+(rnd2(k*3,n)-.5)*.34; for(let j=0;j<h;j++) for(let i=0;i<q;i++) dot(x+i,y+j,T[j===h-1||i===q-1 ? 1 : step(v+(j===0?.2:0),6,x+i,y+j,.3)]); x += q; } }
    // the worn path from the tent to the fire, with a ragged edge
    const dirt = ramp(mix(gr,kind==='cinder'?[40,28,32]:[122,84,54],snowy?.24:kind==='sand'||kind==='dune'||kind==='cave'?.2:.42), dark); if(roads) trodden(b, W, H, top, roads, dirt, rnd); else if(kind!=='cobble') for(let x=Math.round(W*.55);x<W*.85;x++){ const q = (x/W-.55)/.3, m = top+40-q*20-Math.sin(q*Math.PI)*3, r = 3.4-q*1.2+Math.sin(x*.5)*.5+rnd()*.7; for(let y=Math.round(m-r);y<=m+r && y<H;y++){ const c = dirt[Math.abs(y-m)>r-.8 ? 2 : rnd()<.1 ? 1 : rnd()<.14 ? 5 : y<m ? 4 : 3]; if(Math.abs(y-m)<=r*Math.min(1,.2+q*6)) dot(x,y,c); } }   // it runs out in a point near the fire
    // tufts along the far edge, then bigger ones nearer by
    if(!snowy && !bare) for(let x=1;x<W;x+=2+Math.floor(rnd()*4)) dot(x, edge(x)-1-(rnd()<.3?1:0), T[rnd()<.5?4:3], 1, 2);
    const stone = ramp(tint(kind==='cinder' ? [92,74,78] : kind==='dune' ? [186,118,82] : kind==='cave' ? [104,98,142] : [138,138,150]), dark), spots = Math.round(W*(snowy?.2:bare?.24:.42));
    for(let n=0;n<spots;n++){ const x = Math.floor(rnd()*W), y = top+5+Math.floor(rnd()**.8*(H-top-6)), k = rnd(), near = y>top+13;
      if(k<.1){ dot(x,y-1,stone[4],2); dot(x-1,y,stone[3],2); dot(x+1,y,stone[1],2); dot(x-1,y+1,T[0],4); }
      else if(snowy){ if(k<.55){ dot(x,y-1,T[5],4); dot(x-1,y,T[4],6); dot(x,y+1,T[1],6); } else { const tw = css(tint([104,80,72])); dot(x,y-2,tw,1,3); dot(x+1,y-1,tw); dot(x-1,y-2,tw); } }
      else if(kind==='cinder'){ if(k<.6){ let px = x, py = y; for(let i=0;i<5+rnd()*6;i++){ dot(px,py,i%3 ? '#8e2a1c' : '#ec6a22'); dot(px,py+1,T[0]); px++; if(rnd()<.45) py += rnd()<.5?-1:1; } } else dot(x,y,T[0],3); }
      else if(kind==='sand'){ if(k<.35){ dot(x,y-1,css(tint([250,222,206])),2); dot(x,y,css(tint([222,150,134])),3); } else if(k<.42){ const c = css(tint([226,104,72])); dot(x-1,y,c,3); dot(x,y-1,c,1,3); } else for(let i=0;i<7;i++) dot(x+i,y+Math.round(Math.sin(i*.8)*.6),T[i&1?1:2]); }   // shells, starfish, ripples
      else if(kind==='dune'){ const n = 8+Math.floor(rnd()*14); for(let i=0;i<n;i++){ const q = y+Math.round(Math.sin(i*.35+x)*1.2); dot(x+i,q,T[5]); dot(x+i,q+1,T[2]); } }
      else if(kind==='cobble'){ if(k<.3) dot(x,y,T[5],2); }
      else if(kind==='crag'){ if(k<.4){ const w = 3+Math.floor(rnd()*4); for(let j=0;j<w-1;j++) dot(x-j,y-w+j,stone[j?3:5],j*2+1); dot(x+1,y-w+2,stone[1],w-2,w-3>0?w-3:1); dot(x-w+1,y-1,T[0],w*2-1); } else { dot(x,y-2,T[4],1,2); dot(x+1,y-1,T[3]); dot(x-1,y-1,T[5]); } }
      else if(kind==='cave'){ if(k<.4){ const c = rnd()<.5 ? ['#a8fff0','#3a9aa8'] : ['#dccbff','#7a62c8']; dot(x,y-3,c[0],1,3); dot(x+1,y-2,c[1],1,2); dot(x-1,y-1,c[1]); } else dot(x,y,T[0],3); }
      else { dot(x,y-(near?2:1),T[5],1,near?2:1); dot(x+1,y-1,T[4],1,2); dot(x-1,y-1,T[3],1,2); if(near) dot(x+2,y-2,T[4],1,2); dot(x-1,y+1,T[1],near?4:3); } }
    if(kind==='caps') for(let n=0;n<W*.12;n++){ const x = Math.floor(rnd()*W), y = top+6+Math.floor(rnd()*(H-top-9)), c = rnd()<.5 ? ['#a8fff0','#3aa8a8'] : ['#ffc4f6','#a452b4']; dot(x,y,css(tint([200,190,214])),1,2); dot(x-1,y-1,c[1],3); dot(x,y-2,c[0]); }
    const F = FLOWERS[kind]; if(F) for(let n=0;n<W*(kind==='summer'?.12:.24);n++){ const x = Math.floor(rnd()*W), y = top+4+Math.floor(rnd()*(H-top-6)), c = tint(F[Math.floor(rnd()*F.length)]); if(kind==='autumn'){ dot(x,y,css(c),2); dot(x+1,y+1,css(mix(c,[40,20,30],.4))); } else { dot(x,y,T[1],1,2); dot(x-(y>top+12?1:0),y-1,css(c),y>top+12?3:1); if(y>top+12){ dot(x,y-2,css(c)); dot(x,y-1,css(mix(c,[255,220,90],.6))); } } }
    if(snowy) for(let n=0;n<W*.1;n++) dot(Math.floor(rnd()*W), top+4+Math.floor(rnd()*(H-top-5)), dark>.5?'#cfe0ff':'#ffffff'); }
  // A soft patch of shade so buildings stand on the ground instead of floating.
  function shadow(b, x, y, r){ b.fillStyle = 'rgba(8,8,24,.26)'; for(let j=-1;j<=1;j++){ const w = j ? r-2 : r; b.fillRect(Math.round(x-w),y+j,w*2+1,1); } }

  /* ---- Moving ---- */
  let puffs = [], glowCv = null;
  // Painting another place makes new hills and clouds. keep() holds on to the ones of the camp and gives back a function that brings them back.
  const keep = () => { const l = line, p = puffs; line = l.slice(); return () => { line = l; puffs = p; }; };
  function makeClouds(top, bot, dark, low){
    const rnd = seeded('clouds'), body = mix(mix(bot,WHITE,.5*(1-dark)+.05),[255,170,150],low*.35), T = [mix(body,top,.62),mix(body,top,.4),mix(body,top,.18),body,mix(body,WHITE,.45*(1-dark)+.06),mix(body,WHITE,.8*(1-dark)+.12)].map(css);
    puffs = [0,1,2,3,4].map(i=>{ const w = 26+Math.floor(rnd()*26), h = 9+Math.floor(rnd()*4), c = document.createElement('canvas'), n = 4+Math.floor(w/9), D = []; c.width = w; c.height = h; const p = c.getContext('2d');
      for(let j=0;j<n;j++){ const q = j/(n-1), big = Math.sin(q*Math.PI), r = 1.8+big*(h*.3)+rnd()*1.6; D.push([r+(w-2*r)*q, h-1-r*(.3+rnd()*.6*big), r]); }   // small puffs at the ends, tall ones in the middle, all on a flat base
      for(let x=0;x<w;x++) for(let y=0;y<h;y++){ let l = -1; for(const [a,q,r] of D){ const u = (x-a)/r, v = (y-q)/r, d = u*u+v*v; if(d<=1) l = Math.max(l, .5-u*.2-v*.42+Math.sqrt(1-d)*.12); } if(l<0) continue; if(y===h-1 && (x<3 || x>w-4)) continue; p.fillStyle = T[step(l-(y/h-.5)*.35, 6, x, y, .4)]; p.fillRect(x,y,1,1); }
      return { c, w, x:rnd()*400, y:2+Math.round(i*4.2+rnd()*4), v:.7+rnd()*1.1 }; }); }
  function clouds(g, W, s, dark){ g.globalAlpha = .92-dark*.45; for(const p of puffs) g.drawImage(p.c, Math.round((p.x+s*p.v)%(W+p.w+40))-p.w, p.y); g.globalAlpha = 1; }
  // Every so often a few birds cross by day, and a star falls by night.
  function birds(g, W, s){ const q = s%47; if(q>17) return; g.fillStyle = 'rgba(28,32,48,.8)'; const n = Math.floor(s/47), y0 = 12+n*7%14; [[0,0],[-7,3],[-13,-1],[-17,5]].forEach(([dx,dy],i)=>{ const x = Math.round(q/17*(W+34)+dx-4), y = Math.round(y0+dy+Math.sin(s*1.2+i)*1.4), up = Math.sin(s*9+i*1.9)>0; g.fillRect(x,y,1,1); g.fillRect(x-1,y+(up?-1:0),1,1); g.fillRect(x+1,y+(up?-1:0),1,1); g.fillRect(x-2,y+(up?-1:1),1,1); g.fillRect(x+2,y+(up?-1:1),1,1); }); }
  function fallingStar(g, W, s){ const q = s%23/.9; if(q>1) return; const n = Math.floor(s/23), x0 = (n*53%60+20)/100*W, y0 = 3+n*11%12; for(let i=0;i<11;i++){ const v = q*34-i; if(v<0) break; if(Math.round(y0+v*.42)>=skyline(Math.round(x0+v))) continue; g.globalAlpha = (1-i/11)*(1-q*q); g.fillStyle = i<2 ? '#fff' : '#b8c8ff'; g.fillRect(Math.round(x0+v),Math.round(y0+v*.42),1,1); } g.globalAlpha = 1; }
  // Smoke climbs, sways and thins out.
  function smoke(g, x, y, s, n, tall, a, dark){ g.fillStyle = dark>.5 ? '#8a90b4' : '#e6e4e4'; for(let i=0;i<n;i++){ const q = (s*.2+i/n)%1, w = q<.3 ? 1 : q<.65 ? 2 : 3; g.globalAlpha = a*Math.sin(Math.min(1,q*4)*1.57)*(1-q); g.fillRect(Math.round(x+Math.sin(q*5+i*2.1+s*.4)*(1+q*5)+q*6), Math.round(y-q*tall), w, w>1?2:1); } g.globalAlpha = 1; }
  // A swallow-tailed flag: outlined, lit along the top, darker in the folds.
  function flag(g, x, y, s, col, w){ const at = i => y+Math.round(Math.sin(s*4-i*.9)*Math.min(1,i*.4)); g.fillStyle = css(mix(col,[14,8,14],.86)); for(let i=0;i<w;i++){ const Y = at(i); if(i<w-2){ g.fillRect(x+i,Y-1,1,6); g.fillRect(x+i+1,Y,1,4); } else for(const j of [0,3]){ g.fillRect(x+i,Y+j-1,1,3); g.fillRect(x+i+1,Y+j,1,1); } }
    const edge = css(mix(col, [255,244,206], .4)); for(let i=0;i<w;i++){ const fold = Math.sin(s*4-i*.9)*.16, to = fold>.08 ? [255,244,206] : [50,20,56], Y = at(i); g.fillStyle = edge; g.fillRect(x+i,Y,1,1); if(i<w-2){ g.fillStyle = css(mix(col, to, Math.abs(fold))); g.fillRect(x+i,Y+1,1,2); } g.fillStyle = css(mix(col, to, Math.abs(fold)+.16)); g.fillRect(x+i,Y+3,1,1); } }
  // A soft light around a lamp, dithered so it stays made of pixels.
  function glow(b, x, y, r, col, a){ for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){ const n = Math.floor((1-Math.hypot(i,j)/r)*4+dith(x+i&3,y+j&3)-.1); if(n>0){ b.fillStyle = `rgba(${col.join()},${n*a*.3})`; b.fillRect(x+i,y+j,1,1); } } }
  // The same light for things that move: painted once for each size, then stamped. x and y are whole pixels.
  const lights = {}, LIGHTS = 300;   // so many are kept: fireworks bloom in ever new sizes and places
  function glowing(g, x, y, r, col, a){
    r = Math.round(r*4)/4; const key = col+'|'+r+'|'+(x&3)+(y&3), C = Math.ceil(r/4)*4+4; let c = lights[key]; if(!c){ const old = Object.keys(lights); if(old.length>=LIGHTS) delete lights[old[0]]; c = lights[key] = document.createElement('canvas'); c.width = c.height = C*2+4; glow(c.getContext('2d'), C+(x&3), C+(y&3), r, col, 1/1.2); }
    g.globalAlpha = Math.min(1, a*1.2); g.drawImage(c, x-(x&3)-C, y-(y&3)-C); g.globalAlpha = 1; }
  // Warm light from the fire that falls on everything near it.
  function firelight(g, x, y, a){
    if(a<=.01) return; if(!glowCv){ glowCv = document.createElement('canvas'); glowCv.width = 121; glowCv.height = 81; const c = glowCv.getContext('2d'); for(let j=0;j<81;j++) for(let i=0;i<121;i++){ const v = 1-Math.hypot((i-60)/60,(j-50)/(j<50?50:30)), n = Math.floor(v*5+dith(i,j)-.2); if(n>0){ c.fillStyle = `rgba(255,136,44,${n*.13})`; c.fillRect(i,j,1,1); } } }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1,a); g.drawImage(glowCv, x-60, y-50); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  return { keep, mix, css, ramp, step, rnd2, flat, mark, range, sky, sun, moon, skyline, mountains, volcano, mist, pine, leafy, shroom, burnt, backwoods, ground, shadow, makeClouds, clouds, birds, fallingStar, smoke, flag, glow, glowing, firelight };
})();
