/* ============ Relic gear, in 16-bit ============ */
// GEAR_ART(id, level) paints one piece on a grid of 64x64: level 1 has iron trim, level 2 gold trim and more ornaments, level 3 glows. The ids are those of GEAR in 26-relics.
// Everything is a part: a shape, given as a distance (below 0 is inside), with a rounded edge b wide. From that the light works out by itself, from the upper left:
// a bright side, a dark side, a shine on metal and a little light coming back from below. A tone then picks one of the ten colours of its material.
const GEAR_ART = (()=>{
  const N = 64, LINE = '#0c080e', { min, max, abs, hypot, sin, cos, PI, floor, sqrt } = Math;
  const hex = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), css = c => '#'+c.map(v=>max(0,min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  // Ten tones from dark to light, mixed from a few.
  const ramp = (...L) => { const K = L.map(hex); return Array.from({length:10}, (_,i)=>{ const p = i/9*(K.length-1), a = min(K.length-2, floor(p)), f = p-a; return K[a].map((v,j)=>v+(K[a+1][j]-v)*f); }); };
  const M = {
    iron:ramp('#17151f','#3a3a4c','#6b6e82','#a8aebd','#eef2f6'), gold:ramp('#3a1610','#7f3f14','#c27a1e','#f2b93e','#ffe88f','#fffdea'), steel:ramp('#131a2c','#33466a','#6c8bb4','#b4d0ea','#ffffff'),
    adam:ramp('#062326','#0c4a48','#128068','#35bd86','#97f0b4','#f6fff2'), orich:ramp('#2b0d1a','#6a2430','#ad4a3e','#e58359','#ffc79a','#fff4e4'), scale:ramp('#260a14','#6b1420','#b32a22','#e8582c','#ffa552','#ffeaa8'),
    mith:ramp('#141a38','#2c4478','#5a86be','#9ccaf0','#e2f4ff','#ffffff'), silk:ramp('#120f34','#2b2668','#4f49a6','#8580d8','#c3c2fa','#f6f4ff'), night:ramp('#0a0a24','#161840','#292d6c','#474f9e','#7c8ad0','#c4d0f6'), fur:ramp('#4a5478','#8894b4','#c2cde0','#eef3fa','#ffffff'),
    stone:ramp('#1c1a24','#3c3a48','#646270','#928f98','#c4c0c0','#efe9e0'), hide:ramp('#1e0f0e','#48251a','#7c4629','#b0713f','#dba468','#f9dda4'), dark:ramp('#120b10','#26161c','#43262a','#6b4038','#9a6a50'), suede:ramp('#241614','#5a3c26','#94693e','#cb9c62','#f0d09a','#fff2d0'),
    vine:ramp('#0c1810','#1d3a1e','#3b6a2c','#6fa03e','#b4d668','#eefab0'), rose:ramp('#33060f','#7a0f20','#c01f30','#ee4c4a','#ff9a86','#ffe2d2'), moss:ramp('#10200f','#264a1c','#4c7c2a','#86b13e','#c8e070','#f6ffc0'),
    violet:ramp('#180a2c','#3a1a5e','#6a3298','#a45cd0','#dba0f4','#fbe8ff'), ruby:ramp('#2c0412','#780a26','#cc1c3a','#ff5a5c','#ffb8a4','#ffffff'), jade:ramp('#04241c','#07584a','#10a07c','#4ce8b0','#c0ffe0','#ffffff'), sapphire:ramp('#08103c','#143484','#2c74d6','#6cc0ff','#ccf0ff','#ffffff'), void:ramp('#040308','#0c0914','#181222','#2a2036') };
  const INK = Object.fromEntries(Object.entries(M).map(([k,L])=>[k, L.map(css)]));   // the same tones, ready to paint with
  const METAL = { iron:1, gold:1.15, steel:1.1, adam:1.05, orich:1, mith:1.1, ruby:1.3, jade:1.3, sapphire:1.3, scale:.75, silk:.35, night:.2, hide:.3, suede:.12, dark:.2, stone:.12, fur:0, vine:.3, rose:.25, moss:.05, violet:.3, void:.1 };
  /* ---- Shapes ---- */
  let along = 0; const seg = (x,y,ax,ay,bx,by) => { const dx = bx-ax, dy = by-ay; let t = ((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1); t = t<0 ? 0 : t>1 ? 1 : t; along = t; const a = x-ax-dx*t, b = y-ay-dy*t; return a*a+b*b; };   // the distance squared, and how far along the line
  const poly = P => { const n = P.length, X = Float64Array.from(P, p=>p[0]), Y = Float64Array.from(P, p=>p[1]), DX = X.map((x,i)=>X[i ? i-1 : n-1]-x), DY = Y.map((y,i)=>Y[i ? i-1 : n-1]-y), LEN = DX.map((x,i)=>x*x+DY[i]*DY[i]||1);   // each edge is measured once: this runs for every pixel of every part
    return (x,y) => { let d = 1e9, on = false; for(let i=0;i<n;i++){ const ax = X[i], ay = Y[i], dx = DX[i], dy = DY[i]; let t = ((x-ax)*dx+(y-ay)*dy)/LEN[i]; t = t<0 ? 0 : t>1 ? 1 : t; const a = x-ax-dx*t, b = y-ay-dy*t, q = a*a+b*b; if(q<d) d = q; if((ay>y)!==(Y[i ? i-1 : n-1]>y) && x<dx*(y-ay)/dy+ax) on = !on; } d = sqrt(d); return on ? -d : d; }; };
  // A smooth line through points, closed or open.
  const curve = (P, open, n=6) => { const L = [], c = P.length, at = i => open ? P[max(0,min(c-1,i))] : P[(i+c)%c]; for(let i=0;i<(open?c-1:c);i++) for(let k=0;k<n;k++){ const t = k/n, [a,b,q,d] = [at(i-1),at(i),at(i+1),at(i+2)]; L.push([0,1].map(j=>.5*(2*b[j]+(q[j]-a[j])*t+(2*a[j]-5*b[j]+4*q[j]-d[j])*t*t+(3*b[j]-a[j]-3*q[j]+d[j])*t*t*t))); } if(open) L.push(P[c-1]); return L; };
  const blob = P => poly(curve(P)), oval = (cx,cy,rx,ry=rx) => (x,y) => { const k = hypot((x-cx)/rx,(y-cy)/ry); return (k-1)*min(rx,ry); };
  // A rope through points, r0 thick where it starts and r1 where it ends.
  const rope = (P, r0, r1=r0) => { const L = curve(P, true); return (x,y) => { let d = 1e9; for(let i=0;i<L.length-1;i++){ const q = sqrt(seg(x,y,L[i][0],L[i][1],L[i+1][0],L[i+1][1]))-(r0+(r1-r0)*(i+along)/(L.length-1)); if(q<d) d = q; } return d; }; };
  const both = (...F) => (x,y) => max(...F.map(f=>f(x,y))), any = (...F) => (x,y) => min(...F.map(f=>f(x,y))), but = (a,b) => (x,y) => max(a(x,y),-b(x,y)), grow = (f,k) => (x,y) => f(x,y)-k, mirror = f => (x,y) => f(64-x,y);
  /* ---- The sheet ---- */
  const LX = -.5, LY = -.66, LZ = .56;
  function sheet(){
    const g = new Map(), lit = [], S = {
      // b: how wide the rounded edge is. h(x,y): extra height. tex(x,y,d): lighter or darker. tone: the whole part. mat may be a function of x and y. line:false leaves out the dark line around it.
      part(f, mat, { b=3, h, tex, tone=0, line=true, shine=1, flat=0 }={}){
        const D = new Float32Array(66*66).fill(9), H = new Float32Array(66*66), own = [];
        // Squares of 6 by 6 that are far away are left out.
        for(let v=-1;v<=N;v+=6) for(let u=-1;u<=N;u+=6) if(f(u+3,v+3)<7) for(let y=v;y<v+6;y++) for(let x=u;x<u+6;x++){ const i = (y+1)*66+x+1, d = D[i] = f(x+.5,y+.5), q = max(0,min(1,-d/b)); H[i] = sqrt(1-(1-q)*(1-q))*b*(1-flat)+(h ? h(x+.5,y+.5,d) : 0); }
        for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const i = (y+1)*66+x+1; if(D[i]>=0) continue;
          const dx = (H[i+1]-H[i-1])/2, dy = (H[i+66]-H[i-66])/2, l = hypot(dx,dy,1), nx = -dx/l, ny = -dy/l, nz = 1/l, m = typeof mat==='function' ? mat(x+.5,y+.5,D[i]) : mat, k = METAL[m]*shine;
          const dif = nx*LX+ny*LY+nz*LZ, sp = max(0,(nx*LX+ny*LY+nz*(LZ+1))/1.766), back = max(0,nx*.55+ny*.75);
          let t = .46+(dif-LZ)*.62+tone+k*(sp**26*.5-.1*(dif<LZ-.25?1:0))+back**3*.2*k; if(tex) t += tex(x+.5,y+.5,D[i]);
          own.push([y*N+x, INK[m][max(0,min(9,floor(t*10)))]]); }
        const mine = new Set(own.map(o=>o[0])); if(line) for(const k of mine) for(const d of [1,-1,N,-N]) if(!mine.has(k+d) && g.has(k+d)) g.set(k+d, line===true ? LINE : line); for(const [k,c] of own) g.set(k,c); return S; },
      put(x,y,m,t){ x = floor(x); y = floor(y); if(x>=0&&y>=0&&x<N&&y<N) g.set(y*N+x, m[0]==='#' ? m : INK[m][max(0,min(9,floor(t*10)))]); },
      // Something that gives light: pixels in colour c and a glow of reach r around them.
      glow(pts, c, r=4, k=.5, core){ const C = hex(c); for(const [x,y] of pts){ if(core!==null) S.put(x,y,core||c); lit.push([floor(x),floor(y),C,r,k]); } },
      spark(x,y,c='#ffffff',q=2){ S.put(x,y,'#ffffff'); for(let i=1;i<=q;i++) for(const [a,b] of [[i,0],[-i,0],[0,i],[0,-i]]) S.put(x+a,y+b,i===1&&q>1?'#ffffff':c); },
      gem(cx,cy,r,m,ry=r){ S.part(oval(cx,cy,r+1,ry+1),'gold',{b:1.4}); S.part(oval(cx,cy,r,ry),m,{b:r*.9,line:false,tex:(x,y)=>(x-cx)/r*.16+(y-cy)/ry*.2}); S.put(cx-r*.4,cy-ry*.45,'#ffffff'); },
      done(){
        const L = new Map(); for(const [x,y,C,r,k] of lit) for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){ const d = hypot(i,j)/(r+.5); if(d>=1 || x+i<0 || y+j<0 || x+i>=N || y+j>=N) continue; const q = (y+j)*N+x+i, v = (1-d)*(1-d)*k, o = L.get(q); if(!o || o[1]<v) L.set(q,[C,v]); }
        const core = new Set(lit.map(([x,y])=>y*N+x)), out = [], on = (x,y) => x>=0&&y>=0&&x<N&&y<N&&g.has(y*N+x);
        for(let y=-1;y<=N;y++) for(let x=-1;x<=N;x++){ const q = y*N+x, l = L.get(q); if(on(x,y)){ let c = g.get(q); if(l && !core.has(q)){ const a = hex(c); c = css(a.map((v,i)=>v+(l[0][i]-v)*l[1]*.8)); } out.push([x,y,c]); }
          else if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)) out.push([x,y,l&&x>=0&&y>=0 ? css(hex(LINE).map((v,i)=>v+(l[0][i]-v)*l[1]*.5)) : LINE]); else if(l && x>=0 && y>=0 && x<N && y<N && l[1]>.06) out.push([x,y,css(l[0])+Math.round(Math.ceil(l[1]*6)/6*150).toString(16).padStart(2,'0')]); }
        return out; } };
    return S; }
  const trimOf = l => l>1 ? 'gold' : 'iron';

  /* ---- The six pieces ---- */
  const draw = {
    // A thorned blade of adamantite, a guard of briar, and a rose where they meet.
    bramble(S, l){
      const T = trimOf(l), O = [22.8,41.2], q = Math.SQRT1_2, at = (u,v) => [O[0]+(u+v)*q, O[1]+(v-u)*q], U = (x,y) => ((x-O[0])-(y-O[1]))*q, V = (x,y) => ((x-O[0])+(y-O[1]))*q;
      const W = [[2,3.8],[8,3.8],[10.5,4.6],[12.5,9.4],[18,4.8],[23,5],[25.5,5.8],[27.5,10],[33,6.2],[38,6.4],[43.5,5],[47.5,3],[51,0]], L = [[2,3.8],[4.5,4.4],[6.5,9],[12,4.5],[17,5],[19.5,10],[25,5.6],[32,6.3],[38,6.4],[43.5,5],[47.5,3]];
      S.part(poly([...W.map(([u,v])=>at(u,v)), ...L.slice().reverse().map(([u,v])=>at(u,-v))]), 'adam', { b:1.4, tone:-.08, shine:.3, h:(x,y)=>-abs(V(x,y))*.42, tex:(x,y,d)=>{ const u = U(x,y), v = V(x,y), k = ((u*1.1-abs(v)*1.6)%17+17)%17; return (abs(v)<1.5 && u<41 ? (v<0?-.34:-.1) : 0)+(d>-1.5 ? .2 : 0)+(k<4 ? .12 : k<5.4 ? .05 : 0)-(u<8?.12:0)+(abs(v)>1.5&&abs(v)<2.4&&u<41?.1:0); } });
      const vein = []; for(let u=8;u<38;u++) vein.push(at(u,0)); if(l>1) vein.forEach(([x,y],i)=>S.put(x,y,l>2?'#e8fff0':'gold',i%6<4?.8:.6)); if(l>2) S.glow(vein,'#5dffa8',5,.55,'#e6fff0');
      // the grip and the pommel
      S.part(rope([at(-1,0),at(-19,0)],2.9,2.6),'dark',{ b:2.4, tex:(x,y)=>{ const k = ((U(x,y)+V(x,y)*.5)%3.2+3.2)%3.2; return k<.9 ? .3 : k<1.8 ? -.1 : .04; } });
      S.part(oval(...at(-18,0),3.3),T,{b:2}); S.part(oval(...at(-22,0),3.7),T,{b:3}); S.part(oval(...at(-22,0),2.1),l>1?'jade':'vine',{b:2,line:false}); S.put(...at(-22.5,-1),'#ffffff');
      // the guard: two thorned stems that curl toward the blade
      for(const s of [-1,1]){ const P = [[0,0],[-2,6*s],[-1.5,11.5*s],[2.5,16*s],[8.5,16*s],[10.5,12.4*s],[7.6,10.6*s]].map(([u,v])=>at(u,v)); S.part(rope(P,3.3,1.1),l>1?'gold':'vine',{ b:2.8, tex:(x,y)=>((x*1.1+y*.6)%5+5)%5<1.2?-.16:0 }); for(const [u,v,a,b] of [[-2,7,-7.5,9],[1,15,-3,20.4],[8,16.5,12.6,20.6]]) S.part(poly([at(u-1.4,(v-1.8)*s),at(a,b*s),at(u+1.8,(v+1.8)*s)]),T,{ b:1.6, line:false }); }
      if(l>1) for(const [u,v,a] of [[5,8,.6],[5,-8,-.6]]) S.part(blob([at(u-3,v*.55),at(u,v+a*3),at(u+5,v+a*2),at(u+1,v-a*3)]),'vine',{ b:1.6, tex:(x,y)=>((x-y)%3+3)%3<.9?-.12:0 });
      // the rose
      const R = at(0,0); S.part(oval(...R,6.9),'rose',{ b:3, tone:-.3 }); ['...344.443...','..35541554...','.355421255541','.442134421454','4413455531245','5514256654134','5524245543143','4431234421443','.44321112354.','.334443144432','..23344213332','...2233.2221.','....111..11..'].forEach((r,y)=>[...r].forEach((c,x)=>{ if(c!=='.') S.put(R[0]-6+x,R[1]-6+y,'rose',[0,.12,.27,.44,.58,.74,.92][c]); }));
      if(l>2){ S.spark(...at(44,-1.5),'#b8ffd8',3); S.spark(...at(22,-7),'#8affc0',1); } else S.put(...at(44,-1.5),'#ffffff'); },
    // A golden great helm: crown, visor and a crest.
    king(S, l){
      const T = trimOf(l), sym = f => { f(x=>x); f(x=>64-x, true); };
      // the crest behind
      S.part(blob([[32,4],[37,5],[40,10],[39,20],[25,20],[24,10],[27,5]]),'violet',{ b:4, tex:(x,y)=>(abs(x-32)%2.4<.8?-.16:0)+(y<8?.08:0) });
      if(l>2) sym((m)=>{ for(const [k,a,b] of [[0,2.5,9],[1,4,15],[2,6.5,21]]) S.part(poly(curve([[m(15),20+k*5],[m(a+5),b+1],[m(a),b-3],[m(a+1.5),b+5],[m(8+k),25+k*4],[m(15),27+k*4]])),'gold',{ b:2.2, tex:(x,y)=>((y*1.3+abs(x-32)*.5)%4+4)%4<1?-.14:.04 }); });
      // the bowl
      const bowl = blob([[32,13],[41,15],[47,22],[49,32],[48,42],[43,53],[36,60],[32,61.5],[28,60],[21,53],[16,42],[15,32],[17,22],[23,15]]);
      S.part(bowl,'gold',{ b:11, tex:(x,y)=>{ const n = sin(x*2.1)*sin(y*1.7); return (n>.86?-.08:0)-(y>50?.08:0); } });
      // cheek plates, one over the other
      sym((m,r)=>{ const c = blob([[m(15.5),35],[m(24),37],[m(30),43],[m(30.6),59.5],[m(26),57.5],[m(20),51],[m(16.5),44]]); S.part(c,'gold',{ b:4, tone:r?-.1:.02 }); for(let i=0;i<4;i++) for(let j=0;j<3;j++){ const x = m(21.5+i*2.3), y = 45+j*3.2+(i&1)*1.4+i*.5; S.put(x,y,'void',.3); S.put(x,y+1,'gold',.86); } });
      // the opening for the eyes and the breath
      const eye = any(poly(curve([[17.6,31.8],[24,30.6],[32,33.4],[40,30.6],[46.4,31.8],[44.6,36],[38,37],[32,36],[26,37],[19.4,36]])), poly([[30.8,34],[33.2,34],[32.8,56],[31.2,56]]));
      S.part(grow(eye,1.7),T,{ b:1.8 }); S.part(eye,'void',{ b:1.5, tone:-.2 });
      sym(m=>{ const L = [[21,33],[22,33],[22,34],[23,34],[24,34],[25,34],[23,35],[24,35],[25,35],[26,35]].map(([x,y])=>[m(x+.5),y]); if(l>2) S.glow(L,'#c890ff',5,.8,'#fbeaff'); else if(l>1) L.forEach(([x,y])=>S.put(x,y,'violet',.7)); });
      // the ridge
      S.part(poly([[30,14],[34,14],[34.4,30],[32,33],[29.6,30]]),T,{ b:2 });
      // the crown
      const band = (x,y) => y-(27-((x-32)/17)**2*4.4), pts = [[14.6,24]]; const K = [[14.8,10.5],[18.5,18],[22.6,8.5],[26.5,17.5],[32,3.5],[37.5,17.5],[41.4,8.5],[45.5,18],[49.2,10.5]]; S.part(poly([[15,23.5],...K,[49,23.5],[44,26.4],[38,27.8],[32,28.3],[26,27.8],[20,26.4]]),T,{ b:2.4, tex:(x,y)=>band(x,y)>-5 && band(x,y)<-4 ? -.24 : band(x,y)>0.2 ? .1 : 0 });
      for(const [x,y,r] of [[14.8,10.5,1.5],[22.6,8.5,1.7],[32,4,2.1],[41.4,8.5,1.7],[49.2,10.5,1.5]]) S.part(oval(x,y,r),l>1?'ruby':T,{ b:r });
      S.gem(32,20.5,2.6,l>1?'ruby':'violet',3.2); if(l>1){ S.gem(22.4,21,1.5,'sapphire'); S.gem(41.6,21,1.5,'sapphire'); }
      if(l>2){ S.glow([[32,20],[31,19],[32,21]],'#ff6a5a',5,.5,null); S.spark(20,29,'#fff3b0',2); S.spark(32,3,'#ffd0c0',2); } else S.put(21,24,'#ffffff'); },
    // A cloak of moonsilk with a thick collar of frost fur.
    yeti(S, l){
      const T = trimOf(l), side = (x,y) => (x-32)/(9+(y-10)*.36), fold = (x,y) => { const a = side(x,y); return cos(a*11.5+sin(y*.09)*.5)*1.25*min(1,(y-12)/16); };
      const out = blob([[22,13],[32,11],[42,13],[49,20],[53,33],[57,47],[58,57],[51,59.5],[44,57.5],[38,60.5],[32,58.5],[26,60.5],[20,57.5],[13,59.5],[6,57],[7,47],[11,33],[15,20]]);
      S.part(out,'night',{ b:4, h:fold, tone:-.05 });
      // the outside, falling open over the dark lining
      for(const s of [0,1]){ const m = x => s ? 64-x : x, f = blob([[m(31.5),14],[m(23),12.5],[m(15),20],[m(11),33],[m(7),47],[m(5.5),57],[m(13),60],[m(19),57.6],[m(23.5),60],[m(26),50],[m(30),34]]); const hem = d => d>-3.4;
        S.part(f,(x,y,d)=>y>51.5-abs(x-32)*.02 && y<55 ? T : 'silk',{ b:3.4, h:(x,y)=>fold(x,y)*1.9, tone:s?-.09:.03, tex:(x,y)=>(y>51&&y<52)||(y>54.6&&y<55.4)?-.2:0 });
        // snowflakes sewn into the silk
        const flake = (x,y,r) => { for(let i=1;i<=r;i++) for(const [a,b] of [[i,0],[-i,0],[0,i],[0,-i]]) S.put(m(x)+a*(s?-1:1),y+b,l>1?'fur':'silk',.9); for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]) S.put(m(x)+a*(r>1?1:0),y+b*(r>1?1:0),l>1?'fur':'silk',.72); S.put(m(x),y,'#ffffff'); if(l>2) S.glow([[m(x),y]],'#a8d8ff',5,.75,'#ffffff'); };
        flake(17.5,31,2); flake(12.5,44,3); flake(21.5,43,2); if(l>1){ flake(24.5,31,1); flake(16.5,38,1); } }
      // the fur along the hem
      if(l>1) for(let i=0;i<13;i++){ const x = 7.4+i*4.1, y = 58.6+[0,1,.6,-.4,.4,1.2,.2][i>6?12-i:i]; S.part(oval(x,y,3,2.7),'fur',{ b:2.4, line:'#38406a', tex:(X,Y)=>((X*1.7+Y)%3+3)%3<.9?-.12:0, tone:.1-(i/13)*.12 }); }
      // the collar: rows of tufts, the front ones over the back ones
      const tuft = (x,y,r,k) => S.part((X,Y)=>{ const a = Math.atan2(Y-y,X-x); return hypot(X-x,(Y-y)*1.05)-r-cos(a*7+x)*.6; },'fur',{ b:r*.95, tone:k+.12, line:'#38406a', tex:(X,Y)=>sin(X*2.3+Y*1.6+x)>.75?-.14:0 });
      for(const [x,y,r] of [[24,9,4],[32,7.6,4.4],[40,9,4]]) tuft(x,y,r,-.2);
      for(const [x,y,r] of [[13.5,19.5,4.4],[50.5,19.5,4.4],[17,13.6,4.8],[47,13.6,4.8],[19.5,20.5,4.8],[44.5,20.5,4.8],[23,14.8,4.6],[41,14.8,4.6],[25.5,20.5,4.4],[38.5,20.5,4.4]]) tuft(x,y,r,x>32?-.08:.06);
      // the clasp
      S.part(rope([[25,23],[28.5,26],[32,27],[35.5,26],[39,23]],1.2),T,{ b:1.2, tex:x=>(x%2.4)<1?-.24:.1 }); for(const x of [25,39]) S.part(oval(x,22.6,2.5),T,{b:2});
      S.gem(32,25,3,l>1?'sapphire':'silk',3.4); if(l>2){ S.glow([[32,25],[31,24],[33,26]],'#8fd4ff',7,.7,null); S.spark(9,27,'#cfeaff',2); S.spark(55,38,'#cfeaff',1); S.spark(31,23.5,'#ffffff',1); } },
    // A pair of gauntlets: dragon scales, mithril plates and claws.
    dragon(S, l){
      const T = trimOf(l), hand = (ox, oy, m, k) => { const X = x => m ? ox-x : ox+x, P = L => L.map(([x,y])=>[X(x),oy+y]), scales = (x,y) => { const v = y-oy, row = floor(v/3.6), u = ((x-ox)/4.4+(row&1)*.5+20)%1, w = v/3.6-row; return hypot((u-.5)*1.15,w-.1)>.72 ? -.24 : w<.3 ? .02 : w>.55 ? .14 : .06; };
        // fingers: three joints each, ending in a claw
        const F = [[-7.6,-9,-10,-17.4,2.3],[-2.7,-11,-3.6,-21,2.5],[2.7,-11,3.4,-20.4,2.5],[7.4,-9.6,9.4,-16.6,2.2]];
        for(const [ax,ay,bx,by,r] of F){ const dx = bx-ax, dy = by-ay, d = hypot(dx,dy), nx = -dy/d, ny = dx/d, w = bx<0 ? .9 : -.9, A = P([[ax,ay]])[0], B = P([[bx,by]])[0], at = (x,y) => ((x-A[0])*(B[0]-A[0])+(y-A[1])*(B[1]-A[1]))/d;
          S.part(poly(curve(P([[bx-nx*r*.86,by-ny*r*.86],[bx+dx/d*3.4+w*.2,by+dy/d*3.4-.4],[bx+dx/d*7+w*1.6,by+dy/d*7],[bx+nx*r*.86,by+ny*r*.86]]),false,4)),l>1?'gold':'mith',{ b:1.7 });
          S.part(rope([A,B],r+.5,r),'scale',{ b:r, tone:k, tex:(x,y)=>{ const v = ((d-at(x,y))%3.7+3.7)%3.7; return v<.9 ? .2 : v>2.8 ? -.3 : 0; } }); }
        // the thumb
        S.part(poly(P([[14.6,-9.2],[17.8,-14.8],[17.4,-7.4]])),l>1?'gold':'mith',{ b:1.6 }); S.part(rope(P([[8,1],[13,-3],[15.8,-8]]),3.2,2.3),'scale',{ b:2.8, tone:k });
        // the back of the hand and its plates
        S.part(blob(P([[-10,-10],[-4,-13.4],[4,-13.4],[10,-10.4],[11,-3],[9,5],[0,7],[-8.6,5],[-10.8,-3]])),'scale',{ b:6, tone:k, tex:scales });
        for(const [x,y] of [[-7.8,-9.4],[-2.7,-11.4],[2.7,-11.4],[7.6,-9.6]]) S.part(oval(X(x),oy+y,2.7,2.4),'mith',{ b:2.4, tone:k });
        S.part(blob(P([[0,-9.5],[5.6,-6],[5,0],[0,4.6],[-5,0],[-5.6,-6]])),'mith',{ b:3, tone:k, h:x=>-abs(x-ox)*.35 });
        S.gem(ox,oy-3,2.1,l>1?'ruby':'scale',2.7);
        // the cuff, wide and ribbed, over the wrist
        S.part(blob(P([[-8,4],[0,6],[8,4],[10,12],[13.4,22],[6,24.6],[0,25.4],[-6,24.6],[-13.4,22],[-10,12]])),'scale',{ b:6, tone:k-.02, tex:scales });
        S.part(poly(curve(P([[0,7.5],[5.4,11],[6.4,18],[0,24],[-6.4,18],[-5.4,11]]))),'mith',{ b:3.4, tone:k, h:x=>-abs(x-ox)*.4 });
        S.part(rope(P([[-8.6,5.4],[0,7.4],[8.6,5.4]]),1.7),T,{ b:1.7, tone:k }); S.part(rope(P([[-13.4,21.6],[-6,24.4],[0,25.2],[6,24.4],[13.4,21.6]]),1.9),T,{ b:1.9, tone:k });
        if(l>1) for(const s of [-1,1]) S.part(poly(P([[s*10.4,11],[s*16.6,8.5],[s*12.4,16.5]])),'gold',{ b:1.6, tone:k });
        if(l>2){ const L = []; for(const [x,y] of [[-8,9],[8,9],[-9,13.5],[9,13.5],[-10,18],[10,18],[-8,-3],[8,-3],[-7,1],[7,1]]) L.push([X(x),oy+y]); S.glow(L,'#ff8a2a',4,.75,'#ffe27a'); } };
      hand(45, 29, true, -.13); hand(19.5, 35, false, .02); if(l>2){ S.glow([[19.5,32],[45,26]],'#ff5a3a',6,.7,null); S.spark(12,14,'#ffe0a0',2); S.spark(54,8,'#ffe0a0',1); } else S.put(17,30,'#ffffff'); },
    // A shield of old stone in a rim of orichalcum, with runes cut deep.
    golem(S, l){
      const T = l>1 ? 'gold' : 'iron', body = blob([[32,3],[42,6.6],[55,7.6],[57,20],[56,34],[49,48],[39,57],[32,61.5],[25,57],[15,48],[8,34],[7,20],[9,7.6],[22,6.6]]), R = grow(body,5.4), noise = (x,y) => { const v = sin(floor(x)*12.99+floor(y)*78.23)*43758.5; return v-floor(v); };
      S.part(body,'orich',{ b:3, tex:(x,y,d)=>d<-3.6?-.2:0 }); const inner = (x,y)=>body(x,y)+5;
      S.part(inner,'stone',{ b:2.4, h:(x,y)=>-(((x-32)/16)**2+((y-30)/20)**2)*3.2, tex:(x,y)=>(noise(x,y)>.86?-.1:noise(x+9,y)>.9?.08:0) });
      // cracks in the old stone
      for(const L of [[[14,14],[17,17],[16,20],[19,23]],[[50,40],[47,42],[47,45],[44,47]],[[49,13],[46,15],[46,17]],[[15,38],[18,40],[18,43]]]){ const c = curve(L,true,8); c.forEach(([x,y],i)=>{ if(inner(x,y)>-2.4) return; if(i%3===0) S.put(x+1,y+1,'stone',.74); S.put(x,y,'stone',.1); }); }
      // four bands that hold it together
      const bar = (a,b,w) => S.part(both(rope([a,b],w),grow(inner,.5)),'orich',{ b:w, tex:(x,y)=>0 }); bar([32,6],[32,60],2.6); bar([9,27],[55,27],2.6);
      // runes in the quarters
      const RUNES = [[[20,13],[20,21],[24,16],[20,17],[24,21]],[[41,21],[44,12],[47,21]],[[17.5,34],[23,34],[20,34],[20,42],[17,39],[20,42],[23,39]],[[41,34],[41,43],[41,36],[45.5,39],[41,41]]], cut = [];
      RUNES.forEach((P,i)=>{ for(let j=0;j<P.length-1;j++) if(!(i===0&&j===1)) { const [a,b] = [P[j],P[j+1]], n = Math.ceil(hypot(a[0]-b[0],a[1]-b[1])*1.5); for(let k=0;k<=n;k++) cut.push([a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]); } });
      for(const [x,y] of cut) S.put(x+1,y+1,'stone',.85); for(const [x,y] of cut) S.put(x,y,l>1?'jade':'stone',l>1?.62:.06); if(l>2) S.glow(cut,'#3dffd8',5,.62,'#d8fff4');
      // rivets
      for(const [x,y] of [[13,11.6],[22.5,9.6],[41.5,9.6],[51,11.6],[53.8,24],[52,36],[45,48],[36.5,56],[27.5,56],[19,48],[12,36],[10.2,24]]) S.part(oval(x,y,1.7),T,{ b:1.6 });
      // the boss in the middle
      S.part((x,y)=>{ const a = Math.atan2(y-27,x-32); return hypot(x-32,y-27)-9.4-max(0,cos(a*8))*1.6; },T,{ b:2.4 }); S.part(oval(32,27,7.4),'orich',{ b:3 }); S.part(oval(32,27,4.6),l>1?'jade':'stone',{ b:4.4, tex:(x,y)=>(x+y-59)*.022 }); S.put(30,24.6,'#ffffff'); S.put(31,24.6,'#ffffff'); S.put(30,25.6,'#ffffff');
      if(l>1) S.part(any(poly([[32,.8],[36.4,6],[32,11.4],[27.6,6]])),'gold',{ b:2 }), S.part(oval(32,6,1.7,2.2),'jade',{ b:1.6 });
      if(l>2){ S.glow([[32,27],[31,26],[33,28]],'#3dffd8',9,.6,null); S.spark(13,17,'#c8fff2',2); S.spark(51,51,'#ffd8b0',1); } },
    // Boots of thick hide, for ground that would rather keep you.
    toad(S, l){
      const T = trimOf(l), boot = (ox, oy, k) => { const P = L => L.map(([x,y])=>[ox+x,oy+y]);
        // the sole
        S.part(poly(curve(P([[-9,40],[-9.6,44.4],[-2,45.4],[1,43.6],[6,45.4],[20,45.4],[24.6,43],[24,39.4]]))),'dark',{ b:1.8, tone:.04 });
        // shaft and foot
        S.part(blob(P([[-8,4],[0,5.4],[8.4,4],[9,14],[8.6,23],[12,28],[20,31.6],[24.6,37],[23.6,41.4],[10,42],[-8,41.6],[-9.6,34],[-7.4,24],[-8.6,13]])),'hide',{ b:7, tone:k, tex:(x,y)=>{ const u = x-ox, v = y-oy; return (v>21&&v<30&&u<9 ? sin(v*1.9+u*.25)*.09 : 0)+(sin(u*3.7+v*5.1)*sin(u*1.9-v*2.7)>.8?-.09:0); } });
        // the toe cap and the heel
        S.part(both(blob(P([[13,30],[20,31.2],[25,37],[24,42],[13,42.4],[11.6,36]])),grow(blob(P([[-8,4],[0,5.4],[8.4,4],[9,14],[8.6,23],[12,28],[20,31.6],[24.6,37],[23.6,41.4],[10,42],[-8,41.6],[-9.6,34],[-7.4,24],[-8.6,13]])),.6)),l>1?'gold':'iron',{ b:4, tone:k, tex:(x,y)=>abs(hypot(x-ox-24,y-oy-42)-9.6)<.6?-.24:0 });
        S.part(blob(P([[-10,32],[-5,33],[-4.4,41],[-9.6,42.4]])),'dark',{ b:2.6, tone:.1+k });
        // stitches down the side
        for(let i=0;i<7;i++){ S.put(ox-4.6+(i>4?.6:0),oy+13+i*2.6,'suede',.86+k); }
        // straps with buckles
        for(const [y,w] of [[16.4,9],[25,8.8]]){ S.part(rope(P([[-8.4,y-1],[0,y+.8],[w,y-1]]),1.9),'dark',{ b:1.7, tone:.12+k }); S.part(but((X,Y)=>max(abs(X-ox-3.4)-3,abs(Y-oy-y-.4)-2.9),(X,Y)=>max(abs(X-ox-3.4)-1.2,abs(Y-oy-y-.4)-1.1)),T,{ b:1.3, tone:k+.06 }); }
        // the cuff, folded over, with fringes of moss
        S.part(blob(P([[-10,-.4],[0,-1.6],[10.4,-.4],[11.4,8],[7,11],[4,9.6],[.5,12],[-3,10],[-6.6,11.6],[-10.8,8.6]])),'suede',{ b:4, tone:k, tex:(x,y)=>sin(x*2.9+y*4.3)>.86?-.1:0 }); S.part(oval(ox+.1,oy+.9,8.4,1.7),'void',{ b:1.4, line:false }); for(let i=-8;i<=8;i++) S.put(ox+i,oy+.9-1.9*sqrt(1-(i/9)**2),'suede',.8+k);
        if(l>1){ S.part(rope(P([[-10,7.4],[-5,9],[0,9.2],[5,8.4],[10.6,7]]),.9),'gold',{ b:1, tone:k }); }
        for(const [x,y,r] of [[-9,2.4,2.6],[-6,3.4,2.2],[-9.6,5.6,1.8]]) S.part(oval(ox+x,oy+y,r,r*.85),'moss',{ b:r, tone:k, tex:(X,Y)=>(floor(X)+floor(Y)*2)%3===0?-.14:0 }); for(const [x,y,r] of [[1,41.4,2],[4,42.2,1.6],[-2,42,1.7]]) S.part(oval(ox+x,oy+y,r,r*.8),'moss',{ b:r, tone:k }); };
      boot(35.6, 5, -.12);
      boot(15.4, 14, .03);
      // a leaf, a toadstool, and for a masterwork the lights that lead you astray
      if(l>1){ S.part(rope([[9.6,20],[8.6,15],[9.4,11]],1.2),'fur',{ b:1.2 }); S.part(both(oval(9.4,11,5,4.4),(x,y)=>y-12),'ruby',{ b:3.4, shine:.4 }); for(const [x,y] of [[7,9.6],[10,8.2],[12,10.4]]) S.put(x,y,'#fff2e0'); }
      if(l>2){ for(const [x,y] of [[4,34],[31,7],[56,24],[29,29]]) S.glow([[x,y],[x+1,y],[x,y+1],[x+1,y+1]],'#b8ff5a',6,.75,'#fbffd8'); S.spark(35,50,'#fff3b0',2); } else S.put(33,49,'#ffffff'); },
  };
  const memo = {}; return (id, l) => { const k = id+l; if(!memo[k]){ const S = sheet(); draw[id](S, l); memo[k] = S.done(); } return memo[k]; };
})();
