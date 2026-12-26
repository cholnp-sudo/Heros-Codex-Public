/* ============ The places on the trail, painted behind the camp ============ */
// One entry per stop in STOPS (29-trail.js). The last four are in 54-trail-lands2. Scenes won from bosses are painted in 55-scene.
// look: what the place does to the sky, hills, trees and ground, as in THEMES (55). far() is painted behind the boss, near() in front. move() is drawn behind the boss, every frame.
// kind(season): what the ground looks like. drift: what floats by: [colour, colour, 'up' or 'wind'], 'snow', or nothing for the season's own.
// E holds the light of now: W, H, HOR (where the ground starts), dark, season, sunX, up (is the sun out), top, bot, far, near, and shade() for things lit by the sky.
const LANDKIT = (()=>{   // brushes shared by all the places
  const { css, ramp, step, rnd2, mark } = Scenery, dot = (b,x,y,c,w=1,h=1) => { b.fillStyle = c; b.fillRect(Math.round(x),Math.round(y),w,h); };
  // Fills everything under a ridge line, tone by tone.
  const mass = (b, E, T, x0, x1, top, y1, tone, quiet) => { for(let x=Math.max(0,Math.round(x0));x<Math.min(E.W,x1);x++){ const y0 = Math.round(top(x)); for(let y=y0;y<y1;y++) dot(b,x,y,T[step(tone(x,y,y-y0),6,x,y,.45)]); if(!quiet && y0<y1) mark(x, y0-(E.HOR-60)); } };
  // A round clump of leaves, lit like a ball.
  const ball = (b, E, cx, cy, r, T, snow) => { const side = E.sunX<cx ? -1 : 1, S = snow && ramp(snow,E.dark); for(let j=-Math.ceil(r);j<=r;j++) for(let i=-Math.ceil(r);i<=r;i++){ const d = (i*i+j*j)/(r*r), x = Math.round(cx+i), y = Math.round(cy+j); if(d>1 || d>.74 && rnd2(x,y)<.3) continue;
    const l = .46+i*side/r*.24-j/r*.3+(rnd2(x*3,y)-.5)*.3; dot(b,x,y,(S && j/r<-.72+rnd2(x,3)*.4 ? S : T)[step(l,6,x,y,.4)]); if(x>=0 && x<E.W) mark(x, y-(E.HOR-60)); } };
  // A great trunk with bark in long ridges and roots that spread.
  const trunk = (b, E, cx, w, y0, y1, col) => { const T = ramp(col,E.dark), side = E.sunX<cx ? -1 : 1; for(let y=y0;y<y1;y++){ const q = Math.max(0,1-(y1-y)/16), h = w/2+q*q*w*.5+Math.sin(y*.21+cx)*.7; for(let i=-Math.round(h);i<=h;i++){ const u = i/h, bark = Math.sin(u*9+Math.sin(y*.13+u*3)*1.3); dot(b,cx+i,y,T[step(.42+u*side*.26+(bark>.55?-.2:bark<-.6?.14:0),6,Math.round(cx+i)&3,y&3,.35)]); } } };
  // A palm: a leaning trunk in rings and a crown of drooping leaves.
  const palm = (b, E, x, base, th, lean, col) => { const W = ramp(E.shade([150,112,74]),E.dark), T = ramp(col,E.dark), at = q => x+lean*q*q*th*.42; for(let i=0;i<th;i++){ const q = i/th, X = at(q); dot(b,X,base-i,W[i%4===0 ? 1 : 4]); dot(b,X+1,base-i,W[i%4===0 ? 0 : 2]); }
    const cx = Math.round(at(1)), cy = base-th; for(const [dx,up,len] of [[-1,2.2,11],[1,2.2,11],[-1,.8,12],[1,.8,12],[-.55,3.4,8],[.6,3.4,8]]) for(let i=0;i<len;i++){ const q = i/len, X = cx+dx*i*.95, Y = cy-Math.sin(q*2.2)*up*1.7+q*q*q*9, light = up>2 ? 4 : 2; dot(b,X,Y,T[Math.min(5,light+(i<3?1:0))]); dot(b,X,Y+1,T[Math.max(0,light-1)]); if(i>1 && i%2) dot(b,X,Y+2,T[Math.max(0,light-2)],1,q>.4?2:1); }
    dot(b,cx-1,cy+1,W[1],3,2); };
  // A crystal: a slanted prism, bright on one face, with light around it.
  const crystal = (b, E, x, base, h, w, lean, col) => { const T = [.5,.72,1,1.18,1.45].map(k=>css(col.map(v=>v*k+(k>1.3?46:0)))); Scenery.glow(b, Math.round(x+lean*h*.5), base-Math.round(h*.5), Math.round(h*.9), col.map(Math.round), .3); for(let i=0;i<h;i++){ const q = i/h, r = q>.72 ? w*(1-q)/.28 : w*(.82+q*.25), X = x+lean*i; for(let k=-Math.round(r);k<=r;k++) dot(b,X+k,base-i,T[k<-r*.3 ? (q>.6?4:3) : k<r*.35 ? 2 : q>.75 ? 1 : 0]); } };
  const cactus = (b, E, x, base, h, bloom) => { const T = ramp(E.shade([86,140,84]),E.dark), stem = (X,y0,y1) => { for(let y=y0;y<=y1;y++) for(let k=-1;k<=1;k++) dot(b,X+k,y,T[y===y0 && k ? 1 : k<0 ? 4 : k ? 1 : y%3 ? 3 : 2]); }; stem(x,base-h,base); if(h>9) for(const [d,y,up] of [[-1,.42,.34],[1,.56,.3]]){ const Y = Math.round(base-h*y), U = Math.round(h*up); dot(b,x+(d<0?-4:2),Y,T[2],3,2); stem(x+d*5,Y-U,Y); if(bloom) dot(b,x+d*5-1,Y-U-1,bloom,3,1); } if(bloom){ dot(b,x-1,base-h-1,bloom,3,1); dot(b,x,base-h-2,'#fff0b0'); } };
  const boulder = (b, E, x, base, r, col) => { const T = ramp(E.shade(col),E.dark), side = E.sunX<x ? -1 : 1; for(let j=0;j<=r;j++){ const w = Math.round(Math.sqrt(1-((r-j)/(r+1))**2)*r*1.5); for(let i=-w;i<=w;i++) dot(b,x+i,base-r+j,T[step(.62+i/(w||1)*side*.28-j/r*.3+(rnd2(x+i,j)-.5)*.16,6,x+i,j,.4)]); } };
  return { dot, mass, ball, trunk, palm, crystal, cactus, boulder };
})();
const LANDS = (()=>{
  const { mix, css, ramp, step, rnd2, mark, flat } = Scenery, { dot, mass, ball, trunk, palm, crystal, cactus, boulder } = LANDKIT;
  // How a crystal's colour turns with the seasons.
  const GEM = { spring:[232,120,190], summer:[84,222,226], autumn:[244,166,78], winter:[142,140,250] };

  const wood = { look:{ sky:[112,150,120], far:[66,104,92], near:[34,66,54], ground:[84,112,62], amt:.34 }, kind:s=>s, ground:{ autumn:[126,88,52], winter:[196,208,218], spring:[84,122,66] },
    far(b, E){
      const { W, HOR } = E, L = { spring:[120,176,92], summer:[74,138,72], autumn:[206,112,46], winter:[86,112,108] }[E.season], R1 = seeded('elder'), arch = x => 44-26*Math.abs(x/W*2-1.04)**1.7; flat();
      for(let k=0;k<3;k++){ const T = ramp(mix(mix(E.far,E.bot,.5-k*.24), E.shade(L), .22+k*.16),E.dark), wood = mix(E.far,E.bot,.4-k*.2); for(let x=-6;x<W+8;x+=10+Math.floor(R1()*7)){ const y = arch(x)+k*9+R1()*7, r = 8+R1()*5; const C = ramp(mix(wood,[40,26,30],.25+k*.1),E.dark); for(let i=0;i<2+k;i++) dot(b,x+i,y+4,C[i?1:3],1,HOR+4-y); ball(b,E,x,y,r,T,E.season==='winter'&&E.shade([222,230,242])); ball(b,E,x+5,y+6,r*.7,T); } }
      if(E.up && E.dark<.5) for(let n=0;n<4;n++){ const x0 = W*(.3+n*.13)+R1()*8, w = 5+R1()*6; for(let y=0;y<HOR+3;y++) for(let i=0;i<w;i++) if((Math.round(x0+i)+y&1)===0){ b.globalAlpha = .2*(1-y/HOR*.6); dot(b,x0+i-y*.32,y,'#fff2b8'); } } b.globalAlpha = 1; },
    near(b, E){
      const { W, HOR } = E, R1 = seeded('understory'), L = { spring:[116,176,84], summer:[66,128,66], autumn:[196,98,42], winter:[92,118,112] }[E.season], leaf = c => ramp(mix(E.near,c,.62-E.dark*.34),E.dark), snow = E.season==='winter' && E.shade([222,230,242]), bark = mix(E.near,[112,80,58],.55-E.dark*.25);
      for(let x=-2;x<W+6;x+=5+Math.floor(R1()*6)) ball(b,E,x,HOR-1-R1()*3,4+R1()*4.5,leaf(L.map(v=>v*(.7+R1()*.3))),snow);
      for(const [q,th] of [[.33,30],[.47,25],[.8,27]]) Scenery.leafy(b, Math.round(W*q), HOR+3, th, mix(E.near,L,.6-E.dark*.34), E.sunX<W*q?-1:1, E.dark, q*100);
      const wide = Math.min(W,340);   // on a wide picture the crowns stay with their trunks
      trunk(b,E,Math.round(W*.015),19,0,HOR+6,bark); trunk(b,E,Math.round(W*.985),17,0,HOR+6,bark); trunk(b,E,Math.round(W*.255),8,10,HOR+4,mix(bark,E.far,.25));
      const T = leaf(L), D = leaf(L.map(v=>v*.72)); for(const [q,y,r] of [[0,2,15],[.08,-3,14],[.16,-4,11],[1,2,14],[.93,-2,13],[.86,-6,11],[.255,8,11],[.22,12,7],[.29,13,7]]) ball(b,E,q<.2 ? q*wide : q>.8 ? W-(1-q)*wide : W*q,y,r,r>12?D:T,snow);
      if(E.season!=='winter') for(let n=0;n<7;n++){ const x = Math.round(W*(.04+n*.15+R1()*.06)); Scenery.shroom(b,x,HOR+4,5+Math.floor(R1()*3),3,E.shade([226,214,196]),E.shade([206,66,50]),css(E.shade([255,246,232])),1,E.dark); } } };

  const shore = { look:{ sky:[92,176,224], far:[92,132,140], near:[58,96,78], ground:[222,196,142], amt:.24 }, kind:()=>'sand', ground:{ winter:[196,190,180], autumn:[204,176,130] }, drift:'none',
    far(b, E){
      const { W, HOR } = E, y0 = HOR-22, sea = ramp(E.shade({ spring:[64,156,176], summer:[40,150,190], autumn:[70,116,140], winter:[86,122,148] }[E.season]),E.dark), rock = ramp(mix(E.shade([134,122,116]),E.bot,.18),E.dark), turf = ramp(mix(E.shade([106,148,76]),E.bot,.16),E.dark); flat(); for(let x=0;x<W;x++) mark(x,y0-(HOR-60));
      for(let y=y0;y<HOR+5;y++) for(let x=0;x<W;x++){ const d = (y-y0)/(HOR-y0), wave = Math.sin(x*(.34-d*.2)+y*2.3+Math.sin(x*.05+y)*2), lane = Math.abs(x-E.sunX)<2+d*9+rnd2(x,y)*3 && rnd2(x>>1,y)<.62-d*.2; dot(b,x,y,lane ? (E.up ? (E.dark>.3 ? '#ffcf8a' : '#fdf6d8') : '#c3d2ff') : sea[step(.62-d*.2+(wave>.72?.26:wave<-.7?-.14:0)-(y===y0?-.2:0),6,x,y,.5)]); }
      const cliff = x => { const q = x/(W*.36); return q>1 ? 999 : y0-19+Math.sin(x*.22)*1.4+q*3+Math.max(0,q-.84)*110; }; mass(b,E,rock,0,W*.36,cliff,HOR+2,(x,y,d)=>.56-d*.009+Math.sin(x*.5+Math.sin(y*.35)*1.6)*.2+(Math.floor(y/4+x*.04)%3?0:-.12)); mass(b,E,turf,0,W*.335,x=>cliff(x)-1,999>0?y0-13:0,(x,y,d)=>.8-d*.1+(rnd2(x,y)-.5)*.25);
      for(let x=0;x<W*.37;x++) if(rnd2(x,9)<.7) dot(b,x,HOR-3+Math.round(Math.sin(x*.4)),css(mix(E.shade([240,248,250]),E.bot,.1)),1,1);
      const arch = x => { const q = (x-W*.93)/(W*.055); return Math.abs(q)>1 ? 999 : y0-7+q*q*7+Math.sin(x)*.8; }; mass(b,E,rock,W*.87,W*.99,arch,HOR-3,(x,y,d)=>.6-d*.012+Math.sin(x*.8+y*.3)*.2); for(let y=y0-1;y<HOR-3;y++){ const w = y<y0+3 ? 1+(y-y0+1)*.6 : 4; for(let i=-w;i<=w;i++) dot(b,W*.93+i,y,sea[y===y0?4:y<y0?5:2]); }
      // the lighthouse
      const lx = Math.round(W*.295), ly = y0-18, T = ramp(E.shade([238,232,222]),E.dark), S = ramp(E.shade([206,64,52]),E.dark); for(let i=0;i<24;i++){ const w = 3+(i>17?1:0); for(let k=-w;k<=w;k++) dot(b,lx+k,ly-23+i,(Math.floor((i+k*.35)/5)&1 ? S : T)[k<-1?4:k<2?3:1]); mark(lx,ly-23-(HOR-60)); }
      dot(b,lx-4,ly-24,S[1],9,1); dot(b,lx-2,ly-28,E.dark>.3?'#fff3b0':css(E.shade([150,190,200])),5,4); dot(b,lx-3,ly-29,S[3],7,1); dot(b,lx-1,ly-30,S[4],3,1); if(E.dark>.3) Scenery.glow(b,lx,ly-26,14,[255,232,150],.5); },
    near(b, E){
      const { W, HOR } = E, R1 = seeded('shore'), foam = css(E.shade([244,250,250])), wet = css(E.shade([150,170,168])), leaf = E.shade({ spring:[104,176,82], summer:[84,162,78], autumn:[136,150,70], winter:[92,136,96] }[E.season]), G = ramp(E.shade([134,150,84]),E.dark);
      for(let x=0;x<W;x++){ const y = HOR-3+Math.round(Math.sin(x*.09)*1.4+Math.sin(x*.23)*.7); dot(b,x,y,foam,1,2); if(rnd2(x,1)<.45) dot(b,x,y-1,foam); if(rnd2(x,2)<.3) dot(b,x,y-3,foam); dot(b,x,y+2,wet,1,HOR+4-y); }
      for(const [q,r] of [[.035,5],[.075,3],[.335,3],[.905,6],[.955,4]]) boulder(b,E,Math.round(W*q),HOR+4,r,[146,134,128]);
      palm(b,E,Math.round(W*.45),HOR+5,29,-1,leaf); palm(b,E,Math.round(W*.475),HOR+5,21,1,leaf); palm(b,E,Math.round(W*.79),HOR+5,31,1,leaf); palm(b,E,Math.round(W*.025),HOR+4,25,1,leaf);
      for(let n=0;n<W*.12;n++){ const x = Math.floor(R1()*W); for(let i=0;i<4;i++) dot(b,x+i-1,HOR+1-Math.floor(R1()*5),G[2+Math.floor(R1()*3)],1,5); } },
    move(g, E, s){
      const { W, HOR } = E, y0 = HOR-22, x = Math.round(((s*1.1)%(W*.74))+W*.33), y = y0+3+(Math.sin(s*1.2)>.4?1:0); if(E.dark<.7){ dot(g,x-4,y,'#5a3626',9); dot(g,x-3,y+1,'#3c241c',7); dot(g,x,y-9,'#4a3024',1,9); for(let i=0;i<8;i++) dot(g,x+1,y-8+i,i%3?'#fbf3e2':'#e2d2b4',Math.ceil(i*.7)); for(let i=0;i<6;i++) dot(g,x-1-Math.ceil(i*.5),y-6+i,'#d6583e',Math.ceil(i*.5)); }
      for(let i=0;i<16;i++){ const a = Math.sin(s*1.7+i*2.4); if(a>.5) dot(g,W*(.37+rnd2(i,4)*.62),y0+2+rnd2(i,7)*15,E.dark>.5?'#aebfff':'#ffffff',2); }
      if(E.dark>.35){ const lx = Math.round(W*.295), ly = y0-44, a = s*.55, c = Math.cos(a), len = Math.abs(c)*W*.75; for(let i=6;i<len;i++){ const w = 1+i*.055; g.globalAlpha = .26*(1-i/(len+1))*E.dark; dot(g,lx+Math.sign(c)*i,ly-w/2+Math.sin(a)*i*.07,'#fff0b4',1,Math.max(1,Math.round(w))); } g.globalAlpha = 1; } } };

  const dunes = { look:{ sky:[244,170,96], far:[178,104,78], near:[176,112,70], ground:[224,168,96], amt:.62 }, kind:()=>'dune', ground:{ winter:[214,184,146], spring:[226,176,104], autumn:[212,142,82] }, drift:['#f6d79a','#e8b676','wind'],
    far(b, E){
      const { W, HOR } = E, side = x => E.sunX<x ? -1 : 1; flat();
      for(const [k,L] of [[0,[[.34,.05,22],[.6,.09,17],[.8,.035,25]]],[1,[[.13,.115,35],[.455,.035,30],[.93,.1,39]]]]) for(const [q,w,h] of L){
        const T = ramp(mix(E.far,E.bot,.46-k*.34),E.dark), cx = W*q, r = W*w, top = x => { const u = Math.abs(x-cx)/r; return u>1.5 ? 999 : HOR-14-h+(u>.86 ? (u-.86)*h*1.5 : 0)+Math.floor(rnd2(Math.floor(x/4),h)*2.4); };
        mass(b,E,T,cx-r*1.5,cx+r*1.5,top,HOR+3,(x,y,d)=>{ const u = (x-cx)/r, band = Math.floor(y/3+Math.sin(x*.07)*.8); return .5+u*side(cx)*.2+(band%4===0?-.17:band%4===2?.13:0)+(Math.sin(x*.9+Math.sin(y*.2))>.7?-.13:0)+(d<2?.3:0); }); }
      for(let k=0;k<2;k++){ const T = ramp(mix(E.shade([222,158,92]),E.bot,.4-k*.22),E.dark), top = x => HOR-17+k*7+Math.sin(x*(.03+k*.012)+k*2)*4+Math.abs(Math.sin(x*.017+k))*-4; mass(b,E,T,0,W,top,HOR+4,(x,y,d)=>{ const slope = top(x+2)-top(x-2); return .55+(slope*(E.sunX<W/2?-1:1))*.2-d*.012+(d<1?.2:0)+(Math.sin(y*1.5+x*.12)>.8?.1:0); }); } },
    near(b, E){
      const { W, HOR } = E, T = ramp(E.shade([224,164,94]),E.dark), bone = ramp(E.shade([238,222,190]),E.dark), bloom = E.season==='spring' ? '#f27ab0' : E.season==='summer' ? '#f4b83e' : '';
      // the ribs of something enormous
      const bx = W*.33; for(let n=0;n<5;n++){ const x0 = bx+n*10, h = [15,22,25,21,13][n]; for(const [d,t] of [[1,1],[-1,4]]) for(let i=0;i<h;i++){ const q = i/h, x = x0+d*(Math.sin(q*2.7)*7)+(d>0?3:0), y = HOR+1-i; dot(b,x,y,bone[q>.85?5:t],q<.6?2:1); dot(b,x+(q<.6?2:1),y,bone[Math.max(0,t-2)]); } } for(let x=bx-6;x<bx+54;x++) dot(b,x,HOR-20+Math.round(Math.abs(x-bx-22)*.13),bone[x%4?4:1],1,2);
      const ridge = x => HOR-3+Math.sin(x*.041+1)*2.6+Math.sin(x*.11)*.8; mass(b,E,T,0,W,ridge,HOR+5,(x,y,d)=>.62+(ridge(x+2)-ridge(x-2))*(E.sunX<W/2?-.14:.14)-d*.02+(d<1?.26:0)+(Math.sin(y*2+x*.2)>.85?.12:0),true);
      for(const [q,h] of [[.03,16],[.225,10],[.29,20],[.775,18],[.83,9],[.985,21]]) cactus(b,E,Math.round(W*q),HOR+3,h,bloom); boulder(b,E,Math.round(W*.53),HOR+4,3,[190,120,84]); boulder(b,E,Math.round(W*.73),HOR+4,4,[190,120,84]); } };

  const FLAGS = ['#d8483a','#f0b840','#f4f0e4','#4c8ed0','#58a860'];
  const frost = { look:{ sky:[104,158,216], far:[112,136,168], near:[42,70,88], ground:[206,216,232], amt:.3 }, kind:s=>s==='summer' ? 'spring' : 'aurora', ground:{ summer:[112,146,86] }, drift:'snow',
    far(b, E){
      const { W, HOR } = E, cap = mix(E.far,[244,248,255],.8-E.dark*.3); flat(); b.save(); b.translate(0,HOR-60);
      Scenery.range(b,W,66,'frost-far',40,34,54,56,mix(E.far,E.bot,.4),mix(cap,E.bot,.24),E.sunX,E.dark); Scenery.range(b,W,66,'frost-gate',74,46,70,58,E.far,cap,E.sunX,E.dark); Scenery.range(b,W,66,'frost-foot',29,10,20,60,mix(E.far,E.near,.3),cap,E.sunX,E.dark); b.restore();
      const ice = ramp(E.shade([150,206,236]),E.dark), x0 = Math.round(W*.86); for(let y=HOR-31;y<HOR+3;y++){ const w = 3+(y-HOR+31)*.1; for(let i=-Math.round(w);i<=w;i++) dot(b,x0+i+Math.round(Math.sin(y*.3)*.8),y,ice[step(.66+Math.sin(i*1.7+Math.floor(y/7))*.26-(i>1?.16:0),6,i&3,y&3,.4)]); } },   // a frozen waterfall
    near(b, E){
      const { W, HOR } = E, R1 = seeded('frostpines'), snow = E.season!=='summer' && mix(E.near,[228,236,248],.72-E.dark*.3), st = ramp(E.shade([132,140,160]),E.dark), S = ramp(E.shade([232,240,250]),E.dark);
      for(let x=-2;x<W+4;x+=6+Math.floor(R1()*9)){ const mid = x>W*.36 && x<W*.5; Scenery.pine(b,x,HOR+3,mid ? 8 : 13+Math.floor(R1()*16),E.near,snow,E.sunX<x?-1:1,E.dark); }
      // the old gate
      const pillar = (cx,h) => { for(let y=HOR+4-h;y<HOR+4;y++) for(let i=-4;i<=4;i++){ const d = y-(HOR+4-h), edge = d<3 || HOR+4-y<4; if(!edge && Math.abs(i)>3) continue; dot(b,cx+i,y,st[Math.max(0,Math.min(5,(i<-1?4:i<2?3:1)-(d%8===7?2:0)+(rnd2(cx+i,y)<.12?-1:0)))]); } for(let i=-4;i<=4;i++) dot(b,cx+i,HOR+3-h,S[i<0?5:3],1,rnd2(i,cx)<.5?2:1); for(let k=0;k<3;k++) dot(b,cx-1,HOR-h+10+k*7,E.dark>.4?'#8fe4ff':css(E.shade([96,170,210])),2,3); };
      const gx = Math.round(W*.36); pillar(gx,36); pillar(gx+25,34); for(let i=-7;i<=32;i++) for(let j=0;j<5;j++) dot(b,gx+i,HOR-35+j,st[Math.max(0,(j<1?5:3)-(j>3?2:0)-(i%9===0?1:0))]); for(let i=-7;i<=32;i++) dot(b,gx+i,HOR-37+(i%5?0:1),S[i<8?5:4],1,2);
      // a line of little flags from the gate to the edge of the camp
      const x1 = gx-6, y1 = HOR-34, dip = q => y1+(1-q)*8+Math.sin(q*Math.PI)*9; for(let x=0;x<=x1;x++) dot(b,x,dip(x/x1),css(E.shade([70,58,60]))); for(let i=0,x=3;x<x1-4;x+=7,i++) for(let k=0;k<4;k++) dot(b,x+k,dip((x+k)/x1)+1,css(E.shade(FLAGS[i%5].match(/\w\w/g).map(h=>parseInt(h,16)))),1,5-(k===3?1:0)); } };

  const deep = { look:{ sky:[20,26,50], far:[52,52,92], near:[40,40,74], ground:[72,70,104], amt:.9 }, kind:()=>'cave', dark:.76, inside:true, drift:['#9ff6e4','#c8b4ff','up'],
    far(b, E){
      const { W, HOR } = E, T = ramp([64,60,104],.6), D = ramp([42,40,78],.6), G = GEM[E.season]; flat();
      for(let y=0;y<HOR+5;y++) for(let x=0;x<W;x++){ const u = Math.abs(x/W*2-1.1), v = .16+u*.24+Math.sin(x*.11+Math.sin(y*.09)*2)*.09+Math.sin(y*.21+Math.sin(x*.05)*3)*.1+(y<10?.1:0); dot(b,x,y,D[step(v,6,x,y,.6)]); }
      // a still lake at the back, holding the light
      for(let y=HOR-15;y<HOR+5;y++) for(let x=Math.round(W*.22);x<W;x++){ if(y<HOR-13+Math.sin(x*.08)*2) continue; const k = Math.sin(x*.3+y*1.9)>.55; dot(b,x,y,css(mix([20,34,70],G,(k?.4:.13)+(rnd2(x,y)<.05?.3:0)))); }
      for(const [q,w,l] of [[.02,10,34],[.1,7,20],[.17,5,28],[.26,8,16],[.36,5,22],[.47,7,13],[.56,4,18],[.68,8,14],[.78,6,26],[.86,9,19],[.95,10,38]]) for(let j=0;j<l;j++){ const r = w*(1-j/l)**.8; for(let i=-Math.round(r);i<=r;i++) dot(b,W*q+i,j,T[step(.6-(i/(r||1))*.3-j/l*.12+(j%6===5?-.12:0),6,i&3,j&3,.4)]); }
      if(E.up) for(let y=0;y<HOR+2;y++) for(let i=-3-y*.14;i<4+y*.14;i++) if((Math.round(i)+y&1)===0){ b.globalAlpha = .3*(1-y/HOR*.5); dot(b,W*.42+i-y*.16,y,'#cfe6ff'); } b.globalAlpha = 1;
      for(const [q,h,w,l] of [[.3,24,3,-.16],[.325,33,4,.03],[.35,20,3,.22],[.9,28,4,-.1],[.93,36,4,.08],[.965,21,3,.24]]) crystal(b,E,W*q,HOR+3,h,w,l,mix(G,[34,30,70],.18)); },
    near(b, E){
      const { W, HOR } = E, T = ramp([78,72,116],.55), G = GEM[E.season], R1 = seeded('stalagmites');
      for(let x=-3;x<W+4;x+=7+Math.floor(R1()*8)){ const h = 6+Math.floor(R1()*13), w = 3+R1()*2.6; for(let j=0;j<h;j++){ const r = w*(j/h)**.7; for(let i=-Math.round(r);i<=r;i++) dot(b,x+i,HOR+4-h+j,T[step(.62-(i/(r||1))*.34+(j%5===4?-.12:0),6,i&3,j&3,.4)]); } }
      for(const [q,th,w] of [[.05,18,6],[.235,14,5],[.45,20,7],[.485,11,4],[.77,17,6],[.815,10,4]]) Scenery.shroom(b,Math.round(W*q),HOR+4,th,w,[150,146,190],mix(G,[70,40,130],.3),'#f4fffb',1,.4);
      for(const [q,h,w,l] of [[.145,10,2,-.2],[.16,14,2,.1],[.56,8,2,.2],[.71,12,2,-.15],[.725,8,2,.2]]) crystal(b,E,W*q,HOR+4,h,w,l,G); } };
  return { wood, shore, dunes, frost, deep };
})();
