/* ============ Decorations found along the trail, in 16-bit: two for each of the nine places ============ */
// DECO_ART[id](S, q) paints one decoration with the tools of 55-buildings, standing on y 0. ITEMS in 55-items asks for them. The seasons and the moving ones are in 55-items-seasons.js.
// Up to 24 wide with their outline, so they fit in the camp. q: how far along its movement a moving one is, from 0 to 1.
const DECO_KIT = {}, DECO_ART = (()=>{
  const { rnd, pole } = BUILD, { grid, clamp } = FEAT_KIT;
  // A round thing lit from the top left. fn(nx, ny, t, x, y) may return [colour, tone, light] for a detail, or null for a hole.
  const blob = (S, cx, cy, rx, ry, m, fn, light) => { for(let y=Math.ceil(cy-ry);y<=cy+ry;y++) for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){ const nx = (x-cx)/rx, ny = (y-cy)/ry, d = nx*nx+ny*ny; if(d>1) continue; const t = clamp(.62-nx*.3-ny*.32-(d>.8?.08:0)), q = fn && fn(nx,ny,t,x,y); if(q===null) continue; S.put(x,y,q ? q[0] : m, q ? clamp(q[1]) : t, q ? q[2] : light); } };
  // A shape from half widths, row by row from y down, lit from the left. fn(u, j, t, i) may change the tone or return [colour, tone, light].
  const stack = (S, x, y, widths, m, fn, light) => widths.forEach((w,j)=>{ for(let i=-w;i<=w;i++){ const u = (i+w)/(2*w||1), t = .86-u*.48, q = fn ? fn(u,j,t,i,w) : t; Array.isArray(q) ? S.put(x+i,y+j,q[0],clamp(q[1]),q[2]) : S.put(x+i,y+j,m,clamp(q),light); } });
  const dots = (S, m, list, light) => list.forEach(([x,y,t])=>S.put(x,y,m,t,light));
  const flame = (S, x, y, a='hot', b='sun') => { S.part(()=>{ dots(S,a,[[x-1,y,.62],[x,y,.8],[x+1,y,.5],[x-1,y-1,.7],[x+1,y-1,.56],[x,y-2,.8],[x,y-3,.66]],1); S.put(x,y-1,b,.98,1); }); S.lamps.push([x,y-1,10]); };
  Object.assign(DECO_KIT, { rnd, pole, grid, clamp, blob, stack, dots, flame });

  return {
    /* ---- The Wildwood ---- */
    stumphouse(S){
      S.part(()=>{ S.box(4,-19,3,6,'stone',(u,v,i,j)=>.8-u*.36-(j%3===2?.16:0)); S.box(3,-20,5,1,'stone',.66); });
      S.part(()=>{ stack(S,0,-12,[7,7,7,7,7,7,7,7,8,8,9,10,11],'wood',(u,j,t,i)=>t-.14-(((i+20)%4===0)?.2:0)-(rnd(i,j)>.86?.14:0)); });
      S.part(()=>blob(S,0,-13,7.6,2.6,'straw',(nx,ny,t)=>{ const d = Math.hypot(nx,ny); return [d>.86?'wood':'straw', d>.86 ? .6-nx*.14 : (Math.floor(d*5.2)%2 ? .52 : .8)-nx*.1]; }));
      S.part(()=>{ grid(S,-5,-8,['..b..','.bcb.','bcccd','bccgd','bcccd','bcccd','bcccd','bcccd'],{ b:['wood',.86], c:['red',.6], d:['red',.36], g:['gold',.95] }); });
      S.part(()=>{ S.box(3,-8,3,3,'sun',(u,v)=>.98-u*.2-v*.16,2); }); S.lamps.push([4,-7,9]);
      S.part(()=>{ dots(S,'moss',[[-7,-12,.8],[-6,-12,.7],[-7,-11,.6],[6,-12,.6],[7,-12,.5],[7,-11,.44],[7,-10,.4],[-10,0,.8],[-9,-1,.7],[9,-1,.5],[10,0,.44],[2,-12,.6]]); dots(S,'berry',[[-8,-1,.8],[8,-2,.7]]); }, true);
    },
    glowcap(S){
      const cap = (x,y,r,h,m)=>{ S.part(()=>{ for(let j=0;j<h;j++){ const w = Math.round(r*Math.sqrt(1-((h-1-j)/h)**2)); for(let i=-w;i<=w;i++) S.put(x+i,y-h+j,m,.9-(i+w)/(2*w||1)*.42-(j/h)*.12,2); } }); S.part(()=>{ for(let i=-r+1;i<r;i++) S.put(x+i,y,'white',i%2?.5:.86,2); }); S.lamps.push([x,y-2,r*2+2]); };
      S.part(()=>{ for(let y=-14;y<=0;y++){ const x = Math.round(Math.sin(y*.17)*2.2); S.box(x-1,y,3,1,'white',(u)=>.78-u*.4); } }); S.part(()=>S.box(-2,-9,4,1,'white',(u)=>.9-u*.3));
      S.part(()=>{ S.box(-8,-6,2,7,'white',(u)=>.74-u*.34); }); S.part(()=>{ S.box(6,-4,2,5,'white',(u)=>.7-u*.34); });
      cap(-1,-14,8,7,'teal'); cap(-7,-6,4,4,'sky'); cap(7,-4,3,3,'teal');
      S.part(()=>dots(S,'white',[[-5,-18,.98],[-4,-18,.95],[-1,-20,.98],[2,-17,.9],[4,-18,.86],[-8,-9,.98],[7,-6,.95]],2), true);
      S.part(()=>dots(S,'moss',[[-3,0,.7],[3,0,.6],[-10,0,.7],[-9,0,.6],[9,0,.5],[4,0,.4]]), true);
    },
    /* ---- The Long Shore ---- */
    shellarch(S){
      S.part(()=>{ stack(S,-8,-1,[3,4],'straw'); stack(S,8,-1,[3,4],'straw',(u,j,t)=>t-.14); });
      const at = v => { const a = Math.PI*(1-v); return [Math.cos(a)*8.4, -7-Math.sin(a)*10]; }, list = [[-8,-2],[-8.6,-5],...[0,.14,.28,.42,.58,.72,.86,1].map(at),[8.6,-5],[8,-2]];
      list.forEach(([x,y],k)=>{ const m = ['coral','cream','rose','white'][k%4]; S.part(()=>blob(S,Math.round(x),Math.round(y),2.6,2.2,m,(nx,ny,t,px)=>[m, t+.12-((px+20)%2?.26:0)])); });
      S.part(()=>grid(S,-3,-21,['...a...','..aab..','aabbbbc','.abbbc.','.ab.bc.','.b...c.'],{ a:['sun',.95], b:['pump',.72], c:['pump',.44] }));
      S.part(()=>dots(S,'white',[[-4,0,.9],[5,0,.8]]), true);
    },
    anchor(S){
      S.part(()=>{ stack(S,0,-1,[8,10],'straw',(u,j,t,i)=>t-(rnd(i,j)>.7?.16:0)); });
      S.part(()=>blob(S,0,-23,3.2,3.2,'iron',(nx,ny,t)=>Math.hypot(nx,ny)<.45 ? null : ['iron',t+.16]));
      S.part(()=>{ S.box(-1,-20,3,17,'iron',(u,v,i,j)=>.95-u*.5-(rnd(i,j)>.84?.2:0)); for(let i=-8;i<=8;i++){ const y = -2-Math.round((i/8)**2*6), t = .9-(i+8)*.03; S.put(i,y-1,'iron',t); S.put(i,y,'iron',t-.14); S.put(i,y+1,'iron',t-.4); } for(const s of [-1,1]) for(const [a,b] of [[9,-12],[8,-11],[9,-11],[7,-10],[8,-10],[9,-10],[10,-10],[6,-9],[7,-9],[8,-9],[9,-9],[10,-9],[8,-8],[9,-8]]) S.put(s*a,b,'iron',s<0 ? .95-(a-6)*.08 : .62-(a-6)*.06); });
      S.part(()=>{ S.box(-6,-18,13,2,'wood',(u,v)=>.86-u*.4-v*.2); });
      S.part(()=>{ for(const y of [-15,-13,-11]){ S.box(-2,y,5,1,'cream',(u)=>.95-u*.4); } }); S.part(()=>dots(S,'cream',[[3,-11,.7],[4,-10,.8],[5,-9,.7],[5,-8,.6],[4,-7,.7],[4,-6,.6]]));
      S.part(()=>grid(S,-5,-4,['..a..','aabbb','.abb.','.b.b.'],{ a:['coral',.95], b:['coral',.62] }));
    },
    /* ---- The Amber Dunes ---- */
    cactus(S){
      const green = (x,y,w,h)=>S.part(()=>{ for(let j=0;j<h;j++) for(let i=0;i<w;i++){ if(j===0&&(i===0||i===w-1)&&w>2) continue; S.put(x+i,y+j,'leaf',.9-i/(w-1||1)*.5-(i%2?.16:0)-(rnd(x+i,j)>.9?-.2:0)); } });
      S.part(()=>stack(S,0,-1,[7,9],'straw',(u,j,t,i)=>t-(rnd(i,j)>.7?.16:0)));
      green(-8,-14,3,7); S.part(()=>S.box(-8,-8,6,3,'leaf',(u,v)=>.76-v*.4)); green(6,-17,3,8); S.part(()=>S.box(3,-10,6,3,'leaf',(u,v)=>.6-v*.36)); green(-2,-21,6,20);
      S.part(()=>dots(S,'white',[[-1,-17,.99],[1,-14,.95],[-1,-10,.99],[1,-6,.95],[-7,-11,.95],[7,-13,.8]]), true);
      const bloom = (x,y)=>S.part(()=>{ dots(S,'rose',[[x-2,y-1,.95],[x-1,y,.86],[x+1,y,.6],[x+2,y-1,.66],[x-1,y-2,.95],[x+1,y-2,.8]]); dots(S,'sun',[[x,y-1,.95],[x,y,.8]]); }); bloom(1,-21); bloom(-7,-14); bloom(7,-17);
    },
    obelisk(S){
      S.part(()=>stack(S,0,-2,[7,9,11],'straw',(u,j,t,i)=>t-(rnd(i,j)>.7?.16:0)));
      S.part(()=>{ for(let y=-22;y<=-3;y++){ const w = 3+Math.floor((y+22)/8); for(let i=-w;i<=w;i++) S.put(i,y,'cream',(i<=w-3 ? .86-(i+w)*.02 : .36)-(rnd(i,y)>.92?.16:0)); } });
      S.part(()=>{ for(let j=0;j<6;j++){ const w = Math.min(3,Math.ceil(j*.7)); for(let i=-w;i<=w;i++) S.put(i,-28+j,'gold',i<=w-2||j===0 ? .98-j*.05 : .46); } });
      S.part(()=>{ grid(S,-3,-20,['.bbb.','b.s.b','.bbb.','.....','..b..','.bbb.','..b..','..b..','.....','bb.bb','..b..','bb.bb','.....','bbbbb','.b.b.'],{ b:['wood',.4], s:['sky',.95,2] }); }, true);
      S.part(()=>stack(S,7,-3,[1,2,3],'straw',(u,j,t)=>t-.1)); S.part(()=>grid(S,-11,-4,['.aa.','akab','.ab.'],{ a:['bone',.95], b:['bone',.6], k:['dim',.1] }));
    },
    /* ---- The Cinderlands ---- */
    brazier(S){
      S.part(()=>{ for(let k=0;k<9;k++){ S.put(-4-k*.5,-8+k,'iron',.7); S.put(-3-k*.5,-8+k,'iron',.4); S.put(4+k*.5,-8+k,'iron',.5); S.put(5+k*.5,-8+k,'iron',.24); } S.box(0,-8,2,8,'iron',(u)=>.44-u*.2); S.box(-6,-3,13,1,'iron',(u)=>.7-u*.36); });
      S.part(()=>{ for(let i=-7;i<=7;i++) for(let j=0;j<3;j++) if(Math.abs(i)<8-j*2+ (j?1:0)) S.put(i,-14-j,rnd(i,j)>.45?'hot':rnd(j,i)>.5?'sun':'dim',.6+rnd(i+3,j)*.36,1); });
      S.part(()=>stack(S,0,-13,[8,8,7,6,4],'iron',(u,j,t)=>j===0 ? .96-u*.4 : t-.14)); S.part(()=>dots(S,'hot',[[-4,-11,.9],[-2,-10,.8],[-3,-11,.6],[0,-11,.9],[1,-10,.7],[3,-11,.8],[4,-11,.5]],1), true);
      S.part(()=>{ grid(S,-4,-24,['...a.....','...ab....','..aab..a.','.aabb.ab.','.abcbaab.','abbccbbb.','abcccccb.','.bccccbb.'],{ a:['red',.76,1], b:['hot',.8,1], c:['sun',.95,1] }); });
      S.lamps.push([0,-16,20]);
    },
    geode(S){   // a round stone, broken open: a dark shell, a pale rim, fire crystals pointing in
      S.part(()=>{ for(let y=-21;y<=0;y++) for(let x=-12;x<=12;x++){ const a = x/12, b = (y+10.5)/11, d = a*a+b*b; if(d>1+(rnd(x>>1,y>>1)-.5)*.12) continue; const n = (x+1)/8.4, m = (y+10.5)/7.8, e = n*n+m*m, k = Math.atan2(m,n)*11/6.2832+22, tip = Math.abs(k%1-.5)*2;   // e: how far out inside the hollow
        if(e>1) S.put(x,y,'ash',.84-(a+b+2)*.2-(rnd(x>>1,y>>1)-.5)*.24); else if(e>.82) S.put(x,y,'cream',.95-(a+b)*.2); else if(e>.2+tip*.42) S.put(x,y,e>.62?'hot':'sun',(k%1<.5?.98:.72)-(e>.62?.12:0),1); else S.put(x,y,'red',.2+(1-e)*.2,1); } });
      S.part(()=>grid(S,8,-5,['.cb','cab','bbd'],{ a:['ash',.6], b:['ash',.4], c:['ash',.86], d:['hot',.9,1] })); S.part(()=>grid(S,-14,-3,['cb.','aab'],{ a:['hot',.9,1], b:['ash',.4], c:['ash',.8] })); S.lamps.push([0,-10,16]);
    },
    /* ---- The Thunder Peaks ---- */
    rod(S){
      S.part(()=>stack(S,0,-3,[4,6,7,7],'stone',(u,j,t,i)=>t-(rnd(i,j)>.7?.18:0)));
      S.part(()=>S.box(-1,-20,3,17,'pump',(u,v,i,j)=>.92-u*.5-(j%3===2?.24:0)));
      S.part(()=>{ for(const y of [-8,-13]) S.box(-3,y,7,2,'white',(u,v)=>.95-u*.44-v*.2); });
      S.part(()=>blob(S,0,-22,3.8,3.8,'ice',(nx,ny,t)=>Math.hypot(nx+.2,ny+.2)<.45 ? ['white',.98,2] : ['ice',t+.16,2])); S.lamps.push([0,-22,16]);
      const bolt = (x,y,s)=>S.part(()=>dots(S,'sun',[[0,0,.98],[1,0,.95],[1,1,.95],[2,1,.9],[2,2,.95],[3,2,.8],[1,3,.98],[2,3,.9],[2,4,.95],[3,4,.8],[3,5,.95],[4,6,.9]].map(([a,b,t])=>[x+a*s,y+b,t]),2)); bolt(5,-28,1); bolt(-5,-23,-1);
    },
    eyrie(S){
      S.part(()=>stack(S,0,-15,[3,3,4,4,4,5,5,5,6,6,7,7,8,8,9,9],'stone',(u,j,t,i)=>(u<.4?.8:u<.7?.56:.34)-(rnd(i>>1,j>>1)-.5)*.22));
      S.part(()=>{ S.put(-7,-3,'white',.95); S.box(-6,-6,3,1,'white',.95); S.box(1,-8,4,1,'white',.84); S.box(-4,-10,2,1,'white',.95); S.box(3,-3,4,1,'white',.8); }, true);
      S.part(()=>{ blob(S,-3,-20,2.3,2.8,'cream'); }); S.part(()=>blob(S,3,-20,2.3,2.8,'sky',(nx,ny,t,x,y)=>rnd(x,y)>.8?['blue',.5]:undefined)); S.part(()=>blob(S,0,-21,2.4,3,'white'));
      S.part(()=>{ for(let i=-9;i<=9;i++){ const a = Math.abs(i); for(let j=(a>7?-20:a>5?-19:-18);j<=(a>7?-18:a>5?-16:-15);j++) S.put(i,j,'straw',.74-(i+9)*.018+(rnd((i+j*2)>>1,j)-.5)*.5); } dots(S,'straw',[[-10,-21,.8],[10,-20,.6],[-6,-14,.5],[5,-14,.4]]); });
      S.part(()=>dots(S,'red',[[8,-22,.9],[8,-23,.95],[9,-24,.9],[9,-25,.8],[7,-21,.6]]));
    },
    /* ---- The Frostgate ---- */
    icelantern(S){
      S.part(()=>stack(S,0,-2,[8,10,10],'white',(u,j,t)=>t+.1-j*.1));
      S.part(()=>{ for(let y=-17;y<=-3;y++){ const w = Math.round(7.4*Math.sqrt(1-Math.max(0,(-9-y)/9)**2)), r = Math.floor((y+17)/4); for(let i=-w;i<=w;i++){ const seam = (y+17)%4===3 || (i+(r&1)*3+24)%6===0; S.put(i,y,'ice',.95-(i+w)/(2*w||1)*.46-(seam?.24:0),2); } } });
      S.part(()=>{ for(let y=-13;y<=-3;y++){ const w = y<-11 ? 2 : 3; for(let i=-w;i<=w;i++) S.put(i,y,'hot',.34+(y+13)*.03,1); } }); S.part(()=>grid(S,-2,-10,['..a..','..a..','.aba.','.abaa','abbba','abwba','.www.'],{ a:['hot',.95,1], b:['sun',.95,1], w:['white',.99,1] }), true);
      S.part(()=>{ stack(S,0,-20,[2,4,6],'white',(u,j,t)=>t+.12); dots(S,'white',[[-6,-17,.95],[-6,-16,.9],[5,-17,.7]]); }); S.part(()=>dots(S,'white',[[-6,-12,.99],[-6,-11,.99],[-5,-13,.95]]), true); S.lamps.push([0,-8,20]);
    },
    runestone(S){
      S.part(()=>stack(S,0,-1,[8,10],'white',(u,j,t)=>t+.1));
      S.part(()=>stack(S,0,-22,[2,4,5,5,5,6,6,6,6,6,6,6,6,6,6,7,7,7,7,7,7],'stone',(u,j,t,i)=>(u>.8?.3:.7-u*.24)-(rnd(i,j)>.86?.18:0)));
      S.part(()=>grid(S,-3,-19,['b..b..b','.b.b.b.','..bbb..','...b...','...b...','...b...','.......','...b...','..b.b..','.b...b.','..b.b..','...b...','..b.b..','.b...b.'],{ b:['ice',.96,1] }), true); S.lamps.push([-1,-12,14]);
      S.part(()=>{ S.box(-3,-24,7,1,'white',.98); S.box(-5,-23,11,1,'white',(u)=>.99-u*.2); S.box(-6,-22,4,1,'white',.9); S.box(3,-22,4,1,'white',.72); S.put(-6,-21,'white',.86); S.put(6,-21,'white',.64); });
      S.part(()=>dots(S,'ice',[[-6,-20,.95],[-6,-19,.8],[6,-20,.7],[6,-19,.6],[6,-18,.5]]), true);
    },
    /* ---- The Glowing Deep ---- */
    jellylamp(S){
      S.part(()=>{ stack(S,0,-3,[6,7,8,8],'gold',(u,j,t)=>t-(j===1?.24:0)); });
      S.part(()=>{ for(let y=-23;y<=-4;y++){ const w = y<-16 ? Math.round(7*Math.sqrt(1-((-16-y)/7.6)**2)) : 7; for(let i=-w;i<=w;i++){ const edge = Math.abs(i)===w || y===-23; S.put(i,y,edge?'ice':'navy',edge ? (i<0?.95:.62) : .34+(y+23)*.012,edge?0:2); } } });
      S.part(()=>{ for(let j=0;j<5;j++){ const w = [2,4,4,5,5][j]; for(let i=-w;i<=w;i++) S.put(i,-19+j,'pink',.95-(i+w)/(2*w)*.4-j*.06,1); } for(const [x,p] of [[-5,0],[-2,1],[1,0],[4,1]]) for(let j=0;j<8-(Math.abs(x)>3?3:0);j++) S.put(x+(((j+p)>>1)&1),-14+j,'pink',.9-j*.09,1); });
      S.part(()=>{ dots(S,'white',[[-2,-18,.99],[-3,-17,.95],[1,-17,.9]],1); dots(S,'teal',[[-5,-9,.9],[5,-13,.8],[4,-8,.9],[-5,-15,.8]],1); dots(S,'white',[[-5,-19,.99],[-6,-17,.99],[-6,-16,.95],[-6,-15,.9]]); }, true);
      S.part(()=>{ S.box(-1,-25,3,2,'gold',(u)=>.95-u*.4); }); S.lamps.push([0,-15,18]);
    },
    stalagmites(S){
      const spike = (x,h,w,t)=>S.part(()=>{ for(let j=0;j<h;j++){ const q = Math.max(0,(j/h)**1.25*w)+(j%4===3?.5:0); for(let i=-Math.round(q);i<=Math.round(q);i++) S.put(x+i,-h+1+j,j<h*.36?'teal':'violet',(j<h*.36 ? .98-(i+q)*.1 : t-(i+q)/(2*q||1)*.46)-(j%4===3?.14:0),j<h*.36?1:0); } });
      spike(-6,14,3.4,.82); spike(6,17,3.6,.74); spike(0,25,4.6,.88); spike(-10,6,2,.7); spike(4,8,2.6,.8); spike(10,7,2,.6);
      for(const [x,y,r] of [[0,-21,14],[-6,-11,9],[6,-14,9]]) S.lamps.push([x,y,r]);
      S.part(()=>dots(S,'teal',[[-3,-1,.9],[8,0,.8],[-8,0,.9],[1,-1,.8]],1), true);
    },
    /* ---- The Hollow Keep ---- */
    armour(S){
      S.part(()=>S.box(-7,-2,15,3,'wood',(u,v,i)=>.72-u*.34-v*.2));
      S.part(()=>{ S.box(9,-25,1,25,'wood',.6); }); S.part(()=>{ grid(S,6,-29,['...a..','..abb.','caabb.','ccab..','caabb.','...b..'],{ a:['steel',.95], b:['steel',.5], c:['steel',.8] }); });
      for(const x of [-4,1]) S.part(()=>S.box(x,-9,4,7,'steel',(u,v,i,j)=>.86-u*.44-(j===2?.3:0)-(x>0?.12:0))); S.part(()=>{ S.box(-5,-3,5,2,'steel',(u)=>.8-u*.36); S.box(1,-3,5,2,'steel',(u)=>.66-u*.36); });
      S.part(()=>stack(S,0,-19,[5,5,5,4,4,4,4,5,5,5],'steel',(u,j,t,i)=>j===6 ? ['wood',.6-u*.2] : t+.04-(i===0?.16:0)-(j>6&&i%2===0?.12:0)));
      for(const s of [-1,1]) S.part(()=>{ blob(S,s*6,-18,2.6,2.4,'steel'); S.box(s*7-1,-16,3,7,'steel',(u,v,i,j)=>.76-u*.4-(s>0?.12:0)-(j===3?.2:0)); });
      S.part(()=>{ stack(S,0,-27,[2,3,4,4,4,4,3,2],'steel',(u,j,t)=>t+.06); }); S.part(()=>{ S.box(-3,-25,7,2,'dim',.05); dots(S,'green',[[-2,-24,.98],[1,-24,.98]],1); dots(S,'dim',[[0,-22,.2],[-2,-22,.2],[2,-22,.2]]); }, true);
      S.part(()=>dots(S,'violet',[[0,-28,.8],[1,-29,.9],[2,-30,.8],[2,-29,.7],[3,-29,.7],[4,-28,.6],[4,-27,.5],[3,-30,.8],[1,-28,.6]]));
    },
    candelabra(S){
      S.part(()=>stack(S,0,-3,[2,4,6,7],'iron')); S.part(()=>S.box(-1,-19,2,16,'iron',(u,v,i,j)=>.86-u*.44-(j%5===4?.2:0))); S.part(()=>blob(S,0,-9,2.4,2,'iron'));
      S.part(()=>{ for(let i=-8;i<=8;i++){ const y = -11-Math.round((i/8)**2*4); S.put(i,y,'iron',.86-(i+8)*.03); S.put(i,y+1,'iron',.44-(i+8)*.01); } });
      for(const [x,y] of [[-8,-16],[0,-19],[8,-16]]){ S.part(()=>S.box(x-2,y,5,1,'iron',(u)=>.9-u*.4)); S.part(()=>{ S.box(x-1,y-4,3,4,'bone',(u,v)=>.95-u*.4-v*.1); S.put(x-2,y-2,'bone',.7); }); flame(S,x,y-6,'green','white'); }
    },
    /* ---- The Restless City ---- */
    clock(S){
      S.part(()=>stack(S,0,-4,[2,3,5,6,6],'iron')); S.part(()=>S.box(-1,-17,3,13,'iron',(u,v,i,j)=>.84-u*.5-(j===5?-.1:0))); S.part(()=>S.box(-2,-11,5,2,'gold',(u,v)=>.95-u*.4-v*.2));
      S.part(()=>{ for(const s of [-1,1]) dots(S,'iron',[[s*3,-16,.7],[s*4,-17,.7],[s*2,-15,.6]]); });
      S.part(()=>blob(S,0,-22,6.6,6.6,'gold')); S.part(()=>blob(S,0,-22,5.2,5.2,'white',(nx,ny)=>['cream',.98-Math.hypot(nx,ny)*.14,2]), true);
      S.part(()=>{ dots(S,'dim',[[0,-22,.1],[0,-23,.1],[0,-24,.1],[0,-25,.1],[1,-21,.1],[2,-20,.1]]); dots(S,'wood',[[0,-26,.2],[0,-18,.2],[-4,-22,.2],[4,-22,.2]]); }, true);
      S.part(()=>{ stack(S,0,-30,[0,1,2],'gold'); }); S.lamps.push([0,-22,17]);
    },
    carousel(S){
      S.part(()=>stack(S,0,-2,[8,9,9],'red',(u,j,t,i)=>j===1 ? [i%3?'gold':'white',.92-u*.4] : t)); S.part(()=>S.box(0,-27,2,25,'gold',(u,v,i,j)=>((j+i)%4<2?.95:.6)-u*.2)); S.part(()=>blob(S,.5,-28,1.8,1.8,'red'));
      S.part(()=>grid(S,-10,-23,[
        '..c.c...............',
        '..ccbm..............',
        '.cckbmm.............',
        'ccaabbmm............',
        'caabbabmm...........',
        '.cb.cabbmm..........',
        '....caabbm......m...',
        '....caaabrrrr..mmm..',
        '....caaaarrrrsbbmmm.',
        '....caaagrrrrgabbmm.',
        '.....caaaggggaaab.m.',
        '.ccc.caaaaaaaaaabb..',
        'ca.ccaaabbbbbaaaabb.',
        'b...caab.....caabbab',
        '.....ca.......cab.ab',
        '......ca.......ca.b.',
        '......dd.......dd...'],{ a:['white',.86], b:['white',.6], c:['white',.99], k:['dim',.1], m:['sky',.72], r:['red',.72], s:['red',.46], g:['gold',.9], d:['gold',.56] }));
    },
  };
})();
