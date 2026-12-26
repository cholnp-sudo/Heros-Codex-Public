/* ============ Your hero in 16-bit ============ */
// A person made of the same lit shapes as the companions (19-companion-models). HERO.model(look, gear, pose) gives a model name that modelPixels() and sprSVG() can draw.
// look: what CHOICES offers: skin, hair (style), tint (its colour), eyes, beard, extra (a list), build, outfit, cloth, and helm (false: carried, not worn). gear: the level (0 to 3) of each piece, by its id in GEAR (26-relics). pose: idle, swing or guard. '<' at the end looks left.
// Space is 100x100 with the ground near 95, as for the companions. The drawing area is a third bigger all round (HERO.N), so a blade or a cloak can reach out.
const HERO = (()=>{
  const { TAU, sin, cos, rad, lerp, E:e0, T:t0, F:f0 } = MODKIT, { max, min, abs, hypot, PI } = Math;
  const SKIN = [[27,52,86],[27,46,79],[28,44,70],[31,38,60],[28,42,50],[25,42,40],[22,38,31],[18,30,23]];
  const TINT = [[252,16,19],[20,40,20],[19,54,31],[17,78,45],[44,74,62],[46,20,86],[220,8,62],[338,58,58],[268,42,46],[204,62,44],[168,52,38]];
  const EYES = [[96,58,34],[46,112,190],[44,132,78],[128,96,44],[96,104,118],[132,76,170]];
  const CLOTH = [[4,62,44],[212,58,44],[136,40,34],[268,36,42],[34,68,48],[184,52,34],[334,48,46],[222,14,34]];
  // What people can choose. The creator (41-hero-look) shows exactly these, in this order: [id, name], or a colour.
  const CHOICES = {
    skin:SKIN, hair:[['short','Short'],['swept','Swept'],['bob','Bob'],['long','Long'],['tail','Ponytail'],['bun','Bun'],['braid','Braid'],['curls','Curls'],['locs','Locs'],['crest','Mohawk'],['shaved','Shaved'],['scarf','Headscarf']], tint:TINT, eyes:EYES,
    beard:[['none','None'],['stubble','Stubble'],['moustache','Moustache'],['short','Short'],['full','Full']], extra:[['specs','Glasses'],['freckles','Freckles'],['scar','Scar'],['earring','Earring']],
    build:[['slim','Slim'],['medium','Medium'],['broad','Broad']], outfit:[['tunic','Tunic'],['vest','Vest'],['robe','Robe'],['dress','Dress']], cloth:CLOTH };
  const HAIR = CHOICES.hair.map(h=>h[0]), HEAD = [18,16,28];   // HEAD: where the head is on the drawing area, for a picture of it alone: x, y, size
  const rgb = ([h,s,l]) => { s /= 100; l /= 100; const a = s*min(l,1-l), k = n => (n+h/30)%12, q = n => Math.round(255*(l-a*max(-1,min(k(n)-3,9-k(n),1)))); return [q(0),q(8),q(4)]; };
  const lock = r => t => t<.4 ? r*(.8+t*.5) : max(.45, r*(1-(t-.4)/.63)), wide = r => t => r*(.75+.5*sin(t*PI*.9+.3));
  // Where the hand, the blade and the body are at each moment of a swing: when, hand x, hand y, angle (0 right, -90 up), lean, bend.
  const SWING = [[0,25,69,-98,0,0],[.2,30,49,-138,-4,1],[.34,33,42,-166,-6,2],[.42,73,39,-58,4,0],[.5,69,56,19,8,3],[.6,71,64,36,9,4],[.76,67,71,24,5,2],[1,25,69,-98,0,0]];
  const along = (K, f) => { let i = 0; while(i<K.length-2 && f>K[i+1][0]) i++; const A = K[i], B = K[i+1], t = max(0,min(1,(f-A[0])/(B[0]-A[0]))); return A.map((v,j)=>lerp(v,B[j],t)); };

  function draw(f, look, G, pose, left){
    const L = { ...look, beard:look.beard==='full' || look.beard==='short', specs:(look.extra||[]).includes('specs') };
    const P = [], eyes = [], decals = [], w = sin(f*TAU), swing = pose==='swing', K = swing ? along(SWING,f) : pose==='rest' ? [0,23.4,55,89,0,0] : [0,25,69+w*.5,-98+w*1.2,0,0], [,hx,hy,ang,lean,bend] = K, b = swing ? bend : w*.7, wind = swing ? lean*.9 : 0;
    const dx = y => lean*max(0,(86-y))/52, X = (x,y) => { x += dx(y); return left ? 100-x : x; }, dy = y => y<76 ? b-3 : y<86 ? (b-3)*(86-y)/10 : 0;   // the upper body breathes and leans, the feet stay
    const E = (x,y,z,rx,ry,rz,m,o={}) => { P.push(e0(X(x,y),y+dy(y),z,rx,ry,rz,m,left&&o.rot ? { ...o, rot:-o.rot } : o)); };
    const T = (pts,r0,r1,m,o={}) => { P.push(t0(pts.map(([x,y])=>[X(x,y),y+dy(y)]),r0,r1,m,o)); };
    const F = (pts,z,m,o={}) => { const t = o.tilt||[0,0]; P.push(f0(pts.map(([x,y])=>[X(x,y),y+dy(y)]),z,m,{ bev:3, ...o, tilt:left ? [-t[0],t[1]] : t })); };
    const mark = (on,m,test) => decals.push({ on, m, test:(x,y)=>{ if(left) x = 100-x; return test(x-dx(y),y-dy(y)); } });
    const sw = G.bramble|0, he = G.king|0, cl = G.yeti|0, ga = G.dragon|0, sh = G.golem|0, bo = G.toad|0, trim = l => l>1 ? 'y' : 'i', H = he ? 'none' : L.hair;

    /* ---- The cloak, behind everything ---- */
    if(cl){ const k = sin(f*TAU-.7)*2.2-wind, q = sin(f*TAU-1.5)*2.6-wind*1.4;
      F([[36,53],[52,50],[67,53],[73,68],[76+k*.4,82],[74+k*.5,90],[66,88.4],[58,91],[48,89],[38,92],[29+q*.6,89.6],[19+q,91],[21+q*.8,80],[28+k*.6,66]],-16,'V',{ bev:3 });
      F([[38,52],[48,51],[47,72],[43+k*.3,91],[35+k*.6,89],[27+q*.7,92],[17+q,89.4],[20+q*.8,78],[27+k*.6,64]],-12,'v',{ bev:5, tilt:[-.16,-.06], tag:'silk' }); F([[64,52],[69,56],[74,68],[78+k*.4,82],[76+k*.5,90.6],[69,89],[67,72]],-12,'v',{ bev:4, tilt:[.16,.04], tag:'silk' });
      const hem = [[17+q,89.4],[27+q*.7,92],[35+k*.6,89.4],[43+k*.3,91]]; T(hem,1.7,1.7,cl>1 ? 'y' : 'i',{ z:-8 }); T([[69,89],[76+k*.5,90.6]],1.7,1.7,cl>1 ? 'y' : 'i',{ z:-8 }); if(cl>1) for(const [x,y] of [...hem.map(([x,y])=>[x,y+2.4]),[22+q*.8,93],[31+q*.6,92.6],[39+k*.4,92.6],[71,91.6],[77+k*.5,93]]) E(x,y,-6,3,2.4,2.4,'f');
      const fold = (x,y) => { const t = (y-50)/41, u = x<54 ? (x-47)/(5+t*25) : (x-64)/(4+t*10); return u; }; mark('silk',cl>1 ? 'f' : 'z',(x,y)=>[[25.4+k*.6,72],[35+k*.4,79],[73.4+k*.4,77]].some(([a,c])=>abs(x-a)<1.1&&abs(y-c)<(cl>1?3.3:1.1) || cl>1&&abs(y-c)<1.1&&abs(x-a)<3.3)); if(cl>2) mark('silk','w',(x,y)=>[[31,62],[23,79],[29.6,87],[39,70],[70.4,66],[75,85]].some(([a,c],i)=>abs(x-a)<1.05&&abs(y-c)<1.05&&sin(f*TAU+i*1.9)>-.55)); mark('silk','u2',(x,y)=>{ const u = fold(x,y); return abs(u+.36)<.05 || abs(u+.72)<.05 || abs(u-.55)<.09; }); }

    /* ---- Legs and feet ---- */
    const step = swing ? max(0,lean)*.55 : 0, back = swing ? -max(0,-lean)*.3 : 0;
    for(const [x,fx,z] of [[45,43.4-step*.6,0],[57.4,59+step+back,2]]){ T([[x,74],[(x+fx)/2,81],[fx,89]],6.2,5.2,'t',{ z });
      if(bo){ T([[fx,85],[fx,91]],6,6.2,'n',{ z:z+4 }); E(fx+3.4,92.4,z+7,8.4,4.2,8,'n'); E(fx+8.6,92.6,z+10,4.2,3.8,6,trim(bo)); T([[fx-5.4,83.4],[fx+.2,84.6],[fx+6,83.4]],1.9,1.9,'u',{ z:z+8 }); if(bo>1) T([[fx-5.6,86.8],[fx+.2,88],[fx+6.2,86.8]],1,1,'y',{ z:z+10 }); }
      else { T([[fx,88.4],[fx,91.4]],5.4,5.8,'d',{ z:z+3 }); E(fx+3,92.8,z+6,7.6,3.6,7,'d'); } }

    /* ---- Body ---- */
    F([[38.6,68],[64.4,68],[66.6+w*.4,78],[60,79.6],[52,78.6],[44,79.8],[36.8+w*.4,78.2]],6,'a',{ bev:6, tilt:[0,.1], tag:'skirt' }); T([[37.4+w*.4,77.6],[44,79],[52,77.8],[60,78.8],[66+w*.4,77.2]],1.1,1.1,'a2',{ z:10 });
    E(51,63,4,14.6,15,11,'a',{ tag:'tunic' }); F([[47,51],[59,51],[56,61],[53.4,64],[50.6,61]],15.4,'s',{ bev:2 }); T([[46.6,50.6],[50.4,58],[53.6,64]],1.2,1.2,'q',{ z:16 }); T([[59.4,50.6],[56.6,58],[53.6,64]],1.2,1.2,'q',{ z:16 });
    T([[37,71],[51,74],[65,71]],2.5,2.5,'d',{ z:10 }); E(54,73.8,15,3,2.8,2.4,'y'); E(54,73.8,17,1.3,1.2,1,'d'); if(!cl) T([[40,53],[50,64],[62,72]],1.5,1.5,'d',{ z:14 });

    /* ---- The arm with the shield ---- */
    const sx = swing ? 73-max(0,-lean)*.4+lean*.1 : 75, sy = swing ? 67-lean*.3 : 68;
    T([[63,55.6],[70.4,60],[sx-1,sy-2]],5.6,5,'s',{ z:3 }); if(ga){ T([[70.6,61.6],[sx,sy]],5.2,5.2,'R',{ z:7 }); T([[67.2,63.4],[73.4,59]],2,2,trim(ga),{ z:12 }); if(ga>2) T([[69.8,66.4],[76,62]],1.1,1.1,'O',{ z:13 }); } E(sx,sy,10,4.6,4.4,4.6,ga ? 'm' : 'l');
    if(sh){ const cx = sx+3.6, cy = sy+1, S = (k,o=0) => [[0,-17],[7,-15],[12.4,-14.6],[12.6,-3],[9.4,8],[4,15],[0,17.6],[-4,15],[-9.4,8],[-12.6,-3],[-12.4,-14.6],[-7,-15]].map(([x,y])=>[cx+x*k+o,cy+y*k]);
      const bar = sh>1 ? 'y' : 'o'; F(S(1),18,'o',{ bev:3, tilt:[-.06,-.05] }); F(S(.76),20.5,sh>2 ? 'j' : 'S',{ bev:2, tilt:[-.02,-.04], tag:'stone' }); T([[cx,cy-12.6],[cx,cy+13]],1.4,1.4,bar,{ z:21.4 }); T([[cx-9.6,cy-2.4],[cx+9.6,cy-2.4]],1.4,1.4,bar,{ z:21.4 }); E(cx,cy-2.4,22,5,5,3.6,sh>1 ? 'y' : 'i'); E(cx,cy-2.4,25,2.7,2.7,2,sh>1 ? 'j2' : 'S'); if(sh>1) E(cx,cy-16.4,24,2.4,2.8,2,'y');
      if(sh===2) mark('stone','j',(x,y)=>[[-5,-8.6],[5.4,-8.6],[-4.6,4.4],[5,4.4]].some(([a,c])=>abs(x-cx-a)<1.05&&abs(y-cy-c)<2.1)); if(sh>2) mark('stone','j2',(x,y)=>[[-5,-8.6],[5.4,-8.6],[-4.6,4.4],[5,4.4]].some(([a,c])=>abs(x-cx-a)<1.05&&abs(y-cy-c)<3.1)); }

    /* ---- The arm with the sword ---- */
    const S0 = [39.6,56], ex = (S0[0]+hx)/2-(hy>52 ? 4.4 : 1), ey = (S0[1]+hy)/2+(hy>55 ? 1 : pose==='rest' ? 7 : 4), front = swing && f>.36 && f<.9; const zz = front ? 30 : 13; T([S0,[ex,ey],[lerp(ex,hx,.6),lerp(ey,hy,.6)]],6,5.2,'s',{ z:zz }); T([[lerp(ex,hx,.4),lerp(ey,hy,.4)],[hx,hy]],4.2,4,'l',{ z:zz-1 });
    const az = zz+5; if(ga){ T([[lerp(ex,hx,.15),lerp(ey,hy,.15)],[hx,hy]],5.6,5,'R',{ z:zz+2 }); const c = [lerp(ex,hx,.05),lerp(ey,hy,.05)], n = hypot(hx-ex,hy-ey)||1, u = [-(hy-ey)/n,(hx-ex)/n]; T([[c[0]+u[0]*5,c[1]+u[1]*5],[c[0]-u[0]*5,c[1]-u[1]*5]],2,2,trim(ga),{ z:zz+7 }); if(ga>2){ const e = [lerp(ex,hx,.5),lerp(ey,hy,.5)]; T([[e[0]+u[0]*4,e[1]+u[1]*4],[e[0]-u[0]*4,e[1]-u[1]*4]],1.1,1.1,'O',{ z:zz+7 }); } }
    E(hx,hy,az,4.8,4.6,4.8,ga ? 'm' : 'l');
    blade(hx,hy,ang,sw);
    function blade(x,y,a,l){
      const C = cos(rad(a)), D = sin(rad(a)), at = (u,v) => [x+u*C-v*D, y+u*D+v*C], z = front ? 31 : 14, n = l ? 46 : 36;
      const B = (pts,z,m,o={}) => F(pts.map(([u,v])=>at(u,v)),z,m,o);
      if(!l){ B([[4,-2.7],[n-3,-2.7],[n,0],[n-3,2.7],[4,2.7]],z,'W',{ bev:2.4, tag:'wood' }); T([at(5,-6.4),at(5,6.4)],2,2,'d',{ z:z+3 }); }
      else { for(const [u,s] of l>2 ? [] : [[14,-1],[24,1]]) B([[u-2.6,s*2.6],[u+1.4,s*6.6],[u+3,s*2.6]],z-1,'g',{ bev:1 });
        const up = cos(rad(a-90)), hi = s => ({ bev:1.3, tilt:s*(left?-up:up)<0 ? [-.26,-.24] : [.24,.2] });
        B([[3,-3.4],[n-9,-3.2],[n,0],[3,0]],z,'g',{ ...hi(-1), tag:'edge' }); B([[3,3.4],[n-9,3.2],[n,0],[3,0]],z,'g',{ ...hi(1), tag:'edge' }); T([at(6,0),at(n-8,0)],.9,.7,l>2 ? 'G' : l>1 ? 'y' : 'c',{ z:z+1.4 });
        T([at(9,-8.4),at(5,-7),at(4.4,0),at(5,7),at(9,8.4)],1.8,1.8,l>1 ? 'y' : 'i',{ z:z+3 }); E(...at(5,0),z+5,2.7,2.7,2.6,'r'); if(l>2) B([[2,-5.4],[n-8,-5.2],[n+3,0],[n-8,5.2],[2,5.4]],z-1,'Q',{ bev:.6 }); }
      T([at(-6.5,0),at(1,0)],1.9,1.9,'d',{ z:z+1 }); E(...at(-7.6,0),z+3,2.5,2.5,2.4,l ? trim(l) : 'd');
      if(l>2) for(let i=0;i<2;i++){ const q = (f+i/2)%1, p = at(20+i*18,(i%2?1:-1)*(8+q*4)); if(q<.8) star(p[0],p[1]-q*5,2.8*sin(q/.8*PI)+.5,34,'w'); } }
    function star(x,y,r,z,m){ F([[x,y-r],[x+r*.3,y-r*.3],[x+r,y],[x+r*.3,y+r*.3],[x,y+r],[x-r*.3,y+r*.3],[x-r,y],[x-r*.3,y-r*.3]],z,m,{ bev:1 }); }

    /* ---- Head ---- */
    const c = 52, y0 = 33, far = 68.6, near = 35.4;
    E(52,50,8,7,6,6,'l2');
    if(H==='scarf'){ E(50.4,29,8,20.6,20,15,'q2',{ tag:'wrap' }); T([[36,40],[42,50],[54,53.4],[66,49],[69,40]],5,4.4,'q2',{ z:18, tag:'wrap' }); T([[42,51],[36,57],[34+w,66]],5.4,2.4,'q2',{ z:20, tag:'wrap' }); T([[45,50],[38,42],[37.4,29],[43.6,20],[54,17],[64.4,20.6],[69,30],[67.6,42],[61,49.6]],4.2,3.4,'q2',{ z:30, tag:'wrap' }); mark('wrap','h3',(x,y)=>abs(((x-52)*.7+y+200)%7-3.5)<.6); }
    E(c,y0,26,17,16,7,'fc',{ tag:'face' }); E(c+2,y0+8,25.4,13,8.4,7,'fc');
    if(H!=='scarf' && !he){ E(near+.8,y0+4,21,3.6,4.6,4,'l'); E(near+1,y0+4.4,24,1.8,2.6,2,'l2'); }
    E(44.6,y0+9,30.4,3.4,2,2,'B'); E(66,y0+8.6,29.4,2.4,1.8,2,'B'); E(60.2,y0+6.6,33,1.6,1.3,2,'fn');
    if(L.beard){ T([[36.4,y0+3],[39,y0+12],[47,y0+18.6],[57,y0+19],[65.6,y0+12.6],[68,y0+3]],4,3.6,'h',{ z:24, tag:'beard' }); E(53,y0+16,25,11,7.4,8,'h',{ tag:'beard' }); T([[50.4,y0+10.8],[55,y0+8.6],[58.6,y0+9.6],[62.4,y0+8.4],[66,y0+10.4]],2,1.8,'h',{ z:33 }); T([[55,y0+12.4],[58.4,y0+13],[61.6,y0+12.2]],1,1,'M',{ z:36 }); }
    
    hair(H);
    if(he) helm(he);
    function hair(k){
      if(k==='none'){ if(L.hair==='long') curtain(1); if(L.hair==='tail') tail(4); if(L.hair==='braid') braid(); if(L.hair==='curls'){ for(const [x,y,r] of [[36,42,5.4],[34,48,5],[69,42,4.4],[39,50,4.4]]) E(x,y,16,r,r,r,'h'); } if(L.hair==='swept' || L.hair==='short') T([[38,30],[35.6,38],[37.6,45]],4,2,'h',{ z:22 }); if(L.hair==='scarf'){ T([[36,40],[42,50],[54,53.4],[66,49],[69,40]],5,4.4,'q2',{ z:18 }); T([[42,51],[36,57],[34+w,66]],5.4,2.4,'q2',{ z:20 }); } return; }
      if(k==='scarf') return;
      if(k==='shaved'){ mark('face','h2',(x,y)=>y<21.6-abs(x-55)*.12+max(0,(44-x))*1.1); return; }
      if(k==='curls'){ for(const [x,y,r,z] of [[36,38,6,12],[33.6,29,6.6,12],[36,19.6,7,13],[43,12.6,7.2,13],[52,9.8,7.4,13],[61,12.4,7,13],[68,19.4,6.6,13],[71,28,5.6,12],[70.4,36,4.6,10],[40.6,22.4,6.6,21],[48,17.4,6.8,22],[56.4,17,6.6,22],[64,21,5.8,21],[38,30.6,5,21],[52,13,8,17]]) E(x,y+w*.2,z,r,r,r,'h',{ tag:'curl' }); mark('curl','h3',(x,y)=>((x*1.3+y*.8+200)%9)<2&&((y-x*.4+200)%7)<3); return; }
      // the cap, then the fringe
      E(49.4,27,9,20,18.4,15,'h',{ tag:'cap' });
      if(k==='short'){ for(const [p,r,z] of [[[[56,13],[63,16],[69.6,27]],5,25],[[[54,12],[57,20],[62.6,28.4]],5,28],[[[52,12],[50,20],[53,29]],5.2,29],[[[50,12],[43,19],[44.4,29.4]],5.2,28],[[[48,13],[37,20],[37.6,33]],5.4,26],[[[44,14],[33,20],[31,34]],5,16],[[[40,16],[31,17],[25.4,24]],4.6,14],[[[42,13],[34,10],[28.6,13]],4.4,14],[[[48,12],[43,6],[37,5]],4.4,15],[[[54,12],[54,6],[50,2.4]],4.2,15],[[[34,32],[31.6,38],[34,45]],4.6,12]]) T(p.map(([x,y])=>[x+(y<14&&y<x*.2?w*.3:0),y]),0,0,'h',{ z, r:lock(r) }); }
      if(k==='swept'){ for(const [p,r,z] of [[[[42,14],[57,10.6],[70,17],[70.6,28]],6,27],[[[42,15],[55,16],[64,22],[67,29]],5.6,29],[[[41,16],[50,20],[56,27]],5,29],[[[40,17],[36,26],[37,36]],5,25],[[[40,14],[33,21],[31.6,35]],5.4,15],[[[34,30],[32,40],[35,47]],4.6,12]]) T(p,0,0,'h',{ z, r:lock(r) });  }
      if(k==='long' || k==='tail' || k==='braid'){ T([[55,12],[45,16],[38,24],[36.6,34]],5.4,2.4,'h',{ z:26 }); T([[55,12],[63,15],[69,23],[69.6,33]],5,2.2,'h',{ z:26 }); T([[54,13],[49,19],[42,24.6]],4.6,1.4,'h',{ z:28 }); T([[56,13],[61,19],[66.6,24]],4.4,1.4,'h',{ z:28 }); T([[46,14],[42,18],[39,24]],1.4,.8,'h3',{ z:33 }); }
      if(k==='long') curtain(0); if(k==='tail') tail(0); if(k==='braid') braid();
    }
    function curtain(low){ const q = sin(f*TAU-.8)*1.1-wind*.5; T([[44,24],[33,34],[30+q*.3,50],[29+q,64],[33+q*1.4,71]],0,0,'h',{ z:2, r:t=>t<.75 ? 6.4+t*3.4 : max(.8,9*(1-(t-.75)/.27)) }); T([[38,28],[34.4,40],[35.4,53],[33+q,63]],0,0,'h',{ z:20, r:t=>4+sin(t*PI)*1.4-t*2.2 }); T([[67,26],[70.4,38],[70,50],[72+q*.6,58]],0,0,'h',{ z:2, r:t=>4.6+sin(t*PI)*1.6-t*2.6 }); T([[33.4,34],[31.6,48],[31+q,60]],1,.7,'h3',{ z:28 }); }
    function tail(d){ const q = sin(f*TAU-.9)*2.4-wind*.8; if(d) return void T([[39,46],[31,50],[26+q*.4,58],[25+q,68]],0,0,'h',{ z:10, r:t=>t<.5 ? 4.4+t*4 : max(.6,6.4*(1-(t-.5)/.52)) }); T([[37,20+d*2],[27,17+d*2],[20+q*.3,27+d],[20+q*.7,40],[14+q*1.4,51]],0,0,'h',{ z:6, r:t=>t<.55 ? 4+t*6 : max(.6,7.4*(1-(t-.55)/.47)) }); T([[27,19+d*2],[22+q*.4,30],[21+q*.8,41]],1.1,.7,'h3',{ z:14 }); T([[35,15.6+d*2],[32,20.4+d*2],[33.4,25+d*2]],2.2,2.2,'a',{ z:13 }); }
    function braid(){ const q = sin(f*TAU-.8)*.9-wind*.4; for(let i=0;i<6;i++) E(36.4-(i<3?i*1.2:2.4-(i-3)*.5)+q*i*.2,41+i*5.2,25-i*.4,5-i*.42,3.9-i*.2,4.4,'h',{ rot:i%2?-24:24 }); E(33.6+q,71,24,2.4,2,2.2,'a'); T([[33.6+q,72],[33.4+q*1.3,78]],2.2,.6,'h',{ z:22 }); }
    function helm(l){
      const p = sin(f*TAU-.6)*1.6-wind*.6, C = trim(l);
      [[19,29,3.6],[15.6,19,4.2],[18,9.4,4.6],[25.4,2.4,4.6],[35,-.6,4.2]].forEach(([x,y,r],i)=>{ const q = p*(1-i*.17); T([[50,15],[lerp(50,x,.55)+i*.6,y*.5+3-i*.9],[x+q,y+q*.4]],0,0,i%2 ? 'P2' : 'P',{ z:6+i, r:lock(r) }); });
      if(l>2) for(const s of [-1,1]) for(let i=0;i<3;i++){ const x0 = s<0 ? 36.4 : 68.6, a = [[-9,-29],[-15.6,-21],[-18.4,-11.4]][i], k = s<0 ? 1 : -.86; T([[x0+(s<0?1.6:-1.6),32-i*.8],[x0+a[0]*k*.72,29.4+a[1]*.34],[x0+a[0]*k,31+a[1]]],0,0,i%2 ? 'y3' : 'y2',{ z:(s<0?30:14)+i*2.2, r:t=>t<.55 ? 3.5+t*1.1 : max(.45,4.1*(1-(t-.55)/.47)) }); }
      E(52,24.4,22,19,13.4,15,l>1 ? 'Y' : 'Y1',{ tag:'bowl' });
      F([[34.6,27],[40.2,27.6],[41.2,38],[43.6,45],[44,49.4],[39,46.6],[35.4,39.6]],34,'Y',{ bev:2.2, tilt:[-.14,-.05] }); F([[69.6,27],[66.4,27.6],[66.8,37],[65.6,44],[64.4,48.4],[68.4,45.4],[70.4,38]],33,'Y',{ bev:2, tilt:[.2,.02] });
      const top = [[32.6,12.4],[42.4,13.6],[53,5.4],[63.4,13.6],[71.4,12.4]], at = [[36,4.2],[44,4.4],[53,4.8],[62,4.4],[68.4,3.8]];
      top.forEach(([x,y],i)=>{ const [c0,h] = at[i]; F([[c0-h,27.6],[x-.9,y],[x+.9,y],[c0+h,27.6]],i===2 ? 39 : 38,C,{ bev:1.6, tilt:[-.1,-.1] }); }); T([[33.6,28.4],[42,27],[53,26.4],[63,27],[70.6,28.4]],2.5,2.4,C,{ z:39 });
      if(l>1) for(const [x,y] of top) E(x,y,42,1.9,1.9,1.8,'r'); E(53,21.6,42,2.5,2.9,1.8,l>1 ? 'r' : 'P2'); if(l>1) for(const x of [43,63]) E(x,24.6,42,1.4,1.4,1.2,'b');
    }
    /* ---- The collar of the cloak ---- */
    if(cl){ for(const [x,y,r,z] of [[34.4,57,4.6,18],[38,53.6,5,17],[44,54.8,4.8,19],[50,57.4,4.6,20],[56.6,57.2,4.6,20],[62.6,54.8,4.8,18],[67.6,56,4.6,14]]) E(x,y,z,r,r*.92,r,'f',{ tag:'fur' }); mark('fur','f2',(x,y)=>((x*1.7+y+200)%5)<1.2&&((y*1.3+x*.3)%4)<2); E(53.4,60.4,24,2.8,3,2,cl>1 ? 'b' : 'P2'); }
    /* ---- Lights of a masterwork ---- */
    if(ga>2) for(let i=0;i<3;i++){ const q = (f+i/3)%1; E(hx-4+i*4+sin(i*3+q*5),hy-3-q*13,30,1.2*(1-q)+.5,1.2*(1-q)+.6,1,'O'); }
    if(bo>2) for(const [x,y,k] of [[33,88,.1],[72,90,.55],[51,93,.8]]){ const q = (f+k)%1; if(q<.7) E(x+sin(q*6)*2,y-q*7,26,1.4,1.4,1.2,'J'); }
    if(cl>2) for(const [x,y,k] of [[17,66,.2],[23,60,.65],[80,74,.9]]){ const q = (f+k)%1; if(q<.6) star(x-q*3,y+q*8,2.4*sin(q/.6*PI)+.4,-2,'w'); }

    /* ---- Eyes, pixel by pixel ---- */
    const ink = [30,16,22], iris = EYES[L.eyes%EYES.length], light = iris.map(v=>Math.round(v+(255-v)*.45)), hc = (L.hair==='shaved' || L.hair==='scarf') && !L.beard ? [20,30,16] : TINT[L.tint], brow = rgb([hc[0],min(60,hc[1]),max(12,min(56,hc[2]*.72))]), sk = SKIN[L.skin%SKIN.length], col = { k:ink, w:[255,255,255], b:iris, c:light, h:brow, M:rgb([sk[0]-14,46,max(15,sk[2]*.42)]), r:[214,84,78] };
    const rev = r => r.map(q=>[...q].reverse().join('')), put = (x,y,px,lid) => eyes.push({ x:X(x,y), y:y+dy(y), col, px:left ? rev(px) : px, lid:left ? rev(lid) : lid });
    const fierce = swing && f>.2 && f<.75, V = 2, up = fierce ? ['h....','.hhh.'] : ['.hhh.','.....'], uf = fierce ? ['...h','.hh.'] : ['.hh.','....'];
    const N = [['.kkkk','.kwbk','.kbbk','..cc.'],['kkkkk','wwkwk','wwkbk','.wcc.'],['.kkkk','wkwkk','wkkbk','wkbck','..cc.']][V], O = [['kkk.','wbk.','bbk.','cc..'],['kkkk','wkwk','wkbk','.cc.'],['kkk.','kwk.','kbk.','kck.','.c..']][V], shut = (n,r,k) => Array.from({ length:r }, (_,i)=>i===r-2 ? k : '.'.repeat(k.length));
    put(50,y0+2, [...up,...N], [...up,...shut(0,N.length,'.kkkk')]); put(64.4,y0+2, [...uf,...O], [...uf,...shut(0,O.length,'kkk.')]);
    const m = fierce ? ['.MMM','MrrM','.MM.'] : L.beard ? ['MMM'] : ['M...M','.MMM.']; put(fierce ? 58.4 : 57.8, y0+(L.beard ? 12.6 : 11.6), m, m);
    if(L.specs) for(const [x,px] of [[50.4,['.ggggg','g....g','g....g','g....g','.gggg.']],[64.6,['gggg.','g...g','g...g','g...g','.ggg.']]]) eyes.push({ x:X(x,y0+4), y:y0+4.4+dy(y0), col:{ g:[58,44,58] }, px:left ? rev(px) : px, lid:left ? rev(px) : px });
    return { parts:P, eyes, decals, glow:Object.assign({ fc:.56, J:.95, O:.95, w:.9 }, sw>2 ? { G:.98, g:.66, Q:.7 } : { G:.6 }, sh>1 ? { j:sh>2 ? .62 : .8, j2:.98 } : {}) };
  }
  const mats = L => () => { const s = SKIN[L.skin%SKIN.length], h = TINT[L.tint%TINT.length], a = CLOTH[L.cloth%CLOTH.length], c2 = CLOTH[(L.cloth+3)%CLOTH.length]; return {
    l:s, fc:s, fn:[s[0]-3,s[1]+4,s[2]*.9], l2:[s[0]-6,s[1]+2,s[2]*.84], B:[s[0]-14,min(80,s[1]+18),s[2]*.93], M:[s[0]-12,48,max(14,s[2]*.42)], a2:[a[0],a[1],a[2]*.62], h, h2:[s[0]-4,s[1]*.7,s[2]*.72], h3:[h[0]+4,h[1],min(92,h[2]*1.3+5)], a, q:[44,62,62], q2:h, s:[40,30,82], t:[226,16,30], d:[22,44,27],
    W:[32,48,52], n:[20,48,29], u:[34,40,58], i:[222,12,58], y:[42,82,54], y2:[48,60,86], y3:[40,66,60], Y:[36,78,46], Y1:[30,56,34], g:[158,58,40], c:[150,50,70], G:[130,80,92], Q:[158,70,46], x:[100,38,32], r:[354,72,46], p2:[8,86,72], P:[274,50,44], P2:[278,58,64], b:[206,80,58],
    v:[248,38,52], V:[238,46,24], z:[246,46,74], u2:[248,40,42], f:[214,34,90], f2:[222,30,76], R:[8,72,40], D:[4,70,28], m:[210,42,70], o:[14,56,50], S:[246,6,42], j:[166,62,44], j2:[160,76,80], J:[86,90,72], O:[34,96,62], k:[250,14,14], w:[48,60,95] }; };
  const names = {}, key = (L, G, pose) => 'hero_'+[L.skin,L.hair,L.tint,L.eyes,L.cloth,L.beard||'none',(L.extra||[]).join('+'),L.build||'medium',L.outfit||'tunic',['bramble','king','yeti','dragon','golem','toad'].map(k=>G[k]|0).join(''),pose].join('_');
  // The name of a model for this look and gear. Each one is made once.
  function model(L, G={}, pose='idle'){ if(L.helm===false) G = { ...G, king:0 }; const k = key(L, G, pose); if(!names[k]){ names[k] = 1; const left = pose.endsWith('<'), p = left ? pose.slice(0,-1) : pose, col = mats(L)(); MODELS[k] = { f:f=>({ ...draw(f, L, G, p, left), mats:mats(L) }), ms:p==='swing' ? 1050 : 2800, n:64, fit:4/3 }; SPR[k] = { pal:{ a:col.a } }; } return k; }
  return { model, CHOICES, HEAD, SKIN, TINT, EYES, CLOTH, HAIR, rgb, N:64 };
})();
