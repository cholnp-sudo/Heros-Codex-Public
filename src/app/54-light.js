/* ============ Real light ============ */
// Every companion and boss is worked out from shapes, so modelFrame() (19) knows which way each of its pixels faces and how far it stands out: its relief.
// Light.paint() uses that to light the finished picture again, pixel by pixel: the same pixels, five steps of light, dithered where two steps meet. No WebGL: a creature has 1,000 to 5,000 pixels.
// A light is { x, y, z, r, c, s }: where it is in the creature's own pixels (z towards you), how far it reaches, its colour and its strength.
const Light = (()=>{
  const DITH = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5), GAIN = [0,.2,.42,.68,.98,1.32], seen = {}, clamp = v => v<0 ? 0 : v>255 ? 255 : v;
  const rgb = s => seen[s] = seen[s] || (()=>{ if(s[0]==='#') return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)); let [h,S,l] = s.match(/[\d.]+/g).map(Number); if(s[0]==='r') return [h,S,l]; S /= 100; l /= 100; const a = S*Math.min(l,1-l), f = n => { const k = (n+h/30)%12; return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))); }; return [f(0),f(8),f(4)]; })();
  // Something that can be lit: a small canvas of its own and its colours as numbers. a and over: how much night (or a dimmed scene) lies over it.
  function body(name, opts, n){
    const N = n||MODELS[name].n||MOD_N, W = N+2, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d', { willReadFrequently:true }), img = g.createImageData(W,W);
    return { name, opts:{ ...opts, n:N }, N, W, cv, g, img, px:new Uint32Array(img.data.buffer), raw:{}, ink:{}, key:'' }; }
  function inks(B, F, a, over){   // for each colour letter: its outline and six tones under the night, as ready pixels, and what it gives back when lit
    const K = F.relief.keys, name = K.join(''), key = name+'|'+a+'|'+over; if(B.ink[key]) return B.ink[key]; const raw = B.raw[name] = B.raw[name] || (()=>{ const col = modelInk(B.name, B.opts, F); return K.map(m=>[-1,0,1,2,3,4,5].map(t=>rgb(col(m,t)))); })(), base = new Uint32Array(K.length*7), own = new Float32Array(K.length*3);
    K.forEach((m,i)=>{ for(let t=0;t<7;t++){ const c = raw[i][t], dim = F.glow[m] && t ? 0 : a, v = k => Math.max(0,Math.min(255,c[k]*(1-dim)+over[k]*dim))|0; base[i*7+t] = (255<<24)|(v(2)<<16)|(v(1)<<8)|v(0); } for(let k=0;k<3;k++) own[i*3+k] = raw[i][5][k]/255; });
    return B.ink[key] = { base, own }; }
  // First the picture as it is, then what each light adds. Pixels that look away from a light cost next to nothing, and on a big creature two neighbours share one look at it: only their dither differs.
  const keyOf = (i, L, a) => i+'|'+a+'|'+L.map(l=>[l.x,l.y,l.z,l.s].map(v=>Math.round(v*10)).join()).join(';');
  function work(B, i, L, a, over){
    const F = modelFrame(B.name, i, B.N), { base, own } = inks(B, F, a, over), { x, y, m, t, nx, ny, nz, z, ao, map, n } = F.relief, P = B.px, W = B.W, N = B.N, pairs = n>3000; P.fill(0); for(let k=0;k<n;k++) P[(y[k]+1)*W+x[k]+1] = base[m[k]*7+t[k]+1];
    for(const l of L){ const lx = l.x, ly = l.y, lz = l.z, s = l.s/(127*255), far = 1/(l.r*l.r), c0 = l.c[0]/255, c1 = l.c[1]/255, c2 = l.c[2]/255, cast = !!l.cast; let v = 0, last = -9;
      for(let k=0;k<n;k++){ const X = x[k], Y = y[k]; if(pairs && k-last===1 && X-x[last]===1){ if(v<.05) continue; }
        else { last = k; v = 0; const dx = lx-X, dy = ly-Y, dz = lz-z[k], face = nx[k]*dx+ny[k]*dy+nz[k]*dz; if(face<=0) continue; const d2 = dx*dx+dy*dy+dz*dz+1, near = s*ao[k]/(1+d2*far); if(near<.0004) continue; const inv = 1/Math.sqrt(d2); v = near*face*inv; if(v<.05) continue;
          if(cast){ const sx = dx*inv, sy = dy*inv, sz = dz*inv; for(let e=2;e<15;e+=e<6?2:4){ const U = (X+sx*e+.5)|0, V = (Y+sy*e+.5)|0; if(U<0||V<0||U>=N||V>=N) break; if(map[V*N+U]>z[k]+sz*e+2.2){ v *= .3; break; } } } }   // something of its own stands in the way
        let q = t[k]<0 ? (v*5+.2)|0 : (v*5+.5+DITH[(Y&3)*4+(X&3)]*.62)|0; if(q<1) continue; if(q>5) q = 5; const G = GAIN[q]*255, hot = q>4 ? 26 : 0, M = m[k]*3, at = (Y+1)*W+X+1, p = P[at], r = (p&255)+(own[M]*G+hot)*c0, g = (p>>8&255)+(own[M+1]*G+hot)*c1, b = (p>>16&255)+(own[M+2]*G+hot)*c2;
        P[at] = (255<<24)|((b>255?255:b)<<16)|((g>255?255:g)<<8)|(r>255?255:r); } }
  }
  function paint(B, i, L, a=0, over=[16,18,52]){ const key = keyOf(i, L, a); if(key!==B.key){ B.key = key; work(B, i, L, a, over); B.g.putImageData(B.img,0,0); } return B.cv; }
  // The same, but the picture is kept, since the campfire comes back to the same few strengths all the time. kept() finds one again, keep() makes it.
  const kept = (B, i, L, a) => B.kept && B.kept.get(keyOf(i, L, a));
  function keep(B, i, L, a, over){ const M = B.kept = B.kept || new Map(), c = document.createElement('canvas'); if(M.size>=160) M.delete(M.keys().next().value); work(B, i, L, a, over); c.width = c.height = B.W; c.getContext('2d').putImageData(B.img,0,0); M.set(keyOf(i, L, a), c); return c; }
  // Things without a relief (the egg, a chest, a building) get a rounded one from their outline: the middle faces you, the sides turn away.
  function rounded(cv){ const w = cv.width, h = cv.height, D = cv.getContext('2d').getImageData(0,0,w,h), A = D.data, nx = new Float32Array(w*h), ny = new Float32Array(w*h);
    for(let y=0;y<h;y++){ let a = -1, b = -1; for(let x=0;x<w;x++) if(A[(y*w+x)*4+3]>120){ if(a<0) a = x; b = x; } for(let x=a;a>=0&&x<=b;x++) nx[y*w+x] = b>a ? ((x-a)/(b-a)*2-1)*.92 : 0; }
    for(let x=0;x<w;x++){ let a = -1, b = -1; for(let y=0;y<h;y++) if(A[(y*w+x)*4+3]>120){ if(a<0) a = y; b = y; } for(let y=a;a>=0&&y<=b;y++) ny[y*w+x] = b>a ? ((y-a)/(b-a)*2-1)*.7 : 0; }
    return { w, h, A, nx, ny }; }
  function round(cv, L){ const { w, h, A, nx, ny } = rounded(cv), out = document.createElement('canvas'); out.width = w; out.height = h; const g = out.getContext('2d'), I = g.createImageData(w,h), Q = I.data;
    for(let y=0,p=0;y<h;y++) for(let x=0;x<w;x++,p+=4){ if(!A[p+3]) continue; const i = y*w+x; let c = [A[p],A[p+1],A[p+2]]; for(const l of L){ const dx = l.x-x, dy = l.y-y, dz = l.z, d = Math.hypot(dx,dy,dz)+.1, nz = Math.sqrt(Math.max(0,1-nx[i]**2-ny[i]**2)); const v = (nx[i]*dx+ny[i]*dy+nz*dz)/d*l.s/(1+d*d/(l.r*l.r)), q = Math.max(0,Math.min(5,Math.floor(v*5+.5+DITH[(y&3)*4+(x&3)]*.9))); if(q) c = c.map((u,k)=>u+(u*1.5+24)*GAIN[q]*l.c[k]/255); } Q[p] = clamp(c[0]); Q[p+1] = clamp(c[1]); Q[p+2] = clamp(c[2]); Q[p+3] = A[p+3]; }
    g.putImageData(I,0,0); return out; }
  // A canvas filled in one go: f(x, y) gives [r, g, b, alpha], or nothing where it stays empty.
  function pic(w, h, f){ const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w,h), D = I.data; for(let y=0,p=0;y<h;y++) for(let x=0;x<w;x++,p+=4){ const v = f(x,y); if(!v) continue; D[p] = v[0]; D[p+1] = v[1]; D[p+2] = v[2]; D[p+3] = v[3]*255; } g.putImageData(I,0,0); return c; }
  // A pool of light on the ground, dithered, painted once for each size and colour.
  const pools = {}; function pool(g, x, y, r, c, a, flat=.36){ r = Math.max(8, Math.round(r/6)*6); const key = r+'|'+c+'|'+flat, h = Math.ceil(r*flat), P = pools[key] = pools[key] || pic(r*2+4, h*2+4, (X,Y)=>{ const i = X-r, j = Y-h, n = Math.floor((1-Math.hypot(i/r,j/h))*5+DITH[(j&3)*4+(i&3)]*.7+.35); return n>0 && [...c, n*.16]; });
    x = Math.round((x-r)/4)*4; y = Math.round((y-h)/4)*4; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0,Math.min(1,a)); g.drawImage(P, x, y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  return { DITH, GAIN, body, paint, kept, keep, round, rounded, pool, pic, rgb };
})();
