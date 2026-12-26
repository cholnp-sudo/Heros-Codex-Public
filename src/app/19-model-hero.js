/* ============ Your hero in 16-bit ============ */
// A person made of the same lit shapes as the companions (19-companion-models). HERO.model(look, gear, pose) gives a model name that modelPixels() and sprSVG() can draw.
// look: what CHOICES offers: skin, hair (style), tint (its colour), eyes, beard, extra (a list), build, outfit, cloth, and helm (false: carried, not worn). gear: the level (0 to 3) of each piece, by its id in GEAR (26-relics). pose: idle, swing, rest or guard. '<' at the end looks left.
// Space is 100x100 with the ground near 95, as for the companions. The drawing area is a third bigger all round (HERO.N), so a blade or a cloak can reach out.
// The head is drawn in whole pixels of that area (0 to 64) and only moves by whole pixels, so its outline and its face are the same in every pose. A new hair style is one function in HAIRS.
const HERO = (()=>{
  const { TAU, sin, cos, rad, lerp, E:e0, T:t0, F:f0 } = MODKIT, { max, min, abs, hypot, sqrt, round, floor, PI } = Math, U = 100*4/3/64;   // U: one pixel
  const SKIN = [[27,52,86],[27,46,79],[28,44,70],[31,38,60],[28,42,50],[25,42,40],[22,38,31],[18,30,23]];
  const TINT = [[252,16,19],[20,40,20],[19,54,31],[17,78,45],[44,74,62],[46,20,86],[220,8,62],[338,58,58],[268,42,46],[204,62,44],[168,52,38]];
  const EYES = [[96,58,34],[46,112,190],[44,132,78],[128,96,44],[96,104,118],[132,76,170]];
  const CLOTH = [[4,62,44],[212,58,44],[136,40,34],[268,36,42],[34,68,48],[184,52,34],[334,48,46],[222,14,34]];
  // What people can choose. The creator (41-hero-look) shows exactly these, in this order: [id, name], or a colour.
  const CHOICES = {
    skin:SKIN, hair:[['short','Short'],['swept','Swept'],['bob','Bob'],['long','Long'],['tail','Ponytail'],['bun','Bun'],['braid','Braid'],['curls','Curls'],['locs','Locs'],['crest','Mohawk'],['shaved','Shaved'],['scarf','Headscarf']], tint:TINT, eyes:EYES,
    beard:[['none','None'],['stubble','Stubble'],['moustache','Moustache'],['short','Short'],['full','Full']], extra:[['specs','Glasses'],['freckles','Freckles'],['scar','Scar'],['earring','Earring']],
    build:[['slim','Slim'],['medium','Medium'],['broad','Broad']], outfit:[['tunic','Tunic'],['vest','Vest'],['robe','Robe'],['dress','Dress']], cloth:CLOTH };
  const HAIR = CHOICES.hair.map(h=>h[0]), HEAD = [20,11,23];   // HEAD: the square the head with its hair fits in, for a picture of it alone: x, y, size
  const rgb = ([h,s,l]) => { s /= 100; l /= 100; const a = s*min(l,1-l), k = n => (n+h/30)%12, q = n => Math.round(255*(l-a*max(-1,min(k(n)-3,9-k(n),1)))); return [q(0),q(8),q(4)]; };
  // How thick a lock is along its way: full in the middle, a point at the end.
  const lock = r => t => t<.45 ? r*(.82+t*.4) : max(.16, r*sqrt(max(0,1-((t-.45)/.57)**1.7)));

  /* ---- Hair: one skull, one function for each style ---- */
  // k draws in pixels: k.E a lump, k.T a lock through points, k.F a flat shape, k.paint a map of pixels on a part. The skull is round (33,22), the face goes from x 28 to 40 and from y 18 to 30.
  // on: with a helm only what hangs below it is drawn. k.sway(delay, much): how far a loose end swings.
  const HAIRS = {
    short(k, on){
      if(on){ k.cap(); k.F([[27,24.6],[25.4,21],[26,17.6],[29,15.6],[31.6,16],[30,19],[28.6,21]],22,'h',{ tilt:[-.06,-.08] }); k.F([[28.4,20.8],[29,17.4],[31.6,15.4],[34.6,15.4],[33.4,18],[31,21.4],[30.4,19.8]],26,'h',{ tilt:[-.1,-.12] }); k.F([[33,20],[32.4,17.6],[34,15.2],[37.6,15.8],[37.6,18.4],[35.6,21.2],[35,19.4]],25,'h',{ tilt:[0,-.04] }); k.F([[37,19.6],[36.6,16],[39,16.6],[41,19.4],[41,22.4],[40,24.4],[39.4,20.8],[38.6,21]],24,'h',{ tilt:[.12,.02] }); }
      k.T([[26.4,23],[26.6,26],[28,28.4]],lock(1.8),8); },
    swept(k, on){
      if(on){ k.cap(); k.F([[27.2,25],[25.4,21.4],[25.8,17.8],[28,15.8],[30.6,16.2],[28.8,19],[28.4,22]],22,'h',{ tilt:[-.06,-.08] }); k.F([[29.4,19.6],[31,17],[36,17.4],[39.4,20.4],[37.4,20],[36.4,21.4],[33.6,19.4],[31.4,19]],25,'h',{ tilt:[.1,.06] }); k.F([[28.6,18],[30,14.8],[34,13.8],[38,15],[40.8,18],[41.2,21.6],[40.2,24],[39,20.6],[36,18],[32.4,17]],27,'h',{ tilt:[-.06,-.1], bev:1.4 }); }
      k.T([[26.4,23],[26.6,26],[28,28.4]],lock(1.8),8); },
    long(k, on){ const q = k.sway(.8,.5);
      if(on) k.cap();
      k.T([[33,20],[32.8,29],[32+q*.6,37]],t=>7.4-t*2.4,-10,'hd');
      k.T(on ? [[33.4,16.4],[28.8,17.2],[26.7,22.4],[26.4,30],[27+q,37.6]] : [[26.6,24],[26.4,30],[27+q,37.6]],on ? t=>t<.7 ? 2.3+t*.7 : max(.2,2.8*(1-(t-.7)/.32)) : lock(2.6),24); k.T(on ? [[34,16.4],[38.4,17.4],[40,22],[40.2,28],[41+q,33.4]] : [[40,24],[40.2,28],[41+q,33.4]],on ? t=>t<.7 ? 2.1+t*.5 : max(.2,2.4*(1-(t-.7)/.32)) : lock(2),16); },
    tail(k, on){ const q = k.sway(.9,1), y = on ? 0 : 7;
      if(on){ k.cap(); k.T([[34.8,16.4],[30,17],[27.8,20.8]],lock(2.2),24); k.T([[34.2,16.4],[38.2,17.4],[39.8,22]],lock(2),24); }
      k.T([[27,17.6+y],[23.6,17+y],[21.6,20.6+y],[22+q*.5,26+y*.6],[20.4+q,31+y*.3]],t=>t<.5 ? 1.4+t*2.6 : max(.2,2.7*(1-(t-.5)/.52)),0); k.T([[26,16+y],[25.2,17.6+y],[25.6,19.6+y]],1,9,'a'); },
    curls(k, on){
      if(on){ k.E(33,21.4,4,9.4,8.8,5,'h',{ tag:'curl' }); for(const [x,y,r] of [[28.6,18.6,2.3],[32,17.2,2.4],[36,17.4,2.4],[39.2,19.6,2]]) k.E(x,y,24,r,r,1.2,'h',{ tag:'curl' }); }
      for(const [x,y,r] of [[25.8,25.4,2],[27.2,27.8,1.8],[40.8,25.4,1.6]]) k.E(x,y,on ? 12 : 8,r,r,1.4,'h',{ tag:'curl' }); },
    shaved(k, on){ if(on) k.mark('skull','st',(x,y)=>y<19.6 || x<29&&y<23); },
  };
  const NEAR = { bob:'long', bun:'tail', braid:'tail', locs:'long', crest:'short', scarf:'short' };   // not drawn yet: the nearest one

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
    // Everything from here is in pixels. The head follows the shoulders by whole ones.
    const ox = round(dx(20)/U)*U-50/3, oy = round((swing ? bend : w>.3 ? U : 0)/U)*U-32, hX = x => left ? 100-x*U-ox : x*U+ox, hY = y => y*U+oy, at = p => [hX(p[0]),hY(p[1])];
    const k = { E:(x,y,z,rx,ry,rz,m='h',o={}) => { P.push(e0(hX(x),hY(y),z,rx*U,ry*U,rz*U,m,left&&o.rot ? { ...o, rot:-o.rot } : o)); },
      T:(pts,r,z,m='h',o={}) => { P.push(t0(pts.map(at),0,0,m,{ ...o, z, r:typeof r==='function' ? t=>r(t)*U : ()=>r*U })); },
      F:(pts,z,m='h',o={}) => { const t = o.tilt||[0,0]; P.push(f0(pts.map(at),z,m,{ ...o, bev:(o.bev||1)*U, tilt:left ? [-t[0],t[1]] : t })); },
      mark:(on,m,test) => { decals.push({ on, m, test:(x,y)=>test((left ? 100-x-ox : x-ox)/U,(y-oy)/U) }); },
      paint:(on,x0,y0,rows,as={}) => { const d = { on, m:'', test:(x,y)=>{ const r = rows[floor((y-oy)/U-y0)], c = r && r[floor((left ? 100-x-ox : x-ox)/U-x0)]; if(!c || c==='.') return false; d.m = as[c]||c; return true; } }; decals.push(d); },
      cap:(o={}) => k.E(33,21.8,2,8.4,8.1,5.2,'h',{ tag:'cap', ...o }), sway:(late,much) => (sin(f*TAU-late)*1.1-wind*.5)*much };
    const H = HAIRS[L.hair] ? L.hair : NEAR[L.hair], bald = H==='shaved';
    k.F([[31,27],[36,27],[36.2,31],[37.4,33.6],[29.8,33.6],[30.8,31]],1,'n1',{ tilt:[-.06,-.1] });
    if(bald && !he) k.E(33.4,22.4,6,7.6,7.6,3.4,'fc',{ tag:'skull' });
    k.F([[28,18],[30,16],[38,16],[40,18],[40,25],[39.3,27.2],[37.8,28.8],[35.8,30],[33,30],[30.6,29],[28.8,27.4],[28,25.4]],22,'fc',{ tag:'face', tilt:[-.1,-.15] });
    if(!he && (bald || H==='tail' || H==='swept')){ k.E(27.6,24.4,20,1.3,1.8,1.4,'l'); }
    HAIRS[H](k, !he);
    if(L.beard){ k.T([[28.6,24],[29.6,27.6],[34,30],[38.4,27.6],[39.6,24]],t=>1.5+sin(t*PI)*.6,24,'h',{ tag:'beard' }); k.T([[31.4,27],[34,26],[36.8,27]],.9,30,'h'); }
    k.mark('face','B',(x,y)=>y>=25&&y<26&&(x>=29&&x<31||x>=38&&x<39)); k.mark('face','fn',(x,y)=>y>=25&&y<26&&x>=35&&x<36);
    if(he) helm(he);
    function helm(l){
      const p = k.sway(.6,.6), C = trim(l);
      k.T([[35,13.4],[33,9.4],[28.6,8.2],[25+p,10]],lock(2.1),6,'P'); k.E(33,20.6,20,9,8,4.6,'Y',{ tag:'bowl' });
      k.F([[24.6,18.6],[29.6,20],[30.2,23.6],[31.8,26],[32.6,30.4],[29.4,29.4],[26.2,26.4]],33,'Y',{ bev:1, tilt:[-.14,-.05], tag:'plate' }); k.F([[41.6,18.6],[39,20],[38.6,23.6],[37,26],[36.2,30.4],[38.8,29.4],[41,26.4]],32,'Y',{ bev:1, tilt:[.2,.02], tag:'plate' });
      const top = [[24.4,12],[28.6,11],[33.4,9],[38.2,11],[42,12]], base = [25.6,29.2,33.4,37.6,41]; top.forEach(([x,y],i)=>k.F([[base[i]-2.2,19],[x-.4,y],[x+.4,y],[base[i]+2.2,19]],i===2 ? 37 : 36,C,{ bev:.8, tilt:[-.1,-.1] })); k.T([[24.8,18.6],[29,19.4],[33.6,19.8],[38,19.4],[41.4,18.6]],1.1,37,C);
      if(l>1) for(const [x,y] of top) k.E(x,y,40,.9,.9,.9,'r'); k.E(33.4,17,40,1.1,1.3,.9,l>1 ? 'r' : 'P2');
      if(l>2) for(const s of [-1,1]) for(let i=0;i<3;i++){ const x = s<0 ? 25.4 : 41, d = [[-3.4,-12.4],[-6,-9.4],[-7,-5.6]][i]; k.T([[x,21-i*.4],[x-s*d[0]*.8,18+d[1]*.4],[x-s*d[0],19+d[1]]],lock(1.7),(s<0?28:14)+i,i%2 ? 'y3' : 'y2'); }
    }
    /* ---- The collar of the cloak ---- */
    if(cl){ for(const [x,y,r,z] of [[36,40.4,4.2,18],[40,37.4,4.6,17],[45.6,38.6,4.4,19],[51.4,41.2,4.2,20],[57.4,40.4,4.2,20],[62.4,38,4.4,18],[66.2,40,4,14]]) E(x,y,z,r,r*.92,r,'f',{ tag:'fur' }); mark('fur','f2',(x,y)=>((x*1.7+y+200)%5)<1.2&&((y*1.3+x*.3)%4)<2); E(54,44,24,2.6,2.8,2,cl>1 ? 'b' : 'P2'); }
    /* ---- Lights of a masterwork ---- */
    if(ga>2) for(let i=0;i<3;i++){ const q = (f+i/3)%1; E(hx-4+i*4+sin(i*3+q*5),hy-3-q*13,30,1.2*(1-q)+.5,1.2*(1-q)+.6,1,'O'); }
    if(bo>2) for(const [x,y,t] of [[33,88,.1],[72,90,.55],[51,93,.8]]){ const q = (f+t)%1; if(q<.7) E(x+sin(q*6)*2,y-q*7,26,1.4,1.4,1.2,'J'); }
    if(cl>2) for(const [x,y,t] of [[17,60,.2],[23,54,.65],[79,68,.9]]){ const q = (f+t)%1; if(q<.6) star(x-q*3,y+q*8,2.4*sin(q/.6*PI)+.4,-2,'w'); }

    /* ---- Eyes, pixel by pixel ---- */
    const ink = [30,16,22], iris = EYES[L.eyes%EYES.length], light = iris.map(v=>round(v+(255-v)*.35)), hc = bald && !L.beard ? [20,30,16] : TINT[L.tint], brow = rgb([hc[0],min(60,hc[1]),max(12,min(56,hc[2]*.72))]), sk = SKIN[L.skin%SKIN.length], col = { k:ink, w:[255,255,255], b:iris, c:light, h:brow, M:rgb([sk[0]-10,44,max(13,sk[2]*.5)]), r:[190,84,78], g:[58,44,58] };
    const rev = r => r.map(q=>[...q].reverse().join('')), put = (x,y,px,lid=px) => eyes.push({ x:hX(x+px[0].length/2), y:hY(y+px.length/2), col, px:left ? rev(px) : px, lid:left ? rev(lid) : lid });
    const fierce = swing && f>.2 && f<.75;
    put(30,22,['kkk','kwb','kbb'],['...','kkk','...']); put(36,22,['kkk','kwb','kbb'],['...','kkk','...']);
    if(fierce){ put(30,20,['h..','.hh']); put(36,20,['..h','hh.']); } else { put(30,20,['hhh']); put(36,20,['hhh']); }
    if(fierce) put(33,27,['MMM','MrM']); else put(33,27,L.beard ? ['MMM'] : ['MMM']);
    if(L.specs) for(const x of [29,35]) put(x,21,['ggggg','g...g','g...g','g...g','.ggg.']);
    return { parts:P, eyes, decals, glow:Object.assign({ J:.95, O:.95, w:.9 }, sw>2 ? { G:.98, g:.66, Q:.7 } : { G:.6 }, sh>1 ? { j:sh>2 ? .62 : .8, j2:.98 } : {}) };
  }
  const mats = L => () => { const s = SKIN[L.skin%SKIN.length], h = TINT[L.tint%TINT.length], a = CLOTH[L.cloth%CLOTH.length], c2 = CLOTH[(L.cloth+3)%CLOTH.length]; return {
    l:s, fc:s, fn:[s[0]-2,s[1]+2,s[2]*.88], n1:[s[0]+4,s[1]*.9,s[2]*.86], l2:[s[0]+4,s[1]*.9,s[2]*.84], B:[s[0]-10,min(80,s[1]+14),s[2]*.95], a2:[a[0],a[1],a[2]*.62], h, st:[s[0]+4,s[1]*.55,s[2]*.7], hd:[h[0],h[1],h[2]*.66], hl:[h[0]+4,h[1],min(92,h[2]*1.3+5)], a, q:[44,62,62], s:[38,28,78], t:[226,16,30], d:[22,44,27], d2:[24,44,36],
    W:[32,48,52], n:[20,48,29], u:[34,40,58], i:[222,12,58], y:[42,82,54], y2:[48,60,86], y3:[40,66,60], Y:[36,78,46], g:[158,58,40], c:[150,50,70], G:[130,80,92], Q:[158,70,46], r:[354,72,46], P:[274,50,44], P2:[278,58,64], b:[206,80,58],
    v:[248,38,52], V:[238,46,24], z:[246,46,74], u2:[248,40,42], f:[214,34,90], f2:[222,30,76], R:[8,72,40], m:[210,42,70], o:[14,56,50], S:[246,6,42], j:[166,62,44], j2:[160,76,80], J:[86,90,72], O:[34,96,62], k:[250,14,14], w:[48,60,95] }; };
  const names = {}, key = (L, G, pose) => 'hero_'+[L.skin,L.hair,L.tint,L.eyes,L.cloth,L.beard||'none',(L.extra||[]).join('+'),L.build||'medium',L.outfit||'tunic',['bramble','king','yeti','dragon','golem','toad'].map(k=>G[k]|0).join(''),pose].join('_');
  // The name of a model for this look and gear. Each one is made once.
  function model(L, G={}, pose='idle'){ if(L.helm===false) G = { ...G, king:0 }; const k = key(L, G, pose); if(!names[k]){ names[k] = 1; const left = pose.endsWith('<'), p = left ? pose.slice(0,-1) : pose, col = mats(L)(); MODELS[k] = { f:f=>({ ...draw(f, L, G, p, left), mats:mats(L) }), ms:p==='swing' ? 1050 : 2800, n:64, fit:4/3 }; SPR[k] = { pal:{ a:col.a } }; } return k; }
  return { model, CHOICES, HEAD, SKIN, TINT, EYES, CLOTH, HAIR, rgb, N:64 };
})();
