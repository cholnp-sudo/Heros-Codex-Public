/* ============ The last four places on the trail ============ */
// Painted like the first five, with the brushes of LANDKIT. See 54-trail-lands.js for what each part does.
Object.assign(LANDS, (()=>{
  const { mix, css, ramp, step, rnd2, mark, flat } = Scenery, { dot, mass, boulder } = LANDKIT;
  const seen = (E, y) => y-(E.HOR-60);   // marks are counted from the hills' own top

  /* ---- The Cinderlands: a volcano, a forge in the rock, columns of basalt with lava between them ---- */
  const falls = (b, x, y0, y1, w) => { for(let y=y0;y<y1;y++) for(let i=-w;i<=w;i++) dot(b, x+i+Math.round(Math.sin(y*.24)*.7), y, Math.abs(i)===w ? '#a82c18' : rnd2(i,Math.floor(y/3))<.4 ? '#ffd76a' : i ? '#f07a28' : '#ffb347'); };
  const ember = { look:{ sky:[150,58,42], far:[88,50,56], near:[44,28,36], ground:[86,66,68], amt:.62 }, kind:()=>'cinder', drift:['#f7a531','#a08088','up'],
    far(b, E){
      const { W, HOR } = E; flat(); b.save(); b.translate(0,HOR-60); Scenery.range(b,W,66,'cinder-far',30,18,34,56,mix(E.far,E.bot,.42),null,E.sunX,E.dark); Scenery.volcano(b,Math.round(W*.3),8,66,mix(E.far,[22,12,18],.3),E.dark); Scenery.range(b,W,66,'cinder-near',36,8,19,60,mix(E.far,E.near,.45),null,E.sunX,E.dark); b.restore();
      // the forge that was cut into the mountain
      const x0 = Math.round(W*.84), T = ramp(mix(E.near,E.far,.35),E.dark), w = Math.round(W*.17), top = x => { const u = x-x0; return HOR-30-(u>6&&u<16?17:u>22&&u<30?25:u>36?9:0)-(u%5<3?1:0); };
      mass(b,E,T,x0,x0+w,top,HOR+4,(x,y,d)=>.5-(x-x0)/w*.24+(y%5===0?-.16:0)+((x+Math.floor(y/5)*3)%7===0?-.13:0)+(d<1?.3:0)); for(const [i,j] of [[4,-22],[12,-36],[25,-42],[26,-22],[36,-20]]) if(x0+i<W-3){ dot(b,x0+i,HOR+j,'#5e1c14',4,6); dot(b,x0+i+1,HOR+j+1,'#ff9c3a',2,5); dot(b,x0+i+1,HOR+j+3,'#ffe08a',2,2); }
      Scenery.glow(b,x0+15,HOR-4,16,[255,110,40],.7); dot(b,x0+10,HOR-11,'#3a141a',11,15); dot(b,x0+11,HOR-10,'#e85a22',9,14); dot(b,x0+13,HOR-6,'#ffd76a',5,10); },
    near(b, E){
      const { W, HOR } = E, R1 = seeded('basalt'), T = ramp(E.shade([88,72,84]),E.dark); for(let x=0;x<W;x++) dot(b,x,HOR-2+Math.round(Math.sin(x*.11)),x%5?'#e85a22':'#ffb347',1,6);
      for(let x=-2;x<W+3;){ const q = x/W, tall = q<.2||q>.93 ? 24 : q>.36&&q<.45 ? 20 : 8, w = 4+Math.floor(R1()*3), h = 5+Math.floor(R1()*tall); if(R1()<.86) for(let i=0;i<w;i++) for(let j=0;j<h;j++) dot(b,x+i,HOR+4-h+j,T[j===0 ? 5 : i===0 ? 4 : i<w-2 ? (j%9===6?1:3) : 1]); else falls(b,x+2,HOR-10,HOR+4,1); x += w; }
      for(const [q,th] of [[.29,24],[.485,18],[.78,22]]) Scenery.burnt(b,Math.round(W*q),HOR+4,th,mix(E.near,[14,8,12],.4),'#ff9c3a',1,q*90); falls(b,Math.round(W*.225),HOR-19,HOR+4,2); },
    move(g, E, s){ Scenery.smoke(g, Math.round(E.W*.3), E.HOR-54, s*.6, 9, 20, .45, E.dark); Scenery.smoke(g, Math.round(E.W*.84)+26, E.HOR-56, s*.8+2, 6, 18, .4, E.dark); } };

  /* ---- The Thunder Peaks: thin crags, a rope bridge between them, and a storm that never quite leaves ---- */
  const peaks = { look:{ sky:[66,64,104], far:[84,86,118], near:[44,48,72], ground:[104,112,96], amt:.84 }, kind:s=>s==='winter' ? 'winter' : 'crag', ground:{ winter:[184,194,212], autumn:[116,108,88] }, drift:['#a8c4ec','#7f9cc8','rain'],
    far(b, E){
      const { W, HOR } = E, R1 = seeded('crags'); flat();
      for(let k=0;k<3;k++){ const T = ramp(mix(E.far,E.bot,[.55,.28,0][k]),E.dark), L = k===2 ? [[.08,17,60],[.2,10,39],[.4,13,51],[.93,18,64],[.8,9,30]] : Array.from({length:9},(_,i)=>[i/8+R1()*.08-.04, 9+R1()*8, 24+k*4+R1()*22]);
        for(const [q,w,h] of L){ const cx = W*q, lean = (rnd2(q*50,k)-.5)*8, top = x => { const u = Math.abs(x-cx)/w; return u>1.7 ? 999 : HOR-h+u**1.5*h*.46+Math.floor(rnd2(Math.floor(x/2),k)*3); };
          mass(b,E,T,cx-w*1.7,cx+w*1.7,top,HOR+4,(x,y,d)=>{ const u = (x-cx-Math.sin(d*.18)*2-lean*d/60)/w, lit = (u<0)===(E.sunX<cx); return (lit?.62:.3)+Math.sin(x*1.1+Math.sin(d*.22)*1.8)*.13+(Math.floor(d/6+x*.12)%4===0?-.13:0)+(d<2?.2:0); });
          if(E.season==='winter' && k) for(let x=Math.ceil(cx-w*.7);x<cx+w*.7;x++) dot(b,x,top(x),css(mix(E.shade([236,242,252]),E.bot,.2)),1,3+Math.floor(rnd2(x,9)*5)); } }
      const x0 = Math.round(W*.11), x1 = Math.round(W*.385), y0 = HOR-41, wood = css(E.shade([120,84,58])), rope = css(E.shade([70,54,52])); for(let x=x0;x<=x1;x++){ const q = (x-x0)/(x1-x0), y = Math.round(y0+Math.sin(q*Math.PI)*11+q*3); dot(b,x,y,x%3?wood:rope,1,2); dot(b,x,y-6,rope); if(x%6===0) dot(b,x,y-6,rope,1,6); }
      for(const x of [x0,x1]) dot(b,x,y0-9+(x===x1?3:0),wood,2,12); },
    near(b, E){
      const { W, HOR } = E, R1 = seeded('stones'), snow = E.season==='winter' && mix(E.near,[220,228,240],.6), st = ramp(E.shade([120,124,142]),E.dark);
      for(let x=-2;x<W+4;x+=9+Math.floor(R1()*13)) if(R1()<.7) Scenery.pine(b,x,HOR+3,9+Math.floor(R1()*11),E.near,snow,E.sunX<x?-1:1,E.dark); for(let x=0;x<W;x+=6+Math.floor(R1()*12)) boulder(b,E,x,HOR+4,2+Math.floor(R1()*5),[112,116,136]);
      for(const [q,h,l] of [[.285,21,.1],[.315,27,-.04],[.35,18,.16],[.455,23,-.1]]) for(let i=0;i<h;i++) for(let k=-2;k<=2;k++){ if(i>h-3 && Math.abs(k)===2) continue; dot(b,W*q+k+i*l,HOR+3-i,st[i>h-2?5:k<-1?4:k<1?3:1]); if(k===0 && i%6===3 && i<h-4) dot(b,W*q+i*l,HOR+3-i,E.dark>.3?'#b8d8ff':css(E.shade([150,176,214])),1,2); } },
    move(g, E, s){   // now and then a bolt, forked, with the clouds lit behind it
      const { W, HOR } = E, n = Math.floor(s/6.3), q = s%6.3; if(!s || q>.5) return; const on = q<.12 || q>.2 && q<.34; if(!on) return; const R1 = seeded('bolt'+n); let x = W*(.15+R1()*.75), y = 0; g.globalAlpha = .16; dot(g,0,0,'#c8d8ff',W,HOR); g.globalAlpha = 1; const end = 26+R1()*22;
      while(y<end){ const k = 2+Math.floor(R1()*4), d = R1()<.5?-1:1; for(let i=0;i<k;i++){ dot(g,x-1,y,'#8fb4ff',3); dot(g,x,y,'#ffffff'); y++; if(i%2) x += d; } if(R1()<.25) for(let i=0;i<6;i++) dot(g,x+d*i,y+i,'#b8d0ff'); } } };

  /* ---- The Hollow Keep: a broken castle, a graveyard, and lights in windows nobody lives behind ---- */
  const keep = { look:{ sky:[86,96,130], far:[78,82,112], near:[44,48,68], ground:[82,96,84], amt:.6 }, kind:s=>s==='winter' ? 'winter' : 'crag', ground:{ winter:[176,186,204], autumn:[100,90,78] }, drift:['#a8f0c8','#dff8e8','up'],
    far(b, E){
      const { W, HOR } = E, back = ramp(mix(E.far,E.bot,.4),E.dark), T = ramp(E.far,E.dark), roof = ramp(mix(E.far,[58,48,92],.6),E.dark); flat(); b.save(); b.translate(0,HOR-60); Scenery.range(b,W,66,'keep-hills',44,10,22,60,mix(E.far,E.bot,.5),null,E.sunX,E.dark); b.restore();
      const stone = (x,y,d) => .52+(y%4===0?-.15:0)+((x+Math.floor(y/4)*3)%6===0?-.11:0)+(rnd2(x,y)-.5)*.12+(d<1?.25:0);
      const block = (C,q0,q1,h,cut) => mass(b,E,C,W*q0,W*q1,x=>HOR-h-(Math.floor(x)%5<3?2:0)+(cut?cut(x/W):0),HOR+4,(x,y,d)=>stone(x,y,d)-(x-W*q0)/(W*(q1-q0))*.2);
      const spire = (C,q,w,h,cap) => { const cx = Math.round(W*q); mass(b,E,C,cx-w,cx+w+1,()=>HOR-h,HOR+4,(x,y,d)=>stone(x,y,d)-(x-cx)/w*.2); for(let i=-w-1;i<=w+1;i++) dot(b,cx+i,HOR-h,C[i<0?5:2],1,2); if(cap) for(let j=0;j<cap;j++){ const r = (j+1)/cap*(w+2); for(let i=-Math.round(r);i<=r;i++) dot(b,cx+i,HOR-h-cap+j,roof[step(.6-i/(r||1)*.32+(j%4===3?-.14:0),6,cx+i,j,.4)]); mark(cx,seen(E,HOR-h-cap)); } else for(let i=-w;i<=w;i++) if((i+w)%4<2) dot(b,cx+i,HOR-h-3,C[3],1,3); };
      spire(back,.3,6,52,15); spire(back,.43,4,38,11); block(back,.24,.47,26); spire(back,.9,5,44,13);
      block(T,.03,.4,22,q=>q>.33 ? (q-.33)*190+Math.sin(q*140)*2 : 0); spire(T,.055,8,46,0); spire(T,.19,10,58,20); spire(T,.33,6,32,0); block(T,.8,1.01,17,q=>q<.85 ? (.85-q)*220+Math.sin(q*160)*2 : 0); spire(T,.955,9,50,17);
      const win = (q,h,tall) => { const x = Math.round(W*q), y = HOR-h, lit = rnd2(x,h)<.68; dot(b,x-1,y,css(E.shade([26,24,44])),3,tall); dot(b,x,y-1,css(E.shade([26,24,44]))); if(lit){ dot(b,x,y,'#8fe8b0',1,tall); if(E.dark>.3) Scenery.glow(b,x,y+2,6,[120,240,170],.5); } }; for(const [q,h,t] of [[.19,48,6],[.175,34,4],[.205,34,4],[.055,38,5],[.3,43,5],[.33,25,4],[.955,41,6],[.94,27,4],[.97,27,4],[.9,36,4],[.115,15,4],[.255,15,4]]) win(q,h,t); },
    near(b, E){
      const { W, HOR } = E, R1 = seeded('graves'), st = ramp(E.shade([136,140,156]),E.dark), iron = css(E.shade([46,46,66])), wood = mix(E.near,[16,14,28],.35), snow = E.season==='winter';
      for(let x=0;x<W;x++){ if(x>W*.5 && x<W*.74) continue; dot(b,x,HOR-5,iron); dot(b,x,HOR,iron); if(x%4===0){ dot(b,x,HOR-8,iron,1,12); } }
      for(const [q,th] of [[.015,34],[.265,26],[.44,30],[.8,28],[.99,33]]) Scenery.burnt(b,Math.round(W*q),HOR+4,th,wood,'#8fe8b0',1,q*77);
      for(let x=4;x<W;x+=11+Math.floor(R1()*10)){ const h = 6+Math.floor(R1()*5), k = R1(), t = Math.round((R1()-.5)*2); if(k<.3){ for(let i=0;i<h+2;i++) dot(b,x,HOR+4-i,st[3],2); dot(b,x-2,HOR+4-h+1,st[4],6,2); dot(b,x+1,HOR+4-h,st[1],1,h); } else for(let j=0;j<h;j++) for(let i=-3;i<=3;i++){ if(j===0 && Math.abs(i)>1 || j===1 && Math.abs(i)>2) continue; dot(b,x+i+(j<h/2?t:0),HOR+4-h+j,st[j<1?5:i<-1?4:i<2?((j===3||j===5)&&i>-2?1:3):1]); } if(snow) dot(b,x-1+t,HOR+3-h,'#e8eef8',3); } },
    move(g, E, s){ const { W, HOR } = E; for(let i=0;i<3;i++){ const x = W*(.12+i*.34)+Math.sin(s*.3+i*2)*16, y = HOR-8+Math.sin(s*.9+i)*3; g.globalAlpha = .16+.1*Math.sin(s*1.3+i*2); dot(g,x-2,y-2,'#8fe8b0',5,5); g.globalAlpha = .7; dot(g,x,y-1,'#e8fff2',1,2); } g.globalAlpha = 1;   // wandering lights, and crows round the tallest tower
      if(E.dark<.7) for(let i=0;i<4;i++){ const a = s*.5+i*1.7, x = W*.19+Math.cos(a)*(18+i*4), y = HOR-68+Math.sin(a)*5+i*3, up = Math.sin(s*8+i)>0?-1:1; dot(g,x,y,'#1c1a2c',2); dot(g,x-1,y+up,'#1c1a2c'); dot(g,x+2,y+up,'#1c1a2c'); } } };

  /* ---- The Restless City: roofs, a clock that tells the real time, a wheel that never stops, strings of lanterns ---- */
  const WARM = ['#ffd76a','#ffb84a','#ffe9a0'], clockAt = E => [Math.round(E.W*.4), E.HOR-46], wheelAt = E => [Math.round(E.W*.9), E.HOR-29, 21];
  const city = { look:{ sky:[74,76,140], far:[92,82,132], near:[58,50,84], ground:[116,108,128], amt:.42 }, kind:()=>'cobble', ground:{ winter:[142,146,168] },
    far(b, E){
      const { W, HOR } = E, R1 = seeded('roofs'); flat(); const lit = p => E.dark>.3 ? R1()<p : R1()<p*.25;
      for(let k=0;k<3;k++){ const wash = [.5,.26,.04][k]; for(let x=-6;x<W+4;){ const w = 12+Math.floor(R1()*10), h = 15+k*-2+Math.floor(R1()*(k===0?30:k===1?20:13)), hue = [[164,120,112],[128,116,150],[150,134,112],[112,124,148]][Math.floor(R1()*4)], C = ramp(mix(E.shade(hue),mix(E.far,E.bot,wash),.35+wash*.5),E.dark), Q = ramp(mix(E.shade([[150,62,64],[70,84,136],[92,64,110]][Math.floor(R1()*3)]),mix(E.far,E.bot,wash),.25+wash*.6),E.dark), top = HOR-h, r = 5+Math.floor(R1()*7);
          for(let j=0;j<h+4;j++) for(let i=0;i<w;i++) dot(b,x+i,top+j,C[i===0?4:i>w-3?1:(j%7===0?1:3)]); for(let j=0;j<r;j++){ const q = Math.round((1-(j+1)/r)*w*.5); for(let i=q-1;i<=w-q;i++) dot(b,x+i,top-r+j,Q[j===r-1?1:i<w*.45?(j%3===2?3:4):(j%3===2?1:2)]); } mark(x+(w>>1),seen(E,top-r)); for(let i=0;i<w;i++) mark(x+i,seen(E,top));
          if(R1()<.4){ dot(b,x+w-5,top-r+1,C[2],2,r-1); dot(b,x+w-6,top-r,C[4],4); } for(let j=4;j<h-3;j+=7) for(let i=2;i<w-3;i+=5){ const on = lit(.62); dot(b,x+i,top+j,on?WARM[Math.floor(R1()*3)]:C[0],2,3); if(on && k===2) dot(b,x+i-1,top+j+3,C[5],4); } x += w+(R1()<.2?2:0); } }
      const [cx,cy] = clockAt(E), T = ramp(E.shade([168,140,124]),E.dark), Q = ramp(E.shade([70,110,120]),E.dark); for(let y=cy-10;y<HOR+4;y++) for(let i=-8;i<=8;i++) dot(b,cx+i,y,T[i<-6?5:i>5?1:(y%5===0||(i+Math.floor(y/5)*3)%6===0)?2:3]); dot(b,cx-10,cy+10,T[5],21,1); dot(b,cx-10,cy+11,T[1],21,1); dot(b,cx-10,cy-11,T[5],21,2); for(let j=0;j<19;j++){ const q = Math.round((j+1)/19*9); for(let i=-q;i<=q;i++) dot(b,cx+i,cy-30+j,Q[i<-q*.3?4:i<q*.4?(j%4===3?2:3):1]); } dot(b,cx,cy-35,T[4],1,6); mark(cx,seen(E,cy-35)); for(let i=-8;i<=8;i++) mark(cx+i,seen(E,cy-14));
      if(E.dark>.3) Scenery.glow(b,cx,cy,15,[255,226,150],.5); for(let j=-7;j<=7;j++) for(let i=-7;i<=7;i++){ const d = i*i+j*j; if(d<54) dot(b,cx+i,cy+j,d>38?'#8a5a2a':E.dark>.3?'#fff0b8':'#f0e6cc'); } for(const [i,j] of [[0,-5],[5,0],[0,5],[-5,0]]) dot(b,cx+i,cy+j,'#5a3a24'); },
    near(b, E){
      const { W, HOR } = E, R1 = seeded('fair'), post = css(E.shade([52,46,66])), W2 = ramp(E.shade([140,96,66]),E.dark);
      for(const [q,w,c] of [[.02,24,[206,72,62]],[.215,22,[74,116,188]],[.455,24,[214,150,60]],[.77,22,[92,160,110]]]){ const x = Math.round(W*q), A = ramp(E.shade(c),E.dark), C = ramp(E.shade([240,228,206]),E.dark); dot(b,x+1,HOR-6,W2[1],2,10); dot(b,x+w-3,HOR-6,W2[1],2,10); for(let i=0;i<w;i++) for(let j=0;j<5;j++) dot(b,x+i,HOR-1+j,W2[j===0?5:i%6===5?1:3]); dot(b,x+3,HOR-6,'#3a2430',w-6,5); for(let i=4;i<w-5;i+=4) dot(b,x+i,HOR-3,WARM[i%3],2,2); for(let j=0;j<7;j++) for(let i=-Math.floor(j/3);i<w+Math.floor(j/3);i++) dot(b,x+i,HOR-13+j,(Math.floor(i/4)&1?A:C)[j===0?5:j>5?1:3]); for(let i=0;i<w;i+=4) dot(b,x+i+1,HOR-6,(i/4&1?A:C)[2],2,1); }
      const lamp = x => { dot(b,x,HOR-26,post,2,30); dot(b,x-1,HOR+3,post,4,2); dot(b,x-2,HOR-32,post,6,1); dot(b,x-1,HOR-31,E.dark>.3?'#ffe08a':'#e8dcc0',4,5); dot(b,x-1,HOR-26,post,4,1); if(E.dark>.3) Scenery.glow(b,x+1,HOR-29,13,[255,206,110],.6); }, L = [.155,.35,.5].map(q=>Math.round(W*q)); L.forEach(lamp); lamp(Math.round(W*.745));
      const string = (x0,x1,y0,y1,dip) => { for(let x=x0;x<=x1;x++){ const q = (x-x0)/(x1-x0), y = Math.round(y0+(y1-y0)*q+Math.sin(q*Math.PI)*dip); dot(b,x,y,post); if((x-x0)%8===5){ const c = ['#ff8a5a','#ffd76a','#8fd0ff','#ff9ac0'][Math.floor(x/8)%4]; dot(b,x-1,y+1,c,3,3); dot(b,x,y+2,'#fff6d8'); if(E.dark>.3) Scenery.glow(b,x,y+2,5,[255,190,110],.4); } } }; string(0,L[0],HOR-38,HOR-30,6); string(L[0]+1,L[1],HOR-30,HOR-30,8); string(L[1]+1,L[2],HOR-30,HOR-30,6); },
    move(g, E, s){
      const now = new Date(), [cx,cy] = clockAt(E), hand = (a,n,c) => { for(let i=0;i<=n;i++) dot(g,cx+Math.sin(a)*i,cy-Math.cos(a)*i,c); }; hand((now.getHours()%12+now.getMinutes()/60)*Math.PI/6,3,'#3a1a10'); hand(now.getMinutes()*Math.PI/30,5,'#7a2418');
      const [x,y,r] = wheelAt(E), a0 = s*.16, rim = css(E.shade([214,150,90])), arm = css(E.shade([120,90,110])); for(let i=0;i<r+6;i++){ dot(g,x-i*.5,y+i,arm); dot(g,x+i*.5,y+i,arm); } for(let i=0;i<120;i++){ const a = i/120*6.283; dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r,rim); dot(g,x+Math.cos(a)*(r-3),y+Math.sin(a)*(r-3),arm); }
      for(let i=0;i<8;i++){ const a = a0+i*.7854, X = x+Math.cos(a)*r, Y = y+Math.sin(a)*r; for(let k=2;k<r;k+=1.5) dot(g,x+Math.cos(a)*k,y+Math.sin(a)*k,arm); dot(g,X-2,Y+1,['#e0564a','#4c8ed0','#f0b840','#58a860'][i%4],5,3); dot(g,X-1,Y+2,E.dark>.3?'#fff0b8':'#2a2036',3); } dot(g,x-1,y-1,rim,3,3); } };
  return { ember, peaks, keep, city };
})());
