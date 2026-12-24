/* ============ The items for feats of strength, and their chest, in 16-bit ============ */
// FEAT_ART[id](S) paints one item with the tools of 55-buildings, standing on y 0. ITEMS({ id:'feat-'+id }) in 55-items asks for them. All our own designs: never copy a studio's art.
// Sizes with their outline: up to 24x21 fits every place in the tent, up to 28x28 the walls and the pedestal, up to 32x40 only the pedestal (SLOTS in 57-displays).
// The tools grid, ball and beam are shared with 55-feat-more, which holds the other 32.
const FEAT_KIT = {}, FEAT_ART = (()=>{
  const { rnd } = BUILD, clamp = v => Math.max(0,Math.min(.99,v));
  const grid = (S, x, y, rows, ch) => rows.forEach((r,j)=>[...r].forEach((c,i)=>{ if(ch[c]) S.put(x+i, y+j, ch[c][0], ch[c][1], ch[c][2]); }));
  // A round thing lit from the top left. fn(nx, ny, t) may return [colour, tone] for a detail.
  const ball = (S, cx, cy, rx, ry, m, fn) => { for(let y=Math.ceil(cy-ry);y<=cy+ry;y++) for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){ const nx = (x-cx)/rx, ny = (y-cy)/ry, d = nx*nx+ny*ny; if(d>1) continue; const t = clamp(.6-nx*.3-ny*.34-(d>.8?.1:0)), q = fn && fn(nx,ny,t,x,y); S.put(x,y,q ? q[0] : m, q ? clamp(q[1]) : t); } };
  // A long straight thing from a to b: w(v) is half its width, tone(v, side) its light, with side from -1 to 1 across it.
  const beam = (S, a, b, w, m, tone) => { const dx = b[0]-a[0], dy = b[1]-a[1], L = Math.hypot(dx,dy), pad = 6; for(let y=Math.floor(Math.min(a[1],b[1]))-pad;y<=Math.max(a[1],b[1])+pad;y++) for(let x=Math.floor(Math.min(a[0],b[0]))-pad;x<=Math.max(a[0],b[0])+pad;x++){ const v = ((x-a[0])*dx+(y-a[1])*dy)/L/L, s = ((x-a[0])*dy-(y-a[1])*dx)/L; if(v<0||v>1) continue; const h = w(v); if(Math.abs(s)>h) continue; const q = tone(v, s/h, s); if(q==null) continue; Array.isArray(q) ? S.put(x,y,q[0],clamp(q[1]),q[2]) : S.put(x,y,m,clamp(q)); } };
  Object.assign(FEAT_KIT, { rnd, clamp, grid, ball, beam });

  return {
    // A great roast on the bone, crisp all round, with three wisps of steam.
    roast(S){
      const bone = (x,y) => { S.part(()=>{ ball(S,x-1.2,y+1,1.9,1.9,'bone'); ball(S,x+1.2,y-1,1.9,1.9,'bone'); }); };
      S.part(()=>beam(S,[-8,-3],[8,-11],()=>1.4,'bone',(v,s)=>.72-s*.26)); bone(-7.8,-2.9); bone(7.8,-11.4);
      S.part(()=>ball(S,0,-7.2,7.4,6.9,'meat',(nx,ny,t,x,y)=>{ const d = Math.hypot(nx,ny); if(Math.hypot(nx+.42,ny+.5)<.2) return ['cream',.95]; if(d<.93 && (Math.abs(nx*.5+ny*.87-.36)<.08 || Math.abs(nx*.5+ny*.87+.06)<.08) && nx>-.55) return ['meat',t-.34]; return ['meat',t+.06+(rnd(x,y)-.5)*.14]; }));
      S.part(()=>{ for(const [x,y] of [[-4,-16],[-3,-17],[-3,-18],[-4,-19],[1,-17],[2,-18],[2,-19]]) S.put(x,y,'white',.8); }, true); },
    // A playing card with a jester who has just heard a very good joke.
    card(S){
      S.part(()=>S.box(-6,-18,14,18,'blue',(u,v)=>.5-u*.2-v*.14));   // a second card behind it
      S.part(()=>{ for(let j=0;j<19;j++) for(let i=0;i<14;i++){ if((i===0||i===13)&&(j===0||j===18)) continue; const rim = i===0||i===13||j===0||j===18; S.put(-9+i,-19+j,rim?'gold':'cream', rim ? .86-i*.03-j*.012 : .96-i*.012-j*.008); } });
      S.part(()=>grid(S,-8,-18,['r..........v','.g...gg...g.','.rr..rv..vv.','..rrrrvvvv..','...rrrvvv...','..gggggggg..','..wwwwwwww..','..wkwwwwkw..','..kwkwwkwk..','.pwwwwwwwwp.','..kkkkkkkk..','..wktttTkw..','..wwkrrkww..','...wwkkww...','..rv.gg.rv..','.gg.rrvv.gg.','v..........r'],{ r:['red',.75], v:['violet',.58], g:['gold',.92], w:['white',.92], t:['white',.99], T:['white',.75], k:['dim',.04], p:['coral',.75] }), true); },
    // The lower half of a fierce face in dark iron, with bared teeth and red cords.
    mask(S){
      for(const s of [-1,1]) S.part(()=>{ for(const [x,y,t] of [[9,-13,.8],[10,-12,.7],[10,-11,.6],[9,-10,.62],[10,-9,.5],[10,-8,.7],[9,-7,.5],[10,-6,.62],[9,-5,.4],[10,-5,.4],[9,-4,.7],[10,-4,.5],[9,-3,.4]]) S.put(s*x,y,'red',t); });
      S.part(()=>{ const W = [3,8,9,9,9,8,8,8,7,7,7,6,6,5,4,3]; W.forEach((w,j)=>{ for(let i=-w;i<=w;i++){ if(j===0&&Math.abs(i)<1) continue; if(j===1&&(Math.abs(i)===4)) { S.put(i,-17+j,'iron',.3); continue; } const a = Math.abs(i), edge = a===w, ridge = a<2 && j<6; S.put(i,-17+j,'iron',clamp(.44-i*.028-j*.012+(edge?.16:0)+(ridge?.18:0)-(a===3&&j>1&&j<7?.22:0)-(a===6&&j>3&&j<9?.16:0))); } }); });
      S.part(()=>{ for(let i=-5;i<=5;i++){ const y = -9+(Math.abs(i)>3?-1:0); for(let j=0;j<4;j++) S.put(i,y+j,'dim',.02); } }, true);
      S.part(()=>{ for(let i=-4;i<=4;i++){ const up = Math.abs(i)>3?-1:0; S.put(i,-9+up,'white',i%2?.96:.6); S.put(i,-6+up,'bone',i%2?.62:.9); } for(const s of [-1,1]){ S.put(s*3,-8,'white',.98); S.put(s*3,-7,'white',.8); } }, true);
      S.part(()=>{ for(const s of [-1,1]){ for(const [x,y] of [[4,-12],[5,-13],[6,-13],[7,-14],[5,-3],[4,-2]]) S.put(s*x,y,'gold',s<0?.95:.7); S.put(s*8,-14,'gold',.9); } S.box(-1,-15,3,1,'gold',(u)=>.98-u*.3); S.put(0,-14,'red',.85); S.put(0,-3,'gold',.8); }, true); },
    // A plain old blade, notched by use and bright along the edge.
    blade(S){
      S.part(()=>beam(S,[-4,-7],[11.4,-22.4],v=>v>.8 ? 3.1*(1-v)/.2+.2 : 3.1,'steel',(v,s,q)=>{ if((Math.abs(v-.4)<.03||Math.abs(v-.66)<.03) && q<-2.4) return null; return Math.abs(q)<.4 ? .26 : q>0 ? .42+(q>2.4?.16:0) : q<-2.1 ? .92 : .75; }));
      S.part(()=>beam(S,[-8,-11],[0,-3],()=>1.5,'iron',(v,s)=>.66-s*.26-v*.12)); S.part(()=>ball(S,-8,-11,1.9,1.9,'iron')); S.part(()=>ball(S,0,-3,1.9,1.9,'iron'));
      S.part(()=>beam(S,[-10.5,-.5],[-5,-6],()=>1.5,'wood',(v,s)=>.66-s*.2-(Math.floor(v*6)%2?.24:0))); S.part(()=>ball(S,-10.4,-1.4,1.9,1.9,'iron')); },
    // Golden outside, soft inside, on a stick somebody carved.
    marshmallow(S){
      S.part(()=>beam(S,[-10,0],[1,-9],()=>.9,'wood',(v,s)=>.7-s*.2-(Math.floor(v*9)%3===0?.2:0)));
      S.part(()=>beam(S,[8,-15.4],[10.6,-17.6],()=>.9,'wood',(v,s)=>.72-s*.2));
      S.part(()=>beam(S,[-2.4,-6.4],[8.4,-14.8],v=>5.2*Math.min(1,Math.sqrt(1-Math.abs(v*2-1)**5)+.02),'cream',(v,s)=>{ const cap = Math.hypot((v-.9)*4.6,s*.86)<.62, dark = v*.16+s*.46+Math.sin(v*7+1)*.1; if(cap) return ['cream',.93-s*.12]; return dark>.52 ? ['meat',.34] : dark>.3 ? ['pump',.42] : dark>.06 ? ['pump',.75] : s<-.62 ? ['cream',.92] : ['straw',.75]; }));
      S.part(()=>{ for(const [x,y,t] of [[-4,-15,.9],[-3,-17,.8],[-4,-19,.6],[10,-7,.9],[9,-4,.7],[5,-1,.8]]) S.put(x,y,'hot',t,2); }, true); S.lamps.push([3,-10,12]); },
    // A silver hound's head that hums, on a heavy chain.
    medallion(S){
      S.part(()=>{ const L = [[-8,-15],[-9,-17],[-9,-19],[-8,-21],[-6,-23],[-4,-24],[-2,-25]]; for(const [x,y] of L) for(const s of [-1,1]) S.put(s*x,y,'steel',s<0?.95:.6); for(const [x,y] of [[-8,-16],[-9,-18],[-9,-20],[-7,-22],[-5,-24],[-3,-25],[-1,-25],[0,-25]]) for(const s of [-1,1]) S.put(s*x,y,'steel',s<0?.6:.36); });
      S.part(()=>ball(S,0,-9,9.4,9.2,'steel',(nx,ny,t)=>{ const d = Math.hypot(nx,ny); return d>.8 ? ['steel',t+.12] : ['iron',.2-ny*.1]; }));
      S.part(()=>grid(S,-7,-17,['.c...........b.','.cc.........bb.','.cac.......bab.','.cdac.ccb.badb.','.cdaaccabbaadb.','..caacaaabaab..','..cacaaaaabab..','.ccraaaaaaarbb.','.caarrcabrraab.','..caaaaabaaab..','...ccaaabaab...','....caaabab....','....caaaaab....','.....cdddb.....','.....caaab.....','......cab......'],{ a:['steel',.66], b:['steel',.4], c:['steel',.97], d:['dim',.08], r:['red',.82,2] })); S.lamps.push([0,-10,9]); },
    // A long needle, and silver thread that never breaks.
    needle(S){
      const line = (P, t) => { for(let i=0;i<P.length-1;i++){ const [a,b,c,d] = [P[i][0],P[i][1],P[i+1][0],P[i+1][1]], n = Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))); for(let k=0;k<=n;k++) S.put(a+(c-a)*k/(n||1), b+(d-b)*k/(n||1), 'white', t); } };
      const arc = (cx,cy,rx,ry,a,b) => Array.from({ length:17 }, (_,i)=>{ const q = a+(b-a)*i/16; return [Math.round(cx+Math.cos(q)*rx), Math.round(cy+Math.sin(q)*ry)]; });
      S.part(()=>{ line(arc(3,-19,9,5,-2.9,1.9), .6); line(arc(-3,-7,8,4.6,-1.3,-4.6), .6); });   // behind the needle
      S.part(()=>beam(S,[-10.5,-24.5],[12.5,-1.5],v=>v<.2 ? 1.5+Math.sin(v/.2*3.14)*1.3 : 1.9*(1-(v-.2)/.8)**.6+.25,'steel',(v,s,q)=>v>.05&&v<.15&&Math.abs(q)<.9 ? ['dim',.02] : q<-.5 ? .92 : q<.5 ? .75 : .42));
      S.part(()=>{ line([[-8,-22],[-7,-23],[-6,-23]], .99); line(arc(-1,-10.5,3.2,3.4,-.6,-2.6), .99); line(arc(2,-7,3.2,3.4,-.6,-2.6), .99); line(arc(-3,-7,8,4.6,1.7,.2), .99); line([[5,-6],[7,-8],[9,-8],[11,-10]], .99); }); },
    // A sword that waited in its stone, with folded wings for a guard and light on the moss.
    sword(S){
      S.part(()=>{ for(let y=-24;y<=-7;y++) for(let i=-2;i<=2;i++) S.put(i,y,'ice', i===-2 ? .99 : i===-1 ? .92 : i===0 ? .42 : i===1 ? .75 : .58); for(const [y,m] of [[-21,.9],[-20,.7],[-19,.9]]) S.put(0,y,'gold',m); });
      S.part(()=>{ for(const s of [-1,1]) for(const [x,y,t] of [[1,-26,.7],[2,-27,.84],[3,-28,.9],[4,-28,.84],[5,-29,.92],[6,-29,.84],[7,-30,.95],[8,-30,.8],[9,-31,.9],[1,-25,.5],[2,-26,.64],[3,-27,.7],[4,-27,.6],[5,-28,.66],[6,-28,.55],[7,-29,.6],[8,-29,.4],[2,-25,.4],[3,-26,.5],[4,-26,.4],[5,-27,.46],[6,-27,.3],[3,-25,.3],[4,-25,.24]]) S.put(s*x,y,'blue',clamp(t-(s>0?.16:0))); S.box(-1,-27,3,3,'blue',.6); });
      S.part(()=>{ S.box(-1,-27,3,3,'gold',(u,v)=>.98-u*.3-v*.24); S.put(0,-26,'sun',.98,2); }, true);
      S.part(()=>S.box(-1,-35,3,7,'blue',(u,v,i,j)=>(j%2 ? .75 : .42)-(i>1?.17:0))); S.part(()=>{ S.box(-2,-37,5,2,'gold',(u,v)=>.96-u*.4-v*.2); S.put(0,-38,'gold',.98); });
      S.part(()=>{ const W = [5,7,9,10,10,11,11,12]; W.forEach((w,j)=>{ for(let i=-w;i<=w;i++) S.put(i,-8+j,'stone',clamp(.74-(i+w)/(2*w)*.44-j*.02+(j===0?.16:0)+(rnd(i>>1,j)-.5)*.16-(j===4||j===5&&i%5===0?.16:0))); }); });
      S.part(()=>{ S.box(-3,-8,7,1,'dim',.1); }, true);
      S.part(()=>{ for(const [x,y,t] of [[-9,-6,.8],[-8,-6,.9],[-7,-7,.9],[-6,-7,.7],[-10,-5,.7],[-9,-5,.5],[-10,-4,.5],[-11,-1,.8],[-10,-1,.6],[-9,-1,.7],[7,-6,.7],[8,-6,.5],[8,-5,.4],[9,-1,.6],[10,-1,.5],[11,-1,.6],[4,-8,.7],[5,-8,.6]]) S.put(x,y,'moss',t); S.put(-9,-7,'white',.9); S.put(9,-7,'sun',.9); }, true); S.lamps.push([0,-18,14]); },

    /* ---- The chest: night blue and gold with a star for a lock, so it can't be mistaken for the boss hoard ---- */
    chest(S){ chest(S, false); }, chestopen(S){ chest(S, true); }, bigchest(S){ bigChest(S, 0); }, bigopen(S){ bigChest(S, 1); },
  };
  function chest(S, open){
    if(open) S.part(()=>{ for(let j=0;j<6;j++){ const w = j<1?7:8; for(let i=-w;i<=w;i++) S.put(i,-18+j,'navy',j<2?.7:.3); } S.box(-8,-13,17,1,'gold',.7); S.box(-8,-12,17,4,'sun',(u)=>.95-Math.abs(u-.5)*.5,1); });
    else S.part(()=>{ for(let j=0;j<6;j++){ const w = [6,8,9,9,9,9][j]; for(let i=-w;i<=w;i++) S.put(i,-14+j,'navy',clamp(.96-j*.12-(i+w)/(2*w)*.3)); } for(const x of [-7,6]) S.box(x,-13,2,5,'gold',(u,v)=>.98-u*.24-v*.3); S.box(-5,-14,11,1,'gold',(u)=>.95-u*.3); });
    S.part(()=>{ S.box(-9,-8,19,8,'navy',(u,v,i,j)=>.68-u*.34-v*.22-(i%4===3?.1:0)); for(const x of [-9,-7,6,8]) S.box(x,-8,x===-9||x===8?2:1,8,'gold',(u,v)=>.86-u*.2-v*.36-(x>0?.14:0)); S.box(-9,-8,19,1,'gold',(u)=>.99-u*.3); S.box(-9,-1,19,1,'gold',(u)=>.6-u*.24); });
    S.part(()=>grid(S,-2,-10,['..a..','.aga.','agwga','.aga.','..b..'],{ a:['gold',.95], b:['gold',.6], g:['ice',.8,1], w:['white',.99,1] })); S.lamps.push([0,-8,16]); }
  // The same chest close up, for its opening: 47 wide. The lid is painted apart (biglid) so it can be thrown back.
  function bigChest(S, open){
    const W = 22;
    if(open){ S.part(()=>{ for(let j=0;j<16;j++){ const w = W-(j<3?3-j:0); for(let i=-w;i<=w;i++) S.put(i,-43+j,'navy',clamp(.34-j*.012+(j<2?.4:0)+(Math.abs(i)%9===0?.08:0))); } for(const x of [-17,14]) S.box(x,-43,4,16,'gold',(u,v)=>.6-u*.2-v*.3); S.box(-W,-28,W*2+1,2,'gold',(u,v)=>.9-u*.3-v*.3); }); S.part(()=>{ S.box(-W+1,-26,W*2-1,7,'sun',(u,v,i,j)=>.99-Math.abs(u-.5)*.6+v*.3-(j===0?.4:0),1); }, true); }
    else S.part(()=>{ for(let j=0;j<15;j++){ const w = Math.round(W-Math.max(0,(5-j))**1.5*.55); for(let i=-w;i<=w;i++) S.put(i,-34+j,'navy',clamp(.92-j*.045-(i+w)/(2*w)*.34-(j%5===4?.12:0))); }
      for(const x of [-18,14]) S.box(x,-32,5,13,'gold',(u,v,i,j)=>(i===0||i===4 ? .9 : .66)-v*.34-u*.12+(j%4===1&&i===2?.3:0)); S.box(-13,-34,27,2,'gold',(u,v)=>.98-u*.34-v*.2); for(let i=-W;i<=W;i++) S.put(i,-20,'gold',.8-(i+W)*.008); for(const s of [-1,1]) for(const [x,y,t] of [[9,-28,.9],[8,-27,.8],[7,-26,.9],[8,-25,.7],[9,-24,.8],[10,-26,.95],[6,-26,.7]]) S.put(s*x,y,'gold',s<0?t:t-.2); });
    S.part(()=>{ S.box(-W,-19,W*2+1,19,'navy',(u,v,i,j)=>.7-u*.36-v*.2-(j%6===5?.16:0)+(rnd(i>>2,Math.floor(j/6))-.5)*.08); for(const x of [-W,W-3]) S.box(x,-19,4,19,'gold',(u,v)=>.88-u*.24-v*.3-(x>0?.14:0)); for(const x of [-15,12]) S.box(x,-19,3,19,'gold',(u,v)=>.8-u*.24-v*.34-(x>0?.12:0)); S.box(-W,-19,W*2+1,2,'gold',(u,v)=>.99-u*.3-v*.24); S.box(-W,-2,W*2+1,2,'gold',(u,v)=>.66-u*.24-v*.2);
      for(const s of [-1,1]) for(const [x,y,t] of [[8,-14,.9],[7,-13,.8],[6,-12,.9],[6,-11,.7],[7,-10,.8],[8,-9,.9],[9,-10,.7],[9,-11,.8],[10,-7,.8],[9,-6,.7],[8,-5,.8],[7,-6,.6]]) S.put(s*x,y,'gold',s<0?t:t-.2); });
    for(const [x,m] of [[-20,'berry'],[20,'berry']]) S.part(()=>{ S.box(x-1,-12,3,3,m,(u,v)=>.95-u*.4-v*.2); });
    for(const s of [-1,1]) S.part(()=>{ S.box(s*18-1,1,4,1,'gold',.5); S.box(s*18-1,0,4,1,'gold',.7); });
    S.part(()=>grid(S,-5,-24,['.....a.....','....aga....','....aga....','.aaaagaaaa.','..agggwgga.','...agwwga..','...aggggb..','..aggbbggb.','..abb..bbb.','..b......b.'],{ a:['gold',.96], b:['gold',.56], g:['ice',.76,1], w:['white',.99,1] })); }
})();
