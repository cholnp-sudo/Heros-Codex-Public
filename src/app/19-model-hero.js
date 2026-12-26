/* ============ Your hero in 16-bit ============ */
// A person made of the same lit shapes as the companions (19-companion-models). HERO.model(look, gear, pose) gives a model name that modelPixels() and sprSVG() can draw.
// look: what CHOICES offers: skin, hair (style), tint (its colour), eyes, beard, extra (a list), build, outfit, cloth, and helm (false: carried, not worn). gear: the level (0 to 3) of each piece, by its id in GEAR (26-relics). pose: idle, swing, rest or guard. '<' at the end looks left.
// Space is 100x100 with the ground near 95, as for the companions. The drawing area is a third bigger all round (HERO.N), so a blade or a cloak can reach out.
// The head is drawn in whole pixels of that area (0 to 64) and only moves by whole pixels, so its outline and its face are the same in every pose. A new hair style is one function in HAIRS.
const HERO = (()=>{
  const { TAU, sin, cos, rad, lerp, E:e0, T:t0, F:f0 } = MODKIT, { max, min, abs, hypot, sqrt, PI } = Math;
  const SKIN = [[27,52,86],[27,46,79],[28,44,70],[31,38,60],[28,42,50],[25,42,40],[22,38,31],[18,30,23]];
  const TINT = [[252,16,19],[20,40,20],[19,54,31],[17,78,45],[44,74,62],[46,20,86],[220,8,62],[338,58,58],[268,42,46],[204,62,44],[168,52,38]];
  const EYES = [[96,58,34],[46,112,190],[44,132,78],[128,96,44],[96,104,118],[132,76,170]];
  const CLOTH = [[4,62,44],[212,58,44],[136,40,34],[268,36,42],[34,68,48],[184,52,34],[334,48,46],[222,14,34]];
  // What people can choose. The creator (41-hero-look) shows exactly these, in this order: [id, name], or a colour.
  const CHOICES = {
    skin:SKIN, hair:[['short','Short'],['swept','Swept'],['bob','Bob'],['long','Long'],['tail','Ponytail'],['bun','Bun'],['braid','Braid'],['curls','Curls'],['locs','Locs'],['crest','Mohawk'],['shaved','Shaved'],['scarf','Headscarf']], tint:TINT, eyes:EYES,
    beard:[['none','None'],['stubble','Stubble'],['moustache','Moustache'],['short','Short'],['full','Full']], extra:[['specs','Glasses'],['freckles','Freckles'],['scar','Scar'],['earring','Earring']],
    build:[['slim','Slim'],['medium','Medium'],['broad','Broad']], outfit:[['tunic','Tunic'],['vest','Vest'],['robe','Robe'],['dress','Dress']], cloth:CLOTH };
  const HAIR = CHOICES.hair.map(h=>h[0]), HEAD = [19,8,28], HEADHELM = [17,4,32];   // HEAD: the square every head with its hair fits in, for a picture of it alone: x, y, size. HEADHELM: the same with the helm on.
  const N = 64, U = 400/3/N, OX = 50-200/3, OY = 96-128, CX = 33, CY = 22, AY = CY*U+OY;   // N: pixels across. U: one pixel in the units of the space. The middle of the skull is at pixel CX, CY.
  const rgb = ([h,s,l]) => { s /= 100; l /= 100; const a = s*min(l,1-l), k = n => (n+h/30)%12, q = n => Math.round(255*(l-a*max(-1,min(k(n)-3,9-k(n),1)))); return [q(0),q(8),q(4)]; };

  // Where the hand, the blade and the body are at each moment of a swing: when, hand x, hand y, angle (0 right, -90 up), lean, bend.
  const SWING = [[0,26.6,58,-98,0,0],[.2,28,33,-138,-4,1],[.34,32,25,-166,-6,2],[.42,72,24,-58,4,0],[.5,69,43,19,8,3],[.6,70,54,36,9,4],[.76,65,61,24,5,2],[1,26.6,58,-98,0,0]];
  const along = (K, f) => { let i = 0; while(i<K.length-2 && f>K[i+1][0]) i++; const A = K[i], B = K[i+1], t = max(0,min(1,(f-A[0])/(B[0]-A[0]))); return A.map((v,j)=>lerp(v,B[j],t)); };

  function draw(f, look, G, pose, left){
    const L = { ...look, beard:look.beard==='full' || look.beard==='short', specs:(look.extra||[]).includes('specs') };
    const P = [], eyes = [], decals = [], w = sin(f*TAU), swing = pose==='swing', K = swing ? along(SWING,f) : pose==='rest' ? [0,25,60,89,0,0] : [0,26.6,58+w*.5,-98+w*1.2,0,0], [,hx,hy,ang,lean,bend] = K, b = swing ? bend : w*.7, wind = swing ? lean*.9 : 0;
    const dx = y => lean*max(0,86-y)/56, X = (x,y) => { x += dx(y); return left ? 100-x : x; }, dy = y => y<70 ? b : y<82 ? b*(82-y)/12 : 0;   // the upper body breathes and leans, the feet stay
    const E = (x,y,z,rx,ry,rz,m,o={}) => { P.push(e0(X(x,y),y+dy(y),z,rx,ry,rz,m,left&&o.rot ? { ...o, rot:-o.rot } : o)); };
    const T = (pts,r0,r1,m,o={}) => { P.push(t0(pts.map(([x,y])=>[X(x,y),y+dy(y)]),r0,r1,m,o)); };
    const F = (pts,z,m,o={}) => { const t = o.tilt||[0,0]; P.push(f0(pts.map(([x,y])=>[X(x,y),y+dy(y)]),z,m,{ bev:3, ...o, tilt:left ? [-t[0],t[1]] : t })); };
    const mark = (on,m,test) => decals.push({ on, m, test:(x,y)=>{ if(left) x = 100-x; return test(x-dx(y),y-dy(y)); } });
    const sw = G.bramble|0, he = G.king|0, cl = G.yeti|0, ga = G.dragon|0, sh = G.golem|0, bo = G.toad|0, trim = l => l>1 ? 'y' : 'i';

    /* ---- The cloak, behind everything ---- */
    if(cl){ const k = sin(f*TAU-.7)*2.2-wind, q = sin(f*TAU-1.5)*2.6-wind*1.4;
      F([[37,38],[51,35],[66,38],[71,56],[73.4+k*.4,74],[72+k*.5,87.4],[65,85.6],[57,88.4],[48,86],[38,89.4],[29+q*.6,87],[19.6+q,88.6],[21.6+q*.8,74],[28.4+k*.6,54]],-16,'V',{ bev:3 });
      F([[39,37],[48,36],[46,62],[42.6+k*.3,88.4],[35+k*.6,86.4],[27+q*.7,89.4],[17.6+q,86.8],[20.6+q*.8,71],[28+k*.6,51]],-12,'v',{ bev:5, tilt:[-.16,-.06], tag:'silk' }); F([[62,37],[67,40],[71.8,56],[75.4+k*.4,73],[73.8+k*.5,87.8],[67,86],[65,62]],-12,'v',{ bev:4, tilt:[.16,.04], tag:'silk' });
      const hem = [[17.6+q,86.8],[27+q*.7,89.4],[35+k*.6,86.8],[42.6+k*.3,88.4]]; T(hem,1.7,1.7,cl>1 ? 'y' : 'i',{ z:-8 }); T([[67,86.4],[73.8+k*.5,88]],1.7,1.7,cl>1 ? 'y' : 'i',{ z:-8 }); if(cl>1) for(const [x,y] of [...hem.map(([x,y])=>[x,y+2.4]),[22+q*.8,90.4],[31+q*.6,90.4],[39+k*.4,90],[69,89],[74.6+k*.5,90.4]]) E(x,y,-6,3,2.4,2.4,'f');
      const fold = (x,y) => { const t = (y-36)/52, u = x<54 ? (x-47)/(5+t*25) : (x-63)/(4+t*10); return u; }; mark('silk',cl>1 ? 'f' : 'z',(x,y)=>[[25.4+k*.6,66],[35+k*.4,75],[72+k*.4,72]].some(([a,c])=>abs(x-a)<1.1&&abs(y-c)<(cl>1?3.3:1.1) || cl>1&&abs(y-c)<1.1&&abs(x-a)<3.3)); if(cl>2) mark('silk','w',(x,y)=>[[31,54],[23,74],[29.6,82],[39,64],[69.6,60],[74,80]].some(([a,c],i)=>abs(x-a)<1.05&&abs(y-c)<1.05&&sin(f*TAU+i*1.9)>-.55)); mark('silk','u2',(x,y)=>{ const u = fold(x,y); return abs(u+.36)<.05 || abs(u+.72)<.05 || abs(u-.55)<.09; }); }

    /* ---- Legs and feet ---- */
    const step = swing ? max(0,lean)*.7 : 0, back = swing ? -max(0,-lean)*.3 : 0;
    for(const [x,fx,z] of [[45.4,42.8-step*.7,0],[56.8,59.6+step+back,2]]){ T([[x,66],[(x+fx)/2+.6,77],[fx,88]],5.7,4.4,'t',{ z });
      if(bo){ T([[fx,81],[fx,90.6]],5.4,5.6,'n',{ z:z+4 }); E(fx+3,92.2,z+7,7.8,4,8,'n'); E(fx+7.8,92.6,z+10,4,3.6,6,trim(bo)); T([[fx-5,79.6],[fx+.2,80.8],[fx+5.6,79.6]],1.8,1.8,'u',{ z:z+8 }); if(bo>1) T([[fx-5.2,83.4],[fx+.2,84.6],[fx+5.8,83.4]],1,1,'y',{ z:z+10 }); }
      else { T([[fx,83],[fx,91]],4.8,5.2,'d',{ z:z+3 }); T([[fx-4.6,82.2],[fx,83.2],[fx+4.8,82.2]],1.5,1.5,'d2',{ z:z+7 }); E(fx+2.8,92.8,z+6,7,3.4,7,'d'); } }

    /* ---- Body ---- */
    F([[42.4,57],[60.4,57],[63.6+w*.3,68.4],[58.6,70.6],[51.4,69],[44.4,70.8],[38.8+w*.3,68.6]],6,'a',{ bev:6, tilt:[0,.1], tag:'skirt' }); T([[39.4+w*.3,68.2],[44.4,70],[51.4,68.2],[58.6,69.8],[63.2+w*.3,67.8]],1.1,1.1,'a2',{ z:10 });
    E(51.2,47,4,12.6,14.2,10,'a',{ tag:'tunic' }); F([[47.4,33.6],[58,33.6],[55.6,42],[53.4,45.6],[50.8,42]],14.4,'s',{ bev:2 }); T([[46.6,34.6],[50.2,41.4],[53.4,46]],1.1,1.1,'q',{ z:15 }); T([[58.6,34.6],[56.2,41.4],[53.4,46]],1.1,1.1,'q',{ z:15 });
    T([[41.6,57],[51,59.8],[61,57]],2.3,2.3,'d',{ z:10 }); E(53.4,59.4,14,2.8,2.6,2.4,'y'); E(53.4,59.4,16,1.2,1.1,1,'d'); if(!cl) T([[42,37],[51,48],[60.6,56]],1.3,1.3,'d',{ z:13 });

    // An arm bends in the elbow: both halves keep their length. side: which way the elbow points.
    const bendAt = (a, c, len, side) => { const x = c[0]-a[0], y = c[1]-a[1], d = hypot(x,y)||1, h = sqrt(max(0,len*len-d*d/4)); return [(a[0]+c[0])/2-y/d*h*side, (a[1]+c[1])/2+x/d*h*side]; };
    // Shoulder in the colour of the tunic, a linen sleeve rolled up at the elbow, a bare forearm.
    const arm = (s, e, h, z) => { E(s[0],s[1],z+3,5.4,5,5.4,'a'); T([s,[lerp(s[0],e[0],.5),lerp(s[1],e[1],.5)],e],4.4,3.9,'s',{ z }); T([e,[lerp(e[0],h[0],.5),lerp(e[1],h[1],.5)],h],3.2,2.9,'l',{ z:z+1 }); const n = hypot(h[0]-e[0],h[1]-e[1])||1, u = [-(h[1]-e[1])/n,(h[0]-e[0])/n], c = [lerp(e[0],h[0],.12),lerp(e[1],h[1],.12)]; T([[c[0]+u[0]*2.8,c[1]+u[1]*2.8],[c[0]-u[0]*2.8,c[1]-u[1]*2.8]],1.7,1.7,'s',{ z:z+3 });
      if(ga){ T([[lerp(e[0],h[0],.2),lerp(e[1],h[1],.2)],h],4.4,4.2,'R',{ z:z+3 }); T([[c[0]+u[0]*4.2,c[1]+u[1]*4.2],[c[0]-u[0]*4.2,c[1]-u[1]*4.2]],1.8,1.8,trim(ga),{ z:z+7 }); if(ga>2){ const q = [lerp(e[0],h[0],.6),lerp(e[1],h[1],.6)]; T([[q[0]+u[0]*3.4,q[1]+u[1]*3.4],[q[0]-u[0]*3.4,q[1]-u[1]*3.4]],1,1,'O',{ z:z+7 }); } }
      E(h[0],h[1],z+7,4,3.8,4,ga ? 'm' : 'l'); };

    /* ---- The arm with the shield ---- */
    const S1 = [62.8+min(0,lean)*.2,39.4], hip = !sh && !swing && pose!=='guard', sx = hip ? 64.6 : swing ? 71-max(0,-lean)*.4+lean*.1 : 72, sy = hip ? 57.6 : swing ? 57-lean*.3 : 59;
    arm(S1, bendAt(S1,[sx,sy],hip ? 11.8 : 11.6,hip ? -1 : -1), [sx,sy], 3);
    if(sh){ const cx = sx+4, cy = sy+1, S = (k,o=0) => [[0,-17],[7,-15],[12.4,-14.6],[12.6,-3],[9.4,8],[4,15],[0,17.6],[-4,15],[-9.4,8],[-12.6,-3],[-12.4,-14.6],[-7,-15]].map(([x,y])=>[cx+x*k+o,cy+y*k]);
      const bar = sh>1 ? 'y' : 'o'; F(S(1),18,'o',{ bev:3, tilt:[-.06,-.05] }); F(S(.76),20.5,sh>2 ? 'j' : 'S',{ bev:2, tilt:[-.02,-.04], tag:'stone' }); T([[cx,cy-12.6],[cx,cy+13]],1.4,1.4,bar,{ z:21.4 }); T([[cx-9.6,cy-2.4],[cx+9.6,cy-2.4]],1.4,1.4,bar,{ z:21.4 }); E(cx,cy-2.4,22,5,5,3.6,sh>1 ? 'y' : 'i'); E(cx,cy-2.4,25,2.7,2.7,2,sh>1 ? 'j2' : 'S'); if(sh>1) E(cx,cy-16.4,24,2.4,2.8,2,'y');
      if(sh===2) mark('stone','j',(x,y)=>[[-5,-8.6],[5.4,-8.6],[-4.6,4.4],[5,4.4]].some(([a,c])=>abs(x-cx-a)<1.05&&abs(y-cy-c)<2.1)); if(sh>2) mark('stone','j2',(x,y)=>[[-5,-8.6],[5.4,-8.6],[-4.6,4.4],[5,4.4]].some(([a,c])=>abs(x-cx-a)<1.05&&abs(y-cy-c)<3.1)); }

    /* ---- The arm with the sword ---- */
    const S0 = [39.8+max(0,lean)*.8,39.4], front = swing && f>.36 && f<.9, zz = front ? 30 : 12; arm(S0, bendAt(S0,[hx,hy],12.6,1), [hx,hy], zz);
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
    // It is drawn in its own pixels: (0,0) is the middle of the skull, x grows to where the hero looks, y down, and radii are pixels too. It only moves by whole pixels, so it is the same crisp head in every frame.
    // An arm or a blade that crosses the face is lifted in front of all hair, so it hides the eyes and the mouth too.
    for(const p of P) if(p.z>=28){ p.z += 28; p.top += 28; }
    const ix = Math.round(dx(24)/U), iy = Math.round((swing ? b : b-.5)/U), ax = 100/2+U+ix*U, ay = AY+iy*U, hX = x => left ? 100-ax-x*U : ax+x*U;
    const hE = (x,y,z,rx,ry,rz,m,o={}) => { P.push(e0(hX(x),ay+y*U,z,rx*U,ry*U,rz*U,m,left&&o.rot ? { ...o, rot:-o.rot } : o)); };
    const hT = (pts,r0,r1,m,o={}) => { const r = o.r; P.push(t0(pts.map(([x,y])=>[hX(x),ay+y*U]),r0*U,r1*U,m,r ? { ...o, r:t=>r(t)*U } : o)); };
    const hF = (pts,z,m,o={}) => { const t = o.tilt||[0,0]; P.push(f0(pts.map(([x,y])=>[hX(x),ay+y*U]),z,m,{ ...o, bev:(o.bev||1.4)*U, tilt:left ? [-t[0],t[1]] : t })); };
    const hM = (on,m,test) => decals.push({ on, m, test:(x,y)=>test((left ? 100-x-ax : x-ax)/U,(y-ay)/U) });
    // paint: a pattern on a part, pixel by pixel, lit like the part itself. x0, y0: its first pixel. key: the colour of each letter.
    const paint = (on, x0, y0, rows, key) => Object.keys(key).forEach(c=>hM(on, key[c], (x,y)=>{ const r = rows[Math.floor(y)-y0]; return !!r && r[Math.floor(x)-x0]===c; }));
    const sway = k => sin(f*TAU-k)*.5-wind*.22;
    // The skull under every hair: a face that is flat like the fairy's, so its light is even.
    hF([[-2,5],[3,5],[3.2,9],[4.4,11.6],[-3.2,11.6],[-2.2,9]],1,'n1',{ tilt:[-.06,-.1], bev:1 });
    hE(.4,-.8,20,7.3,7.1,.75,'l',{ tag:'face' }); hE(.5,1.3,20.6,6.9,6.6,.75,'l',{ tag:'face' });
    // One small function for each style. cap() is the hair round the skull, whose edge is one smooth arc: locks stay inside it, unless one should stand out.
    const HAIRS = {
      short(){ cap(); ears(); shine(); strand([[-2.4,-6.1],[1.8,-6.5],[5.4,-4.4],[6.7,-.8],[7,2]],2.1,29); strand([[-2.4,-6.1],[-5.2,-4.7],[-6.6,-1.6],[-6.9,1.8]],2,30); strand([[-2.6,-5.9],[.6,-5.1],[3,-3.6],[4.2,-1.2]],2,32); strand([[-2.8,-5.8],[-3.4,-4.2],[-2.4,-2]],1.7,33); },
      swept(){ cap(8.5,8,-1.1); ears(); shine(); strand([[3.8,-6],[6,-4.2],[6.9,-.8],[7,1.6]],1.8,28); strand([[4.2,-5.2],[1.4,-5.1],[-2.6,-4.2],[-5.4,-1.4]],1.6,32); strand([[3.4,-6.4],[.2,-6.9],[-4,-5.8],[-6.6,-2.6],[-7,1.6]],2.1,31); },
      // To the jaw, curving in, with a straight fringe.
      bob(){ cap(9,8.5,-.6); hE(.5,4,-6,6.4,5.2,3,'hd'); shine(); hT([[-1,-6.6],[-5.6,-4.8],[-7.1,-.6],[-7.4,3.2],[-6.5,6]],2.2,2.7,'h',{ z:27, tag:'hair' }); hT([[1.6,-6.6],[6,-4.8],[7.7,-.6],[8,3.2],[7.2,5.8]],2.1,2.6,'h',{ z:26, tag:'hair' });
        hF([[-6.2,-4.4],[-3.4,-7],[.4,-7.8],[4.2,-7],[7,-4.4],[6.6,-2],[2,-2.2],[-2,-2.2],[-5.8,-2]],31,'h',{ bev:1.6, tilt:[0,-.1], tag:'fringe' }); hM('fringe','hd',(x,y)=>y>-5.4&&(x>-3&&x<-2 || x>1&&x<2 || x>4&&x<5&&y>-4.4)); },
      long(){ cap(8.7,8.6,-.4); hT([[0,-2],[-.4,6],[-.2,10]],7,6.4,'hd',{ z:-6 }); shine();
        strand([[1,-7],[-4,-6],[-6.9,-1.4],[-7.2,4],[-7+sway(.6),9],[-6+sway(1),13.4]],2.5,29); strand([[.6,-7],[4.6,-6],[7.1,-1.4],[7.4,4],[7.2+sway(.6),8.6],[6.4+sway(1),12.4]],2.3,28); },
      tail(){ cap(); ears(); shine(); tail(-5,-2.8);
        strand([[2,-6.4],[-2.6,-6.3],[-6,-4],[-7.6,-1.4]],2.1,30); strand([[1.6,-6.4],[5.2,-5],[6.9,-1.8],[7.1,1.8],[6.8,3.6]],1.9,29); strand([[1.8,-5.6],[-1.6,-5.1],[-5,-2.8]],1.4,31); },
      // Drawn up from all sides into a knot.
      bun(){ hE(-1.4,-10.5,3,4.1,3,3.4,'h',{ tag:'bun' }); hM('bun','hd',(x,y)=>{ const d = hypot((x+1)*.9,y+10.2); return d>1.7&&d<2.5&&x-y*.6>4.2; }); hM('bun','h3',(x,y)=>hypot(x+3,y+11.7)<1.1); up(); hT([[-3.2,-8.5],[-1.4,-8.8],[.5,-8.6]],.75,.75,'a',{ z:36 }); },
      braid(){ cap(); ears(); shine(); hT([[-5.8,1],[-4.9,5.6],[-5.2,9.4]],1.9,1.8,'hd',{ z:-6 }); strand([[2.2,-6.6],[-2.4,-6.2],[-5.8,-4],[-7.3,-.6],[-7.5,3.6]],2.2,30); strand([[1.8,-6.6],[5.2,-5],[6.9,-1.8],[7.1,1.6]],1.9,29); plait(-7.3,4.4); },
      curls(){ cap(8.4,8,-.9); curls([[.35,-7.8,3],[-3.3,-7.3,2.4],[4,-7.3,2.4],[-6.2,-5.5,2.4],[6.9,-5.5,2.4],[-8.3,-2.7,2.4],[9,-2.7,2.3],[-8.9,.7,2.2],[9.4,.7,2.1],[-8,4,2],[8.5,3.9,1.9]],[[.3,-4.9,2.1],[-3.6,-4.3,2.1],[4.2,-4.3,2.1],[-6.4,-1.7,1.7],[7,-1.7,1.6]]); },
      locs(){ hE(0,-1,8,8.6,8.2,6.6,'hd',{ tag:'hair' }); hE(.3,4.4,-6,6.8,6,3,'hd'); hF([[-6,-3],[-4.6,-6.6],[.4,-7.6],[5,-6.4],[6.8,-2.8],[5,-3.6],[3,-4.4],[1,-3.6],[-1.4,-3.2],[-3.6,-2.8]],24,'hd',{ bev:.4 });
        locs([[[-1.6,-7.6],[-5.8,-5.8],[-8.5,-1.6],[-9,4],[-8.6+sway(.8)*.6,8.4]],[[-1,-7],[-4.6,-5],[-6.6,-1],[-6.8,4],[-6.5+sway(.6)*.6,10]],[[1.2,-7.8],[6,-5.8],[8.8,-1.6],[9.3,4],[8.9+sway(.8)*.6,8]],[[1,-7],[4.8,-5],[7,-1],[7.2,4],[7+sway(.6)*.6,9.6]],[[2,-7.6],[-1.8,-6.4],[-4.4,-3.6]],[[2.4,-7.2],[.6,-5.8],[-1.8,-3.4]],[[2.6,-7.2],[1.8,-5.4],[.8,-3.8]]]); },
      // Shaved at the sides, with a narrow crest in the middle.
      crest(){ ears(); hM('face','h2',(x,y)=>y<-4.2-abs(x-.4)*.06+max(0,abs(x-.4)-5.4)*2.4); [[-2.8,-9.8],[3.6,-9.8],[-2.4,-11.5],[3.1,-11.5],[-.9,-12.4],[1.7,-12.4],[.4,-12.9]].forEach(([x,y],i)=>strand([[x*.6+.2,-5.8],[x*.85,y*.76],[x,y]],i<6 ? 1.5 : 1.7,20+i*1.6)); strand([[-.6,-8],[.3,-6.6],[.9,-5.2],[.7,-3.8]],1.5,34); },
      shaved(){ ears(); hM('face','h2',(x,y)=>y<-4.6-abs(x-.4)*.06+max(0,abs(x-.4)-5.4)*2.4); },
      scarf(){ hE(0,-1.1,8,8.6,8,6.6,'K',{ tag:'cloth' }); hE(.2,-5.5,20,7,3.1,3,'K',{ tag:'cloth' }); hM('cloth','K2',(x,y)=>{ const i = Math.floor(x+40), j = Math.floor(y+40); return j%3===2&&(i+(j%2)*2)%4===0; }); knot(-8.6,2.4); hT([[-7.8,.4],[-6.8,-2.4],[-3.6,-4.3],[.4,-4.7],[4.4,-4.3],[7.4,-2.4],[8.2,.2]],1.1,1.1,'K3',{ z:30, tag:'rim' }); ears(); }
    };
    // strand: a round one that falls and ends in a point. shine: one band of light over all of them.
    function strand(pts, r, z){ hT(pts,0,0,'h',{ z, tag:'hair', r:t=>t<.6 ? r*(.84+t*.3) : max(.4, r*1.02*(1-((t-.6)/.44)**2)) }); }
    function cap(rx=8.5, ry=7.9, y=-1.1){ hE(0,y,8,rx,ry,6.6,'h',{ tag:'hair' }); }
    function ears(){ hE(-7.6,2,20,1.3,1.9,.6,'l'); hE(-7.3,2.2,22.2,.6,.9,.2,'l2'); hE(8,2,19,.9,1.7,.5,'ls'); }
    function shine(){ hM('hair','h3',(x,y)=>{ const d = hypot(x*.96+.4,y); return d>5.9&&d<7.1&&y<-3.6&&x<3.4&&x>-6; }); }
    function up(){ cap(); ears(); shine(); strand([[-1.4,-7.2],[-4.6,-5.8],[-6.6,-2.8],[-7,.6]],2,30); strand([[-1.4,-7.2],[3.6,-6.5],[6.7,-3.4],[7.1,.2]],2,29); }   // combed back from all sides
    // A tail tied at x, y with a band. A plait hangs over the shoulder, and a knot has two ends of cloth.
    function tail(x, y){ hT([[x,y+1.6],[x-3.2,y+.6],[x-5+sway(.4)*.4,y+3.6],[x-5.2+sway(.7)*.8,y+8],[x-5.8+sway(1.1)*1.2,y+13]],0,0,'h',{ z:4, tag:'tail', r:t=>t<.6 ? 1.3+t*2.6 : max(.5,2.9*(1-((t-.6)/.42)**1.6)) }); hT([[x-3.4,y-.8],[x-3.5,y+.8],[x-2.8,y+2.6]],1.05,1.05,'a',{ z:14 }); }
    function plait(x, y){ const q = sway(.4)*.5; for(let i=0;i<5;i++) hE(x+(i%2 ? .95 : -.95)+q*i*.2,y+i*1.8,33-i*1.1,2.1,1.5,1.5,'h',{ rot:i%2 ? -30 : 30, tag:'plait' }); hM('plait','h3',(a,c)=>{ const i = Math.round((c-y+.5)/1.8); return i>=0&&i<5&&hypot(a-x-(i%2 ? .5 : -1.4),c-y-i*1.8+.6)<.6; }); hT([[x-1.2+q,y+9],[x+1.2+q,y+9]],.8,.8,'K',{ z:35 }); strand([[x+q,y+9.2],[x+q,y+10.4],[x-.2+q*1.3,y+12]],1.6,26); }
    // Curls: one row round the outside and one along the forehead, each a small ball with its own light and its own dark edge.
    function curls(A, B){ A.forEach(([x,y,r],i)=>hE(x,y,20+(i>>1)*.8,r,r,r,'h',{ tag:'curl' })); B.forEach(([x,y,r])=>hE(x,y,28,r,r,r,'h',{ tag:'curl' })); const at = (x,y) => { let m = null, d = 9; for(const c of B.concat(A)){ const q = hypot(x-c[0],y-c[1])/c[2]; if(q<1){ m = c; d = q; break; } } return m&&[x-m[0],y-m[1],d]; };
      hM('curl','hd',(x,y)=>{ const c = at(x,y); return c&&c[2]>.62&&c[0]+c[1]>.6; }); hM('curl','h3',(x,y)=>{ const c = at(x,y); return c&&hypot(c[0]+.8,c[1]+.8)<.75; }); }
    function locs(C){ C.forEach((p,i)=>hT(p,1.25,1.1,'h',{ z:24+(i%2)*4, tag:'loc' })); hM('loc','hd',(x,y)=>(y+abs(x)*.4+40)%2.6<.8); for(const [i,k] of [[1,.62],[2,.7]]){ const p = C[i], a = p[3], b = p[4]; hE(lerp(a[0],b[0],k),lerp(a[1],b[1],k),34,1.5,.85,1,'y'); } }
    function knot(x, y){ hT([[x,y],[x-1.6,y+3.4],[x-2.6+sway(.6),y+8]],1.3,1.5,'K',{ z:2, tag:'cloth' }); hT([[x+.8,y],[x+.8,y+4],[x+.4+sway(.9),y+9.6]],1.3,1.5,'K3',{ z:0 }); hE(x-.3,y,16,1.7,1.7,1.6,'K'); }
    if(he){ under(L.hair); helm(he); } else (HAIRS[L.hair] || HAIRS.short)();
    // Under a helm: the same hair, without what stands above the head.
    function under(k){ if(k==='bun') up(); else if(k==='crest') HAIRS.shaved(); else (HAIRS[k] || HAIRS.short)(); }
    // The helm of the forge, its golden face plate pushed up so the face is free: the opening in the shape of a T, small holes to breathe, a crown with a plume behind it, and wings on a masterwork.
    function helm(l){
      const C = trim(l), p = sin(f*TAU-.6)*.5-wind*.2;
      [[-8.4,-10,1.6],[-8.4,-12.4,1.8],[-5.8,-14.4,1.8],[-2,-15.1,1.7]].forEach(([x,y,r],i)=>{ const q = p*(1-i*.2); hT([[.4,-8.4],[lerp(.4,x,.5)+i*.5,y*.66-2.9],[x+q,y+q*.5]],0,0,i%2 ? 'P2' : 'P',{ z:4+i, r:t=>t<.55 ? r*(.6+t*.75) : max(.4,r*1.02*(1-((t-.55)/.48)**2)) }); });
      if(l>2) for(const e of [-1,1]) [[12.8,-14.6],[14.6,-10.8],[14.2,-6.8]].forEach(([x,y],i)=>hT([[.5+e*8,-3.4+i*1.1],[.5+e*(x-3.2),y*.45-1.7+i*.8],[.5+e*x,y]],0,0,i%2 ? 'y3' : 'y2',{ z:(e<0 ? 24 : 12)+i*2, r:t=>t<.5 ? 1.5+t*.6 : max(.35,1.85*(1-((t-.5)/.53)**1.6)) }));
      hF([[-8.2,-10],[9,-10],[9.7,-5.6],[9.4,-3.4],[4.6,-2.2],[.5,-.8],[-3.8,-2.2],[-8.6,-3.4],[-8.9,-5.6]],41,'hp',{ bev:1.1, tilt:[-.08,-.12], tag:'plate' });
      hF([[-6.4,-8.6],[7.4,-8.6],[7.4,-6],[6,-5],[2,-5],[2,-2],[-1,-2],[-1,-5],[-5,-5],[-6.4,-6]],43.4,'hk',{ bev:.3, tilt:[0,.6] });
      paint('plate',-6,-5,['yyyyy...yyyyy','.k.k.....k.k.'],{ k:'k2', y:'hq' }); for(const e of [-1,1]) hE(.5+e*8.4,-2.6,43,1.3,1.5,1,'y');
      hF([[-8.4,-9.1],[-8.8,-13.3],[-6.3,-11.3],[-4.5,-14.1],[-2.1,-11.6],[.4,-15.3],[2.9,-11.6],[5.3,-14.1],[7.1,-11.3],[9.4,-13.3],[9,-9.1],[5.1,-8.3],[.4,-8],[-4.3,-8.3]],45,C,{ bev:1.1, tilt:[-.08,-.08], tag:'crown' });
      hT([[-8.4,-8.9],[-4.1,-8.3],[.4,-8.1],[4.9,-8.3],[9,-8.9]],.8,.8,C,{ z:47 }); for(const [x,y] of [[-8.8,-13.4],[-4.5,-14.2],[.4,-15.4],[5.3,-14.2],[9.4,-13.4]]) hE(x,y,49,.95,.95,.9,l>1 ? 'r' : C);
      hE(.4,-10.4,49,1.9,2,.8,'y'); hE(.4,-10.4,51,1.2,1.3,.8,l>1 ? 'r' : 'P2'); if(l>1) for(const x of [-4.1,4.9]) hE(x,-10,50,.95,.95,.8,'b');
    }
    /* ---- The face: shade, brows, beard, extras, in this order ---- */
    const beard = look.beard||'none', has = x => (look.extra||[]).includes(x), fierce = swing && f>.2 && f<.75;
    hM('face','B',(x,y)=>y>=4&&y<5&&(x>=-5&&x<-3 || x>=4&&x<6)); hM('face','ls',(x,y)=>y>6.6&&y<9 || hypot((x-.1)/7.2,(y-.2)/8)>.9&&x+y*.6>2.4);
    for(const [x,y,w] of fierce ? (q=>[[-5,q-1,2],[-3,q,2],[4,q-1,2],[2,q,2]])(has('specs') ? -2 : -1) : [[-4,-2,3],[2,-2,3]]) hF([[x,y],[x+w,y],[x+w,y+1],[x,y+1]],21.6,'hb',{ bev:.1 });
    if(has('freckles')) paint('face',-6,3,['.f.........f.','..f.......f..','.f.f.....f.f.'],{ f:'fr' });
    if(beard==='stubble') paint('face',-7,2,['s.............s','ss...........ss','ss...sssss...ss','sss.ss...ss.sss','ssssss...ssssss','.sssssssssssss.'],{ s:'st' });
    if(beard==='moustache') paint('face',-4,4,['.hhhhhhh.','hh.....hh'],{ h:'bd' }); if(beard==='short') paint('face',-4,4,['.hhhhhhh.','hhh...hhh',fierce ? 'hhhhhhhhh' : 'hhh...hhh'],{ h:'bd' });
    if(beard==='short') hF([[-7.3,.4],[-7.2,3.6],[-5.6,6.8],[-3,8.7],[.5,9.3],[4,8.7],[6.6,6.8],[8.2,3.6],[8.3,.4],[6.6,.6],[6.1,3.4],[4.6,5.4],[2.4,6.5],[-1.4,6.5],[-3.6,5.4],[-5.1,3.4],[-5.6,.6]],23,'bd',{ bev:.8, tilt:[.14,.1], tag:'beard' }); if(beard==='short') hM('beard','bh',(x,y)=>(Math.floor(x+40)*2+Math.floor(y+40)*3)%7===0&&x<5);
    if(beard==='full'){ hF([[-7.4,.4],[-7.4,4],[-6.4,7.4],[-3.8,9.8],[.5,10.6],[4.8,9.8],[7.4,7.4],[8.4,4],[8.4,.4],[6.8,.6],[6.4,3.4],[5.2,4.9],[-4.2,4.9],[-5.4,3.4],[-5.8,.6]],22,'bd',{ bev:1.2, tilt:[.1,.06], tag:'beard' });
      for(const [x,r] of [[-4,1.9],[4.9,1.9],[-1.9,2.1],[2.9,2.1],[.5,2.2]]) hT([[.5+x*1.1,6.6],[.4+x*.9,9],[.5+x*.45,12.6-abs(x-.5)*.35]],0,0,'bd',{ z:25-abs(x-.5)*.3, tag:'beard', r:t=>t<.5 ? r : max(.5,r*(1-((t-.5)/.56)**2)) });
      hE(-1.7,4.9,30,2.6,1.05,.4,'bd',{ rot:-12 }); hE(2.7,4.9,30,2.6,1.05,.4,'bd',{ rot:12 }); }
    if(has('scar')){ hF([[-3,-3],[-2,-3],[-2,-1],[-3,-1]],22.2,'sc',{ bev:.1 }); paint('face',-5,3,['c..','.c.','.c.','..c'],{ c:'sc' }); }
    if(has('specs')) paint('face',-6,-1,['.ffff...ffff.','fg...f.f...gf','fg...fff...gf','fg...f.f...gf','fg...f.f...gf','.ffff...ffff.'],{ f:'gl', g:'gg' });
    if(has('earring')) hE(-7.9,4.7,38,.95,1,.9,'y');
    /* ---- The collar of the cloak ---- */
    if(cl){ for(const [x,y,r,z] of [[36,40.4,4.2,18],[40,37.4,4.6,17],[45.6,38.6,4.4,19],[51.4,41.2,4.2,20],[57.4,40.4,4.2,20],[62.4,38,4.4,18],[66.2,40,4,14]]) E(x,y,z,r,r*.92,r,'f',{ tag:'fur' }); mark('fur','f2',(x,y)=>((x*1.7+y+200)%5)<1.2&&((y*1.3+x*.3)%4)<2); E(54,44,24,2.6,2.8,2,cl>1 ? 'b' : 'P2'); }
    /* ---- Lights of a masterwork ---- */
    if(ga>2) for(let i=0;i<3;i++){ const q = (f+i/3)%1; E(hx-4+i*4+sin(i*3+q*5),hy-3-q*13,30,1.2*(1-q)+.5,1.2*(1-q)+.6,1,'O'); }
    if(bo>2) for(const [x,y,t] of [[33,88,.1],[72,90,.55],[51,93,.8]]){ const q = (f+t)%1; if(q<.7) E(x+sin(q*6)*2,y-q*7,26,1.4,1.4,1.2,'J'); }
    if(cl>2) for(const [x,y,t] of [[17,60,.2],[23,54,.65],[79,68,.9]]){ const q = (f+t)%1; if(q<.6) star(x-q*3,y+q*8,2.4*sin(q/.6*PI)+.4,-2,'w'); }

    /* ---- Eyes, nose and mouth, pixel by pixel ---- */
    const ink = [34,18,24], iris = EYES[L.eyes%EYES.length], warm = iris[0]>iris[2], light = iris.map((v,i)=>Math.round(v+((warm ? [255,196,128][i] : 255)-v)*(warm ? .3 : .45)));   // the light in a brown eye is brown too, not grey
    const dot = (x,y,px,lid,col) => { const n = px[0].length, c0 = left ? N-(CX+ix+x+n) : CX+ix+x, flip = r => left ? r.map(q=>[...q].reverse().join('')) : r; eyes.push({ x:(c0+n/2)*U+OX, y:(CY+iy+y+px.length/2)*U+OY, z:42, col, px:flip(px), lid:flip(lid) }); };
    const ec = { k:ink, w:[255,255,255], b:iris, c:light }, open = fierce ? ['...','kkk','kwb','.bb'] : ['kkk','kwb','kbb','.cb'], shut = ['...','...','kkk','...'];
    dot(-4,0,open,shut,ec); dot(2,0,open,shut,ec);
    // The mouth is as wide on both sides of the nose, whichever way the hero looks. A beard shows the lower lip too, so it can be seen in any colour of hair.
    const sk = SKIN[L.skin%SKIN.length], tone = (h,k,l) => rgb([sk[0]+h,min(85,sk[1]*k),sk[2]*l]), mc = { M:tone(-10,.95,.5), m:tone(-8,1,.66), n:tone(-3,1,.88), L:tone(-10,1,.82) };
    const mouth = fierce ? ['.....','MMMMM'] : beard==='full' || beard==='short' ? ['.....','.MMM.','.LLL.'] : beard==='moustache' ? ['.....','.MMM.'] : ['m...m','.MMM.'];
    dot(0,3,['n'],['n'],mc); dot(-2,4,mouth,mouth,mc);
    return { parts:P, eyes, decals, glow:Object.assign({ J:.95, O:.95, w:.9 }, sw>2 ? { G:.98, g:.66, Q:.7 } : { G:.6 }, sh>1 ? { j:sh>2 ? .62 : .8, j2:.98 } : {}) };
  }
  // The colours of the head: skin (l and its shades), cheek, hair and brows, the holes in the helm. SHY: skin keeps its own warmth in the shade instead of turning red (modelTone).
  const blend = (p, q, t) => { const [r,g,b] = rgb(p).map((v,i)=>(v+(rgb(q)[i]-v)*t)/255), hi = max(r,g,b), lo = min(r,g,b), l = (hi+lo)/2, d = hi-lo, k = d ? d/(1-abs(2*l-1)) : 0, u = !d ? 0 : hi===r ? ((g-b)/d+6)%6 : hi===g ? (b-r)/d+2 : (r-g)/d+4; return [u*60,k*100,l*100]; };   // two colours mixed
  const SHY = .3, headMats = (L, s, h) => ({ bd:[h[0]-3,h[1],h[2]*(h[2]<30 ? .55 : .88)], bh:[h[0],h[1],h[2]*1.02], st:[...blend(s,[h[0]-10,h[1]*.6,h[2]*.5],s[2]<35 ? .6 : .44),SHY], fr:[s[0]-6,s[1],s[2]*(s[2]>55 ? .66 : .46),SHY], sc:s[2]>55 ? [s[0]-15,s[1]*.9,s[2]*.63,SHY] : [s[0]-14,s[1]*.7,min(70,s[2]*1.6+8),SHY], gg:[...blend(s,[200,40,92],.5),SHY], gl:s[2]>55 ? [216,24,42] : [210,14,72], l:[...s,SHY], ls:[s[0]-3,s[1]*1.02,s[2]*.85,SHY], l2:[s[0]+1,s[1]*.95,s[2]*.76,SHY], n1:[s[0],s[1]*.95,s[2]*.82,SHY], B:s[2]>55 ? [s[0]-8,min(78,s[1]+10),s[2]*.96,SHY] : [s[0]-5,s[1]+3,s[2]*.97,SHY], h2:[s[0]-4,s[1]*.7,s[2]*.72,SHY], h3:[h[0]+6,h[1],min(94,h[2]*1.24+11)], hd:[h[0]-5,h[1],h[2]*.74],
    hb:L.hair==='shaved'||L.hair==='scarf' ? [20,30,16] : h[2]>80 ? [26,16,52] : [h[0]-4,min(64,h[1]),max(13,min(52,h[2]*.7))], k2:[30,60,16], hp:[41,76,50], hq:[47,84,70], hk:[26,60,7], ...(c=>({ K:c, K2:[c[0]+8,c[1]*.8,min(90,c[2]*1.7+14)], K3:[c[0]-4,c[1],c[2]*.8] }))(CLOTH[[5,0,3,5,1,6,5,0][L.cloth%CLOTH.length]]) });
  const mats = L => () => { const s = SKIN[L.skin%SKIN.length], h = TINT[L.tint%TINT.length], a = CLOTH[L.cloth%CLOTH.length], c2 = CLOTH[(L.cloth+3)%CLOTH.length]; return {
    a2:[a[0],a[1],a[2]*.62], h, a, q:[44,62,62], s:[38,28,78], t:[226,16,30], d:[22,44,27], d2:[24,44,36],
    W:[32,48,52], n:[20,48,29], u:[34,40,58], i:[222,12,58], y:[42,82,54], y2:[48,60,86], y3:[40,66,60], Y:[36,78,46], g:[158,58,40], c:[150,50,70], G:[130,80,92], Q:[158,70,46], r:[354,72,46], P:[274,50,44], P2:[278,58,64], b:[206,80,58],
    v:[248,38,52], V:[238,46,24], z:[246,46,74], u2:[248,40,42], f:[214,34,90], f2:[222,30,76], R:[8,72,40], m:[210,42,70], o:[14,56,50], S:[246,6,42], j:[166,62,44], j2:[160,76,80], J:[86,90,72], O:[34,96,62], k:[250,14,14], w:[48,60,95], ...headMats(L, s, h) }; };
  const names = {}, key = (L, G, pose) => 'hero_'+[L.skin,L.hair,L.tint,L.eyes,L.cloth,L.beard||'none',(L.extra||[]).join('+'),L.build||'medium',L.outfit||'tunic',['bramble','king','yeti','dragon','golem','toad'].map(k=>G[k]|0).join(''),pose].join('_');
  // The name of a model for this look and gear. Each one is made once.
  function model(L, G={}, pose='idle'){ if(L.helm===false) G = { ...G, king:0 }; const k = key(L, G, pose); if(!names[k]){ names[k] = 1; const left = pose.endsWith('<'), p = left ? pose.slice(0,-1) : pose, col = mats(L)(); MODELS[k] = { f:f=>({ ...draw(f, L, G, p, left), mats:mats(L) }), ms:p==='swing' ? 1050 : 2800, n:64, fit:4/3 }; SPR[k] = { pal:{ a:col.a } }; } return k; }
  return { model, CHOICES, HEAD, HEADHELM, SKIN, TINT, EYES, CLOTH, HAIR, rgb, N:64 };
})();
