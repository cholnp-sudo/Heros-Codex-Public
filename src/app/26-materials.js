/* ============ Crafting materials, in 16-bit ============ */
// matArt(id, width) draws what a boss leaves for the forge, on a grid of 32x32, lit from the upper left. The ids are those of GEAR in 26-relics.
// Everything is made of flat faces (face) and round lumps (lump). A tone runs from 0 (dark) to 1 (light) and picks one of the seven colours in MAT_INK.
const MAT_INK = {
  stone:['#231e28','#37313c','#4d4650','#676067','#857d80','#a69e9b','#cbc3ba'],
  adam: ['#0b2f34','#0f4f4b','#167561','#25a078','#52cb92','#9cf0b8','#f0fff2'],
  gold: ['#4a2210','#7a3f14','#ac681d','#d9962e','#f5c04c','#ffe48c','#fffbe0'],
  mith: ['#1c2a52','#2f4a80','#4b74b0','#74a2d8','#a4caf0','#d6ecff','#ffffff'],
  orich:['#451528','#742637','#a63f42','#d3644f','#f08f6a','#ffc09a','#fff0de'],
  silk: ['#2d2656','#4b4182','#6f66ac','#978fd0','#bfb8ea','#e2defc','#ffffff'],
  hide: ['#331a16','#52291d','#774029','#9a5a38','#bb7a4e','#d99e6e','#f3c99b'],
};
const MAT_ART = (()=>{
  const N = 32, clamp = v => Math.max(0, Math.min(.999, v)), OUT = '#120c12';
  function sheet(){
    const g = new Map(), key = (x,y)=>y*N+x;
    const S = {
      put(x,y,m,t){ if(x>=0 && y>=0 && x<N && y<N) g.set(key(x,y), MAT_INK[m][Math.floor(clamp(t)*7)]); },
      // Paints a set of pixels. The sides towards the light get a bright edge, the others a dark one.
      lay(P, m, tone, rim=.13){ for(const [x,y] of P.values()){ const no = (a,b)=>!P.has(key(x+a,y+b)); S.put(x, y, m, tone(x,y) + (no(-1,0)||no(0,-1) ? rim : no(1,0)||no(0,1) ? -rim*.8 : 0)); } },
      // Whatever is painted in fn gets a dark line around it, so it stands free of what is behind it.
      part(fn){ const old = new Map(g); g.clear(); fn(); const own = new Map(g); g.clear(); old.forEach((v,k)=>g.set(k,v)); for(const k of own.keys()) for(const d of [1,-1,N,-N]) if(!own.has(k+d) && g.has(k+d)) g.set(k+d, OUT); own.forEach((v,k)=>g.set(k,v)); },
      inside(pts){ const P = new Map(); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ let on = false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const [ax,ay] = pts[i], [bx,by] = pts[j]; if((ay>y+.5)!==(by>y+.5) && x+.5<(bx-ax)*(y+.5-ay)/(by-ay)+ax) on = !on; } if(on) P.set(key(x,y), [x,y]); } return P; },
      face(pts, m, t, fall=.012, rim){ const P = S.inside(pts), X = pts.map(p=>p[0]), Y = pts.map(p=>p[1]), cx = (Math.min(...X)+Math.max(...X))/2, cy = (Math.min(...Y)+Math.max(...Y))/2; S.lay(P, m, (x,y)=>t-(x-cx+y-cy)*fall, rim); },
      // A lump of metal: a bright spot, a dark side and a little light coming back from below.
      lump(cx, cy, rx, ry, m){ for(let y=Math.floor(cy-ry);y<=cy+ry;y++) for(let x=Math.floor(cx-rx);x<=cx+rx;x++){ const a = (x+.5-cx)/rx, b = (y+.5-cy)/ry, d = a*a+b*b; if(d>1) continue; const l = -(a*.6+b*.8); S.put(x, y, m, Math.hypot(a+.36,b+.42)<.24 ? .99 : .52+l*.5-(d>.72 && l<-.55 ? -.2 : 0)); } },
      glint(x,y,m){ S.put(x,y,m,.99); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) S.put(x+a,y+b,m,.8); },
      done(){ const px = [...g].map(([k,c])=>[k%N, Math.floor(k/N), c]); for(let y=-1;y<=N;y++) for(let x=-1;x<=N;x++){ const on = (a,b)=>a>=0 && b>=0 && a<N && b<N && g.has(key(a,b)); if(!on(x,y) && (on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1))) px.push([x,y,OUT]); } return px; } };
    return S; }

  // The broken stone an ore sits in: faces at different angles.
  const rock = S => {
    S.face([[2,21],[7,15],[12,18],[9,25]], 'stone', .72); S.face([[7,15],[16,13],[20,18],[12,18]], 'stone', .82); S.face([[16,13],[25,15],[28,20],[20,18]], 'stone', .6);
    S.face([[12,18],[20,18],[19,28],[9,25]], 'stone', .5); S.face([[20,18],[28,20],[30,25],[25,29],[19,28]], 'stone', .3); S.face([[2,21],[9,25],[7,29],[3,27]], 'stone', .46); S.face([[9,25],[19,28],[17,31],[7,29]], 'stone', .26); S.face([[19,28],[25,29],[17,31]], 'stone', .14); };
  // A pointed crystal from its foot (x, y) to its tip, w wide: a bright side, a front and a side in shadow.
  const shard = (S, x, y, tx, ty, w, m, t=0) => S.part(()=>{ const s = .3, ax = x+(tx-x)*(1-s), ay = y+(ty-y)*(1-s), q = w*.36;
    S.face([[x-w,y],[ax-w,ay],[tx,ty],[ax-q,ay+1.5],[x-q,y+1]], m, .74+t, .01); S.face([[x-q,y+1],[ax-q,ay+1.5],[tx,ty],[ax+q,ay+1.5],[x+q,y+1]], m, .56+t, .016); S.face([[x+q,y+1],[ax+q,ay+1.5],[tx,ty],[ax+w,ay],[x+w,y]], m, .27+t, .01); });
  // An eight-sided crystal, seen from the front.
  const gem = (S, x, y, w, h, m) => S.part(()=>{ const k = x-w*.18, j = y+h*.12;
    S.face([[x-w,y],[x,y-h],[k,j]], m, .84); S.face([[x,y-h],[x+w,y],[k,j]], m, .58); S.face([[x-w,y],[k,j],[x,y+h]], m, .46); S.face([[k,j],[x+w,y],[x,y+h]], m, .2); });
  // A cube seen from a corner: (x, y) is the corner nearest to you, on top.
  const cube = (S, x, y, r, m) => S.part(()=>{ const h = r*.52, d = r*1.06;
    S.face([[x,y],[x-r,y-h],[x-r,y-h+d],[x,y+d]], m, .54, .02); S.face([[x,y],[x+r,y-h],[x+r,y-h+d],[x,y+d]], m, .24, .02); S.face([[x,y],[x-r,y-h],[x,y-2*h],[x+r,y-h]], m, .82, .012); });

  const draw = {
    bramble(S){ shard(S,22,20,27,6,3,'adam',-.04); shard(S,9,20,5,8,2.8,'adam'); shard(S,15.5,20,16,1,4,'adam',.02); rock(S); shard(S,21,25,24,15,2.4,'adam',.04); shard(S,10,26,8,17,2.2,'adam',.06); S.glint(13,7,'adam'); },
    king(S){ rock(S); S.part(()=>{ S.lump(18,8,5.5,5,'gold'); }); S.part(()=>{ S.lump(10,12,6,5.6,'gold'); }); S.part(()=>{ S.lump(20.5,15,6,5,'gold'); }); S.part(()=>S.lump(13,20,4.4,3.6,'gold')); S.part(()=>S.lump(25,24,2.8,2.6,'gold')); S.part(()=>S.lump(6,25,2.4,2,'gold')); S.part(()=>S.lump(17.5,26.5,2.2,1.8,'gold')); },
    dragon(S){ rock(S); gem(S,23,12,5,7,'mith'); gem(S,8,15,5,6.4,'mith'); gem(S,15.5,11.5,6.6,10,'mith'); gem(S,22.5,23,4,4.6,'mith'); gem(S,11,25,3,3.6,'mith'); S.glint(12,7,'mith'); },
    golem(S){ rock(S); cube(S,23,12,5,'orich'); cube(S,8,16,5,'orich'); cube(S,15.5,11,7,'orich'); cube(S,22,22,5,'orich'); cube(S,11,25,3.4,'orich'); },
    // A wooden spool wound full of shimmering thread, with one end hanging loose.
    yeti(S){
      const disc = (cy, thick) => S.part(()=>{ for(let y=cy-4;y<=cy+4+thick;y++) for(let x=2;x<=27;x++){ const a = (x-14.5)/12.6, top = Math.hypot(a,(y-cy)/3.9)<=1, side = Math.abs(a)<=1 && y>cy && (y-thick-cy)<=Math.sqrt(1-a*a)*3.9; if(top) S.put(x,y,'hide',.8-a*.16-(y-cy)*.02-(Math.abs(Math.hypot(a,(y-cy)/3.9)-.62)<.08?.16:0)); else if(side) S.put(x,y,'hide',.5-a*.32); } });
      disc(24,2);
      S.part(()=>{ for(let y=6;y<=26;y++) for(let x=3;x<=26;x++){ const v = (y-15.5)/9, w = 9+Math.sqrt(Math.max(0,1-v*v))*2, a = (x-14.5)/w; if(Math.abs(a)>1 || y>22+Math.sqrt(1-a*a)*3) continue; const line = (y*2+Math.round(x*.5)-Math.round(Math.sqrt(1-a*a)*5)+40)%6; S.put(x,y,'silk', (a>-.62&&a<-.3 ? .9 : a<0 ? .7 : .7-a*.5)-(line<2?.15:0)-(a>.86?-.1:0)); } });
      disc(6,2); S.part(()=>{ for(let y=5;y<=7;y++) for(let x=12;x<=17;x++) if(!((x===12||x===17)&&y!==6)) S.put(x,y,'hide',y===5?.02:.1); });
      S.part(()=>{ for(const [x,y] of [[24,17],[25,17],[26,17],[27,18],[28,19],[28,20],[28,21],[27,22],[27,23],[27,24],[28,25],[29,26],[29,27],[29,28],[28,29],[27,30],[26,30]]){ S.put(x,y,'silk',.86); S.put(x+1,y,'silk',.5); } });
      S.glint(9,14,'silk'); S.glint(18,20,'silk'); },
    // A thick pelt, stretched flat.
    toad(S){
      const half = [[16,2],[13,2.5],[11,4.5],[7,1],[2,3],[2,7],[6,10],[5.5,15],[6,20],[2,24],[3,29],[7,30],[11,26],[14,27],[16,30.5]], P = S.inside([...half, ...half.slice(1,-1).reverse().map(([x,y])=>[32-x,y])]);
      const deep = (x,y)=>{ for(let r=1;r<6;r++) for(let a=0;a<8;a++){ const X = Math.round(x+Math.cos(a*.785)*r), Y = Math.round(y+Math.sin(a*.785)*r); if(X<0||X>=N||Y<0||Y>=N||!P.has(Y*N+X)) return r; } return 6; };
      S.lay(P,'hide',(x,y)=>{ const d = deep(x,y); return .26+d*.09-(x+y-32)*.009-(d===2?.12:0)+((x*7+y*13)%11===0?-.09:0); },.12);
      for(let y=6;y<26;y++) S.put(15+(y%9===4?1:0),y,'hide',.4); for(const [x,y] of [[10,12],[11,13],[20,18],[21,19],[22,18],[10,20],[20,9]]) S.put(x,y,'hide',.34); },
  };
  const memo = {}; return id => { if(!memo[id]){ const S = sheet(); draw[id](S); memo[id] = pixelPaths(S.done()); } return memo[id]; };
})();
const matArt = (id, width, off) => `<svg class="mat" width="${width}" height="${width}" viewBox="-1 -1 34 34" shape-rendering="crispEdges" aria-hidden="true"${off ? ' opacity=".45"' : ''}>${MAT_ART(id)}</svg>`;
