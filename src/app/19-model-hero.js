/* ============ Your hero in 16-bit ============ */
// A person made of the same lit shapes as the companions (19-companion-models). HERO.model(look, gear, pose) gives a model name that modelPixels() and sprSVG() can draw.
// look: what CHOICES offers: skin, hair (style), tint (its colour), eyes, beard, extra (a list), build, outfit, cloth, and helm (false: carried, not worn). gear: the level (0 to 3) of each piece, by its id in GEAR (26-relics). pose: idle, swing, rest, guard or sit (on a log by the fire: bare head, no shield, the sword behind the log). '<' at the end looks left.
// Space is 100x100 with the ground near 95, as for the companions. The drawing area is a third bigger all round (HERO.N), so a blade or a cloak can reach out.
// The head is drawn in whole pixels of that area (0 to 64) and only moves by whole pixels, so its outline and its face are the same in every pose. A new hair style is one function in HAIRS.
const HERO = (()=>{
  const { TAU, sin, cos, rad, lerp, E:e0, T:t0, F:f0 } = MODKIT, { max, min, abs, hypot, sqrt, PI } = Math;
  const SKIN = [[27,52,86],[27,46,79],[28,44,70],[31,38,60],[28,42,50],[25,42,40],[22,38,31],[18,30,23]];
  const TINT = [[252,16,19],[20,40,20],[19,54,31],[17,78,45],[44,74,62],[46,20,86],[220,8,62],[338,58,58],[268,42,46],[204,62,44],[168,52,38]];
  const EYES = [[96,58,34],[46,112,190],[44,132,78],[128,96,44],[96,104,118],[132,76,170]];
  const CLOTH = [[4,62,44],[212,58,44],[136,40,34],[268,36,42],[34,68,48],[184,52,34],[334,48,46],[222,14,34]];
  const TRIM = [[44,72,58],[45,68,62],[48,62,62],[46,46,74],[22,50,27],[38,58,70],[42,46,78],[4,58,46]];   // the trim that goes with each colour of cloth
  // What people can choose. The creator (41-hero-look) shows exactly these, in this order: [id, name], or a colour.
  const CHOICES = {
    skin:SKIN, hair:[['short','Short'],['swept','Swept'],['bob','Bob'],['long','Long'],['tail','Ponytail'],['bun','Bun'],['braid','Braid'],['curls','Curls'],['locs','Locs'],['crest','Mohawk'],['shaved','Shaved'],['scarf','Headscarf']], tint:TINT, eyes:EYES,
    beard:[['none','None'],['stubble','Stubble'],['moustache','Mustache'],['short','Short'],['full','Full']], extra:[['specs','Glasses'],['freckles','Freckles'],['scar','Scar'],['earring','Earring']],
    build:[['slim','Slim'],['medium','Medium'],['broad','Broad']], outfit:[['tunic','Tunic'],['vest','Vest'],['robe','Robe'],['dress','Dress']], cloth:CLOTH };
  const HAIR = CHOICES.hair.map(h=>h[0]), HEAD = [19,8,28], HEADHELM = [17,4,32];   // HEAD: the square every head with its hair fits in, for a picture of it alone: x, y, size. HEADHELM: the same with the helm on.
  const N = 64, U = 400/3/N, OX = 50-200/3, OY = 96-128, CX = 33, CY = 22, AY = CY*U+OY;   // N: pixels across. U: one pixel in the units of the space. The middle of the skull is at pixel CX, CY.
  const SEAT = 4*U;   // how much lower the body is when your hero sits
  const rgb = ([h,s,l]) => { s /= 100; l /= 100; const a = s*min(l,1-l), k = n => (n+h/30)%12, q = n => Math.round(255*(l-a*max(-1,min(k(n)-3,9-k(n),1)))); return [q(0),q(8),q(4)]; };

  // The strike, one line for each of its twelve pictures: hand x and y, angle of the blade (0 right, -90 up), lean, how far the body sinks, the elbow (1 out, -1 down, between: it points at you), the front foot (how far forward, how high), the shield (x, y).
  const SWING = [
    [26.6,58,-98,  0,0,    1,  0,0,   0,0],  [23,51,-112, -2.6,1.6, .3, 0,0,  1,-4],  [21.6,40,-124, -5,1.4, -.7, 0,0, 2,-9],  [25.6,28.6,-124, -7,.4, -1, 0,0, 2,-12],
    [28,21.8,-128, -8,-1, -1, 2.4,2.4, 2,-13],  [64,38,-46, 5,1.8, .5, 9,.8, 1,-3],  [66.4,45.6,30, 8,4, .3, 10,0, -2,3],  [64.4,56,42, 9,4.8, .5, 10,0, -3,4],
    [59.4,60.6,46, 8.4,4.4, .8, 10,0, -3,4],  [54,61.6,36, 6.4,3, 1, 10,0, -2,3],  [42,60.6,-30, 2.8,1.4, 1, 4,1.6, 0,1],  [27.4,60,-94, .4,.4, 1, 0,0, 0,0] ];
  // A moment between two of them, for the arena (56), which shows a few more while the blade comes down. BOW: how far the hand and the blade then are from the straight way, so they go over the head in an arc and stay inside the picture.
  const BOW = { 4:[4,-11,0], 5:[-3,0,-12] }, moment = v => { v = Math.round(v*100)/100; const i = Math.floor(v), t = v-i, A = SWING[i%12], B = SWING[(i+1)%12], c = BOW[i]||[]; return t ? A.map((a,k)=>lerp(a,B[k],t)+(c[k]||0)*sin(t*PI)) : A; };
  // How a build differs from the medium one: the chest, the waist and the hips (in units of the space, a pixel is about two), and how thick the arms and legs are.
  const BUILDS = { slim:{ c:-2.2, w:-2.2, h:-1.6, a:.85, l:.86 }, medium:{ c:0, w:0, h:0, a:1, l:1 }, broad:{ c:3, w:1.2, h:1.4, a:1.2, l:1.16 } };

  function draw(f, look, G, pose, left){
    const L = { ...look, beard:look.beard==='full' || look.beard==='short', specs:(look.extra||[]).includes('specs') };
    const P = [], eyes = [], decals = [], w = sin(f*TAU), swing = pose==='swing', sit = pose==='sit', size = BUILDS[look.build]||BUILDS.medium, wear = CHOICES.outfit.some(o=>o[0]===look.outfit) ? look.outfit : 'tunic', reach = G.bramble ? pose==='rest' ? G.bramble>2 ? 38 : 41 : 46 : 36;   // reach: how long the blade is. At rest the tip of the long one is in the ground
    const K = swing ? moment(f*12) : sit ? [42-size.h,60.4-w*.7,0,2,0,.5,0,0,0,0] : pose==='rest' ? [26.4,G.bramble ? 46.6 : 51.6,90,0,0,-.62,0,0,0,0] : [26.6,58+w*.5,-98+w*1.2,0,0,1,0,0,0,0], [hx0,hy,ang,lean,bend,elbow,foot,lift,shx,shy] = K, hx = hx0-(hx0<40 ? size.c*.8 : 0), b = swing ? bend : w*.7+(sit ? SEAT : 0), wind = swing ? lean*.9 : 0;
    let ground = false; const dx = y => ground ? 0 : lean*max(0,86-y)/56, X = (x,y) => { x += dx(y); return left ? 100-x : x; }, dy = y => sit ? (ground ? 0 : b) : y<70 ? b : y<82 ? b*(82-y)/12 : 0;   // the upper body breathes and leans, the feet stay
    const E = (x,y,z,rx,ry,rz,m,o={}) => { P.push(e0(X(x,y),y+dy(y),z,rx,ry,rz,m,left&&o.rot ? { ...o, rot:-o.rot } : o)); };
    const T = (pts,r0,r1,m,o={}) => { P.push(t0(pts.map(([x,y])=>[X(x,y),y+dy(y)]),r0,r1,m,o)); };
    const F = (pts,z,m,o={}) => { const t = o.tilt||[0,0]; P.push(f0(pts.map(([x,y])=>[X(x,y),y+dy(y)]),z,m,{ bev:3, ...o, tilt:left ? [-t[0],t[1]] : t })); };
    const mark = (on,m,test) => decals.push({ on, m, test:sit ? (at => (x,y)=>{ if(left) x = 100-x; return at ? test(x,y) : test(x-dx(y-b),y-b); })(ground) : (x,y)=>{ if(left) x = 100-x; return test(x-dx(y),y-dy(y)); } });
    const sw = G.bramble|0, he = G.king|0, cl = G.yeti|0, ga = G.dragon|0, sh = G.golem|0, bo = G.toad|0, trim = l => l>1 ? 'y' : 'i';
    // What hangs below the belt is shorter on a seat: hang() is where a point of it comes to lie, rise() the way back.
    const hang = (y,k) => sit&&y>57 ? 57+(y-57)*k : y, rise = (y,k) => sit&&y>57 ? 57+(y-57)/k : y;

    /* ---- The cloak, behind everything ---- */
    if(cl){ const o = size.c*.8, out = pts => pts.map(([x,y])=>[x<54 ? x-o : x+o,hang(y,.62)]), silk = (m,t) => mark('silk',m,(x,y)=>t(x<54 ? x+o : x-o,rise(y,.62))), k = sin(f*TAU-.7)*2.2-wind, q = sin(f*TAU-1.5)*2.6-wind*1.4;
      F(out([[37,38],[51,35],[66,38],[71,56],[73.4+k*.4,74],[72+k*.5,87.4],[65,85.6],[57,88.4],[48,86],[38,89.4],[29+q*.6,87],[19.6+q,88.6],[21.6+q*.8,74],[28.4+k*.6,54]]),-16,'V',{ bev:3 });
      F(out([[39,37],[48,36],[46,62],[42.6+k*.3,88.4],[35+k*.6,86.4],[27+q*.7,89.4],[17.6+q,86.8],[20.6+q*.8,71],[28+k*.6,51]]),-12,'v',{ bev:5, tilt:[-.16,-.06], tag:'silk' }); F(out([[62,37],[67,40],[71.8,56],[75.4+k*.4,73],[73.8+k*.5,87.8],[67,86],[65,62]]),-12,'v',{ bev:4, tilt:[.16,.04], tag:'silk' });
      const hem = [[17.6+q,86.8],[27+q*.7,89.4],[35+k*.6,86.8],[42.6+k*.3,88.4]]; T(out(hem),1.7,1.7,cl>1 ? 'y' : 'i',{ z:-8 }); T(out([[67,86.4],[73.8+k*.5,88]]),1.7,1.7,cl>1 ? 'y' : 'i',{ z:-8 }); if(cl>1) for(const [x,y] of out([...hem.map(([x,y])=>[x,y+2.4]),[22+q*.8,90.4],[31+q*.6,90.4],[39+k*.4,90],[69,89],[74.6+k*.5,90.4]])) E(x,y,-6,3,2.4,2.4,'f');
      const fold = (x,y) => { const t = (y-36)/52, u = x<54 ? (x-47)/(5+t*25) : (x-63)/(4+t*10); return u; }; silk(cl>1 ? 'f' : 'z',(x,y)=>[[25.4+k*.6,66],[35+k*.4,75],[72+k*.4,72]].some(([a,c])=>abs(x-a)<1.1&&abs(y-c)<(cl>1?3.3:1.1) || cl>1&&abs(y-c)<1.1&&abs(x-a)<3.3)); if(cl>2) silk('w',(x,y)=>[[31,54],[23,74],[29.6,82],[39,64],[69.6,60],[74,80]].some(([a,c],i)=>abs(x-a)<1.05&&abs(y-c)<1.05&&sin(f*TAU+i*1.9)>-.55)); silk('u2',(x,y)=>{ const u = fold(x,y); return abs(u+.36)<.05 || abs(u+.72)<.05 || abs(u-.55)<.09; }); }

    /* ---- Legs and feet ---- */
    const { c:BC, w:BW, h:BH, a:BA, l:BL } = size, robe = wear==='robe', dress = wear==='dress', vest = wear==='vest', stir = sin(f*TAU-.9)*1.5-wind*.55;
    // Sitting: the log and the legs stand still on the ground, so only the upper body breathes. Knees: x, y.
    const KNEES = [[42.4-BH*.8,73.4],[63.4+BH*.8,72.6]], SHOES = [[42.4-BH*.8,5],[64.6+BH*.8,7]], HIPS = [[46-BH*.5,69.6],[57+BH*.5,69]], low = sit ? 1 : 0; ground = sit; if(sit) seat();
    for(const [x,fx,up,z] of sit ? SHOES.map(([fx,z])=>[fx,fx,0,z]) : [[45.4-BH*.5,42.8-BH*.8,0,0],[56.8+BH*.5,59.6+BH*.8+foot,lift,2]]){ if(!robe&&!sit) T([[x,66],[(x+fx)/2+.6+b*.6,77-up*.5],[fx,88-up]],5.7*BL,4.4*BL,'t',{ z:z-3 });
      if(robe){ E(fx+2.8,92-up,z+1,7.2*BL,3.5,5,bo ? 'n' : 'd'); if(bo) E(fx+7.8*BL,92-up,z+6,4,3.5,5,trim(bo)); continue; }
      if(bo){ T([[fx,81-up],[fx,95-5.6*BL-up]],5.4*BL,5.6*BL,'n',{ z:z+4 }); E(fx+3,91.6-up,z+7,7.8*BL,3.9,8,'n'); E(fx+7.8*BL,92-up,z+10,4,3.5,6,trim(bo)); T([[fx-5*BL,79.6-up],[fx+.2,80.8-up],[fx+5.6*BL,79.6-up]],1.8,1.8,'u',{ z:z+8 }); if(bo>1) T([[fx-5.2*BL,83.4-up],[fx+.2,84.6-up],[fx+5.8*BL,83.4-up]],1,1,'y',{ z:z+10 }); }
      else { T([[fx,83+low-up],[fx,95-5.2*BL-up]],4.8*BL,5.2*BL,'d',{ z:z+3 }); T([[fx-4.6*BL,82.2+low-up],[fx,83.2+low-up],[fx+4.8*BL,82.2+low-up]],1.5,1.5,'d2',{ z:z+7 }); E(fx+2.8,92.2-up,z+6,7*BL,3.3,7,'d'); } }
    ground = false;

    // A short log with its cut end to the side, then the hips and the legs, then what the clothes do on the lap.
    function seat(){
      T([[30,87.6],[74,87.4]],7.2,7.6,'w1',{ z:-6, tag:'log' }); E(76.4,87.4,1,4.2,7.5,1.5,'w4',{ tag:'cut' }); mark('cut','w5',(x,y)=>{ const d = hypot((x-76.4)/4.2,(y-87.4)/7.5); return d>.42&&d<.7; }); mark('log','w3',(x,y)=>x>34-BH&&x<72+BH); mark('log','w2',(x,y)=>(y*1.3+Math.floor(x/9)*2.2+200)%5.2<1.3 && (x+y*.7+200)%13<9);
      if(vest) E(51.4,72.6,2,11.6+BH,7,8,'t');
      KNEES.forEach(([x,y],i)=>{ const fx = SHOES[i][0]; if(!robe) T([HIPS[i],[x,y],[fx,88]],5.6*BL,4.4*BL,'t',{ z:7 }); });
    }

    /* ---- Body ---- */
    // Every outfit is a chest and a waist, a skirt or tails that hang from the belt, and its own neckline. q is its trim.
    const top = vest ? 's3' : 'a', bw = BW-(dress ? 1.2 : 0), line = (pts, r, m, z) => T(pts, r, r, m, { z });
    E(51.2,45.6,4,12.6+BC,12.4,10,top,{ tag:'top' }); E(51.2,53.6,3.6,11+bw,8.8,9.8,top,{ tag:'top' });
    // Cloth on the lap: from the belt over the thighs, whose tops catch the light, to a hem.
    // D: the height the cloth falls to, 0 when it ends at the knees. hem: how far below them its edge then runs over each leg.
    function lap(D, hem){ ground = true; const q = stir*.4;
      if(D) { F([[38.6-BH,69],[67.6+BH,69],[71+BH+q,D-1],[64+q,D+1.4],[53+q,D-.4],[43+q,D+1.6],[34.4-BH+q,D-.6]],6,'a',{ bev:6, tilt:[0,.24], tag:'skirt' }); line([[35-BH+q,D-1.2],[43+q,D+.8],[53+q,D-1.2],[64+q,D+.6],[70.4+BH+q,D-1.4]],1.2,'q',D<90 ? 20 : 14); mark('skirt','a2',(x,y)=>y>77&&(abs(x-48.4-(y-77)*.05)<.9 || abs(x-58.6-(y-77)*.1)<.9)); }
      F([[42.4-BW,64.4],[60.8+BW,64.4],[66+BH,67],[64,77.4],[53,D ? 77.4 : 75.6],[43,78],[37.6-BH,68]],11,'a',{ bev:4, tilt:[0,-.08] });
      KNEES.forEach(([x,y],i)=>{ T([HIPS[i],[x,y],[x,y+(D ? 3 : .8)]],6*BL,5.9*BL,'a',{ z:9, tag:'lap' }); }); if(hem){ const [[x0,y0],[x1,y1]] = KNEES; line([[x0-5.4*BL,y0+hem-1.6],[x0-1.6,y0+hem],[x0+3,y0+hem-.4],[53,y0+hem-2.8],[x1-3,y1+hem-.4],[x1+1.6,y1+hem],[x1+5.4*BL,y1+hem-1.8]],1.1,'q',16); } ground = false; }
    if(wear==='tunic'){
      if(sit) lap(0, 6); else { F([[42.4-BW,57],[60.4+BW,57],[63.6+BH+foot*.3+w*.3,68.4],[58.6,70.6],[51.4,69],[44.4,70.8],[38.8-BH+w*.3,68.6]],6,'a',{ bev:6, tilt:[0,.1], tag:'skirt' }); line([[39.4-BH+w*.3,68.2],[44.4,70],[51.4,68.2],[58.6,69.8],[63.2+BH+foot*.3+w*.3,67.8]],1.1,'q',10); }
      F([[47.4,33.6],[58,33.6],[55.6,42],[53.4,45.6],[50.8,42]],14.4,'s',{ bev:2 }); line([[46.6,34.6],[50.2,41.4],[53.4,46]],1.1,'q',15); line([[58.6,34.6],[56.2,41.4],[53.4,46]],1.1,'q',15);
      line([[41.6-BW,57],[51,59.8],[61+BW,57]],2.3,'d',sit ? 15 : 10); if(!cl) line([[42-BC*.5,37],[51,48],[60.6+BW,56]],1.3,'d',13); }
    if(vest){
      if(!sit) E(51.2,63.4,3,11.4+BH,7.4,8,'t'); line([[44-BW,58.4],[51,59.6],[59+BW,58.4]],2.1,'d',8);
      line([[47.6,34.8],[52.6,37.4],[57.6,34.8]],1.5,'s',12.6); line([[52.8,38.6],[52.8,45]],.8,'s2',14);
      F([[40.6-BC,35.6],[46.2,34],[48.2,44],[47.4,57],[45.8+stir*.4,hang(69.4,.5)],[38.2-BH+stir*.5,hang(66.8,.5)],[39.4-BW,57],[38-BC,46]],13,'a',{ bev:4, tilt:[-.12,-.02], tag:'vest' }); F([[62-0+BC,35.6],[58,34],[57.4,44],[57.8,57],[58.8+stir*.4,hang(69.4,.5)],[64.4+BH+foot*.3+stir*.5,hang(66.8,.5)],[63+BW,57],[64.6+BC,46]],13,'a',{ bev:4, tilt:[.14,.02], tag:'vest' });
      line([[46.4,34.4],[48.4,44],[47.6,57],[46+stir*.4,hang(69,.5)]],1,'q',16); line([[57.8,34.4],[57.2,44],[57.6,57],[58.6+stir*.4,hang(69,.5)]],1,'q',16); }
    if(robe){ const q = stir, h0 = 36-BH+q*.8, h1 = 66.6+BH+foot*.9+q*.6;
      if(sit) lap(91, 0);
      else { F([[42-BW,55],[60.6+BW,55],[63.4+BH+foot*.35+q*.3,72],[h1,90],[59+foot*.6+q*.5,92.2],[51+foot*.3+q*.5,91],[43+q*.6,92.2],[h0,90],[39-BH+q*.3,72]],8,'a',{ bev:6, tilt:[0,.06], tag:'robe' });
      line([[h0+.6,89.4],[43+q*.6,91.4],[51+foot*.3+q*.5,90.2],[59+foot*.6+q*.5,91.4],[h1-.6,89.4]],1.3,'q',12); mark('robe','a2',(x,y)=>{ const t = (y-57)/34, c = 51.2+(foot*.3+q*.5)*t; return y>62 && (abs(x-c+4.6+t*3.4)<.95 || abs(x-c-6.6-t*3.6)<.95); }); }
      F([[47.4,33.6],[58,33.6],[55.4,40.6],[53,44]],14.4,'s',{ bev:2 }); line([[58.8,34.4],[55.6,40.6],[51,47],[46,53.6]],1.3,'q',15); line([[46.6,34.4],[50,40.4],[53,44]],1.3,'q',14.6);
      line([[40.6-BW,56.6],[51,59.8],[61.8+BW,56.6]],2.9,'p',14); F([[45.4,58],[49.4,59],[48.2+q*.8,hang(74,.6)],[44+q*.9,hang(73,.6)]],15,'p',{ bev:2, tilt:[-.1,0] }); F([[49,59],[52.4,59],[52.6+q*.8,hang(69,.6)],[49.6+q*.8,hang(69.6,.6)]],14.6,'p',{ bev:2, tilt:[.1,0] }); E(49,58.8,17,2.6,2.8,2.4,'p'); }
    if(dress){ const q = stir, h0 = 32.4-BH+q*.8, h1 = 70.4+BH+foot*.6+q*.7;
      if(sit) lap(83, 0);
      else { F([[h0+1,78],[43.4+q*.6,81.2],[51.4+q*.6,79.8],[59.6+q*.6,81.2],[h1-1,78],[60,66],[42,66]],6.4,'s',{ bev:3 });
      F([[43.4-bw,55],[59.4+bw,55],[65+BH+q*.2,64],[h1,76],[66+q*.6,79],[59.4+q*.6,79.6],[51.4+q*.6,78],[43.6+q*.6,79.6],[37+q*.7,79],[h0,76],[37.6-BH+q*.2,64]],8,'a',{ bev:7, tilt:[0,-.02], tag:'skirt' });
      line([[h0+.8,75.8],[37+q*.7,78.2],[43.6+q*.6,78.8],[51.4+q*.6,77.2],[59.4+q*.6,78.8],[66+q*.6,78.2],[h1-.8,75.8]],1.1,'q',12); mark('skirt','a2',(x,y)=>{ const t = (y-57)/22, c = 51.3+q*.6*t; return y>61 && [-.62,-.2,.24,.66].some(u=>abs(x-c-u*(8+t*11))<.8+t*.2); }); }
      E(52.4,34,14.4,6.4,6.4,1.4,'l'); line([[45.8,34.6],[48.4,39.4],[52.4,41],[56.4,39.4],[59,34.6]],1.1,'q',15.6); mark('top','q',(x,y)=>y>43&&y<55&&(y-43)%4.2<2.1&&abs(x-53.1)<1.05);
      line([[41.8-bw,56.6],[51,59.2],[61-0+bw,56.6]],1.9,'d',14); }
    if(!robe){ E(53.4,59.4,dress ? 16 : vest ? 11 : 14,2.8,2.6,2.4,'y'); E(53.4,59.4,dress ? 18 : vest ? 13 : 16,1.2,1.1,1,'d'); }

    // An arm bends in the elbow: both halves keep their length. side: which way the elbow points, and how far: less than 1 is an elbow that points at you.
    const bendAt = (a, c, len, side) => { const x = c[0]-a[0], y = c[1]-a[1], d = hypot(x,y)||1, h = sqrt(max(0,len*len-d*d/4)); return [(a[0]+c[0])/2-y/d*h*side, (a[1]+c[1])/2+x/d*h*side]; };
    // Each outfit has its own sleeve: short, rolled up, wide to the wrist, or a puffed shoulder and a bare arm. up: shoulder and upper arm stay under long hair, only the forearm comes in front of everything.
    const arm = (S, e, h, z) => { const s = [S[0],S[1]+(BA>1 ? 1.6 : .2)], up = min(z,18), mid = (p,q,t) => [lerp(p[0],q[0],t),lerp(p[1],q[1],t)], cross = (p,q,t,r,k,m,Z) => { const n = hypot(q[0]-p[0],q[1]-p[1])||1, u = [-(q[1]-p[1])/n*r,(q[0]-p[0])/n*r], c = mid(p,q,t); T([[c[0]+u[0],c[1]+u[1]],[c[0]-u[0],c[1]-u[1]]],k,k,m,{ z:Z }); };
      if(robe){ const end = ga ? .3 : .62; T([e,mid(e,h,.5),h],3*BA,2.8*BA,'l',{ z }); E(s[0],s[1],up+3,5.4*BA,5,5.4,'a'); T([s,e,mid(e,h,end)],4.9*BA,6.2*BA,'a',{ z:z+1 }); cross(e,h,end,(ga||z<9 ? 5.4 : 4)*BA,1.3,'q',z+6); }
      else { T([s,mid(s,e,.5),e],(vest ? 4.5 : 3.7)*BA,(vest ? 4 : 3.4)*BA,vest ? 's' : 'l',{ z:up }); T([vest ? mid(e,h,.2) : e,mid(e,h,.5),h],3.2*BA,2.8*BA,'l',{ z:z+1 });
        if(vest){ E(s[0],s[1],up+3,5.2*BA,5,5.4,'s'); cross(e,h,.1,3*BA,2,'s',z+4); }
        else if(dress){ E(s[0],s[1]+.5,up+3,6*BA,5.6,6,'a'); cross(s,e,.5,3.4*BA,1.1,'q',up+5); }
        else { E(s[0],s[1],up+3,5.4*BA,5,5.4,'a'); T([s,mid(s,e,.8)],4.9*BA,4.4*BA,'a',{ z:up+1.4 }); cross(s,e,.84,3.6*BA,1,'a3',up+5); } }
      if(ga){ T([mid(e,h,.2),h],4.4*BA,4.2*BA,'R',{ z:z+3 }); cross(e,h,.12,4.2*BA,1.8,trim(ga),z+7); if(ga>2) cross(e,h,.6,3.4*BA,1,'O',z+7); }
      else if(!robe && z<9) cross(e,h,.66,2.4*BA,1,'d',z+4);
      E(h[0],h[1],z+7,4*(.5+BA/2),3.8*(.5+BA/2),4,ga ? 'm' : 'l'); };

    // A dark line on the clothes along an arm that lies over them, or the two would melt into each other.
    const away = (x, y, a, c) => { const vx = c[0]-a[0], vy = c[1]-a[1], t = max(0,min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy||1))); return hypot(x-a[0]-vx*t,y-a[1]-vy*t); };
    const edge = (s, e, h) => { const a = [lerp(s[0],e[0],.45),lerp(s[1],e[1],.45)], gap = vest ? 2.4 : 1.7, r0 = 4.6*BA+gap, r1 = (robe ? 6 : ga ? 4.4 : 3)*BA+gap; for(const on of ['top','skirt','vest','robe']) mark(on, vest&&on==='top' ? 'd2' : 'a3', (x,y)=>away(x,y,a,e)<r0 || away(x,y,e,h)<r1); };

    /* ---- The arm with the shield ---- */
    const S1 = [62.8+BC+min(0,lean)*.2,39.4], hip = !sh && !sit && pose!=='guard' && (!swing || f<.05 || f>.9), sx = sit ? 79+BC*.6 : hip ? 64.6+BC*.8 : 72+BC*.8+shx, sy = sit ? 52 : hip ? 57.6 : 59+shy;
    const e1 = bendAt(S1,[sx,sy],11.8,hip ? -1 : max(-1,min(.7,(53-sy)/6))); arm(S1, e1, [sx,sy], sit ? 13 : 3); if(!sh) edge(S1, e1, [sx,sy]); if(sit) T([[sx+.6,sy],[sx+2.2,sy-4.6]],2.6*(.5+BA/2),1.7,ga ? 'm' : 'l',{ z:22 });   // an open hand toward the fire
    if(sh){ const grid = (v,o) => swing ? v : Math.round((v-o)/U-.5)*U+U/2+o, still = y => swing ? y : y-dy(y);   // it doesn't move with the breath, and its cross lies in the middle of a pixel: so its pattern stays the same
      const cx = grid(sx+4,OX), cy = grid(sy-1.4,OY)+2.4, cb = still(cy), S = (k,o=0) => [[0,-17],[7,-15],[12.4,-14.6],[12.6,-3],[9.4,8],[4,15],[0,17.6],[-4,15],[-9.4,8],[-12.6,-3],[-12.4,-14.6],[-7,-15]].map(([x,y])=>[cx+x*k+o,still(cy+y*k)]);
      const bar = sh>1 ? 'y' : 'o'; F(S(1),18,'o',{ bev:3, tilt:[-.06,-.05] }); F(S(.76),20.5,sh>2 ? 'j' : 'S',{ bev:2, tilt:[-.02,-.04], tag:'stone' }); T([[cx,still(cy-12.6)],[cx,still(cy+13)]],1.4,1.4,bar,{ z:21.4 }); T([[cx-9.6,cb-2.4],[cx+9.6,cb-2.4]],1.4,1.4,bar,{ z:21.4 }); E(cx,cb-2.4,22,5,5,3.6,sh>1 ? 'y' : 'i'); E(cx,cb-2.4,25,2.7,2.7,2,sh>1 ? 'j2' : 'S'); if(sh>1) E(cx,cb-16.4,24,2.4,2.8,2,'y');
      if(sh>1) mark('stone',sh>2 ? 'j2' : 'j',(x,y)=>{ const h = sh>2 ? 3.1 : 2.1, v = y-cb+2.4; return abs(v+9.4-h)<h&&abs(abs(x-cx)-3*U)<1.05 || abs(v-9.4+h)<h&&abs(abs(x-cx)-2*U)<1.05; }); }

    /* ---- The arm with the sword ---- */
    const S0 = [39.8-BC+max(0,lean)*.8,39.4], front = swing && f>.36, zz = front ? 30 : 12, e2 = bendAt(S0,[hx,hy],12.6,elbow); arm(S0, e2, [hx,hy], zz); edge(S0, e2, [hx,hy]);
    if(sit){ ground = true; blade(33-reach*.26,91-reach*.96,75,sw); ground = false; } else blade(hx,pose==='rest' ? (sw>2 ? 92.8 : 95.8)-reach : hy,ang,sw);   // at rest the hand lies on top of the hilt, so all of the sword can be seen
    function blade(x,y,a,l){
      const C = cos(rad(a)), D = sin(rad(a)), at = (u,v) => { const Y = y+u*D+v*C; return [x+u*C-v*D+dx(y)-dx(Y), Y]; }, z = front ? 31 : sit ? -9 : 14, n = reach;   // it leans with the hand, not with the body
      const B = (pts,z,m,o={}) => F(pts.map(([u,v])=>at(u,v)),z,m,o), up = cos(rad(a-90)), hi = s => ({ bev:1.3, tilt:s*(left?-up:up)>0 ? [-.26,-.24] : [.24,.2] });
      if(!l){ B([[4,-3.1],[n-6,-3.1],[n,0],[4,0]],z,'W',hi(-1)); B([[4,3.1],[n-6,3.1],[n,0],[4,0]],z,'W',hi(1)); T([at(5,-7),at(5,7)],2,2,'W2',{ z:z+3 }); for(const v of [-7,7]) E(...at(5,v),z+4,2.2,2.2,2,'W2'); }
      else { for(const [u,s] of l>2 ? [] : [[14,-1],[24,1]]) B([[u-2.6,s*2.6],[u+1.4,s*6.6],[u+3,s*2.6]],z-1,'g',{ bev:1 });
        B([[3,-3.4],[n-9,-3.2],[n,0],[3,0]],z,'g',{ ...hi(-1), tag:'edge' }); B([[3,3.4],[n-9,3.2],[n,0],[3,0]],z,'g',{ ...hi(1), tag:'edge' }); T([at(6,0),at(n-8,0)],.9,.7,l>2 ? 'G' : l>1 ? 'y' : 'c',{ z:z+1.4 });
        T([at(9,-8.4),at(5,-7),at(4.4,0),at(5,7),at(9,8.4)],1.8,1.8,l>1 ? 'y' : 'i',{ z:z+3 }); E(...at(5,0),z+5,2.7,2.7,2.6,'r'); if(l>2) B([[2,-5.4],[n-8,-5.2],[n+3,0],[n-8,5.2],[2,5.4]],z-1,'Q',{ bev:.6 }); }
      const low = front && f<.8 ? 7 : 0; T([at(-6.5,0),at(1,0)],1.9,1.9,'d',{ z:z+1-low }); E(...at(-7.6,0),z+3-low,2.5,2.5,2.4,l ? trim(l) : 'W2');   // low: a stretched arm covers the grip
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
    if(cl){ for(const [x,y,r,z] of [[36-BC,40.4,4.2,18],[40-BC*.5,37.4,4.6,17],[45.6,38.6,4.4,19],[51.4,41.2,4.2,20],[57.4,40.4,4.2,20],[62.4+BC*.5,38,4.4,18],[66.2+BC,40,4,14]]) E(x,y,front&&x<44 ? z+9 : z,r,r*.92,r,'f',{ tag:'fur' }); mark('fur','f2',(x,y)=>((x*1.7+y+200)%5)<1.2&&((y*1.3+x*.3)%4)<2); E(54,44,24,2.6,2.8,2,cl>1 ? 'b' : 'P2'); }
    /* ---- Lights of a masterwork ---- */
    if(ga>2) for(let i=0;i<3;i++){ const q = (f+i/3)%1; E(hx-4+i*4+sin(i*3+q*5),hy-3-q*13,30,1.2*(1-q)+.5,1.2*(1-q)+.6,1,'O'); }
    ground = sit; if(bo>2) for(const [x,y,t] of [[33,88,.1],[72,90,.55],[51,93,.8]]){ const q = (f+t)%1; if(q<.7) E(x+sin(q*6)*2,y-q*7,26,1.4,1.4,1.2,'J'); } ground = false;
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
    a2:[a[0],a[1],a[2]*.62], h, a, q:TRIM[L.cloth%TRIM.length], p:TRIM[L.cloth%TRIM.length], s:[42,20,82], s2:[250,10,46], s3:[54,8,76], a3:[a[0]-4,a[1],a[2]*.44], t:[226,16,30], d:[22,44,27], d2:[24,44,36],
    w1:[34,13,43], w2:[26,16,24], w3:[28,18,17], w4:[40,38,72], w5:[30,38,52], W:[34,46,60], W2:[26,46,38], n:[20,48,29], u:[34,40,58], i:[222,12,58], y:[42,82,54], y2:[48,60,86], y3:[40,66,60], Y:[36,78,46], g:[158,58,40], c:[150,50,70], G:[130,80,92], Q:[158,70,46], r:[354,72,46], P:[274,50,44], P2:[278,58,64], b:[206,80,58],
    v:[248,38,52], V:[238,46,24], z:[246,46,74], u2:[248,40,42], f:[214,34,90], f2:[222,30,76], R:[8,72,40], m:[210,42,70], o:[14,56,50], S:[246,6,42], j:[166,62,44], j2:[160,76,80], J:[86,90,72], O:[34,96,62], k:[250,14,14], w:[48,60,95], ...headMats(L, s, h) }; };
  const names = {}, key = (L, G, pose) => 'hero_'+[L.skin,L.hair,L.tint,L.eyes,L.cloth,L.beard||'none',(L.extra||[]).join('+'),L.build||'medium',L.outfit||'tunic',['bramble','king','yeti','dragon','golem','toad'].map(k=>G[k]|0).join(''),pose].join('_');
  // The name of a model for this look and gear. Each one is made once, from a copy: its later frames must not follow a look that was changed meanwhile.
  function model(L, G={}, pose='idle'){ G = { ...G }; if(L.helm===false) G.king = 0; if(pose.startsWith('sit')) G.king = G.golem = 0; const k = key(L, G, pose); if(!names[k]){ names[k] = 1; L = { ...L, extra:[...(L.extra||[])] }; const left = pose.endsWith('<'), p = left ? pose.slice(0,-1) : pose, col = mats(L)(); MODELS[k] = { f:f=>({ ...draw(f, L, G, p, left), mats:mats(L) }), ms:p==='swing' ? 1050 : 2800, n:64, fit:4/3 }; SPR[k] = { pal:{ a:col.a } }; } return k; }
  return { model, CHOICES, HEAD, HEADHELM, SKIN, TINT, EYES, CLOTH, HAIR, rgb, N:64 };
})();
