/* ============ The camp buildings in 16-bit ============ */
// Each building at each level is painted once into a list of pixels: [x, y, colour, light, edge], measured from where it stands (y is 0 on the ground).
// Six tones per colour and a dark outline, like the companions. light: 1 burns day and night, 2 is a lamp lit after dark. edge: -1 or 1 where the left or right side is open to firelight.
// lamps: [x, y, radius] of a glow after dark. flag and stack: where the moving flag and smoke start. Painted into the scene by stamp() in 55.
const BUILD = (()=>{
  const COL = { red:[188,54,44], cream:[232,204,152], blue:[70,94,170], gold:[226,176,80], wood:[150,98,58], stone:[142,140,154], iron:[88,94,116], soil:[134,90,60], leaf:[88,160,68], straw:[222,180,92], pump:[228,122,42], berry:[214,60,60], sun:[246,200,74], white:[240,236,228], dim:[46,22,24], hot:[255,150,56],
    moss:[104,142,74], ice:[104,206,232], bone:[214,202,172], steel:[176,192,196], violet:[126,96,160], ash:[92,92,112], coral:[226,92,70], storm:[238,200,90], teal:[95,235,214], pink:[214,130,240], ink:[120,108,100], green:[104,186,96], sky:[96,156,232], meat:[186,96,50], navy:[54,62,140], rose:[246,128,158] };
  const { mix } = Scenery, DITH = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(x=>(x+.5)/16-.5);
  const tone = (m, i) => i<0 ? mix(COL[m],[14,8,14],.86) : mix(COL[m], ...[[[34,16,52],.62],[[44,18,56],.38],[[60,24,50],.16],[[255,236,190],.05],[[255,240,196],.3],[[255,248,220],.56]][i]);
  const rnd = (x,y) => { const v = Math.sin(x*127.1+y*311.7)*43758.5453; return v-Math.floor(v); }, lerp = (a,b,t)=>a+(b-a)*t;

  // A sheet to paint on. part() paints something with its own outline on top of what is there.
  function sheet(){
    const all = new Map(); let cur = all;
    const S = { lamps:[],
      put(x,y,m,t,light){ x = Math.round(x); y = Math.round(y); cur.set(x+','+y, [x,y,m, t<0 ? -1 : Math.max(0,Math.min(5,Math.floor(t*6+DITH[(y&3)*4+(x&3)]*.7))), light||0]); },
      box(x,y,w,h,m,t,light){ for(let j=0;j<h;j++) for(let i=0;i<w;i++) S.put(x+i,y+j,m, typeof t==='function' ? t(i/(w-1||1),j/(h-1||1),i,j) : t, light); },
      line(x0,y0,x1,y1,m,t){ const n = Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1; for(let i=0;i<=n;i++) S.put(lerp(x0,x1,i/n),lerp(y0,y1,i/n),m,typeof t==='function'?t(i/n):t); },
      part(fn, bare){ cur = new Map(); fn(); const P = cur; cur = all; if(!bare) for(const [x,y,m] of P.values()) for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) if(!P.has((x+a)+','+(y+b))) all.set((x+a)+','+(y+b), [x+a,y+b,m,-1,0]); for(const [k,v] of P) all.set(k,v); },
      done(more){ return { lamps:S.lamps, ...more, px:[...all.values()].map(([x,y,m,t,l])=>{ const open = d => { for(let i=1;i<3;i++){ const o = all.get((x+d*i)+','+y); if(!o) return true; if(o[3]>=0) return false; } return false; }; return [x, y, tone(m,t), l, t<0 ? 0 : open(-1) ? -1 : open(1) ? 1 : 0]; }) }; } };
    return S; }
  // Rows of stones: each has its own shade, a lit top edge and dark joints.
  const brick = (x,y,base,w=5,h=3) => { const r = Math.floor(y/h), q = x+(r&1)*Math.floor(w/2), c = Math.floor(q/w), i = q-c*w, j = y-r*h; return j===h-1 || i===w-1 ? base-.24 : base+(rnd(c,r)-.5)*.2+(j===0 ? .14 : 0); };
  const pole = (S,x,y,h,w=2,m='wood') => S.box(x,y-h,w,h,m,(u,v,i,j)=>(w>1 ? .68-u*.34 : .5)-(j%5===3?.1:0));

  /* ---- Tent: seen from its corner, front on the left, long side in shade ---- */
  function tent(l){
    const S = sheet(), h = 24+l*3, A = [-6,-h], L0 = -18-l, R0 = 6+l*.6, B = [7+l,-h+3], C = [21+l,-3];
    if(l>2) S.part(()=>{ const top = -43; for(let y=top;y<-6;y++){ const q = (y-top)/37, w = 1+q**1.2*14; for(let x=-w;x<=w;x++){ const u = (x+w)/(2*w); S.put(8+x,y, Math.floor(u*5)%2 ? 'blue' : 'white', .74-u*.5+(y%11===9?-.16:0)); } } S.box(8,top-4,1,4,'gold',.9); S.box(7,top-1,3,1,'gold',.7); });
    S.part(()=>S.line(-5,-h+1,-8,-h-4,'wood',.66)); S.part(()=>S.line(-7,-h+1,-4,-h-4,'wood',.44));
    const cloth = (u,n) => l && Math.floor(u*n)%2 ? 'cream' : 'red', left = y=>lerp(A[0],L0,((y+h)/h)**1.2), right = y=>lerp(A[0],R0,((y+h)/h)**1.12);
    S.part(()=>{   // the long side
      for(let y=-h;y<=0;y++){ const x0 = right(y), x1 = y<B[1] ? 99 : lerp(B[0],C[0],((y-B[1])/(C[1]-B[1]))**1.12); for(let x=Math.ceil(x0);x<=Math.min(x1,C[0]);x++){ const ridge = A[1]+(x-A[0])*3/(B[0]-A[0])+(x>A[0]&&x<B[0] ? Math.sin((x-A[0])/(B[0]-A[0])*Math.PI)*1.6 : 0), foot = -(x-R0)/(C[0]-R0)*3; if(y<ridge || y>foot) continue;
        const u = Math.min(.999,Math.max(0,(x-x0)/((y<B[1] ? B[0] : x1)-x0||1))), v = (y+h)/h, seam = Math.abs(u*4%1-.5)>.42; S.put(x,y,cloth(u,5), y-ridge<1.2 ? .74 : .47-v*.17+(seam?-.12:0)+Math.sin(u*25)*.05); } } });
    S.part(()=>{   // the front, with its flaps tied back
      for(let y=-h;y<=0;y++){ const x0 = left(y), x1 = right(y); for(let x=Math.ceil(x0);x<=x1;x++){ const u = (x-x0)/(x1-x0||1), v = (y+h)/h, edge = x-x0<1.2 || x1-x<1.2; S.put(x,y, edge ? (l ? 'gold' : 'cream') : cloth(u,5), edge ? .72-u*.3 : .72-u*.26-v*.08+Math.sin(u*21+1)*.06); } }
      for(let y=Math.round(-h*.56);y<=0;y++){ const q = 1+y/(h*.56), m = lerp(-6,-5.6,q), w = q**.8*5.4; for(let x=Math.round(m-w);x<=Math.round(m+w);x++) S.put(x,y,'dim',.3+q*.2,3); if(w>1.4){ S.put(m-w-1,y,'cream',.66); S.put(m+w+1,y,'cream',.44); } } });
    if(!l) S.part(()=>S.box(9,-12,4,4,'cream',(u,v,i,j)=>(i+j)%3?.5:.34), true);   // the first tent has a patch
    if(l) S.part(()=>{ for(let x=Math.ceil(A[0]);x<=B[0];x+=1) if((x&3)===0) S.put(x, A[1]+(x-A[0])*3/(B[0]-A[0])+1,'gold',.8); }, true);
    S.lamps.push([-6,-5,13]);
    if(l>1) for(const [i,side] of [[.22,0],[.46,0],[.7,0],[.22,1],[.46,1],[.7,1]]){ const y = Math.round(-h*(1-i)), x = Math.round(side ? right(y)+1 : left(y)-1); S.part(()=>{ S.put(x,y,'sun',.9,2); S.put(x,y+1,'sun',.6,2); }); S.lamps.push([x,y,6]); }   // little lamps down both edges
    return S.done({ flag: l ? [-6,-h-9] : null }); }

  /* ---- Watchtower: legs that lean in, a cabin with a railing, a shingled roof ---- */
  function tower(l){
    const S = sheet(), h = 18+l*6, p = -h+9, legs = y=>lerp(5,7.4,(y-p)/-p), eave = p-9;
    if(l>2) for(const x of [-10,5]) S.part(()=>S.box(x,-3,6,3,'stone',(u,v,i,j)=>.78-u*.35-v*.2));
    for(const s of [-1,1]) S.part(()=>{ for(let y=p;y<=-1;y++) S.put(s*(legs(y)-3),y,'wood',.2); });
    const bays = Math.max(1,Math.round(-p/11)), step = -p/bays;
    for(let i=0;i<bays;i++){ const y0 = p+i*step+2, y1 = p+(i+1)*step-2; S.part(()=>S.line(legs(y1)-1,y1,-legs(y0)+1,y0,'wood',.34), true); S.part(()=>S.line(-legs(y1)+1,y1,legs(y0)-1,y0,'wood',.56), true); if(i) S.part(()=>S.box(-6,Math.round(p+i*step),13,1,'wood',.62)); }
    for(const s of [-1,1]) S.part(()=>{ for(let y=p;y<=0;y++){ const x = Math.round(s*legs(y)); S.put(x,y,'wood',.78-(s>0?.2:0)-(y%6?0:.14)); S.put(x+1,y,'wood',.46-(s>0?.12:0)); } });
    S.part(()=>S.box(-5,eave,11,9,'dim',(u,v)=>.34-v*.1));   // inside the cabin
    if(l>1){ S.part(()=>{ S.put(0,p-8,'iron',.5); S.box(-1,p-7,3,1,'iron',.6); for(let y=-6;y<-3;y++) for(let x=-1;x<2;x++) S.put(x,p+y,'sun',x||y+5?.6:.95,2); }); S.lamps.push([0,p-5,14]); }
    for(const x of [-6,6]) S.part(()=>S.box(x,eave,1,9,'wood',x<0?.66:.4));
    S.part(()=>{ S.box(-8,p-3,17,1,'wood',(u)=>.86-u*.3); S.box(-8,p,17,2,'wood',(u,v,i)=>(v ? .34 : .74-u*.3)-(i%4===3?.16:0)); for(let x=-8;x<=8;x+=2) S.box(x,p-2,1,2,'wood',.6-(x+8)*.015); });
    S.part(()=>{ for(let y=0;y<8;y++){ const w = 1.2+y*1.28; for(let x=-Math.round(w);x<=Math.round(w);x++){ const u = (x+w)/(2*w), row = y%3===2; S.put(x,eave-7+y,'red', (u<.36 ? .82 : u<.7 ? .58 : .36)-(row ? .2 : 0)-(!row && (x+(Math.floor(y/3)&1)*2+30)%4===0 ? .12 : 0)); } } if(l>2) for(let x=-10;x<=10;x++) S.put(x,eave,'gold',.8-(x+10)*.02); });
    if(l>2) S.part(()=>S.box(0,eave-15,1,8,'wood',.6)); else S.part(()=>S.box(0,eave-9,1,2,'wood',.6));
    return S.done({ flag: l>2 ? [1,eave-15] : null }); }

  /* ---- Forge: a round stone furnace, then a chimney and anvil, then gold bands ---- */
  function forge(l){
    const S = sheet();
    if(l>1) S.part(()=>{ S.box(1,-19,6,8,'stone',(u,v,i,j)=>brick(i+9,j+40,.62-u*.3,4,3)); S.box(0,-20,8,2,l>2?'gold':'stone',(u,v)=>.84-u*.34-v*.2); });
    S.part(()=>{ for(let y=-14;y<=0;y++){ const w = y<-11 ? [3.5,5.5,6.6][y+14] : 7.6; for(let x=-Math.round(w);x<=Math.round(w);x++){ const n = x/7.6; S.put(x,y,'stone',brick(x+40,y+42,.66-n*.26-Math.max(0,n)*.12-(y+14)*.008-(y<-11?-.1:0))); } } if(l>2) for(const y of [-11,-1]) for(let x=-8;x<=8;x++) S.put(x,y,'gold',.84-(x+8)*.035); });
    S.part(()=>{ for(let y=-8;y<=-1;y++){ const w = y===-8 ? 1 : y===-7 ? 2 : 3; for(let x=-w;x<=w;x++){ const q = (y+8)/7; S.put(x-1,y, q>.72 ? 'sun' : 'hot', q>.72 ? .55+rnd(x,y)*.4 : q<.3 ? .16 : .3+q*.45-Math.abs(x)*.05, 1); } } });
    S.lamps.push([-1,-3,15]);
    // the anvil on its stump, with the hammer on it: without them this could be a bread oven
    S.part(()=>{ S.box(-10,7,7,3,'wood',(u,v,i)=>(v ? .62 : .9)-u*.34-(i%3===2?.12:0)); });
    S.part(()=>['ccccccccccb','.ccaaaaaaab','...caaaab..','....aab....','...caaabb..'].forEach((r,y)=>[...r].forEach((c,x)=>{ if(c!=='.') S.put(x-13,y+2,'steel',{ c:.96, a:.62, b:.36 }[c]); })));
    S.part(()=>S.box(-7,0,6,1,'wood',.86)); S.part(()=>S.box(-10,-1,3,3,l>2?'gold':'iron',(u,v)=>.92-u*.3-v*.3));
    return S.done({ stack: l>1 ? [4,-21] : null }); }

  /* ---- Garden: a raised bed w pixels wide ---- */
  function garden(l, w){
    const S = sheet(), R = seeded('garden');
    if(l>3) S.part(()=>{ for(let x=0;x<w;x+=4){ S.box(x,-21,2,8,'wood',(u,v)=>.8-u*.3-v*.2); S.put(x,-22,'wood',.8); } S.box(0,-19,w,1,'wood',.66); S.box(0,-16,w,1,'wood',.5); });
    S.part(()=>{ for(let y=-12;y<=-3;y++) for(let x=0;x<w;x++) S.put(x,y,'soil', [.5,.62,.62,.5,.4][(y+12)%5]+(rnd(x>>1,y)-.5)*.08); S.box(0,-13,w,1,'wood',.8); for(const x of [0,w-1]) S.box(x,-13,1,11,'wood',x?.5:.86); });
    const G = (x,y,rows,ch)=>S.part(()=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{ if(ch[c]) S.put(x+i,y-rows.length+1+j,...ch[c]); })));
    const V = { l:['leaf',.96], m:['leaf',.74], d:['leaf',.46], o:['pump',.86], p:['pump',.56], r:['red',.86], s:['red',.56], w:['white',.95], n:['wood',.7] };
    if(l>3){ const x = 13;   // a scarecrow keeps watch
      S.part(()=>{ S.box(x,-20,1,9,'wood',.5); S.box(x-4,-20,9,1,'wood',.56); }); S.part(()=>{ S.box(x-2,-20,5,6,'blue',(u,v)=>.72-u*.36-v*.12); S.box(x-4,-20,2,2,'blue',.66); S.box(x+3,-20,2,2,'blue',.36); }); S.part(()=>{ S.box(x-1,-24,3,3,'straw',(u)=>.76-u*.3); S.put(x-1,-23,'dim',0); S.put(x+1,-23,'dim',0); }); S.part(()=>{ S.box(x-3,-25,7,1,'wood',(u)=>.76-u*.3); S.box(x-1,-27,3,2,'wood',(u)=>.7-u*.3); }); }
    if(l===1){ for(let x=1,n=0;x<w-6;x+=n&1?8:0,n++) G(x+(n&1?4:0), n&1?-3:-7, n&1 ? ['.l..l.','llmlmm','.lmmd.','..oo..','..op..'] : ['.l..l.','llmlmm','.lmmd.','..md..'], V); }   // carrots
    else if(l===2) for(let x=1;x<w-5;x+=8) G(x,-7,['..n...','.lnll.','lrsnlm','.mnrs.','.lnmd.','..n...'],V);   // tomatoes on sticks
    if(l>1) for(let r=l===2?1:0;r<2;r++){ const y = r ? -4 : -10;
      for(let x=2+(r?1:0),n=0;x<w-2;x+=6,n++){ const k = R();
        if(r && l>2 && n%2===0){ S.part(()=>{ for(let j=0;j<4;j++) for(let i=0;i<6;i++){ if((j===0||j===3)&&(i===0||i===5)) continue; S.put(x-2+i,y-3+j,'pump',.9-i*.12-j*.1-(i===2||i===4?.12:0)); } S.put(x,y-4,'leaf',.4); S.put(x+1,y-5,'leaf',.6); }); continue; }
        if(!r && l>2 && n%2){ S.part(()=>{ S.box(x,y-6,1,6,'leaf',.4); S.put(x+1,y-2,'leaf',.7); S.put(x-1,y-3,'leaf',.7); S.box(x-1,y-9,3,3,'sun',(u,v)=>.86-u*.3-v*.1); S.put(x,y-8,'soil',.3); }); continue; }
G(x-1,y+1,['.lll.','lwlmd','lmwmd','.mdd.'],V); } }   // cabbages
    S.part(()=>S.box(0,-2,w,2,'wood',(u,v,i,j)=>.94-u*.14-j*.26-(i%9===8?.24:0)));
    return S.done(); }

  /* ---- Fire pit: a ring of stones, then a pot, a higher wall, torches and gold. back is behind the flames, front is before them ---- */
  function fire(l){
    const S = sheet(), F = sheet(), hi = l>2 ? 2 : 0, m = l>4 ? 'gold' : 'stone', r = l ? 11 : 9;
    if(l>3) for(const x of [-13,13]){ S.part(()=>pole(S,x,-1,11,1)); S.part(()=>S.box(x-1,-14,3,2,l>4?'gold':'iron',(u,v)=>.8-u*.36-v*.2)); S.lamps.push([x,-15,8]); }
    const stone = (Q,x,y,w,h,t)=>Q.part(()=>{ for(let j=0;j<h;j++) for(let i=0;i<w;i++){ if(h>2 && j===0 && (i===0||i===w-1)) continue; Q.put(x+i,y+j,m,t+.22-i/w*.34-j/h*.3); } });
    for(let i=-2;i<=2;i++) stone(S, i*4-1, -4-(2-Math.abs(i))*.6-hi, 3, 2, .3);
    if(l>1){ S.part(()=>S.line(-10,0,0,-25,'wood',.6)); S.part(()=>S.line(10,0,0,-25,'wood',.38)); }
    S.part(()=>{ S.line(-7,-2-hi,6,-4-hi,'wood',.62); S.line(-7,-1-hi,6,-3-hi,'wood',.3); S.put(-7,-2-hi,'cream',.6); }); S.part(()=>{ S.line(-6,-4-hi,7,-2-hi,'wood',.74); S.line(-6,-3-hi,7,-1-hi,'wood',.4); S.put(7,-2-hi,'cream',.7); });
    for(let i=0;i<(l?6:4);i++){ const n = l?5:3, q = i/n*2-1, x = Math.round(q*r), y = Math.round(Math.sqrt(1-q*q*.96)*3)-1; if(hi) stone(F, x-1+(i&1), y-3, 3, 3, .56); stone(F, x-2, y, l?4:3, l?3:2, .6); }
    const K = sheet(); if(l>1){ K.part(()=>K.box(0,-25,1,6,'iron',.5), true); K.part(()=>{ for(let y=0;y<6;y++){ const w = [4,3,4,4,3,2][y]; for(let x=-w;x<=w;x++) K.put(x,-20+y, y?'iron':(l>4?'gold':'iron'), y ? .62-(x+w)/(2*w)*.4-(y>3?-.06:0) : .9-(x+w)*.04); } }); }
    return { back:S.done({ torch: l>3 ? [[-13,-15],[13,-15]] : [] }), front:F.done(), pot:K.done(), hi }; }

  const memo = {}, make = { tent, tower, forge, garden, fire };
  return Object.assign((id, l, w) => memo[id+l+'-'+(w||0)] = memo[id+l+'-'+(w||0)] || make[id](l, w), { sheet, brick, pole, rnd, ink:(m,t,x,y)=>Scenery.css(tone(m, t<0 ? -1 : Math.max(0,Math.min(5,Math.floor(t*6+DITH[(y&3)*4+(x&3)]*.7))))) });   // the tools are shared with 55-items
})();
