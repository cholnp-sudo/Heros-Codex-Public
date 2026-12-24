/* ============ The other 32 items for feats of strength, in 16-bit ============ */
// Same rules and sizes as 55-feat-items, whose tools these use. Our own designs: never copy a studio's art.
Object.assign(FEAT_ART, (()=>{
  const { rnd, clamp, grid, ball, beam } = FEAT_KIT, PI = Math.PI;
  // A band along a bent line. f(v) gives the middle for v from 0 to 1, w(v) half its width, tone(v, side) as in beam.
  const bend = (S, f, w, m, tone, n = 90) => { for(let i=0;i<=n;i++){ const v = i/n, [x,y] = f(v), [a,b] = f(Math.max(0,v-.01)), [c,d] = f(Math.min(1,v+.01)), L = Math.hypot(c-a,d-b)||1, h = w(v); for(let s=-h;s<=h+.01;s+=.5){ const q = tone(v, h ? s/h : 0); Array.isArray(q) ? S.put(x-(d-b)/L*s, y+(c-a)/L*s, q[0], clamp(q[1]), q[2]) : S.put(x-(d-b)/L*s, y+(c-a)/L*s, m, clamp(q)); } } };
  // A ring seen at an angle. from and to pick a part of it, in turns (0 is right, .25 below).
  const hoop = (S, cx, cy, rx, ry, w, m, tone, from = 0, to = 1) => bend(S, v=>{ const a = (from+(to-from)*v)*2*PI; return [cx+Math.cos(a)*rx, cy+Math.sin(a)*ry]; }, ()=>w, m, tone, Math.ceil(rx*8*Math.abs(to-from)));
  const dots = (S, m, L, light) => L.forEach(([x,y,t])=>S.put(x,y,m,t,light));
  const both = fn => { for(const s of [-1,1]) fn(s); };

  return {
    /* ---- Bold ---- */
    // A hood somebody sewed themselves, with two odd goggles.
    goggles(S){
      S.part(()=>{ S.line(8,-8,12,-4,'red',.5); S.line(8,-7,12,-3,'red',.4); S.line(8,-9,13,-8,'red',.62); S.line(8,-8,13,-7,'red',.4); });
      S.part(()=>ball(S,0,-10,8.6,9.8,'red',(nx,ny,t)=>ny>.62 ? ['navy',t+.1] : ['red',Math.min(.64,t-.04)]));
      S.part(()=>{ for(let y=-19;y<-13;y+=2) S.put(0,y,'cream',.7); dots(S,'cream',[[4,-17,.8],[6,-17,.6],[5,-16,.7],[4,-15,.6],[6,-15,.8]]); dots(S,'cream',[[-5,-3,.7],[-3,-3,.7],[-1,-2,.7],[1,-2,.6],[3,-3,.6],[5,-3,.5]]); }, true);
      S.part(()=>S.box(-9,-11,19,2,'soil',(u)=>.6-u*.3));
      S.part(()=>ball(S,-4,-10,4.4,4.4,'iron',(nx,ny,t)=>Math.hypot(nx,ny)<.72 ? ['ice',nx+ny<-.45 ? .99 : .62-ny*.2] : ['gold',t+.16])); S.part(()=>ball(S,4.6,-10.6,3.6,3.6,'iron',(nx,ny,t)=>Math.hypot(nx,ny)<.68 ? ['ice',nx+ny<-.45 ? .99 : .56-ny*.2] : ['gold',t+.06])); },
    // Tall, spotted and in no hurry at all, with a leaf in its mouth.
    giraffe(S){
      const spot = (x,y,t) => rnd(Math.floor((x+40+(Math.floor(y/3)&1)*2)/3), Math.floor(y/3))>.42 && (y%3) && ((x+40+(Math.floor(y/3)&1)*2)%3) ? ['meat',t-.12] : ['straw',t];
      S.part(()=>{ for(const x of [-6,3]) S.box(x,-10,2,10,'straw',(u,v)=>v>.88 ? .1 : .44-u*.1); });
      S.part(()=>S.line(-9,-15,-11,-10,'straw',.5)); S.part(()=>{ S.put(-11,-9,'meat',.3); S.put(-11,-8,'meat',.2); });
      S.part(()=>{ ball(S,-2,-14,7.4,4.6,'straw',(nx,ny,t,x,y)=>spot(x,y,t+.1)); for(const x of [-8,1]) S.box(x,-11,2,11,'straw',(u,v)=>v>.9 ? .1 : .76-u*.24-v*.14); beam(S,[2.6,-14],[7,-31],v=>2.7-v*1.1,'straw',(v,s)=>s<-.7 ? ['meat',.5] : spot(Math.round(s*2+v*3),Math.round(-v*17),.74-s*.18)); });
      S.part(()=>{ S.box(6,-38,1,3,'meat',.4); S.box(9,-38,1,3,'meat',.4); S.put(4,-34,'straw',.6); S.put(3,-35,'straw',.7); ball(S,8,-33,3.4,2.6,'straw',(nx,ny,t)=>['straw',t+.14]); ball(S,11,-32,2.6,1.9,'cream',(nx,ny,t)=>['cream',t]); });
      S.part(()=>{ S.put(8,-34,'dim',.05); S.put(12,-33,'dim',.2); S.put(6,-39,'meat',.3); S.put(9,-39,'meat',.3); }, true); S.part(()=>dots(S,'leaf',[[13,-30,.8],[14,-29,.9],[15,-30,.7],[14,-31,.6]])); },
    // Three claws on an iron shank, and a good length of rope.
    hook(S){
      S.part(()=>bend(S,v=>[1+Math.sin(v*PI)*10+v*2,-29+v*24],()=>.9,'straw',(v,q)=>.8-q*.14-(Math.floor(v*18)%2?.3:0),90));
      both(s=>S.part(()=>bend(S,v=>[s*(Math.sin(v*2.1)*9.6),-10+Math.sin(v*PI*.62)*5.4-v**2.2*11],v=>1.9*(1-v)**.6+.2,'steel',(v,q)=>(s<0?.9:.6)+q*s*.14-v*.04,70)));
      S.part(()=>S.box(-1,-25,3,18,'iron',(u,v)=>.86-u*.44-v*.1)); S.part(()=>hoop(S,0,-28,2.6,2.6,.9,'steel',(v)=>.8-Math.sin(v*2*PI)*.2)); for(const y of [-21,-13]) S.part(()=>S.box(-2,y,5,2,'gold',(u,v)=>.94-u*.36-v*.2));
      S.part(()=>beam(S,[0,-10],[0,.4],v=>2.6*(1-v)**.7+.2,'steel',(v,q)=>.96+q*.24)); 
      S.part(()=>hoop(S,5.6,-2,6.6,2,1,'straw',(v,q)=>.72-q*.16-(Math.floor(v*20)%2?.28:0))); },
    // Three flags on one pole: a star, a moon and a sun.
    banners(S){
      S.part(()=>S.box(-13,-27,27,2,'wood',(u,v)=>.76-u*.3-v*.24)); for(const x of [-13,13]) S.part(()=>S.box(x-1,-28,2,4,'gold',(u,v)=>.94-u*.3-v*.2));
      [[-9,'red',18,['..a..','aaaaa','.aaa.','aa.aa']],[0,'navy',23,['.aa..','aa...','aa..a','.aaa.']],[9,'pump',18,['a.a.a','.aaa.','aaaaa','.aaa.','a.a.a']]].forEach(([x,m,h,sign])=>S.part(()=>{
        for(let j=0;j<h;j++) for(let i=-3;i<=3;i++){ if(j>h-4 && Math.abs(i)<j-(h-4)) continue; const edge = Math.abs(i)===3 || j===0; S.put(x+i,-25+j, edge?'gold':m, (edge ? .86 : .66)-(i+3)*.05-Math.sin(j*.55+x)*.09-j*.006); }
        grid(S,x-2,-20,sign,{ a:['white',.95] }); })); },
    // On one leg, as if it had always lived here.
    flamingo(S){
      S.part(()=>{ S.box(-9,-1,19,1,'leaf',(u)=>.7-u*.3); dots(S,'leaf',[[-7,-2,.9],[-4,-2,.7],[-5,-3,.8],[5,-2,.6],[7,-2,.7],[6,-3,.6],[8,-2,.4]]); });
      S.part(()=>S.line(1,-12,1,-2,'coral',.62)); S.part(()=>{ S.line(3,-12,7,-8,'coral',.5); S.line(7,-8,2,-6,'coral',.4); });
      S.part(()=>{ ball(S,2,-15.4,7.2,4.8,'rose',(nx,ny,t)=>['rose',t+.02-(ny>-.1&&Math.sin(nx*9+ny*4)>.4?.2:0)]); dots(S,'rose',[[9,-17,.6],[10,-18,.7],[10,-17,.5],[11,-18,.6],[9,-16,.4],[10,-16,.4]]); });
      S.part(()=>{ bend(S,v=>[-5.6-Math.sin(v*2*PI-.35)*3.7,-15-v*15],v=>1.5-v*.5,'rose',(v,q)=>.7-q*.16,120); ball(S,-6.6,-31,2.9,2.4,'rose',(nx,ny,t)=>['rose',t+.06]); });
      S.part(()=>{ dots(S,'cream',[[-10,-31,.9],[-11,-30,.8],[-10,-30,.7]]); dots(S,'dim',[[-12,-29,.1],[-12,-28,.05],[-11,-29,.2]]); }); S.part(()=>S.put(-7,-32,'dim',.02), true); },
    // Dark cloth, tied behind, with a golden flower and the number stitched on it.
    armband(S){
      S.part(()=>{ S.line(9,-9,13,-3,'navy',.5); S.line(10,-9,14,-4,'navy',.4); S.line(9,-7,11,-1,'navy',.4); S.line(10,-7,12,-1,'navy',.3); });
      S.part(()=>{ hoop(S,0,-15,9.4,3.4,1,'navy',()=>.12,.5,1); for(let x=-10;x<=10;x++){ const q = x/10.4, c = Math.sqrt(1-q*q)*3.6, top = Math.round(-15+c), bot = Math.round(-5+c); for(let y=top;y<=bot;y++){ const rim = y===top || y===bot; S.put(x,y,rim?'gold':'navy',rim ? .92-(x+10)*.024 : .66-(x+10)*.022-(y-top)*.012+(rnd(x,y)-.5)*.08); } } });
      S.part(()=>{ grid(S,-5,-9,['aa.aa','..a..a','.a..a.','..a..a','aa.aa'].map(r=>r.padEnd(6,'.')).map(()=>'......'),{}); grid(S,-4,-9,['aaa.aaa','..a...a','.aa..aa','..a...a','aaa.aaa'],{ a:['sun',.95] }); both(s=>dots(S,'gold',[[s*7,-9,.9],[s*8,-8,.7],[s*7,-7,.8],[s*6,-8,.9]])); }, true); },

    /* ---- Great ---- */
    // A slender curved sword, half out of its sheath.
    katana(S){
      const arc = v => [-13+v*25,-3-v*20-Math.sin(v*PI)*3.4];
      S.part(()=>bend(S,v=>[-12+v*24,-24+v*21+Math.sin(v*PI)*2],()=>1.7,'navy',(v,s)=>v<.06||v>.95 ? ['gold',.8-s*.2] : Math.abs(v-.3)<.03 ? ['red',.8] : .56-s*.28));
      S.part(()=>bend(S,v=>arc(.3+v*.72),v=>v>.93 ? .7 : 1.5,'steel',(v,s)=>s<-.2 ? .42 : s>.55 ? .99 : .82+(Math.sin(v*34)>.2?.14:0),110));
      S.part(()=>beam(S,[-6.8,-14],[-3.8,-7],()=>1.1,'gold',(v,s)=>.9-v*.3)); S.part(()=>bend(S,v=>arc(v*.24),()=>1.6,'dim',(v,s)=>Math.floor(v*7+s*.7)%2 ? ['red',.62-s*.2] : ['white',.8-s*.2],40)); },
    // A stub of a candle that will not be told.
    candle(S){
      S.part(()=>{ hoop(S,10,-4,2.4,2.4,.7,'gold',(v,s)=>.7+s*.14); }); S.part(()=>{ ball(S,0,-2.4,9,2.6,'gold',(nx,ny,t)=>['gold',t+.16-(Math.hypot(nx,ny)<.7?.26:0)]); });
      S.part(()=>{ for(let y=-12;y<=-3;y++) for(let x=-4;x<=4;x++) S.put(x,y,'cream',.92-(x+4)*.06-(y===-12?-.06:0)); dots(S,'cream',[[-5,-9,.96],[-5,-8,.96],[-5,-7,.9],[-5,-3,.9],[-6,-3,.8],[5,-10,.5],[5,-9,.5],[5,-3,.5],[6,-3,.4],[-3,-13,.9],[3,-13,.6],[4,-13,.5]]); });
      S.part(()=>{ for(let y=-31;y<=-13;y++){ const q = (y+31)/18, sway = Math.sin(q*4.2+.4)*2*(1-q), w = (q<.62 ? (q/.62)**1.15 : Math.sqrt(Math.max(0,1-((q-.62)/.4)**2)))*5.2; for(let x=Math.ceil(-w);x<=w;x++){ const a = Math.abs(x)/(w||1), core = q>.42 && a<.62; S.put(x+sway,y, q>.82&&a<.7 ? 'sky' : core ? 'sun' : 'hot', q>.82&&a<.7 ? .8 : core ? (q>.6&&a<.36?.99:.86) : .74-a*.22,1); } } dots(S,'hot',[[6,-26,.9],[-6,-22,.8],[5,-29,.7]],1); });
      S.part(()=>{ S.put(0,-13,'dim',.05); S.put(0,-14,'dim',.05); }, true); S.lamps.push([0,-21,18]); },
    // A frozen edge on an old haft. It is already on its way back.
    axe(S){
      S.part(()=>S.box(1,-36,3,36,'wood',(u,v,i,j)=>.74-u*.34-(j%7===6?.14:0))); S.part(()=>{ for(let y=-12;y<-4;y++) S.box(1,y,3,1,'navy',(u)=>(y&1?.6:.38)-u*.2); S.box(1,-2,3,2,'gold',(u)=>.9-u*.3); });
      S.part(()=>{ S.box(4,-31,4,5,'steel',(u,v)=>.6-u*.2-v*.2); S.put(8,-30,'steel',.6); S.put(8,-29,'steel',.5); });
      S.part(()=>{ for(let y=-37;y<=-18;y++){ const q = (y+27.5)/9.5, edge = -12+Math.abs(q)**2.4*3.6, neck = 1; const inner = q<0 ? 4*Math.max(0,1-(q+1)*2.4) : Math.max(0,(q-.12))**1.1*8.4; for(let x=Math.round(edge);x<=neck-inner;x++){ const d = x-edge; S.put(x,y, d<2.2 ? 'ice' : 'steel', d<1 ? .99 : d<2.2 ? .8 : .66+q*-.12-d*.018, d<1?2:0); } } });
      S.part(()=>dots(S,'ice',[[-6,-31,.9],[-5,-30,.9],[-6,-29,.9],[-7,-30,.9],[-6,-27,.95],[-6,-26,.95],[-6,-25,.9],[-5,-26,.9],[-7,-25,.8],[-3,-28,.9],[-3,-27,.8]],2), true); S.part(()=>S.box(0,-32,5,8,'iron',(u,v,i,j)=>.7-u*.3-(j===0||j===7?-.16:0))); S.lamps.push([-8,-27,13]); },
    // A small green snake, wound three times round, with a high opinion of itself.
    serpent(S){
      const skin = (v,s) => { const y = s>.45, d = Math.floor(v*26)%3===0; return y ? ['straw',.8] : d ? ['leaf',.3] : ['green',.7-s*-.12-Math.abs(s)*.1]; };
      S.part(()=>hoop(S,0,-4.2,9.6,3.2,1.9,'green',skin)); S.part(()=>hoop(S,.4,-8.4,8,2.8,1.8,'green',skin)); S.part(()=>hoop(S,0,-12.2,6.2,2.4,1.6,'green',skin));
      S.part(()=>{ S.line(9,-3,13,-3,'green',.5); S.line(12,-4,13,-5,'green',.6); }); S.part(()=>bend(S,v=>[5.6-v*3+Math.sin(v*4)*2.4,-13-v*6],()=>1.5,'green',(v,s)=>s<-.4 ? ['straw',.8] : .66,40));
      S.part(()=>ball(S,1,-20.2,4.4,2.9,'green',(nx,ny,t)=>['green',t+.12])); S.part(()=>{ S.put(-1,-21,'sun',.99,2); S.put(0,-21,'dim',.02); S.put(4,-21,'sun',.9,2); S.line(-2,-24,4,-24,'gold',.9); dots(S,'gold',[[-2,-25,.9],[1,-26,.98],[1,-25,.9],[4,-25,.7]]); }, true); S.part(()=>dots(S,'berry',[[-4,-19,.8],[-5,-19,.8],[-6,-20,.8],[-6,-18,.7]]), true); },
    // Broken long ago, and closed again with light where the cracks were.
    halo(S){
      S.part(()=>hoop(S,0,-14,11.4,11.4,2,'gold',(v,s)=>{ const crack = [.09,.34,.57,.8].some(c=>Math.abs(v-c)<.016+s*.008); return crack ? ['white',.99,1] : .66+Math.sin((v+.12)*2*PI)*-.24-Math.abs(s+.2)*.2+(rnd(Math.floor(v*40),3)-.5)*.1; }));
      S.part(()=>hoop(S,0,-14,5.6,5.6,.8,'sun',(v)=>.76-Math.sin(v*2*PI)*.2));
      S.part(()=>{ for(let i=0;i<8;i++){ const a = i*PI/4+.4, r = i%2 ? 8 : 9; S.line(Math.cos(a)*6.4,-14+Math.sin(a)*6.4,Math.cos(a)*r,-14+Math.sin(a)*r,'gold',.8); } }, true);
      S.part(()=>{ grid(S,-2,-16,['..a..','.aba.','abbba','.aba.','..a..'],{ a:['sun',.9,1], b:['white',.99,1] }); }); S.lamps.push([0,-14,17]); },
    // Iron and ram's horn, with a dent in it.
    horns(S){
      both(s=>S.part(()=>bend(S,v=>[s*(6+Math.sin(v*2.5)*6.3),-13-v*2-(1-Math.cos(v*2.1))*7],v=>2.7*(1-v)**.7+.3,'bone',(v,q)=>.84-q*s*.2-(Math.floor(v*11)%2?.2:0)-(s>0?.14:0),80)));
      S.part(()=>{ for(let y=-19;y<=0;y++){ const w = y<-12 ? Math.round(Math.sqrt(1-((y+12)/7.6)**2)*8) : 8-(y>-4?1:0); for(let x=-w;x<=w;x++){ if(y>-7 && Math.abs(x)<4 && !(Math.abs(x)<2 && y<-1)) { S.put(x,y,'dim',.04); continue; } S.put(x,y,'iron',.72-(x+w)/(2*w)*.42-(y>-4?.1:0)+(rnd(x,y)-.5)*.08); } } });
      S.part(()=>{ S.box(-1,-20,3,14,'iron',(u,v)=>.92-u*.4); S.box(-8,-10,17,3,'gold',(u,v,i,j)=>j===1 ? .5-u*.2 : .9-u*.36); for(const x of [-6,-3,3,6]) S.put(x,-9,'gold',.98); S.box(-1,-7,3,5,'gold',(u,v)=>.86-u*.36-v*.2); }, true); S.part(()=>{ dots(S,'iron',[[4,-16,.05],[5,-15,.05],[5,-16,.12],[6,-14,.1],[4,-17,.85],[6,-15,.7]]); both(s=>S.put(s*3,-6,'sky',.9,2)); }, true); },
    // A key as long as your hand, with a compass for a handle.
    key(S){
      S.part(()=>S.box(-1,-21,3,20,'gold',(u,v,i,j)=>.92-u*.44-(j%6===5?.2:0))); S.part(()=>{ S.box(2,-5,5,4,'gold',(u,v)=>.7-u*.2-v*.14); S.put(4,-1,'gold',.5); S.put(6,-1,'gold',.4); S.put(5,-5,'dim',.1); S.box(2,-10,4,3,'gold',(u,v)=>.7-u*.2-v*.14); S.put(5,-7,'gold',.44); });
      S.part(()=>S.box(-3,-22,7,2,'gold',(u,v)=>.96-u*.4-v*.2)); S.part(()=>hoop(S,.5,-30,6.8,6.8,1.4,'gold',(v,s)=>.72-Math.sin(v*2*PI)*.2-s*.12)); S.part(()=>{ for(let i=0;i<8;i++){ const a = i*PI/4; S.put(.5+Math.cos(a)*7,-30+Math.sin(a)*7,'violet',.95,2); } }, true);
      S.part(()=>grid(S,-3,-34,['...a...','...a...','..aba..','aabbbaa','..aba..','...a...','...a...'],{ a:['teal',.7,2], b:['white',.99,2] })); S.lamps.push([0,-30,12]); },
    // A slab of old stone that wakes up with a map of your camp.
    slate(S){
      S.part(()=>{ S.box(-4,-27,9,5,'stone',(u,v,i,j)=>.7-u*.3); S.box(-2,-25,5,2,'dim',.06); });
      S.part(()=>{ for(let j=0;j<24;j++) for(let i=0;i<19;i++){ if((i===0||i===18)&&(j===0||j===23)) continue; const rim = i<2||i>16||j<2||j>21; S.put(-9+i,-24+j,rim?'stone':'navy', rim ? .82-i*.022-j*.012+(rnd(i,j)-.5)*.1 : .3-j*.006, 0); } });
      S.part(()=>{ grid(S,-6,-21,['....a........','...aaa...b...','..aaaaa..b...','.........b...','.....c.......','..b..c...aa..','..bb..c.aaaa.','...bb..cc....','....bb.......','..c...b..a...','.ccc...b.aa..','cc.cc...baaa.','.............','..w..a.....a.','.www.aaa.aaa.','wwwww..aaa...'],{ a:['teal',.7,1], b:['sky',.8,1], c:['ice',.9,1], w:['sun',.95,1] }); }, true);
      S.part(()=>dots(S,'gold',[[-8,-23,.95],[8,-23,.7],[-8,-2,.8],[8,-2,.5]]), true); S.lamps.push([0,-12,16]); },
    // Something enormous, about to begin, kept in a cage of brass.
    starcore(S){
      S.part(()=>{ S.box(-7,-3,15,3,'gold',(u,v)=>.86-u*.4-v*.24); S.box(-4,-6,9,3,'gold',(u,v)=>.74-u*.34-v*.1); });
      S.part(()=>hoop(S,0,-16,10.4,10.4,.7,'gold',(v)=>.74-Math.sin((v+.1)*2*PI)*.22));
      S.part(()=>ball(S,0,-16,7,7,'hot',(nx,ny)=>{ const d = Math.hypot(nx,ny), a = Math.atan2(ny,nx), k = Math.sin(a*5+d*5); return d<.36 ? ['white',.99,1] : d<.62+k*.12 ? ['sun',.96,1] : d<.84 ? ['hot',.9,1] : ['berry',.84,1]; }));
      S.part(()=>{ hoop(S,0,-16,10.4,3,.3,'gold',(v)=>.96-v*.5,0,.5); hoop(S,0,-16,4.4,10.4,.3,'gold',()=>.6,-.25,.25); hoop(S,0,-16,4.4,10.4,.3,'gold',()=>.9,.25,.75); }, true);
      S.part(()=>{ S.box(-1,-29,3,3,'gold',(u,v)=>.98-u*.3-v*.2); }); S.lamps.push([0,-16,20]); },
    // Older than the camp, cracked down one side, with one bright eye.
    duskhelm(S){
      S.part(()=>{ const T = [[-9,-22],[-8,-25],[-7,-24],[-5,-21],[-3,-23],[-2,-26],[-1,-24],[1,-21],[3,-22],[5,-25],[7,-28],[8,-26],[9,-22]]; for(let x=-10;x<=10;x++){ let top = -19; for(let i=0;i<T.length-1;i++) if(x>=T[i][0] && x<=T[i+1][0]) top = T[i][1]+(T[i+1][1]-T[i][1])*(x-T[i][0])/(T[i+1][0]-T[i][0]); const low = Math.abs(x)>8 ? -5 : Math.abs(x)>5 ? -1 : Math.abs(x)>3 ? -3 : -6; for(let y=Math.round(top);y<=low;y++) S.put(x,y,'ash',.68-(x+10)*.022-(y+26)*.006+(rnd(x>>1,y>>1)-.5)*.1); } });
      S.part(()=>{ ball(S,-4,-12,3.2,2.6,'dim',()=>['dim',.03]); }, true); S.part(()=>{ ball(S,4,-12,3,2.8,'hot',(nx,ny)=>[Math.hypot(nx,ny)<.42?'dim':'hot',Math.hypot(nx,ny)<.42?.1:.9-ny*.2,1]); }); S.lamps.push([4,-12,11]);
      S.part(()=>{ const P = [[-8,-17],[-7,-18],[-6,-18],[-5,-17],[-4,-17],[-4,-18],[-4,-19],[-3,-20],[1,-17],[2,-18],[3,-18],[4,-17],[5,-18],[6,-19],[6,-20],[6,-21],[-8,-9],[-7,-8],[-6,-8],[-7,-7],[-7,-6],[7,-8],[6,-7],[6,-6],[7,-5],[7,-4]]; dots(S,'teal',P.map(([x,y])=>[x,y,.8]),2); dots(S,'dim',[[0,-21,.02],[0,-20,.02],[-1,-19,.02],[0,-18,.02],[0,-17,.02],[1,-16,.02],[0,-15,.02],[0,-14,.02],[-1,-13,.02],[0,-12,.02]]); }, true); },
    // Glowflies against the glass, all leaning the same way.
    jar(S){
      S.part(()=>{ for(let y=-19;y<=0;y++){ const w = y<-16 ? 6 : y<-14 ? 7 : y>-2 ? 7 : 8; for(let x=-w;x<=w;x++){ const rim = Math.abs(x)===w || y===0; S.put(x,y, rim?'ice':'teal', rim ? .74-(x+w)*.02 : .2+y*-.004, 0); } } });
      S.part(()=>{ for(let x=-6;x<=6;x++) for(let j=0;j<3;j++) if(rnd(x,j)>j*.3-.1) S.put(x,-1-j,'moss',.6-j*.1+(rnd(x,j)-.5)*.4); S.line(-3,-3,-4,-9,'leaf',.5); S.line(3,-3,4,-7,'leaf',.4); }, true);
      S.part(()=>{ for(const [x,y] of [[3,-14],[5,-11],[1,-10],[4,-7],[-3,-13],[-1,-6]]){ dots(S,'storm',[[x,y,.99],[x+1,y,.9]],1); dots(S,'sun',[[x,y-1,.7],[x,y+1,.6],[x+2,y,.6],[x-1,y,.5]],1); } }, true); S.lamps.push([2,-11,17]);
      S.part(()=>{ for(let y=-15;y<-4;y++) S.put(-6,y,'white',y<-9?.95:.6); S.put(-5,-15,'white',.8); }, true); S.part(()=>S.box(-6,-20,13,2,'gold',(u,v)=>.86-u*.4-v*.2)); S.part(()=>S.box(-5,-24,11,4,'wood',(u,v,i,j)=>.8-u*.3-v*.2-(rnd(i,j)>.76?.24:0))); },
    // More sides than you can count, and light where they meet.
    prism(S){
      const V = [[0,-27],[8,-20],[9,-9],[0,-1],[-9,-9],[-8,-20]], C = [[-3,-18],[5,-15],[-1,-8]], F = [[0,5,0],[0,1,3],[1,2,4],[2,3,5],[3,4,6],[4,5,7]];
      const T = [[V[0],V[5],C[0],.9],[V[0],V[1],C[0],.66],[V[1],C[0],C[1],.56],[V[1],V[2],C[1],.4],[V[2],C[1],C[2],.3],[V[2],V[3],C[2],.16],[V[3],V[4],C[2],.36],[V[4],C[0],C[2],.6],[V[4],V[5],C[0],.76],[C[0],C[1],C[2],.82]];
      const side = (p,a,b) => (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
      S.part(()=>{ for(let y=-27;y<=-1;y++) for(let x=-9;x<=9;x++) for(const [i,[a,b,c,t]] of T.entries()){ const p = [x,y], q = [side(p,a,b),side(p,b,c),side(p,c,a)]; if(q.every(v=>v>=-.01) || q.every(v=>v<=.01)){ S.put(x,y,i===9 ? 'pink' : 'violet',t+.04); break; } } });
      S.part(()=>{ for(const [a,b] of [[V[0],C[0]],[V[5],C[0]],[C[0],C[1]],[C[1],C[2]],[C[2],C[0]],[C[1],V[1]],[C[1],V[2]],[C[2],V[3]],[C[2],V[4]],[C[0],V[4]]]) S.line(a[0],a[1],b[0],b[1],'pink',.86); dots(S,'white',[[-3,-18,.99],[5,-15,.95],[-1,-8,.95]],1); dots(S,'teal',[[0,-14,.9],[1,-13,.95],[0,-12,.9],[1,-15,.8]],1); }, true); S.lamps.push([0,-14,14]);
      S.part(()=>dots(S,'gold',[[-1,-28,.9],[0,-29,.98],[1,-28,.7],[-1,0,.7],[0,1,.6],[1,0,.5]])); },
    // An old branch, with a crescent at the tip and a light that floats inside it.
    staff(S){
      S.part(()=>bend(S,v=>[Math.sin(v*5)*.9,-v*20],()=>1.1,'wood',(v,s)=>.68+s*-.2-(Math.floor(v*13)%4===3?.24:0),70)); S.part(()=>{ S.box(-2,-20,5,2,'gold',(u,v)=>.94-u*.36-v*.2); S.put(-2,-15,'leaf',.8); S.put(-3,-16,'leaf',.9); S.put(3,-10,'leaf',.6); });
      S.part(()=>bend(S,v=>{ const a = (.32+v*.86)*2*PI*.86+.32; return [Math.cos(a)*7,-27.6+Math.sin(a)*7]; },v=>2.3*Math.sin(Math.min(1,Math.max(0,v))*PI)**.7+.2,'steel',(v,s)=>.86-s*.2,90));
      S.part(()=>ball(S,1.4,-27.4,2.6,2.6,'violet',(nx,ny,t)=>[Math.hypot(nx+.3,ny+.3)<.45?'white':'pink',t+.3,1])); S.part(()=>dots(S,'pink',[[7,-33,.9],[8,-30,.8],[6,-23,.7]],1), true); S.lamps.push([1,-27,16]); },
    // Gold leaves, bent round and tied with red.
    laurel(S){
      both(s=>{ S.part(()=>bend(S,v=>{ const a = (.25-v*.42)*2*PI; return [s*Math.cos(a)*9.4,-14+Math.sin(a)*10.4]; },()=>.6,'gold',()=>.5,60));
        for(let i=0;i<7;i++) for(const o of [-1,1]){ const a = (.2-i*.062)*2*PI, x = Math.cos(a)*9.4, y = -14+Math.sin(a)*10.4, d = a-PI/2+o*.75; S.part(()=>beam(S,[s*x,y],[s*(x+Math.cos(d)*5),y+Math.sin(d)*5],v=>Math.sin(v*PI)*1.6+.25,'gold',(v,q)=>(o>0?.92:.66)-q*.12-(s>0?.16:0)-v*.05)); } });
      S.part(()=>{ S.line(-1,-3,-5,0,'red',.6); S.line(0,-3,-4,1,'red',.5); S.line(1,-3,5,0,'red',.42); S.line(0,-3,4,1,'red',.36); }); S.part(()=>ball(S,0,-3.6,2.4,2,'red',(nx,ny,t)=>['red',t+.16])); },
    // One white sword, and the five that went into it.
    manyblades(S){
      [[-1.02,'leaf'],[1.02,'violet'],[-.62,'ice'],[.62,'pink'],[-.27,'sun'],[.27,'hot']].forEach(([a,m],i)=>S.part(()=>beam(S,[Math.sin(a)*3,-11-Math.cos(a)*3],[Math.sin(a)*(i<2?17:21),-11-Math.cos(a)*(i<2?17:22)],v=>v>.78 ? 1.5*(1-v)/.22+.2 : 1.5,m,(v,s)=>[m,(s<-.2?.92:s>.4?.5:.7)+v*.06,2])));
      S.part(()=>beam(S,[0,-10],[0,-37],v=>v>.84 ? 2.2*(1-v)/.16+.2 : 2.2,'white',(v,s)=>Math.abs(s)<.2 ? ['ice',.62] : s<0 ? .99 : .72)); S.part(()=>{ S.line(-7,-13,-3,-10,'gold',.9); S.line(-7,-12,-3,-9,'gold',.7); S.line(7,-13,3,-10,'gold',.66); S.line(7,-12,3,-9,'gold',.5); S.box(-3,-11,7,3,'gold',(u,v)=>.96-u*.36-v*.2); });
      S.part(()=>S.box(-1,-8,3,6,'navy',(u,v,i,j)=>(j&1?.7:.44)-u*.16)); S.part(()=>ball(S,0,-1,1.9,1.6,'gold',(nx,ny,t)=>['gold',t+.2])); S.part(()=>S.put(0,-10,'berry',.99,2), true); S.lamps.push([0,-24,18]); },
    // Still running, after all that time under the sea.
    hourglass(S){
      S.part(()=>{ for(let y=-24;y<=-3;y++){ const q = Math.abs((y+13.5)/10.5), w = Math.round(1+q**.8*5.8); for(let x=-w;x<=w;x++){ const rim = Math.abs(x)===w, top = y<-14, sand = top ? y>-20+Math.abs(x)*.2 : y>-7.5+Math.abs(x)*.9-(x===0?0:0), run = x===0 && y>=-14; S.put(x,y, rim?'ice':sand||run?'sun':'sky', rim ? .86-(x+w)*.03 : sand||run ? .92-(x+w)*.04+(rnd(x,y)-.5)*.2 : .16+(x<0?.08:0), sand||run?2:0); } } S.put(-4,-22,'white',.95); S.put(-4,-21,'white',.8); S.put(-4,-6,'white',.8); });
      both(s=>S.part(()=>S.box(s*8-1,-25,2,23,'wood',(u,v,i,j)=>(s<0?.76:.5)-u*.24-(j%5===2?.2:0)))); for(const y of [-28,-3]) S.part(()=>S.box(-10,y,21,3,'teal',(u,v,i,j)=>.62-u*.3-v*.2+(j===0?.16:0)-(i%5===2?.16:0)));
      S.part(()=>{ dots(S,'gold',[[-9,-27,.95],[9,-27,.6],[-9,-2,.9],[9,-2,.5],[0,-27,.95],[0,-2,.85]]); dots(S,'coral',[[8,-3,.8],[9,-4,.9],[10,-5,.7],[8,-5,.7],[-9,-29,.8]]); dots(S,'moss',[[-10,-24,.7],[-9,-23,.6],[-10,-22,.5]]); }); S.lamps.push([0,-12,10]); },
    // Open at today, with a pen that is still wet.
    journal(S){
      S.part(()=>{ for(let x=-11;x<=11;x++) for(let y=-3;y<=0;y++) S.put(x,y-Math.round(Math.abs(x)*.1),'meat',.56-(x+11)*.016-(y===0?.16:0)); });
      both(s=>S.part(()=>{ for(let i=1;i<=10;i++){ const lift = Math.round(Math.sin(i/10*2.5)*2.4); for(let y=-14;y<=-3;y++) S.put(s*i,y-lift,'cream',(s<0?.94:.86)-(i<2?.26:0)-(y===-3?.24:0)-i*.006); } }));
      S.part(()=>{ for(const y of [-14,-12,-10]) for(let i=3;i<=9;i++) if((i*7+y)%5) S.put(-i,y-2,'ink',.36); dots(S,'berry',[[-8,-7,.8],[-7,-8,.9],[-6,-7,.7],[-7,-6,.8]]); S.put(-7,-7,'sun',.95); dots(S,'leaf',[[-6,-5,.5],[-5,-5,.6]]); dots(S,'soil',[[3,-9,.4],[4,-10,.4],[5,-11,.4],[6,-11,.4],[7,-10,.4],[8,-9,.4],[3,-8,.4],[5,-8,.3],[8,-8,.4],[8,-12,.4],[9,-12,.4],[9,-11,.4],[3,-14,.3],[5,-15,.3]]); }, true);
      S.part(()=>beam(S,[7,-10],[12,-20.5],v=>v<.35 ? .3 : Math.sin((v-.35)/.65*PI)*1.9+.2,'white',(v,s)=>v<.35 ? ['ink',.2] : Math.abs(s)<.2 ? ['sky',.5] : ['sky',.8-s*.12])); S.part(()=>{ S.box(0,-2,1,3,'red',.7); }, true); },
    // Scratched, sunburnt and tuned a thousand times, with a swallow on the neck.
    guitar(S){
      S.part(()=>{ S.box(-1,-31,3,18,'soil',(u,v,i,j)=>.44-u*.2+(j%4===3?.3:0)); }); S.part(()=>{ S.box(-2,-37,5,6,'wood',(u,v)=>.7-u*.3-v*.1); both(s=>{ for(const y of [-36,-34,-32]) S.put(s*3+(s>0?0:0),y,'cream',s<0?.95:.7); }); });
      S.part(()=>{ for(let y=-19;y<=0;y++){ const a = 1-((y+14.6)/4.8)**2, b = 1-((y+6.4)/6.6)**2, w = Math.max(a>0?Math.sqrt(a)*6:0, b>0?Math.sqrt(b)*8.4:0, y>-15&&y<-8?5.2:0); if(!w) continue; for(let x=-Math.round(w);x<=Math.round(w);x++){ const n = x/w, d = Math.hypot(x/8.4,(y+8)/9); S.put(x,y,d>.86?'meat':'pump',.9-(x+8)*.03-d*.2-(Math.abs(n)>.92?.2:0)+(rnd(x>>2,y)-.5)*.06); } } });
      S.part(()=>{ ball(S,0,-12,2.9,2.7,'dim',(nx,ny)=>Math.hypot(nx,ny)>.72 ? ['cream',.7] : ['dim',.03]); S.box(-3,-5,7,2,'soil',(u,v)=>.5-u*.16-v*.2); dots(S,'cream',[[5,-4,.8],[6,-3,.7],[-6,-7,.9],[-6,-6,.8]]); }, true); S.part(()=>{ for(let y=-31;y<-4;y++){ S.put(-1,y,'white',.8); S.put(1,y,'white',.6); } dots(S,'sky',[[0,-26,.9],[-1,-27,.8],[1,-27,.8],[0,-25,.7]]); }, true); },
    // It looks different to everyone, and brightest to you.
    scroll(S){
      S.part(()=>{ for(let y=-16;y<=-3;y++) for(let x=-9;x<=9;x++) S.put(x,y,'cream',.86-(x+9)*.018-(y<-14||y>-5?.24:0)); });
      S.part(()=>{ ball(S,0,-9.6,5.4,4.9,'navy',()=>['navy',.4]); grid(S,-3,-13,['...s...','...s...','sssssss','.sssss.','..sss..','.ss.ss.','.s...s.'],{ s:['sun',.95,1] }); dots(S,'violet',[[-8,-12,.4],[-7,-11,.4],[-8,-9,.4],[-7,-8,.4],[-8,-6,.4],[8,-12,.4],[7,-10,.4],[8,-9,.4],[7,-7,.4],[8,-6,.4]]); }, true); S.lamps.push([0,-10,10]);
      for(const y of [-18.4,-1.8]){ S.part(()=>S.box(-9,Math.round(y-1),19,4,'cream',(u,v,i,j)=>.94-u*.24-v*.44)); both(s=>S.part(()=>{ S.box(s*11-1,Math.round(y-1),2,4,'gold',(u,v)=>.92-u*.24-v*.3-(s>0?.16:0)); })); } },
    // The good one. It only comes out for company.
    teacup(S){
      S.part(()=>ball(S,0,-1.8,11.4,2.2,'white',(nx,ny,t)=>Math.abs(Math.hypot(nx,ny)-.8)<.1 ? ['sky',.7] : ['white',t+.24]));
      S.part(()=>hoop(S,8.4,-8,3,3,.8,'white',(v,s)=>.7+s*.12)); S.part(()=>{ for(let y=-13;y<=-2;y++){ const q = (y+13)/11, w = Math.round(8-q**2.4*4.4); for(let x=-w;x<=w;x++) S.put(x,y,y===-13||y===-12&&Math.abs(x)===w?'gold':'white',y===-13 ? .95-(x+8)*.02 : .99-(x+w)/(2*w)*.42-q*.1); } });
      S.part(()=>{ ball(S,0,-12.8,6.6,1.2,'meat',(nx,ny)=>['meat',.5-nx*.2]); }, true); S.part(()=>{ for(const x of [-4,2]){ dots(S,'sky',[[x,-8,.6],[x+1,-9,.8],[x+2,-8,.5],[x+1,-7,.6]]); S.put(x+1,-8,'sun',.95); } dots(S,'leaf',[[-1,-7,.6],[0,-6,.6],[-5,-6,.6],[5,-6,.5]]); }, true);
      S.part(()=>dots(S,'white',[[-3,-15,.8],[-4,-16,.8],[-4,-17,.7],[-3,-18,.7],[-3,-19,.6],[2,-15,.8],[3,-16,.8],[3,-17,.7],[2,-18,.7],[2,-19,.6],[3,-20,.5]]), true); },
    // Alarmingly well balanced.
    bread(S){
      S.part(()=>bend(S,v=>[-5+v*17,-8-v*17-Math.sin(v*PI)*1.2],v=>3.5*Math.min(1,(1-v)*4+.1,1)**.6+.3,'pump',(v,s)=>{ const c = (v*4.4+s*.3)%1, cut = v>.08&&v<.92&&Math.abs(s)<.7&&c<.26; return cut ? ['cream',.86-s*.1] : v>.08&&v<.92&&Math.abs(s)<.74&&c<.42 ? ['meat',.34] : [s<-.1?'straw':'pump', s<-.1 ? .72 : .56-s*.24]; },130));
      S.part(()=>beam(S,[-9.4,-11.4],[-2,-3.4],()=>1.3,'gold',(v,s)=>.9-v*.36-s*.12)); S.part(()=>ball(S,-9.6,-11.6,1.6,1.6,'gold',(nx,ny,t)=>['gold',t+.2])); S.part(()=>ball(S,-1.8,-3.2,1.6,1.6,'gold'));
      S.part(()=>beam(S,[-12,-1],[-6.6,-6.4],()=>1.4,'red',(v,s)=>(Math.floor(v*6)%2?.7:.42)-s*.14)); S.part(()=>ball(S,-12,-1.2,1.9,1.9,'gold',(nx,ny,t)=>['gold',t+.14])); S.part(()=>dots(S,'cream',[[13,-20,.9],[9,-13,.8],[14,-16,.7]]), true); },
    // Tiny, and it smells a bit odd.
    seed(S){
      S.part(()=>{ bend(S,v=>[Math.sin(v*2)*1.4,-13-v*5],()=>.6,'leaf',()=>.6,24); }); S.part(()=>beam(S,[1,-17],[-7,-21.4],v=>Math.sin(v*PI)*2.2+.2,'leaf',(v,s)=>Math.abs(s)<.16 ? .5 : .86+s*.14)); S.part(()=>beam(S,[1,-17],[8,-20.4],v=>Math.sin(v*PI)*2+.2,'leaf',(v,s)=>Math.abs(s)<.16 ? .36 : .6+s*-.12));
      S.part(()=>{ for(let y=-14;y<=0;y++){ const q = (y+14)/14, w = Math.round((q<.62 ? Math.sin(q/.62*1.57)**.8 : Math.sqrt(Math.max(0,1-((q-.62)/.4)**2)))*7.4); for(let x=-w;x<=w;x++) S.put(x,y,'gold',.92-(x+w)/(2*w||1)*.44-Math.max(0,q-.6)*.5-(Math.abs(Math.sin((x/(w||1))*4.4))<.16?.2:0)); } });
      S.part(()=>{ dots(S,'white',[[-4,-10,.99],[-3,-11,.95],[-4,-9,.9]]); S.put(-2,-5,'dim',.04); S.put(3,-5,'dim',.04); dots(S,'coral',[[-4,-4,.8],[5,-4,.7]]); dots(S,'dim',[[0,-3,.1],[1,-3,.1]]); }, true); S.lamps.push([0,-7,9]); },

    /* ---- Legendary ---- */
    // Thin violet paper, a little torn. Worth a castle.
    crown(S){
      const tip = x => 1-Math.abs(((x+44)%8)/8-.5)*2;   // 1 on a point, 0 in between
      S.part(()=>{ for(let x=-10;x<=10;x++){ const c = -Math.sqrt(1-(x/11)**2)*2; for(let y=Math.round(-7+c-tip(x+4)*7);y<=-6;y++) S.put(x,y,'violet',.3); } });
      S.part(()=>{ for(let x=-12;x<=12;x++){ const c = Math.sqrt(1-(x/12.8)**2)*3.4, top = Math.round(-9+c-tip(x)*9), low = Math.round(-4+c); for(let y=top;y<=low;y++){ if(x===10 && y<-9 || x===11 && y<-7) continue; const fold = ((x+44)%8)<4; S.put(x,y,'pink',(fold?.74:.5)-(x+12)*.006-(y===low?.14:0)); } } });
      S.part(()=>{ for(let x=-12;x<=12;x++){ const c = Math.sqrt(1-(x/12.8)**2)*3.4; if((x+44)%4!==0) S.put(x,Math.round(-6+c),'sun',.95-(x+12)*.012); } for(const x of [-8,0]) S.put(x+0,Math.round(-10+Math.sqrt(1-(x/12.8)**2)*3.4),'white',.99,2); }, true); S.part(()=>dots(S,'storm',[[-12,-17,.95],[-3,-19,.8],[5,-18,.9],[12,-15,.8]],2), true); S.lamps.push([0,-8,12]); },
    // Thrown every day for a year, and never once gone.
    spear(S){
      const shaft = (y,h) => S.part(()=>S.box(-1,y,3,h,'soil',(u,v,i,j)=>.62-u*.3-(j%3===2?.16:0)));
      S.part(()=>hoop(S,.4,-8,7,2.4,.8,'gold',()=>.5,.5,1)); shaft(-27,27); S.part(()=>hoop(S,.4,-8,7,2.4,.8,'gold',(v)=>v<.25 ? .74 : .98,0,.5));
      S.part(()=>{ for(let y=-37;y<=-26;y++){ const q = (y+37)/11, w = Math.round(q<.7 ? q/.7*3.8 : 3.8-(q-.7)/.3*2.4); for(let x=-w;x<=w;x++) S.put(x,y, x===0 ? 'hot' : 'gold', x===0 ? .8 : x<0 ? .96-q*.1 : .56-q*.1, x===0?2:0); } });
      for(const [y,w] of [[-25,3],[-22,4],[-19,4],[-16,3]]) S.part(()=>S.box(-w,y,w*2+1,2,'gold',(u,v)=>.98-u*.46-v*.2)); S.part(()=>S.box(-2,-1,5,2,'gold',(u)=>.9-u*.4)); S.part(()=>dots(S,'hot',[[6,-31,.9],[-6,-33,.8],[-6,-28,.7],[5,-36,.8]],2), true); S.lamps.push([0,-32,14]); },
    // Plain gold, no stone, and heavier than it looks.
    ring(S){
      S.part(()=>hoop(S,0,-10,10,7.8,2.8,'gold',(v,s)=>{ const top = Math.max(0,-Math.sin(v*2*PI)), left = Math.max(0,-Math.cos(v*2*PI)); return .6-top*.24*(s<0?-.3:1)-Math.abs(s-.1)*.2+left*.2; }));
      S.part(()=>{ for(let i=0;i<17;i++){ const a = (.06+i*.0235)*2*PI, x = Math.cos(a)*10, y = -10+Math.sin(a)*7.8; if(i%4!==3) S.put(x,y+(i%2),'hot',i%2?.95:.7,1); if(i%5===1) S.put(x,y-1,'hot',.8,1); } }, true); S.part(()=>{ dots(S,'white',[[-9,-14,.99],[-9,-13,.95],[-8,-15,.9]]); dots(S,'sun',[[-13,-19,.9],[-12,-19,.99],[-11,-19,.9],[-12,-20,.9],[-12,-18,.9]],1); }, true); S.lamps.push([0,-5,15]); },
    // A red stone that took a whole year to begin to glow.
    amulet(S){
      S.part(()=>{ both(s=>bend(S,v=>[s*(1+Math.sin(v*3.1)*7.6),-21-v*14.4],()=>.7,'gold',(v)=>(Math.floor(v*17)%2?.94:.5)-(s>0?.12:0),70)); });
      S.part(()=>{ for(let y=-22;y<=0;y++) for(let x=-9;x<=9;x++){ const d = Math.abs(x)/9.4+Math.abs(y+11)/11.6; if(d<=1) S.put(x,y,'gold',.84-(x+9)*.026-(y+22)*.01+(d>.9?.14:0)); } });
      S.part(()=>{ for(let y=-18;y<=-4;y++) for(let x=-6;x<=6;x++){ const d = Math.abs(x)/6.2+Math.abs(y+11)/7.8; if(d<=1){ const face = x<0 ? (y<-11?.92:.62) : (y<-11?.7:.34); S.put(x,y,'berry',d<.42 ? .96 : face,1); } } });
      S.part(()=>{ dots(S,'white',[[-2,-14,.99],[-1,-15,.95],[-2,-13,.9]],1); dots(S,'gold',[[0,-21,.99],[-8,-11,.95],[8,-11,.6],[0,-1,.6]]); both(s=>dots(S,'ice',[[s*5,-17,.9],[s*5,-5,.8]],2)); }, true); S.part(()=>S.box(-1,-24,3,3,'gold',(u,v)=>.96-u*.34-v*.2)); S.lamps.push([0,-11,17]); },
  };
})());
