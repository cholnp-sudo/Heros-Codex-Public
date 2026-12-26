/* ============ Figures: a companion as a real thing with a front, sides and a back ============ */
// A companion is drawn from shapes that have a depth (19-companion-models). Here those shapes are filled with small blocks, one for each pixel and just as deep, so the figure seen from the front is the picture in the app, pixel for pixel.
// FIG3D.make(name, look, stop) works one out in short pauses and gives { N, D, col, colors, lit, quads, lo, hi }: the blocks (0 is air), the colour of each, which colours glow, and the outside as flat faces. stop() true: nobody waits for it any more.
// x runs to the right, y down and z towards you, all in blocks. The viewer is in 48-figure-show.js, the file for the iPhone in 48-figure-file.js.
const FIG3D = (()=>{
  const REST = 8;   // milliseconds of work before the page gets its turn
  const { max, min, abs, sqrt, floor, ceil, round, hypot } = Math, clamp = (v,a,b) => v<a ? a : v>b ? b : v;
  const BEND = x => { const d = max(0, abs(x-50)-10); return d*d*.011+d*.1; };   // wings and tails behind the body sweep back instead of standing flat like a fan

  // A colour as the app writes it, hsl(h s% l%), as #rrggbb.
  const hex = c => { if(c[0]==='#') return c; const [h,s,l] = c.match(/[\d.]+/g).map(Number), a = s/100*min(l,100-l)/100; return '#'+[0,8,4].map(n=>{ const k = (n+h/30)%12; return round(255*(l/100-a*max(-1,min(k-3,9-k,1)))).toString(16).padStart(2,'0'); }).join(''); };

  // Which part of the companion each block belongs to, and which way it faces there.
  function* blocks(name, look){
    const F = modelFrame(name, 0), M = MODELS[name].f(0), N = F.N, NN = N*N, fit = MODELS[name].fit||1, ox = 50-50*fit, oy = 96-96*fit, u = 100*fit/N, parts = figureShapes(name, M.parts), marks = M.decals||[], glow = M.glow||{}, ink = modelInk(name, look, F);
    // The part an eye sits on is a face: what is painted on it stays in front.
    const eyes = M.eyes||[], aside = eyes.length===1 && abs(eyes[0].x-50)>8, face = new Set(); if(!aside) for(const e of eyes) for(const p of parts) if(p.tag && p.k===0 && ((e.x-p.x)/p.rx)**2+((e.y-p.y)/p.ry)**2<1.8) face.add(p.tag);   // aside: it stands sideways, with an eye on each side of its head
    // Some are built of flat shapes only (the stone golem, the one of books). Those get a body.
    let flats = 0, rounds = 0; for(const p of parts){ const a = (p.box[2]-p.box[0])*(p.box[3]-p.box[1]); if(p.k===2) flats += p.z<-3 ? 0 : a*.7; else rounds += a*(p.k===1 ? .3 : .78); } const stout = flats>rounds*2, wide = p => p.k===2 && p.z>-4 && p.box[0]<44 && p.box[2]>56 && p.box[3]-p.box[1]>12;   // wide: a robe, a crown
    let z0 = 1e9, z1 = -1e9; for(const p of parts){ const r = p.k===0 ? p.rz : p.k===1 ? p.R+(p.Z ? 8 : 0) : p.deep || (p.hoop ? p.hoop[2]+2 : 11), b = p.z<2 && !p.Z ? max(BEND(p.box[0]), BEND(p.box[2])) : 0; z0 = min(z0, (p.Z ? min(...p.Z) : p.z)-b-r-u); z1 = max(z1, (p.Z ? max(...p.Z) : p.z)+r+u); }
    const D = ceil((z1-z0)/u)+1, S = NN*D, near = new Float32Array(S).fill(9), who = new Uint8Array(S), nx = new Int8Array(S), ny = new Int8Array(S), nz = new Int8Array(S), mats = [''], letter = m => { let k = mats.indexOf(m); if(k<0) k = mats.push(m)-1; return k; };
    yield;
    for(const p of parts){ const B = p.box, i0 = max(0,floor((B[0]-ox)/u)), i1 = min(N-1,ceil((B[2]-ox)/u)), j0 = max(0,floor((B[1]-oy)/u)), j1 = min(N-1,ceil((B[3]-oy)/u)), here = p.tag ? marks.filter(d=>d.on===p.tag) : [];
      for(let j=j0;j<=j1;j++){ for(let i=i0;i<=i1;i++){ const x = (i+.5)*u+ox, y = (j+.5)*u+oy; let half = 0, flat = 0, hx = 0, hy = 0, t = 0, mid = p.z, bore = 0;   // half: how deep the shape is here, on both sides of mid, and bore how much of that is hollow. flat: how far out from its middle, 0 to 1
        if(p.k===0){ const dx = x-p.x, dy = y-p.y, a = (dx*p.c+dy*p.s)/p.rx, b = (-dx*p.s+dy*p.c)/p.ry, q = a*a+b*b; if(q>=1) continue; flat = q; half = p.rz*sqrt(1-q); hx = a/p.rx*p.c-b/p.ry*p.s; hy = a/p.rx*p.s+b/p.ry*p.c; }
        else if(p.k===1){ let best = 1; const L = p.P.length-1; for(let s=0;s<L;s++){ const A = p.P[s], C = p.P[s+1], vx = C[0]-A[0], vy = C[1]-A[1], g = clamp(((x-A[0])*vx+(y-A[1])*vy)/(vx*vx+vy*vy||1),0,1), dx = x-A[0]-vx*g, dy = y-A[1]-vy*g, dd = dx*dx+dy*dy; if(dd>p.R2+u*u) continue; const e = (s+g)/L, r = max(p.rr(e), u*.55), d = sqrt(dd)/r; if(d<best){ best = d; t = e; hx = dx/r; hy = dy/r; half = r; if(p.Z){ mid = p.Z[s]+(p.Z[s+1]-p.Z[s])*g; bore = min(8, abs(p.Z[s+1]-p.Z[s])/(hypot(vx,vy)||1)*u*.6); } } } if(!half) continue; flat = best*best; half = half*sqrt(1-flat)+bore; bore = 0; }
        else { const Q = p.pts, n = Q.length; let inside = false, dm = 1e9, ex = 0, ey = 0; for(let a=0,b=n-1;a<n;b=a++) if((Q[b][1]>y)!==(Q[a][1]>y) && x<(Q[a][0]-Q[b][0])*(y-Q[b][1])/(Q[a][1]-Q[b][1])+Q[b][0]) inside = !inside; if(!inside) continue;
          for(let a=0,b=n-1;a<n;b=a++){ const vx = Q[a][0]-Q[b][0], vy = Q[a][1]-Q[b][1], g = clamp(((x-Q[b][0])*vx+(y-Q[b][1])*vy)/(vx*vx+vy*vy||1),0,1), dx = Q[b][0]+vx*g-x, dy = Q[b][1]+vy*g-y, d = hypot(dx,dy); if(d<dm){ dm = d; ex = dx; ey = dy; } } const b = max(0,1-dm/p.bev); half = u*(.6+(1-b)*.9); if(stout && p.z>=-3 || wide(p)) half = max(half, 10*sqrt(1-(1-min(dm/10,1))**2)); if(p.deep) half = p.deep*(1-.45*max(0,1-dm/p.edge)**2); if(p.hoop){ const [cx,rx,rz] = p.hoop; half = max(u*1.2, rz*sqrt(max(0,1-((x-cx)/rx)**2))); bore = half-u*2.4; } hx = ex/(dm||1)*b*.75+p.tilt[0]; hy = ey/(dm||1)*b*.75+p.tilt[1]; flat = b*b*.5; }
        half = max(half, u*.51); const zc = mid-(p.z<2 && !wide(p) && !p.Z && !p.deep && !p.hoop ? BEND(x) : 0), base = typeof p.m==='function' ? p.m(t) : p.m; let worn = base; for(const d of here) if(d.test(x,y)) worn = d.m; const front = letter(worn), back = stout || p.only || face.has(p.tag) ? letter(base) : front;
        for(let k=max(0,floor((zc-half-z0)/u)); k<=min(D-1,floor((zc+half-z0)/u)); k++){ const dz = (k+.5)*u+z0-zc; if(abs(dz)>half || abs(dz)<bore) continue; const a = k*NN+j*N+i, out = flat+(1-flat)*(dz/half)**2; if(near[a]<=8 && near[a]>out) continue;
          near[a] = out; who[a] = dz<half*(p.only||-.3) ? back : front; const w = p.k===0 ? dz/(p.rz*p.rz) : p.k===1 ? dz/half*sqrt(1-flat) : dz<0 ? -.7 : .7, L = 100/(hypot(hx,hy,w)||1); nx[a] = hx*L; ny[a] = hy*L; nz[a] = w*L; } }
        yield; } }
    // The picture in the app has the last word on the outline: no block outside it, and none missing inside.
    const pix = new Array(NN).fill(null); for(const [i,j,m,t] of F.out) if(t>=0) pix[j*N+i] = [m,t]; const front = new Int16Array(NN).fill(-1);
    for(let c=0;c<NN;c++) if(!pix[c]) for(let k=0;k<D;k++) near[k*NN+c] = 9;
    yield* settle(near, [who,nx,ny,nz], N, D);
    for(let c=0;c<NN;c++){ if(!pix[c]) continue; let last = -1; for(let k=0;k<D;k++) if(near[k*NN+c]<=8){ if(last>=0 && k-last>1 && k-last<7) for(let q=last+1;q<k;q++){ const a = q*NN+c, b = (q-last<k-q ? last : k)*NN+c; near[a] = near[b]; who[a] = who[b]; nx[a] = nx[b]; ny[a] = ny[b]; nz[a] = nz[b]; } last = k; } front[c] = last; }   // what floats just before the body is joined to it
    yield;
    for(let c=0;c<NN;c++) if(pix[c] && front[c]<0){ const i = c%N, L = []; for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]){ const d = c+y*N+x; if(i+x>=0 && i+x<N && d>=0 && d<NN && front[d]>=0) L.push(front[d]); } const k = L.length ? L[0] : clamp(round(F.relief.map[c]-z0/u),0,D-1), a = k*NN+c; near[a] = 1; who[a] = letter(pix[c][0]); nz[a] = 100; front[c] = k; }
    // Colours: the front is the picture itself. The rest is shaded the same way, as if you had walked round it with the light.
    const colors = [''], ids = {}, lit = new Set(), colour = (c, shine) => { const key = c+(shine ? '*' : ''); if(!ids[key]){ ids[key] = colors.push(hex(c))-1; if(shine) lit.add(ids[key]); } return ids[key]; }, col = new Uint16Array(S);
    for(let k=0;k<D;k++){ for(let c=0;c<NN;c++){ const a = k*NN+c; if(near[a]>8) continue; const m = mats[who[a]], X = nx[a]/100, Y = ny[a]/100, Z = nz[a]/100; let l = .2+.72*max(0, X*MOD_LIGHT[0]*clamp(Z*3,-1,1)+Y*MOD_LIGHT[1]+abs(Z)*MOD_LIGHT[2])-.07*Y; if(glow[m]) l = max(l, glow[m]);
        col[a] = colour(ink(m, clamp(floor(l*MOD_TONES), 0, MOD_TONES-1)), glow[m]); } yield; }
    for(let c=0;c<NN;c++) if(pix[c]) col[front[c]*NN+c] = colour(ink(pix[c][0], pix[c][1]), glow[pix[c][0]]);
    const under = new Map(), open = F.open.filter(([i,j])=>i>=0 && j>=0 && i<N && j<N && front[j*N+i]>=0), eyeOn = (a, c) => { if(aside) under.set(a, col[a]); col[a] = colour(c); }; for(const [i,j,c] of open) eyeOn(front[j*N+i]*NN+j*N+i, c);
    // Whoever stands sideways has the same eye on the other side: on the head itself, not on a wing or a mane that hangs before it, and up to two blocks nearer to the nose, or it would peep out as a black edge from behind. solid: for a head without a round shape to go by, where the whole column has to be one piece. The hedgehog's other eye would sit on its spines.
    if(aside && name!=='hedgehog') for(const [near,solid] of [[2,0],[1,0],[0,0],[1,1],[0,1]]){ const far = []; for(const [i0,j,c] of open){ const i = i0+(eyes[0].x>50 ? near : -near), x = (i+.5)*u+ox, y = (j+.5)*u+oy; if(i<0 || i>=N || !pix[j*N+i]) continue; let back = 1e9;
        for(const p of parts) if(p.k===0 && p.rx*p.ry>30){ const dx = x-p.x, dy = y-p.y, q = ((dx*p.c+dy*p.s)/p.rx)**2+((-dx*p.s+dy*p.c)/p.ry)**2; if(q<1 && ((eyes[0].x-p.x)/p.rx)**2+((eyes[0].y-p.y)/p.ry)**2<1) back = min(back, p.z-(p.z<2 ? BEND(x) : 0)-p.rz*sqrt(1-q)); }
        if(back>1e8 && !solid) continue; let k = solid ? front[j*N+i] : clamp(floor((back-z0)/u)+1, 0, D-1); while(k && col[((k-1)*N+j)*N+i]) k--; const a = (k*N+j)*N+i; if(col[a] && (solid || k*u+z0>back-4*u)) far.push([a,c]); }
      if(far.length<open.length*(near ? .97 : .5)) continue; for(const [a,c] of far) if(a!==front[a%NN]*NN+a%NN) eyeOn(a, c); break; }
    return { N, D, col, colors, lit, under, away:aside && eyes[0].x>50 ? -1 : 1 };   // under: what is under an eye on the side of a head. Its blocks have that color on the side that looks away from the nose, or the eye would show as a black edge from behind
  }

  // On the screen a mouth or a shine can float far before the body: nobody sees it from the front. Here it goes back to where it belongs: small things lie down on what is behind them, big ones move until they touch.
  function* settle(near, along, N, D){
    const NN = N*N, S = near.length, id = new Uint16Array(S), sets = []; let work = 0;
    for(let a=0;a<S;a++) if(near[a]<=8 && !id[a]){ const L = [a], n = sets.length+1; id[a] = n; for(let q=0;q<L.length;q++){ const b = L[q], x = b%N, y = floor(b/N)%N, z = floor(b/NN); for(let k=max(0,z-1);k<=min(D-1,z+1);k++) for(let j=max(0,y-1);j<=min(N-1,y+1);j++) for(let i=max(0,x-1);i<=min(N-1,x+1);i++){ const d = k*NN+j*N+i; if(near[d]<=8 && !id[d]){ id[d] = n; L.push(d); } } if(!(++work%3000)) yield; } sets.push(L); }
    if(sets.length<2) return; sets.sort((a,b)=>b.length-a.length); const body = new Uint8Array(S), main = sets[0]; let lo = D, hi = 0; for(const a of main){ body[a] = 1; lo = min(lo,floor(a/NN)); hi = max(hi,floor(a/NN)); }
    for(const L of sets.slice(1)){ const cols = new Map(); for(const a of L){ const c = a%NN, k = floor(a/NN), q = cols.get(c); if(!q) cols.set(c,[k,k]); else { q[0] = min(q[0],k); q[1] = max(q[1],k); } }
      const move = new Map(); let least = 1e9, sum = 0; cols.forEach(([a,b],c)=>{ let best = 1e9; for(let k=0;k<D;k++) if(body[k*NN+c]){ const d = k<a ? k+1-a : k>b ? k-1-b : 0; if(abs(d)<abs(best)) best = d; } if(best<1e9){ move.set(c,best); sum += best; if(abs(best)<abs(least)) least = best; } });
      const small = cols.size<56, mid = round((lo+hi)/2), k0 = floor(L.reduce((v,a)=>v+floor(a/NN),0)/L.length), all = move.size ? (small ? round(sum/move.size) : least) : small ? clamp(k0, floor((lo+mid)/2), ceil((hi+mid)/2))-k0 : 0;
      const by = c => small && move.has(c) ? move.get(c) : all, put = [];
      for(const a of L){ const k = clamp(floor(a/NN)+by(a%NN),0,D-1), t = k*NN+a%NN, v = [near[a],...along.map(A=>A[a])]; near[a] = 9; put.push([t,v]); }
      for(const [t,v] of put){ if(near[t]<=8 && body[t]) continue; near[t] = v[0]; along.forEach((A,i)=>{ A[t] = v[i+1]; }); body[t] = 1; } yield; } }

  // The outside: every face of a block that air from outside can reach. few: neighbours of one colour become one face, for the file. On the screen every block keeps its own, because where a long side meets two short ones a hair of light can shine through.
  // A face is o (its corner), du and dv (its two sides), a and s (the axis it looks along, and which way), v (its colour) and w (0 to 4: how much stands around it, for the shade in corners).
  function* skin(V, few){
    const { N, D, col } = V, NN = N*N, S = [N,N,D], step = [1,N,NN], air = new Uint8Array(col.length), at = (x,y,z) => x>=0 && y>=0 && z>=0 && x<N && y<N && z<D ? z*NN+y*N+x : -1, todo = [];
    for(let z=0;z<D;z++) for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(!x || !y || !z || x===N-1 || y===N-1 || z===D-1){ const a = at(x,y,z); if(!col[a]){ air[a] = 1; todo.push(a); } }
    let n = 0; while(todo.length){ const a = todo.pop(), x = a%N, y = floor(a/N)%N, z = floor(a/NN); for(const b of [x ? a-1 : -1, x<N-1 ? a+1 : -1, y ? a-N : -1, y<N-1 ? a+N : -1, z ? a-NN : -1, z<D-1 ? a+NN : -1]) if(b>=0 && !air[b] && !col[b]){ air[b] = 1; todo.push(b); } if(!(++n%6000)) yield; }
    const quads = [], lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9], mask = new Uint32Array(max(N,D)*max(N,D));
    for(let a=0;a<3;a++) for(const s of [-1,1]){ const b = (a+1)%3, c = (a+2)%3, W = S[b], H = S[c];
      for(let q=0;q<S[a];q++){ let any = false; const p = [0,0,0]; p[a] = q;
        for(let y=0;y<H;y++) for(let x=0;x<W;x++){ p[b] = x; p[c] = y; const here = at(p[0],p[1],p[2]), v = a===0 && s===V.away && V.under.get(here) || col[here]; let m = 0; const edge = q+s<0 || q+s>=S[a], out = here+s*step[a]; if(v && (edge || air[out])){ let w = 0; if(!few && !edge) for(let d=-1;d<=1;d++) for(let e=-1;e<=1;e++) if((d||e) && x+d>=0 && x+d<W && y+e>=0 && y+e<H && col[out+d*step[b]+e*step[c]]) w++; m = v*8+min(4,ceil(w/2)); any = true; } mask[y*W+x] = m; }
        if(any) for(let y=0;y<H;y++) for(let x=0;x<W;){ const v = mask[y*W+x]; if(!v){ x++; continue; } let w = 1, h = 1; while(few && x+w<W && mask[y*W+x+w]===v) w++; grow: while(few && y+h<H){ for(let i=0;i<w;i++) if(mask[(y+h)*W+x+i]!==v) break grow; h++; }
          for(let j=0;j<h;j++) mask.fill(0, (y+j)*W+x, (y+j)*W+x+w); const o = [0,0,0], du = [0,0,0], dv = [0,0,0]; o[a] = q+(s>0 ? 1 : 0); o[b] = x; o[c] = y; du[b] = w; dv[c] = h; quads.push({ o, du, dv, a, s, v:v>>3, w:v&7 }); for(let i=0;i<3;i++){ lo[i] = min(lo[i],o[i]); hi[i] = max(hi[i],o[i]+du[i]+dv[i]); } x += w; }
        if(q%4===3) yield; } }
    return { quads, lo, hi };
  }
  const corners = q => [[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>q.o.map((v,a)=>v+q.du[a]*i+q.dv[a]*j));   // in turn, against the clock as seen from outside once y points up

  async function inPauses(work, stop){ for(;;){ const t = performance.now(); let r; do{ r = work.next(); if(r.done) return r.value; } while(performance.now()-t<REST); await new Promise(f=>setTimeout(f)); if(stop && stop()) return null; } }
  function* whole(name, look){ const V = yield* blocks(name, look), all = yield* skin(V), { N, D, col } = V, { lo, hi } = all, L = [1e9,1e9], H = [-1e9,-1e9];
    for(let z=0;z<D;z++) for(let y=max(0,hi[1]-6);y<hi[1];y++) for(let x=0;x<N;x++) if(col[(z*N+y)*N+x]){ L[0] = min(L[0],x); H[0] = max(H[0],x+1); L[1] = min(L[1],z); H[1] = max(H[1],z+1); }
    const mid = i => { const m = (lo[i]+hi[i])/2; return clamp((L[i>>1]+H[i>>1])/2, m-5, m+5); }; return { ...V, ...all, cx:mid(0), cz:mid(2) }; }   // cx, cz: between its feet, what it turns round
  return { inPauses, skin, corners, make: (name, look, stop) => inPauses(whole(name, look||{}), stop) };
})();
