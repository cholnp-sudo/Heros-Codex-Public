/* ============ Decorations of the four seasons, and the ones that move, in 16-bit ============ */
// The same tools and sizes as 55-items-places. A moving one is painted again for each step of its movement: q goes from 0 to 1 and round again, so it must end where it began.
Object.assign(DECO_ART, (()=>{
  const { rnd, pole, grid, clamp, blob, stack, dots, flame } = DECO_KIT, TAU = Math.PI*2;
  const leaves = (S, list, m, alt) => list.forEach(([x,y,rx,ry,d=0])=>S.part(()=>blob(S,x,y,rx,ry,m,(nx,ny,t,px,py)=>{ const r = rnd(px,py); return [r>.86 && alt ? alt : m, t-d+(r-.5)*.3]; })));
  return {
    /* ---- Winter ---- */
    snowman(S){
      S.part(()=>blob(S,0,-5,7.4,5.8,'white',(nx,ny,t)=>['white',t+.2])); S.part(()=>{ for(const [a,b,c,d] of [[-6,-12,-10,-16],[6,-12,10,-15]]) S.line(a,b,c,d,'wood',.5); dots(S,'wood',[[-11,-15,.5],[-9,-17,.5],[11,-14,.4],[10,-17,.4]]); });
      S.part(()=>blob(S,0,-12,5.6,4.6,'white',(nx,ny,t)=>['white',t+.2])); S.part(()=>blob(S,0,-19,4.6,4.4,'white',(nx,ny,t)=>['white',t+.2]));
      S.part(()=>{ dots(S,'dim',[[-2,-20,.1],[1,-20,.1],[-3,-17,.2],[-2,-16,.2],[-1,-16,.2],[0,-16,.2],[1,-17,.2],[0,-11,.15],[0,-9,.15],[0,-5,.15]]); }, true); S.part(()=>dots(S,'pump',[[-1,-18,.95],[-2,-18,.8],[-3,-18,.7],[-4,-18,.6]]));
      S.part(()=>{ for(let i=-5;i<=5;i++) S.box(i,-15+(Math.abs(i)<3?1:0),1,2,'red',(i+6)%3 ? .8-(i+5)*.04 : .4); S.box(3,-13,2,5,'red',(u,v,i,j)=>j%2?.7:.4); });
      S.part(()=>{ S.box(-5,-23,11,1,'navy',(u)=>.7-u*.4); S.box(-3,-28,7,5,'navy',(u,v,i,j)=>j===3 ? .3 : .74-u*.44); }); S.part(()=>S.box(-3,-25,7,1,'red',(u)=>.9-u*.4), true);
    },
    lightfir(S){
      S.part(()=>S.box(-1,-3,3,3,'wood',(u)=>.7-u*.4)); S.part(()=>stack(S,0,-1,[7,9],'white',(u,j,t)=>t+.1));
      for(const [y,n,w] of [[-10,8,9],[-16,8,7],[-22,8,5]]) S.part(()=>{ for(let j=0;j<n;j++){ const q = Math.round((j+1)/n*w); for(let i=-q;i<=q;i++) S.put(i,y+j,'leaf',.66-(i+q)/(2*q||1)*.42-(j===n-1?.14:0)+(rnd(i,y+j)-.5)*.2); } for(let i=-w;i<=w;i++) if(rnd(i,y)>.5) S.put(i,y+n-1-(Math.abs(i)<w-1?rnd(y,i)>.5?1:0:0),'white',.95-(i+w)*.02); });
      [[-3,-16,'sun'],[2,-18,'red'],[-5,-10,'sky'],[1,-11,'sun'],[5,-9,'rose'],[-7,-5,'red'],[-2,-5,'rose'],[4,-4,'sky'],[7,-5,'sun'],[0,-21,'sky']].forEach(([x,y,m])=>{ S.part(()=>S.put(x,y,m,.92,1)); S.lamps.push([x,y,4]); });
      S.part(()=>grid(S,-2,-27,['..a..','.aab.','aabbb','.abb.','.b.b.'],{ a:['sun',.98,1], b:['gold',.8,1] })); S.lamps.push([0,-25,12]);
    },
    sled(S){
      S.part(()=>stack(S,0,0,[11,10],'white',(u,j,t)=>t+.1-j*.1));
      S.part(()=>{ for(let i=-9;i<=8;i++) S.put(i,-1,'gold',.8-(i+9)*.024); dots(S,'gold',[[-10,-2,.95],[-11,-3,.95],[-11,-4,.9],[-11,-5,.8],[-10,-6,.8],[-9,-6,.6]]); });
      S.part(()=>{ for(const x of [-6,0,6]) S.box(x,-4,2,3,'wood',(u)=>.56-u*.24); }); S.part(()=>S.box(-9,-6,18,2,'red',(u,v,i)=>.9-u*.4-v*.24-(i%6===5?.16:0)));
      const gift = (x,y,w,h,m,r)=>{ S.part(()=>{ S.box(x,y,w,h,m,(u,v)=>.86-u*.44-v*.12); const c = x+Math.floor(w/2); S.box(c,y,1,h,r,.86); S.box(x,y+Math.floor(h/2),w,1,r,.7); }); S.part(()=>{ const c = x+Math.floor(w/2); dots(S,r,[[c-1,y-1,.9],[c+1,y-1,.6],[c-2,y-2,.95],[c+2,y-2,.7],[c,y-1,.5]]); }); };
      gift(-6,-13,7,7,'green','sun'); gift(2,-11,6,5,'sky','white'); gift(0,-17,5,4,'violet','rose');
    },
    /* ---- Spring ---- */
    cherry(S){
      S.part(()=>{ for(let y=-13;y<=0;y++){ const x = Math.round(Math.sin(y*.22)*1.6), w = y>-2 ? 2 : 1; for(let i=-w;i<=w;i++) S.put(x+i,y,'wood',.62-(i+w)*.18); } S.line(1,-10,6,-15,'wood',.4); S.line(-1,-9,-6,-14,'wood',.6); });
      leaves(S,[[6,-15,5,4.2,.1],[-6,-15,5.4,4.4],[0,-19,6.8,5.4],[2,-14,4.4,3,.12]],'rose','white');
      S.part(()=>dots(S,'white',[[-7,-17,.99],[-2,-21,.99],[3,-20,.95],[-4,-14,.95],[6,-16,.9],[1,-16,.9]]), true); S.part(()=>dots(S,'rose',[[-8,0,.9],[-5,1,.8],[5,0,.8],[8,1,.6],[-3,0,.7],[9,-6,.8],[-9,-7,.9]]), true);
    },
    tulips(S){
      [[-7,-13,'red'],[-3,-17,'sun'],[2,-16,'rose'],[7,-14,'violet']].forEach(([x,y,m],k)=>{ S.part(()=>{ S.box(x,y+4,1,-y-10,'leaf',.66); const s = k%2 ? 1 : -1; dots(S,'leaf',[[x+s,-8,.6],[x+s*2,-9,.8],[x+s*2,-10,.9]]); }); S.part(()=>grid(S,x-2,y-1,['a.a.b','aaabb','aaabb','.abb.'],{ a:[m,.95], b:[m,.58] })); });
      S.part(()=>{ stack(S,0,-7,[8,9,9,9,9,9,8,8],'wood',(u,j,t,i)=>j===1||j===5 ? ['iron',.8-u*.44] : t-((i+20)%4===0?.22:0)); }); S.part(()=>S.box(-7,-8,15,1,'soil',(u,v,i)=>i%2?.4:.6), true);
    },
    ducks(S){
      S.part(()=>blob(S,0,0,11.4,3,'sky',(nx,ny,t,x,y)=>['sky',(x*2+y*5+40)%9<2 ? .95 : .62-ny*.16]));
      S.part(()=>grid(S,-9,-12,[
        '...ggg........','..ggggh.......','..gkggh.......','pppgghh.......','.ppggh........','...wwh.......b','...cbbb....bbd','..cabbbbbbbbbd','..caabbbbbbbd.','..caabddddbd..','...caabbbbbd..','....aabbbbd...'],{ g:['green',.8], h:['green',.44], k:['dim',.1], p:['pump',.85], w:['white',.98], a:['cream',.95], b:['wood',.82], c:['cream',.98], d:['wood',.5] }));
      const duckling = (x,y)=>S.part(()=>grid(S,x,y,['.aab..','pakb..','.abb.b','.aabbb','..abb.'],{ a:['sun',.98], b:['sun',.7], k:['dim',.1], p:['pump',.7] })); duckling(4,-5); duckling(-3,-2);
      S.part(()=>dots(S,'white',[[-9,0,.95],[-8,0,.9],[8,0,.9],[9,0,.85],[3,2,.9]]), true); S.part(()=>dots(S,'leaf',[[-11,-1,.7],[-11,-2,.8],[-12,-3,.8],[11,-1,.5],[11,-2,.6],[11,-3,.6]]));
    },
    /* ---- Summer ---- */
    sunflowers(S){
      const bloom = (x,y,r)=>S.part(()=>blob(S,x,y,r,r,'sun',(nx,ny,t,px,py)=>{ const d = Math.hypot(nx,ny); if(d>.84 && Math.floor(Math.atan2(ny,nx)*2.55+20)%2) return null; return d<.5 ? ['wood',.5-nx*.2-(px+py&1?.16:0)] : ['sun',t+.12]; }));
      S.part(()=>{ for(const [x,y] of [[0,-20],[-7,-13],[7,-15]]) for(let j=y;j<=0;j++) S.put(Math.round(x*(1-(j-y)/-y*.6)),j,'leaf',.66); });
      for(const [x,y,s] of [[-1,-8,-1],[1,-11,1],[4,-5,1],[-4,-5,-1]]) S.part(()=>dots(S,'leaf',[[x,y,.6],[x+s,y-1,.8],[x+s*2,y-1,.8],[x+s*3,y,.66],[x+s*2,y,.5],[x+s,y,.6],[x+s*4,y+1,.5]]));
      bloom(-7,-14,4.6); bloom(7,-16,4.6); bloom(0,-22,5.8);
      S.part(()=>{ stack(S,0,-1,[7,8],'soil',(u,j,t,i)=>t-(i%3?0:.2)); }); S.part(()=>dots(S,'coral',[[-3,-24,.9],[-4,-24,.6]]), true);
    },
    parasol(S){
      S.part(()=>stack(S,0,-1,[9,11],'straw',(u,j,t,i)=>t-(rnd(i,j)>.7?.16:0))); S.part(()=>S.box(0,-21,1,20,'white',.8));
      S.part(()=>{ for(let j=0;j<8;j++){ const w = Math.round(11*Math.sqrt(1-((7.4-j)/8)**2)); for(let i=-w;i<=w;i++){ const k = Math.floor((i/(w||1)+1)*3.49); S.put(i,-24+j,k%2?'white':'red',.95-(i+w)/(2*w||1)*.42-j*.02); } } for(let i=-11;i<=11;i++) if((i+22)%4<2) S.put(i,-16,Math.floor((i/11+1)*3.49)%2?'white':'red',.6-(i+11)*.012); }); S.part(()=>S.put(0,-25,'gold',.95));
      S.part(()=>{ grid(S,-10,-7,['cs........','.cs.......','.ccs......','..ccs.....','...ccssscc','...w.cccw.','..w....w..'],{ c:['sky',.9], s:['white',.95], w:['wood',.6] }); });
      S.part(()=>blob(S,6,-3,2.8,2.8,'white',(nx,ny,t)=>[['red','white','sky','sun'][Math.floor((Math.atan2(ny,nx)+3.15)/1.6)%4],t+.16]));
    },
    beehive(S){
      S.part(()=>{ S.box(-8,-4,17,2,'wood',(u,v)=>.88-u*.4-v*.24); for(const x of [-6,5]) S.box(x,-2,2,3,'wood',(u)=>.56-u*.24); });
      S.part(()=>{ const W = [2,4,4,5,6,6,7,7,7,7,8,8,7,7]; W.forEach((w,j)=>{ for(let i=-w;i<=w;i++) S.put(i,-18+j,'straw',.92-(i+w)/(2*w)*.46-(j%3===2?.24:0)-((i+j*2+40)%4===0?.1:0)); }); });
      S.part(()=>blob(S,0,-7,2.3,2.3,'dim',()=>['dim',.14]), true); S.part(()=>S.box(-3,-5,7,1,'wood',(u)=>.8-u*.3)); S.part(()=>S.box(0,-20,1,2,'straw',.8));
      const bee = (x,y)=>S.part(()=>{ dots(S,'sun',[[x,y,.95],[x+2,y,.8]]); dots(S,'dim',[[x+1,y,.12],[x+3,y,.12]]); dots(S,'white',[[x+1,y-1,.95],[x+2,y-1,.8]]); }); bee(-11,-13); bee(7,-19); bee(-4,-9);
      S.part(()=>{ dots(S,'gold',[[4,-8,.95],[4,-7,.9],[4,-6,.8],[5,-6,.7],[4,-5,.7],[4,-3,.95],[4,-4,.9]]); }, true);
    },
    /* ---- Autumn ---- */
    jack(S){
      const pumpkin = (x,y,rx,ry,face)=>{ S.part(()=>blob(S,x,y,rx,ry,'pump',(nx,ny,t)=>['pump',t+.06-(Math.abs((nx*2.6+10)%1-.5)>.38?.22:0)])); S.part(()=>{ dots(S,'leaf',[[x,Math.round(y-ry-1),.6],[x+1,Math.round(y-ry-2),.7],[x,Math.round(y-ry),.4]]); }); if(face) S.part(()=>grid(S,x-5,y-3,['..a...a...','.aa...aa..','aaa...aaa.','..........','a...a...a.','aaaaaaaaa.','.bbb.bbb..'],{ a:['sun',.98,1], b:['hot',.9,1] })); };
      pumpkin(8,-3,4.4,3.6); pumpkin(-8,-3,3.8,3.2); pumpkin(0,-7,8.4,7.2,true); S.lamps.push([0,-6,18]);
      S.part(()=>{ dots(S,'leaf',[[2,-14,.7],[3,-15,.8],[4,-15,.7],[5,-14,.6],[4,-14,.5]]); }); S.part(()=>dots(S,'red',[[-11,0,.8],[-10,0,.6],[11,0,.7]]), true);
    },
    scarecrow(S){
      S.part(()=>S.box(0,-10,1,11,'wood',.5)); S.part(()=>S.box(-10,-17,21,1,'wood',.6));
      S.part(()=>{ S.box(-9,-18,19,4,'blue',(u,v,i)=>.84-u*.42-v*.2-(i%5===4?.12:0)); stack(S,0,-14,[4,4,4,4,5,5],'blue',(u,j,t,i)=>t-.06-(i===0?.2:0)); S.box(-3,-12,3,3,'red',(u,v,i,j)=>(i+j)%2?.8:.5); });
      S.part(()=>{ dots(S,'straw',[[-10,-18,.95],[-11,-17,.9],[-10,-16,.8],[-11,-15,.8],[-10,-14,.7],[10,-18,.7],[11,-17,.66],[10,-16,.6],[11,-15,.6],[10,-14,.5]]); for(let i=-5;i<=5;i++) S.box(i,-8,1,1+(Math.abs(i*7)%3),'straw',.9-(i+5)*.05); });
      S.part(()=>blob(S,0,-22,3.8,3.6,'cream',(nx,ny,t,x,y)=>y===-22&&(x===-2||x===1) ? ['dim',.1] : y===-20&&x>-3&&x<3 ? ['wood',x%2?.3:.5] : ['cream',t+.1])); S.part(()=>S.box(-3,-19,7,1,'red',(u)=>.9-u*.4));
      S.part(()=>{ S.box(-6,-25,13,1,'straw',(u)=>.95-u*.46); stack(S,0,-29,[1,2,3,3],'straw',(u,j,t)=>j===3 ? ['red',.8-u*.4] : t); });
      S.part(()=>grid(S,5,-23,['.kk..','ykkk.','.kkkk','..kkk','..k.k'],{ k:['navy',.3], y:['sun',.9] })); 
    },
    hedgehog(S){
      const leaf = (x,y,m)=>S.part(()=>grid(S,x,y,['.a.','abc','.c.'],{ a:[m,.95], b:[m,.7], c:[m,.45] }));
      [[-12,-3,'red'],[-6,-4,'gold'],[0,-4,'pump'],[6,-4,'red'],[9,-3,'gold']].forEach(q=>leaf(...q));
      S.part(()=>{ S.box(-6,-3,3,2,'cream',.5); S.box(3,-3,3,2,'cream',.4); });
      // a round back full of spines, dark at the root and light at the tip
      S.part(()=>{ for(let y=-15;y<=-3;y++){ const w = 9*Math.sqrt(Math.max(0,1-((y+4.5)/11)**2)); for(let i=Math.round(-w);i<=w;i++){ const s = (i+y*2+80)%4; S.put(i+2,y,s===0?'straw':'wood',s===0?.86-(i+w)*.02:s===1?.5:.24); } } for(let i=0;i<8;i++){ const a = -2.75+i*.37; S.put(2+Math.cos(a)*10,-4.5+Math.sin(a)*12,'straw',.8); } });
      // face: a pointed nose, one eye, a round ear
      S.part(()=>grid(S,-12,-9,['....aab.','...aaaab','..akaaab','naaaaabb','.aaabbb.'],{ a:['cream',.92], b:['cream',.66], k:['dim',.02], n:['dim',.05] })); S.part(()=>S.box(-6,-11,2,2,'cream',(u,v)=>.7-v*.24)); S.part(()=>S.put(-8,-5,'rose',.7),true);
      leaf(-9,-1,'pump'); leaf(-2,-1,'red'); leaf(4,-1,'gold'); leaf(9,-1,'pump'); leaf(4,-17,'red');
    },
    /* ---- The ones that move ---- */
    windchime(S, q=0){
      S.part(()=>S.box(-8,-25,2,26,'wood',(u,v,i,j)=>.74-u*.36-(j%6===5?.12:0))); S.part(()=>{ S.box(-9,-26,19,2,'wood',(u,v)=>.9-u*.4-v*.24); S.line(-6,-19,-2,-23,'wood',.5); });
      const sway = k => Math.sin(q*TAU+k*.7)*1.7; S.part(()=>S.box(2,-24,1,3,'cream',.7), true); S.part(()=>S.box(-3,-21,11,2,'wood',(u,v)=>.86-u*.4-v*.24));
      [[-3,8],[0,11],[4,10],[7,7]].forEach(([x,h],k)=>{ const s = sway(k); S.part(()=>{ for(let j=0;j<h;j++){ const px = Math.round(x+s*(j+2)/h); S.put(px,-19+j,j<1?'cream':'steel',j<1?.6:.98); if(j>0) S.put(px+1,-19+j,'steel',.5); } }); });
      const s = Math.round(sway(1.5)*1.2); S.part(()=>S.box(2+s,-10,1,3,'cream',.6), true); S.part(()=>grid(S,1+s,-7,['.a.','abc','abc','.c.'],{ a:['coral',.95], b:['coral',.7], c:['coral',.42] }));
      S.part(()=>stack(S,-7,-1,[2,3],'stone'));
    },
    pond(S, q=0){
      S.part(()=>blob(S,0,-2,11.6,5.2,'stone',(nx,ny,t,x,y)=>['stone',t+.04-(Math.floor(Math.atan2(ny,nx)*3.4+20)%2?.16:0)]));
      S.part(()=>blob(S,0,-2,9.4,3.6,'sky',(nx,ny,t,x,y)=>['sky',((x+Math.round(Math.sin(q*TAU)*2))*2+y*5+60)%17<2 ? .86 : .46-ny*.12]), true);
      const fish = (p, m, f)=>{ for(let k=4;k>=0;k--){ const a = (q*f+p)*TAU-k*.24*f, x = Math.round(Math.cos(a)*6.4), y = Math.round(-2+Math.sin(a)*2.1); S.put(x,y,k===4?'white':m,k===4 ? .95 : .98-k*.06); if(k>0&&k<4) S.put(x,y+1,m,.66); } }; S.part(()=>{ fish(0,'pump',1); fish(.52,'red',1); }, true);
      S.part(()=>{ grid(S,3,-4,['.aab.','aab..','.abbb'],{ a:['leaf',.86], b:['leaf',.56] }); }); S.part(()=>dots(S,'rose',[[5,-5,.95],[4,-4,.9],[6,-4,.7],[5,-4,.99]]));
      for(const [x,h] of [[-10,11],[-8,14],[-9,8]]) S.part(()=>{ const w = Math.round(Math.sin(q*TAU+x)*.9); for(let j=0;j<h;j++) S.put(x+(j>h*.5?w:0),-3-j,'leaf',.5+j*.03); if(h>9) S.box(x+w,-3-h,1,4,'wood',.62); });
    },
    windmill(S, q=0){
      S.part(()=>stack(S,0,-14,[4,4,4,4,5,5,5,5,6,6,6,6,7,7,7],'white',(u,j,t,i)=>t+.06-(j%4===3?.16:0))); S.part(()=>stack(S,0,-19,[1,2,3,4,5],'red',(u,j,t)=>t-(j%2?.12:0)));
      S.part(()=>{ S.box(-1,-5,3,6,'wood',(u)=>.66-u*.34); }); S.part(()=>S.box(-2,-10,2,2,'sun',.9,2)); S.lamps.push([-1,-9,8]);
      for(let k=0;k<4;k++){ const a = (q+k)/4*TAU+.4, c = Math.cos(a), s = Math.sin(a); S.part(()=>{ for(let r=2;r<=10;r+=.5){ for(let w=0;w<=(r>3?2.4:0);w+=.5) S.put(c*r-s*w,-15+s*r+c*w,w<.5?'wood':'cream',w<.5 ? .5 : .95-w*.1-(Math.round(r)%3===0?.24:0)); } }); }
      S.part(()=>blob(S,0,-15,1.5,1.5,'gold'));
    },
    fireflies(S, q=0){
      S.part(()=>stack(S,0,-1,[7,7],'wood'));
      S.part(()=>{ for(let y=-16;y<=-2;y++){ const w = y<-14 ? 5 : y<-13 ? 6 : 7; for(let i=-w;i<=w;i++){ const e = Math.abs(i)===w || y===-2; S.put(i,y,e?'ice':'navy',e ? (i<0?.95:.6) : .3+(y+16)*.014,e?0:2); } } });
      S.part(()=>{ for(const [x,h] of [[-5,3],[-3,2],[-1,3],[2,2],[4,3],[5,2]]) for(let j=0;j<h;j++) S.put(x+(j>h*.6?(x>0?1:-1):0),-3-j,'leaf',.5+j*.05); }, true);
      [[0,-11,4.2,2,1],[.36,-8,3.8,2,-1],[.7,-10,3.4,3,1]].forEach(([p,y,a,b,d],k)=>{ const x = Math.round(Math.cos((q*d+p)*TAU)*a), yy = Math.round(y+Math.sin((q*d+p)*2*TAU)*b*.6), on = .5+.5*Math.sin((q*2+p*3)*TAU); S.part(()=>{ if(on>.3) dots(S,'sun',[[x-1,yy,.5],[x+1,yy,.5],[x,yy-1,.5],[x,yy+1,.5]],1); S.put(x,yy,on>.3?'sun':'straw',on>.3?.99:.5,1); }, true); });
      S.part(()=>dots(S,'white',[[-5,-13,.99],[-6,-12,.95],[-6,-11,.95],[-6,-10,.9]]), true); S.part(()=>{ S.box(-6,-19,13,3,'gold',(u,v)=>.95-u*.44-v*.2); }); S.part(()=>dots(S,'red',[[-7,-16,.7],[-8,-15,.8],[-8,-17,.8],[-9,-14,.6]])); S.lamps.push([0,-9,17]);
    },
    orrery(S, q=0){
      S.part(()=>stack(S,0,-3,[3,5,7,7],'wood')); S.part(()=>S.box(0,-13,1,10,'gold',.86)); S.part(()=>stack(S,0,-6,[1,2,1],'gold'));
      const P = [[6.4,3.4,2,'sky',1.7,0],[10.4,6.2,1,'coral',2.3,.35]].map(([a,b,f,m,r,p])=>{ const t = (q*f+p)*TAU; return { x:Math.cos(t)*a, y:-16+Math.sin(t)*b, z:Math.sin(t), m, r, a, b }; });
      const ring = back => S.part(()=>{ for(const p of P) for(let x=-Math.floor(p.a);x<=p.a;x+=.5){ const y = Math.sqrt(1-(x/p.a)**2)*p.b; S.put(x,-16+(back?-y:y),'gold',back?.42:.9-(x+p.a)*.02); } }), planet = p => S.part(()=>{ const x = Math.round(p.x), y = Math.round(p.y); blob(S,x,y,p.r,p.r,p.m); if(p.m==='coral') dots(S,'cream',[[x-3,y+1,.95],[x-2,y,.9],[x+2,y,.7],[x+3,y-1,.8]]); });
      ring(true); P.filter(p=>p.z<0).forEach(planet); S.part(()=>blob(S,0,-16,3,3,'sun',(nx,ny,t)=>['sun',t+.24,1])); ring(false); P.filter(p=>p.z>=0).forEach(planet); S.lamps.push([0,-16,16]);
    },
    birdbath(S, q=0){
      S.part(()=>stack(S,0,-2,[4,5,6],'stone')); S.part(()=>S.box(-1,-9,3,7,'stone',(u,v,i,j)=>.82-u*.46-(j===3?.2:0))); S.part(()=>stack(S,0,-13,[9,8,6,3],'stone',(u,j,t)=>j===0 ? .95-u*.4 : t-.12));
      S.part(()=>blob(S,0,-13.4,8,1.6,'sky',(nx,ny,t,x)=>['sky',(x+Math.floor(q*12)+20)%5===0 ? .98 : .66]), true); S.part(()=>dots(S,'moss',[[-4,0,.7],[-5,0,.6],[-7,-12,.7],[1,-6,.6],[5,-1,.4]]), true);
      const splash = q>.25 && q<.75, dip = splash ? Math.round(Math.abs(Math.sin(q*TAU*4))) : 0, y = -20+dip;
      S.part(()=>grid(S,-5,y,['..bbb....','.bkbbb...','ybbbbbb..','.rrbbbbb.','.rrrbbbbb','..rrrbb..'],{ b:['wood',.72], r:['pump',.9], k:['dim',.05], y:['sun',.8] }));
      if(splash){ const w = Math.floor(q*24)%2; S.part(()=>dots(S,'wood',w ? [[1,y+1,.9],[2,y,.9],[3,y-1,.8],[2,y+1,.7]] : [[2,y+3,.9],[3,y+4,.8],[4,y+4,.6]])); S.part(()=>dots(S,'white',(w ? [[-7,-17,.99],[6,-18,.95],[4,-21,.9],[-8,-15,.9]] : [[-8,-19,.99],[7,-16,.95],[6,-21,.9],[-6,-22,.95]])), true); }
    },
  };
})());
