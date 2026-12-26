/* ============ Companions in 16-bit ============ */
// Companions are small models made of lit shapes, drawn as 48x48 pixels with six tones per colour (air: it hovers, so its shadow stays on the ground).
// To add one, write a function that takes f (0 to 1, a point in its movement) and returns its shapes, and give it colours in 15.
// Space is 100x100 with the ground near 95. Colour letters are the ones in SPR, so shiny and custom colours carry over. mats() adds colours made from those.
// Friend cards hold the same models at 40x40 (45-friends).
const MOD_N = 48, MOD_TONES = 6;
const MODKIT = (()=>{
  const TAU = Math.PI*2, sin = Math.sin, cos = Math.cos, rad = d => d*Math.PI/180, lerp = (a,b,t)=>a+(b-a)*t;
  // E: a rounded lump. T: a tube through points (limbs, tails, feathers); its colour can change along it. F: a flat shape such as an ear or a wing.
  const E = (x,y,z,rx,ry,rz,m,o={}) => { const a = rad(o.rot||0), c = cos(a), s = sin(a), w = Math.hypot(rx*c,ry*s), h = Math.hypot(rx*s,ry*c); return { k:0, x,y,z,rx,ry,rz,m,c,s, tag:o.tag, top:z+rz, box:[x-w,y-h,x+w,y+h] }; };
  function T(pts, r0, r1, m, o={}){
    const P = [], n = 7, at = i => pts[Math.max(0,Math.min(pts.length-1,i))];
    for(let i=0;i<pts.length-1;i++) for(let j=0;j<n;j++){ const t = j/n, a = at(i-1), b = at(i), c = at(i+1), d = at(i+2); P.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t))); }
    P.push(at(pts.length-1)); const rr = o.r || (t=>r0+(r1-r0)*t), xs = P.map(p=>p[0]), ys = P.map(p=>p[1]); let R = 0; for(let i=0;i<=20;i++) R = Math.max(R, rr(i/20));
    return { k:1, P, rr, R, R2:R*R*1.02, z:o.z||0, m, tag:o.tag, top:(o.z||0)+R, box:[Math.min(...xs)-R,Math.min(...ys)-R,Math.max(...xs)+R,Math.max(...ys)+R] }; }
  const F = (pts, z, m, o={}) => { const xs = pts.map(p=>p[0]), ys = pts.map(p=>p[1]); return { k:2, pts, z, m, tag:o.tag, bev:o.bev||5, tilt:o.tilt||[0,0], top:z+2, box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)] }; };
  // Eyes are placed by hand, pixel by pixel, because they carry the whole face. px is open, lid is closed.
  const eye = (x,y,b=[104,62,38]) => ({ x, y, col:{ k:[24,14,16], w:[255,255,255], b }, px:['.kk.','kwkk','kkbk','.kk.'], lid:['....','....','kkkk','....'] });
  const bigEye = (x,y,b,l) => ({ x, y, col:{ k:[24,14,16], w:[255,255,255], b, l }, px:['.bbbb.','bbkkbb','bkwkkb','bkkkkb','blkklb','.llll.'], lid:['......','......','......','kkkkkk','.kkkk.','......'] });
  const dotEye = (x,y,b) => ({ x, y, col:{ k:[24,14,16], w:[255,255,255], b }, px:['.kkk.','kwwkk','kwkkk','kkkbk','kkbbk','.kkk.'], lid:['.....','.....','.....','k...k','.kkk.','.....'] });
  return { TAU, sin, cos, rad, lerp, E, T, F, eye, bigEye, dotEye };
})();
const MODELS = (()=>{
  const { TAU, sin, cos, rad, lerp, E, T, F, eye } = MODKIT;
  function cat(f){
    const w=sin(f*TAU), b=.8*sin(f*TAU), sw=w*5, hx=sin(f*TAU)*.8, hy=b*.9;
    const band=t=>t>.82?'c':(t*7%1<.36&&t>.12)?'d':'a';
    const H=(x,y)=>[x+hx,y+hy];
    return { parts:[ T([[68,87],[81,88],[89+sw*.4,76],[84+sw*.8,60],[88+sw,48]],5.2,4,band,{z:-6}),
        E(51,72+b*.3,0,20,22-b*.4,15,'a',{tag:'body'}), E(34,85,4,10,9,11,'a',{tag:'hip'}), E(67,84,4,13,11,12,'a',{tag:'hip'}),
        E(47,69+b*.4,9,11,14,10,'c'), T([[42,70],[41,82],[41,91]],5.4,4.6,'a',{z:14}), T([[55,70],[56,82],[56,91]],5.4,4.6,'a',{z:14}), E(40,92.5,17,6.2,3.8,6,'c'), E(57,92.5,17,6.2,3.8,6,'c'), E(70,93,14,8,3.4,6,'c'),
        F([H(26,33),H(25,8),H(45,21)],14,'a',{bev:6,tilt:[-.2,-.1]}), F([H(71,33),H(72,8),H(52,21)],14,'a',{bev:6,tilt:[.25,-.1]}), F([H(30,27),H(29,14),H(40,22)],19,'x',{bev:3}), F([H(67,27),H(68,14),H(57,22)],19,'x',{bev:3}),
        E(48.5+hx,39+hy,18,24.5,19,18,'a',{tag:'head'}), E(40+hx,48+hy,26,9,7,10,'c'), E(57+hx,48+hy,26,9,7,10,'c'), E(48.5+hx,52+hy,27,6,4,8,'c'), E(48.5+hx,43.8+hy,37,3,2,3,'n') ],
      decals:[ { on:'head', m:'d', test:(x,y)=>{ x-=hx;y-=hy; return y<31 && (Math.abs(x-48.5)<1.7 || Math.abs(Math.abs(x-48.5)-6.5)<1.5&&y<28.5) || (y>35&&y<47&&Math.abs(x-48.5)>18.5&&(y%6)<2.4); } },
        { on:'body', m:'d', test:(x,y)=>x>58&&((y+x*.35)%8)<2.8 }, { on:'hip', m:'d', test:(x,y)=>x>60&&((y+x*.5)%8)<2.6&&y<88 } ],
      eyes:[37.5,59.5].map((x,i)=>({ x:x+hx, y:39+hy, col:{ k:[24,14,16], g:[96,196,84], l:[190,240,120], w:[255,255,255], d:[44,110,62], t:[140,58,20] }, px:['.kkkk.','kwgkgk','kggkgk','klgklk','.kkkk.'], lid:['......','......','kkkkkk','......'] })), mats:()=>({ n:[352,60,60] }) };
  }
  function phoenix(f){
    const w=sin(f*TAU), up=w*9, bob=-w*1.6, P=[], wing=t=>t<.42?'a':t<.7?'x':'c';
    for(const s of [-1,1]){ const X=v=>50+s*v; for(let i=0;i<7;i++){ const a=lerp(-74,32,i/6)-up*(1-i/9), L=[34,40,42,40,35,28,20][i], sx=lerp(16,8,i/6), sy=lerp(38,53,i/6)+bob, c=cos(rad(a)), d=sin(rad(a)); P.push(T([[X(sx*.5),sy],[X(sx+c*L*.5),sy+d*L*.5-3],[X(sx+c*L),sy+d*L]],0,0,wing,{z:-6+i*1.2,r:t=>t<.65?3.2+t*2.2:Math.max(.5,4.6*(1-(t-.65)/.37))})); }
      P.push(T([[X(6),46+bob],[X(16),38+bob-up*.25],[X(25),30+bob-up*.55]],6.5,4,'a',{z:5}));
      for(let i=0;i<3;i++) P.push(E(X(12+i*5),43+bob-i*4-up*.2,9,4.4,5.4,4,i%2?'x':'a',{rot:s*30})); }
    for(let i=0;i<5;i++){ const q=i-2, s=sin(f*TAU-1-Math.abs(q)*.5)*3.5; P.push(T([[50+q*2,64+bob],[50+q*7+s*.4,78],[50+q*11+s,97-Math.abs(q)*5]],0,0,t=>t<.4?'a':t<.72?'x':t<.9?'c':'v',{z:-3-Math.abs(q),r:t=>t<.75?2.6+t*2:Math.max(.4,4.3*(1-(t-.75)/.27))})); }
    P.push(E(50,54+bob,6,11.5,16,11,'a'), E(49,57+bob,12,7.5,11,8,'x',{tag:'chest'}), E(50,34+bob,14,9.8,9.4,10,'a'), E(50,38+bob,19,6.5,5,6.5,'x'));
    for(const [dx,dy,h] of [[0,-19,2.6],[-6,-15,2.2],[6,-15,2.2]]) P.push(T([[50+dx*.3,28+bob],[50+dx*.8+w,20+bob],[50+dx*1.5+w*2,28+dy+bob]],h,.5,t=>t<.5?'x':'c',{z:12}));
    P.push(F([[46.2,37+bob],[53.8,37+bob],[50,45.5+bob]],30,'y',{bev:3}));
    return { glow:{ c:.6, v:.72 }, parts:P, decals:[{ on:'chest', m:'c', test:(x,y)=>((y-bob)%5)<1.7&&((Math.floor((y-bob)/5)%2?x:x+2.5)%5)<3 }],
      eyes:[45,55].map(x=>({ x, y:33.5+bob, col:{ k:[40,10,14], w:[255,255,255], g:[255,226,110] }, px:['wk','kk'], lid:['..','kk'] })), mats:P=>({ v:[P.c[0]+6,100,82] }) };
  }
  function dragon(f){
    const w=sin(f*TAU), b=w*.8, fl=w*4, P=[], X=(s,v)=>50+s*v, nx=w*1.1, hy=b;
    for(const s of [-1,1]){ const tip=[X(s,45),14-fl], el=[X(s,27),22-fl*.6], sh=[X(s,9),50], e1=[X(s,47),44-fl*.6], e2=[X(s,38),60-fl*.3], e3=[X(s,24),66];
      P.push(F([sh,el,tip,[X(s,43),31-fl*.8],e1,[X(s,38),48-fl*.4],e2,[X(s,29),57],e3],-14,'m',{bev:4,tilt:[s*.15,.12]}));
      P.push(T([sh,el],3.6,2.8,'a',{z:-9}), T([el,tip],2.8,1,'a',{z:-9}), T([el,[X(s,39),33-fl*.6],e1],1.9,.7,'a',{z:-11}), T([el,[X(s,34),42-fl*.4],e2],1.9,.7,'a',{z:-11}), T([el,[X(s,26),46],e3],1.9,.7,'a',{z:-11}), T([el,[X(s,26),16-fl*.6]],1.6,.4,'x',{z:-7})); }
    P.push(T([[62,86],[78,93],[90,87],[89+w*3,75],[82+w*4,69]],7,2,'a',{z:-4}), F([[77+w*4,72],[80+w*4,58],[90+w*4,67],[84+w*4,73]],-1,'d',{bev:3}));
    P.push(E(50,70,0,18,20,15,'a'), E(49,71+b*.3,7,11.5,17,11,'y',{tag:'belly'}), E(33,84,5,10,10,11,'a'), E(67,84,5,10,10,11,'a'), E(31,93,12,8.5,4,6,'a'), E(69,93,12,8.5,4,6,'a'));
    for(const s of [-1,1]){ P.push(T([[X(s,15),60],[X(s,18),69],[X(s,11),76]],4.6,3.6,'a',{z:12})); for(let i=0;i<3;i++){ P.push(E(X(s,14+i*5),94.5,18,1.7,2.2,2,'x')); P.push(E(X(s,8.5+i*2.8),78.5,17,1.2,2,2,'x')); } }
    P.push(T([[50,58],[50+nx*.5,48],[49+nx,38+hy]],10,8.5,'a',{z:7}), T([[49,60],[49+nx*.5,50],[48.5+nx,42+hy]],6.5,5.5,'y',{z:13,tag:'belly'}));
    for(const s of [-1,1]) P.push(T([[X(s,8)+nx,22+hy],[X(s,14)+nx,14+hy],[X(s,13)+nx,4+hy]],3.4,.6,t=>t<.25?'d':'x',{z:15}), F([[X(s,13)+nx,30+hy],[X(s,24)+nx,24+hy],[X(s,20)+nx,34+hy],[X(s,13)+nx,37+hy]],12,'m',{bev:3}));
    P.push(E(50+nx,28+hy,18,15,12,13,'a'), E(50+nx,37+hy,25,11.5,8,12,'a'), E(50+nx,42.5+hy,25,9,4,10,'y'), E(42+nx,24+hy,29,5.5,2.6,4,'d',{rot:20}), E(58+nx,24+hy,29,5.5,2.6,4,'d',{rot:-20}), E(46+nx,34.5+hy,36,1.4,1,2,'k'), E(54+nx,34.5+hy,36,1.4,1,2,'k'), E(50+nx,19+hy,28,2.2,4,4,'x'));
    for(const s of [-1,1]) P.push(F([[X(s,5.5)+nx,40.5+hy],[X(s,8.5)+nx,40+hy],[X(s,7)+nx,45.5+hy]],40,'x',{bev:1.5}));
    return { parts:P, decals:[{ on:'belly', m:'o', test:(x,y)=>(y+Math.abs(x-49)*.25)%6<1.5 }],
      eyes:[42.5,57.5].map((x,i)=>({ x:x+nx, y:28.5+hy, col:{ k:[28,6,10], y:[255,206,60], l:[255,246,170], o:[240,130,30] }, px:i?['yky','.ko']:['yky','ok.'], lid:['...','kkk'] })), mats:P=>({ m:[P.a[0]+12,P.a[1],P.a[2]*.9], o:[P.y[0]-14,P.y[1]*.9,P.y[2]*.76], k:[P.a[0]-10,55,12] }) };
  }
  function dog(f){
    const w = sin(f*TAU), b = sin(f*TAU*.5)*.6, wag = w*7, hx = sin(f*TAU*.5)*.8, ear = w*.8, H = (x,y)=>[x+hx,y+b];
    return { parts:[ T([[66,86],[79,81],[85+wag*.5,68],[86+wag,55]],5.6,3.2,t=>t>.76?'c':'a',{z:-6}),
        E(51,72,0,20,22,15,'a',{tag:'body'}), E(34,85,4,11,9,11,'a'), E(67,84,4,13,11,12,'a',{tag:'hip'}), E(48,71,9,12,15,10,'c'),
        T([[41,69],[40,82],[40,91]],5.8,5,'a',{z:14}), T([[56,69],[57,82],[57,91]],5.8,5,'a',{z:14}), E(39,92.5,17,6.8,4,6,'c'), E(58,92.5,17,6.8,4,6,'c'), E(71,93,14,8,3.4,6,'c'),
        T([H(35,54),H(48.5,60),H(62,54)],3,3,'x',{z:17}), E(48.5+hx,63.5+b,24,3.6,3.8,3,'y'),
        E(48.5+hx,35+b,18,21.5,18.5,17,'a',{tag:'head'}), E(48.5+hx,46+b,27,12.5,9.5,12,'c',{tag:'snout'}), E(48.5+hx,55+b+w*.4,27,4,5+w*.6,6,'t',{tag:'tongue'}), E(48.5+hx,41+b,38,4.8,3.2,4,'n'),
        T([H(32,22),H(23-ear,30),H(22-ear,43),H(25-ear,51)],5,7,'d',{z:24}), T([H(65,22),H(74+ear,30),H(75+ear,43),H(72+ear,51)],5,7,'d',{z:24}) ],
      decals:[ { on:'head', m:'c', test:(x,y)=>Math.abs(x-hx-48.5) < 2+Math.max(0,y-b-24)*.16 }, { on:'head', m:'d', test:(x,y)=>((x-hx-59)/7.5)**2+((y-b-33)/8)**2<1 },
        { on:'snout', m:'n', test:(x,y)=>Math.abs(x-hx-48.5)<.9&&y-b>43&&y-b<51 || Math.abs(y-b-51+Math.abs(x-hx-48.5)*.22)<.9&&Math.abs(x-hx-48.5)<8 } ],
      eyes:[38.5,58.5].map(x=>({ x:x+hx, y:34+b, col:{ k:[24,14,16], w:[255,255,255], b:[104,62,38] }, px:['.kk.','kwkk','kkbk','.kk.'], lid:['....','....','kkkk','....'] })), mats:()=>({ t:[352,68,66], n:[340,20,16] }) };
  }
  function parrot(f){
    const w = sin(f*TAU), b = w*.8, tx = sin(f*TAU+.6)*1.8, up = Math.max(0,sin(f*TAU*2-1))*4, P = [], H = (x,y)=>[x+tx,y+b];
    P.push(T([[20,90],[50,93],[80,89]],2.8,2.2,'d',{z:-2}), T([[70,90],[77,84],[82,83]],1.6,1.1,'d',{z:-2}));
    for(let i=0;i<4;i++) P.push(T([[41-i*1.2,62+i*2.4],[27+i*1.4-w*.5,78+i*2.2],[9+i*5.5-w*1.4,97-(i%2)*2]],0,0,['a','z','a','x'][i],{z:2-i*2,r:t=>t<.8?4-t*.8:Math.max(.6,3.4*(1-(t-.8)/.24))}));
    P.push(E(50,52+b*.4,0,15.5,26,14,'a',{rot:35,tag:'chest'}));
    for(const x of [49,57]) P.push(T([[x-1,78],[x,85],[x,89]],3,2,'g',{z:8}), T([[x-2.5,90],[x+3,90]],2.1,1.7,'g',{z:10}));
    for(let i=0;i<5;i++) P.push(T([[52-i*.6,40+i*2.6],[38+i*3-up*.8,60+i*2.6-up*.5],[19+i*6.2-up*1.6,87-i*3.2-up*1.2]],0,0,t=>t<.34?'a':t<.56?'x':'z',{z:11+i*1.1,r:t=>t<.72?4.4+t*1.6:Math.max(.6,5.6*(1-(t-.72)/.31))}));
    P.push(E(51,43+b*.4,14,10,12.5,8.5,'a',{rot:35}));
    P.push(E(64+tx,27+b,10,15.5,15,14,'a',{tag:'head'}), E(70+tx,28.5+b,17,9,8.5,8,'c',{tag:'face'}),
      T([H(77,20),H(87,24),H(88.5,33),H(85,40)],0,0,'c',{z:16,r:t=>t<.4?6.6-t*2:Math.max(.8,5.8*(1-(t-.4)/.66))}), E(79.5+tx,35.5+b,13,5,4,5,'n'),
      T([H(58,15),H(50,11),H(43+w,12)],3.2,.8,'a',{z:10}), T([H(62,14),H(56,8),H(49+w,6)],3.2,.8,'a',{z:11}), T([H(66,14),H(63,7),H(57+w,3)],2.8,.8,'x',{z:9}));
    return { parts:P, decals:[ { on:'face', m:'a', test:(x,y)=>y-b>30.5&&((y-b)%3)<1&&x-tx<75 }, { on:'chest', m:'o', test:(x,y)=>x>50&&(y%6)<1.8&&(((Math.floor(y/6)%2?x:x+3.5)%7)<4.6) } ],
      eyes:[{ x:69.5+tx, y:25+b, col:{ k:[20,14,18], w:[255,255,255], y:[250,214,90] }, px:['.kk.','kwky','kkky','.kk.'], lid:['....','....','kkkk','....'] }], mats:P=>({ g:[P.d[0],16,48], n:[P.d[0],30,18], o:[P.a[0]-6,P.a[1],P.a[2]*.84] }) };
  }
  return { cat:{ f:cat, ms:2600 }, dog:{ f:dog, ms:1500 }, parrot:{ f:parrot, ms:2400 }, phoenix:{ f:phoenix, ms:1500 }, reddragon:{ f:dragon, ms:2600 } };
})();
const MOD_FRAMES = 12, AO_X = [-1,0,-1,1,0], AO_Y = [0,-1,-1,0,1], AO_W = [.5,1,.7,.35,.2], modFrameMemo = {}, MOD_KEEP = 240, MOD_LIGHT = [-.5,-.66,.56], MOD_DITH = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>((v+.5)/16-.5)*.14);
const REL = { x:new Uint8Array(16384), y:new Uint8Array(16384), m:new Uint8Array(16384), t:new Int8Array(16384), nx:new Int8Array(16384), ny:new Int8Array(16384), nz:new Int8Array(16384), z:new Int16Array(16384), ao:new Uint8Array(16384) };   // a sheet to note the relief on, used for every frame
// Work out one frame: which colour letter and tone (0 to 5, or -1 for the outline) every pixel gets. Colours come later, so every version of a companion shares this.
function modelFrame(name, i, n){   // n: pixels across, for the bosses, which are drawn in two sizes
  const N = n||MODELS[name].n||MOD_N, memoKey = name+'|'+N+'|'+i; if(modFrameMemo[memoKey]) return modFrameMemo[memoKey];
  const M = MODELS[name].f(i/MOD_FRAMES), fit = MODELS[name].fit||1, ox = 50-50*fit, oy = 96-96*fit, u = 100*fit/N, SS = 3, parts = M.parts.slice().sort((a,b)=>b.top-a.top), decals = M.decals||[], glow = M.glow||{};
  const h = { z:0, x:0, y:0, w:0, t:0 };   // the last thing hit(): height, the way it faces, and how far along a tube
  function hit(p, x, y, segs){
    if(p.k===0){ const B = p.box; if(x<B[0] || x>B[2] || y<B[1] || y>B[3]) return false; const dx = x-p.x, dy = y-p.y, a = (dx*p.c+dy*p.s)/p.rx, b = (-dx*p.s+dy*p.c)/p.ry, q = 1-a*a-b*b; if(q<=0) return false; const w = Math.sqrt(q), nx = a/p.rx, ny = b/p.ry, nz = w/p.rz, L = Math.sqrt(nx*nx+ny*ny+nz*nz); h.z = p.z+p.rz*w; h.x = (nx*p.c-ny*p.s)/L; h.y = (nx*p.s+ny*p.c)/L; h.w = nz/L; h.t = 0; return true; }
    if(p.k===1){ let bd = 1, br = 0; const n = p.P.length-1; for(const i of segs){ const A = p.P[i], B = p.P[i+1], vx = B[0]-A[0], vy = B[1]-A[1], k = ((x-A[0])*vx+(y-A[1])*vy)/(vx*vx+vy*vy||1), q = k<0 ? 0 : k>1 ? 1 : k, dx = x-A[0]-vx*q, dy = y-A[1]-vy*q, dd = dx*dx+dy*dy; if(dd>p.R2) continue; const t = (i+q)/n, r = p.rr(t), d = Math.sqrt(dd)/r; if(d<bd){ bd = d; br = r; h.x = dx/r; h.y = dy/r; h.t = t; } } if(!br) return false; h.w = Math.sqrt(1-bd*bd); h.z = p.z+br*h.w; return true; }
    let inside = false, dm = 1e18, ex = 0, ey = 0; const Q = p.pts, n = Q.length; for(let i=0,j=n-1;i<n;j=i++){ const ay = Q[j][1], by = Q[i][1]; if((ay>y)!==(by>y) && x<(Q[i][0]-Q[j][0])*(y-ay)/(by-ay)+Q[j][0]) inside = !inside; } if(!inside) return false;
    for(let i=0,j=n-1;i<n;j=i++){ const ax = Q[j][0], ay = Q[j][1], vx = Q[i][0]-ax, vy = Q[i][1]-ay; let q = ((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1); q = q<0 ? 0 : q>1 ? 1 : q; const dx = ax+vx*q-x, dy = ay+vy*q-y, d = dx*dx+dy*dy; if(d<dm){ dm = d; ex = dx; ey = dy; } } dm = Math.sqrt(dm); ex /= dm||1; ey /= dm||1; const b = Math.max(0,1-dm/p.bev)*.75; h.x = ex*b+p.tilt[0]; h.y = ey*b+p.tilt[1]; h.w = Math.sqrt(Math.max(.05,1-h.x*h.x-h.y*h.y)); h.z = p.z+(1-b)*2; h.t = 0; return true; }
  // Every pixel is looked at in nine spots. The colour most of them show wins, and their light is averaged. bufM is '' where there is nothing.
  const bufM = Array(N*N).fill(''), bufL = new Float64Array(N*N), bufZ = new Float64Array(N*N), bufN = new Float32Array(N*N*3), nX = [], nY = [], nW = [], near = [], nearSegs = [], ms = [], count = [], light = [];
  for(const p of parts) p.marks = p.tag ? decals.filter(d=>d.on===p.tag) : [];
  for(let j=0;j<N;j++){ const y0 = j*u+oy, row = parts.filter(p=>p.box[1]<=y0+u && p.box[3]>=y0); if(!row.length) continue; for(let i=0;i<N;i++){
    const x0 = i*u+ox; near.length = nearSegs.length = 0; for(let r=0;r<row.length;r++){ const p = row[r], B = p.box; if(B[0]>x0+u || B[2]<x0) continue;
      let segs = null; if(p.k===1){ segs = []; const cx = x0+u/2, cy = y0+u/2, R = p.R+u*.75, Q = p.P; for(let s=0;s<Q.length-1;s++){ const A = Q[s], C = Q[s+1], ax = A[0], ay = A[1], bx = C[0], by = C[1]; if((ax<bx?ax:bx)-R<cx && (ax>bx?ax:bx)+R>cx && (ay<by?ay:by)-R<cy && (ay>by?ay:by)+R>cy) segs.push(s); } if(!segs.length) continue; } near.push(p); nearSegs.push(segs); }
    if(!near.length) continue; ms.length = 0; let n = 0, zs = 0;
    for(let b=0;b<SS;b++) for(let a=0;a<SS;a++){ const x = (i+(a+.5)/SS)*u+ox, y = (j+(b+.5)/SS)*u+oy; let z = -1e9, hx = 0, hy = 0, hw = 0, ht = 0, tp = null;
      for(let r=0;r<near.length;r++){ const p = near[r]; if(p.top<=z) break; if(hit(p,x,y,nearSegs[r]) && h.z>z){ z = h.z; hx = h.x; hy = h.y; hw = h.w; ht = h.t; tp = p; } } if(!tp) continue;
      let m = typeof tp.m==='function' ? tp.m(ht) : tp.m; for(const d of tp.marks) if(d.test(x,y)) m = d.m;
      let l = .2+.72*Math.max(0,hx*MOD_LIGHT[0]+hy*MOD_LIGHT[1]+hw*MOD_LIGHT[2])-.07*hy; if(glow[m]) l = Math.max(l,glow[m]); let q = ms.indexOf(m); if(q<0){ q = ms.push(m)-1; count[q] = light[q] = nX[q] = nY[q] = nW[q] = 0; } count[q]++; light[q] += l; nX[q] += hx; nY[q] += hy; nW[q] += hw; n++; zs += z; }
    if(n<5) continue; let q = 0; for(let k=1;k<ms.length;k++) if(count[k]>count[q]) q = k; const at = j*N+i; bufM[at] = ms[q]; bufL[at] = light[q]/count[q]; bufZ[at] = zs/n; bufN[at*3] = nX[q]/count[q]; bufN[at*3+1] = nY[q]/count[q]; bufN[at*3+2] = nW[q]/count[q]; } }
  const at = (x,y) => x<0||y<0||x>=N||y>=N ? '' : bufM[y*N+x], out = [], keys = []; let rn = 0; const face = (x,y,m,t,a,b,c,z,ao) => { let k = keys.indexOf(m); if(k<0) k = keys.push(m)-1; const d = 127/(Math.sqrt(a*a+b*b+c*c)||1); REL.x[rn] = x; REL.y[rn] = y; REL.m[rn] = k; REL.t[rn] = t; REL.nx[rn] = a*d; REL.ny[rn] = b*d; REL.nz[rn] = c*d; REL.z[rn] = z/u; REL.ao[rn] = 255*(1-ao*.55); rn++; }; let minX = N, maxX = 0, maxY = 0;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const m = bufM[y*N+x];
    if(!m){ const o = at(x+1,y)||at(x-1,y)||at(x,y+1)||at(x,y-1); if(o){ out.push([x,y,o,-1]); const near = (at(x-1,y)&&y*N+x-1)||(at(x+1,y)&&y*N+x+1)||(at(x,y-1)&&(y-1)*N+x)||(y+1)*N+x; face(x, y, o, -1, (at(x-1,y)?1:0)-(at(x+1,y)?1:0), (at(x,y-1)?1:0)-(at(x,y+1)?1:0), .3, bufZ[near], .1); } continue; }
    if(x<minX) minX = x; if(x>maxX) maxX = x; maxY = y; const z = bufZ[y*N+x]; let ao = 0; for(let k=0;k<5;k++){ const X = x+AO_X[k], Y = y+AO_Y[k]; if(ao<AO_W[k] && at(X,Y) && bufZ[Y*N+X]-z>4) ao = AO_W[k]; }   // shade where one part sits in front of another
    const tone = Math.max(0,Math.min(MOD_TONES-1,Math.floor((bufL[y*N+x]-ao*.24)*MOD_TONES+MOD_DITH[(y&3)*4+(x&3)]))); out.push([x,y,m,tone]); const k3 = (y*N+x)*3; face(x, y, m, tone, bufN[k3], bufN[k3+1], bufN[k3+2], z, ao); }
  const map = new Int16Array(N*N); for(let k=0;k<N*N;k++) map[k] = bufM[k] ? bufZ[k]/u : -999; const relief = { n:rn, keys, map }; for(const k in REL) relief[k] = REL[k].slice(0,rn);   // which way every pixel faces, for the light (54-light)
  const open = [], shut = [];   // an eye with a z is hidden by what stands in front of it
  for(const e of M.eyes||[]) for(const [G,L] of [[e.px,open],[e.lid,shut]]){ const X = Math.round((e.x-ox)/u-G[0].length/2), Y = Math.round((e.y-oy)/u-e.px.length/2); G.forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch!=='.' && !(e.z<bufZ[(Y+j)*N+X+i])) L.push([X+i,Y+j,'#'+e.col[ch].map(v=>v.toString(16).padStart(2,'0')).join('')]); })); }
  const kept = Object.keys(modFrameMemo); if(kept.length>=MOD_KEEP) delete modFrameMemo[kept[0]];   // the oldest one makes room
  return modFrameMemo[memoKey] = { out, relief, open, shut, minX, maxX, maxY: MODELS[name].air ? N-3 : maxY, mats:M.mats, N, glow };
}
// Pixels ([x, y, colour], row by row) painted on a canvas n wide, off from its edge, or all in one colour. Neighbours of the same colour go down in one stroke.
function pixelCanvas(px, n, off=0, one){
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = n;
  for(let i=0;i<px.length;){ const x = px[i][0], y = px[i][1], col = px[i][2]; let j = i+1; while(j<px.length && px[j][1]===y && px[j][0]===x+j-i && (one || px[j][2]===col)) j++; q.fillStyle = one||col; q.fillRect(x+off, y+off, j-i, 1); i = j; }
  return c; }
// Shadows lean to violet and highlights to yellow, the way 16-bit games picked their colours. A fourth number in a colour says how much of that lean its shadows get (your hero's skin: little, or it turns red).
function modelTone([h,s,l,lean=1], v){ const d = v-.55, to = (b,t) => h+(((b-h+540)%360+360)%360-180)*t; return hslc(d<0 ? to(285,Math.min(.34,-d*.55)*lean) : to(52,Math.min(.4,d*.6)), s*(d<0?1-d*.1:1-d*.25), l+d*(d<0?l*1.15:(100-l)*.95)); }
// One frame in its final colours: { out, open, shut } as [x, y, colour].
function modelInk(name, opts, F){   // the colour of a letter in one of its tones
  const sp = SPR[name], shiny = !!opts.shiny, hand = shiny && sp.shinyPal, shift = (shiny && !hand ? (sp.shinyShift!=null ? sp.shinyShift : 150) : 0)+(opts.hue||0), pal = Object.assign({}, hand ? sp.shinyPal : sp.pal, opts.pal||{}), memo = {};
  for(const k in pal) pal[k] = [pal[k][0]+shift, Math.min(100,pal[k][1]+(shiny?10:0)), Math.min(96,pal[k][2]+(shiny?4:0))]; const all = Object.assign({ w:[45,35,93], k:[255,25,9] }, F.mats ? F.mats(pal) : {}, pal);
  const ink = (m,t) => memo[m+t] = memo[m+t] || (opts.locked ? (t<0?'#000':'#2c2522') : t<0 ? modelTone([all[m][0],all[m][1],all[m][2]*.55],0) : modelTone(all[m],t/(MOD_TONES-1))); ink.pal = pal; return ink; }
function modelPixels(name, opts, i){
  const F = modelFrame(name, i||0, opts.n), col = modelInk(name, opts, F), pal = col.pal;
  return { ...F, out:F.out.map(([x,y,m,t])=>[x,y,col(m,t),m,t]), glowCol: modelTone(pal.a||pal.y,.85) };
}
// A companion or boss as a picture. locked: only its shape, in the dark.
function sprSVG(name, opts){
  if(!MODELS[name]) name = 'slime'; const N = opts.n||MODELS[name].n||MOD_N, width = opts.width||96, key = [name,N,!!opts.shiny,!!opts.locked,opts.hue||0,JSON.stringify(opts.pal||'')].join('|'), P = sprSVG.memo[key] = sprSVG.memo[key] || (()=>{ const p = modelPixels(name,opts,0), eyes = {}; if(!opts.locked) p.open.forEach(e=>eyes[e[0]+','+e[1]] = e[2]); const out = p.out.map(([x,y,c])=>[x,y,eyes[x+','+y]||c]); return { ...p, out, paths:pixelPaths(out) }; })();
  let extra = ''; const halo = c => { const id = 'mg'+(++sprSVG.n); extra += `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${N/2}" cy="${N*.53}" rx="${N/2}" ry="${N*.47}" fill="url(#${id})"/>`; };
  if(!opts.locked && opts.aura) halo(opts.aura); const tw = opts.shiny && !opts.locked ? modelTwinkles(P) : []; if(opts.shiny && !opts.locked) halo(P.glowCol);
  return `<svg viewBox="0 0 ${N} ${N}" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${extra}<ellipse cx="${(P.minX+P.maxX+1)/2}" cy="${Math.min(N-1.6,P.maxY+1.6)}" rx="${Math.max(6,(P.maxX-P.minX+1)*.38)}" ry="1.6" fill="#000" opacity=".38"/>${P.paths}${pixelPaths(tw)}</svg>`;
}
sprSVG.n = 0; sprSVG.memo = {};
const modelTwinkles = P => { const has = new Set(P.out.map(p=>p[0]+','+p[1])); return [[2,6],[43,10],[5,31],[44,32],[36,1]].map(p=>p.map(v=>Math.round(v*P.N/MOD_N))).filter(([x,y])=>!has.has(x+','+y)).map(([x,y])=>[x,y,'#fff6b0']); };
