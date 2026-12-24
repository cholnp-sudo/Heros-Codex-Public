/* ============ Building blocks for the 16-bit bosses ============ */
// The bosses in the 19-models-boss-*.js files are put together from these parts: heads, wings, claws, flames, blades and patterns. Every boss still gets its own shape.
// A boss is a function that draws by calling E, T, F and the parts below; it returns { glow, mats } if it needs them. bossModel() turns it into a model.
// Space is 100x100 with the ground near 95, as in 19-companion-models.js. mirror() draws the left half (x under 50) and its reflection. at() moves, scales and turns whatever is drawn inside it, around 0,0.
// Colours every boss can use besides a, c, x and y: d a in shadow, h a in light, q c in shadow, j x in shadow, e bone, w white, k black, t mouth, r red, o orange, g gold glow, n wood, s steel, i iron, z cold glow, v violet glow, m moss, b blue, p pink, l skin, u teal, f leather.
const BOSSKIT = (()=>{
  const { TAU, sin, cos, rad, lerp, E:e0, T:t0, F:f0 } = MODKIT, abs = Math.abs, max = Math.max, min = Math.min, hyp = Math.hypot, atan = Math.atan2, floor = Math.floor;
  let P = [], eyes = [], deco = [], ph = 0;
  const E = (...a) => { P.push(e0(...a)); }, T = (...a) => { P.push(t0(...a)); }, F = (pts, z, m, o) => { P.push(f0(pts, z, m, { bev:3, ...o })); };
  const v = (k=0) => sin(ph*TAU+k), up = (k=0) => max(0, v(k)), run = (k=0) => (ph+k)%1;
  function move(p, o){
    const { x=0, y=0, s=1, rot=0, flip, z=0 } = o, C = cos(rad(rot)), D = sin(rad(rot)), q = ([a,b]) => { a *= flip ? -s : s; b *= s; return [x+a*C-b*D, y+a*D+b*C]; };
    if(p.px){ const [X,Y] = q([p.x,p.y]); return { ...p, x:X, y:Y, px:flip ? p.px.map(r=>[...r].reverse().join('')) : p.px, lid:flip ? p.lid.map(r=>[...r].reverse().join('')) : p.lid }; }
    if(p.k===0){ const [X,Y] = q([p.x,p.y]), c0 = flip ? -p.c : p.c, c = c0*C-p.s*D, n = c0*D+p.s*C, rx = p.rx*s, ry = p.ry*s, rz = p.rz*s, Z = p.z*s+z, w = hyp(rx*c,ry*n), h = hyp(rx*n,ry*c); return { ...p, x:X, y:Y, z:Z, rx, ry, rz, c, s:n, top:Z+rz, box:[X-w,Y-h,X+w,Y+h] }; }
    if(p.k===1){ const A = p.P.map(q), R = p.R*s, Z = p.z*s+z, xs = A.map(a=>a[0]), ys = A.map(a=>a[1]), rr = p.rr; return { ...p, P:A, rr:t=>rr(t)*s, R, R2:R*R*1.02, z:Z, top:Z+R, box:[min(...xs)-R,min(...ys)-R,max(...xs)+R,max(...ys)+R] }; }
    const A = p.pts.map(q), xs = A.map(a=>a[0]), ys = A.map(a=>a[1]), u = flip ? -p.tilt[0] : p.tilt[0], Z = p.z*s+z; return { ...p, pts:A, z:Z, top:Z+2, bev:p.bev*s, tilt:[u*C-p.tilt[1]*D, u*D+p.tilt[1]*C], box:[min(...xs),min(...ys),max(...xs),max(...ys)] };
  }
  const at = (x, y, s, fn, o={}) => { const a = P.length, b = eyes.length; fn(); for(const [L,n] of [[P,a],[eyes,b]]) for(let i=n;i<L.length;i++) L[i] = move(L[i], { x, y, s, ...o }); };
  const bob = (dy, fn, dx=0) => at(dx, dy, 1, fn);
  const mirror = fn => { const a = P.length, b = eyes.length; fn(); for(const [L,n] of [[P,a],[eyes,b]]) for(let i=n,e=L.length;i<e;i++) L.push(move(L[i], { x:100, flip:true })); };
  const sides = fn => { for(const s of [-1,1]) fn(s, q=>50+s*q); };
  // Small shapes
  const ray = (x,y,a,L) => [x+cos(rad(a))*L, y+sin(rad(a))*L];
  const spike = (x,y,a,L,r,m='e',z=10,tag) => T([[x,y],ray(x,y,a,L*.5),ray(x,y,a,L)],r,.35,m,{z,tag});
  const claws = (x,y,n,gap,L,z=20,m='e',r=1.5) => { for(let i=0;i<n;i++){ const q = i-(n-1)/2; T([[x+q*gap,y],[x+q*gap*1.15,y+L*.6],[x+q*gap*1.1,y+L]],r,.4,m,{z}); } };
  // Teeth along a curve from (x0,y0) to (x1,y1): L long, pointing down, or up if L is under 0. sag bends the row in the middle.
  const teeth = (x0,y0,x1,y1,n,L,z=30,m='w',sag=0) => { const g = (x1-x0)/n; for(let i=0;i<n;i++){ const q = (i+.5)/n, x = lerp(x0,x1,q), y = lerp(y0,y1,q)+sag*4*q*(1-q); F([[x-g*.48,y],[x+g*.48,y],[x+g*.06,y+L*(i%2?.78:1)]],z,m,{bev:1}); } };
  const flame = (x,y,h,w,z=20,k=0,ms='rog') => [...ms].forEach((m,i)=>{ const q = 1-i*.28, H = h*q*(1+v(k+i)*.08), W = w*q, S = v(k+i*.6)*w*.22; F([[x-W*.5,y-H*.12],[x-W*.3,y],[x+W*.3,y],[x+W*.5,y-H*.12],[x+W*.34+S*.4,y-H*.5],[x+S,y-H],[x-W*.12+S*.5,y-H*.62],[x-W*.36+S*.2,y-H*.42]],z+i*2.4,m,{bev:1.4}); });
  // Lightning from one point to another; it jumps with every k
  const bolt = (x0,y0,x1,y1,z=30,m='y',r=1,k=0,n=5) => { const L = hyp(x1-x0,y1-y0), a = [-(y1-y0)/L,(x1-x0)/L]; let p = [x0,y0]; for(let i=1;i<=n;i++){ const q = i/n, j = i===n ? 0 : (i%2?1:-1)*L*.1*(1+.5*v(k*2.3+i)), b = [lerp(x0,x1,q)+a[0]*j,lerp(y0,y1,q)+a[1]*j]; T([p,b],r*(1.2-q*.6),r*(1.1-q*.6),m,{z}); p = b; } };
  const rising = (n, fn) => { for(let i=0;i<n;i++) fn(i, (ph+i/n)%1); };
  const chain = (pts, z, m='s', r=2.2) => pts.slice(1).forEach((b,i)=>{ const a = pts[i], n = max(1,Math.round(hyp(b[0]-a[0],b[1]-a[1])/(r*1.7))); for(let j=0;j<n;j++){ const q = j/n; E(lerp(a[0],b[0],q),lerp(a[1],b[1],q),z+(j%2),(j%2?.62:1.15)*r,r*(j%2?1.15:.72),r*.7,m,{rot:atan(b[1]-a[1],b[0]-a[0])*57.3}); } });
  const crown = (x,y,w,h,z=30,m='y',gem='r') => { F([[x-w,y],[x-w*1.15,y-h],[x-w*.52,y-h*.52],[x,y-h*1.2],[x+w*.52,y-h*.52],[x+w*1.15,y-h],[x+w,y]],z,m,{bev:1.6}); T([[x-w,y],[x,y+w*.12],[x+w,y]],w*.13,w*.13,m,{z:z+1}); E(x,y-h*.32,z+3,w*.17,w*.2,1.4,gem); };
  const eyeball = (x,y,r,z,iris='g',lx=0,ly=0,shut) => { E(x,y,z,r*1.2,r*1.14,r*.9,'d'); E(x,y,z+2,r,r*(shut?.16:.92),r,shut?'k':'w'); if(!shut){ E(x+lx*r,y+ly*r,z+r*.9+1,r*.54,r*.58,2,iris); E(x+lx*r,y+ly*r,z+r*.9+2.4,r*.27,r*.36,1.4,'k'); E(x+lx*r-r*.2,y+ly*r-r*.22,z+r*.9+4,r*.13,r*.13,.8,'w'); } };
  // A blade held at 0,0 and pointing along angle a. o: w how wide, m its colour, grip, guard, curve
  const sword = (x,y,a,L,z=26,o={}) => at(x,y,1,()=>{ const { w=2.6, m='s', grip=7, guard='y', curve=0 } = o; F([[2,-w],[L*.5,-w+curve*.6],[L*.86,-w*.9+curve],[L,curve*1.3],[L*.86,w*.7+curve],[L*.5,w+curve*.6],[2,w]],z,m,{bev:w*.8,tag:'blade'}); T([[-grip,0],[1,0]],1.5,1.5,'n',{z:z+1}); if(guard) T([[2,-w*1.9],[2.6,0],[2,w*1.9]],1.4,1.4,guard,{z:z+2}); E(-grip,0,z+2,1.8,1.8,1.8,guard||'n'); },{rot:a});
  const hand = (x,y,r,m,z=24,a=90) => { E(x,y,z,r,r*.92,r*.9,m); for(const d of [-1,0,1]) T([ray(x,y,a+d*34,r*.5),ray(x,y,a+d*30,r*1.25)],r*.4,r*.32,m,{z:z+2}); };
  const paw = (x,y,r,m,z=16,n=3,nail='e') => { E(x,y,z,r,r*.55,r*.9,m); for(let i=0;i<n;i++){ const q = i-(n-1)/2; E(x+q*r*.62,y+r*.18,z+r*.55,r*.32,r*.32,r*.4,m); T([[x+q*r*.66,y+r*.3],[x+q*r*.74,y+r*.72]],r*.16,.35,nail,{z:z+r*.95}); } };
  // Wings, for the left side; use them inside mirror(). lift raises the tips. Skin on finger bones, or rows of feathers.
  const batWing = (sh, el, tips, z=-12, skin='c', bone='a', hook='e') => { const edge = []; tips.forEach((t,i)=>{ edge.push(t); const u = tips[i+1]; if(u) edge.push([(t[0]+u[0])/2+(el[0]-(t[0]+u[0])/2)*.2,(t[1]+u[1])/2+(el[1]-(t[1]+u[1])/2)*.2]); }); F([sh,el,...edge,[sh[0]-1,sh[1]+16]],z,skin,{bev:4,tilt:[-.14,.06],tag:'web'}); T([sh,el],4.2,3,bone,{z:z+6}); for(const t of tips) T([el,[(el[0]+t[0])/2-1,(el[1]+t[1])/2-1.4],t],2,.6,bone,{z:z+4}); if(hook) spike(el[0],el[1],-110,7,1.6,hook,z+7); };
  const featherWing = (x,y,a0,a1,n,L,z=-12,m1='c',m2='a',r=3.4) => { for(let i=0;i<n;i++){ const q = i/(n-1), a = lerp(a0,a1,q), l = L*(.72+.42*sin(q*Math.PI*.8+.35)); T([[x-q*3,y+q*7],ray(x-q*3,y+q*7,a,l*.55),ray(x-q*3,y+q*7+l*.06,a,l)],0,0,t=>t<.5?m2:m1,{z:z+i*.9,r:t=>t<.7?r*(.8+t*.5):r*1.15*(1-(t-.7)/.31)+.3}); } for(let i=0;i<n-1;i++){ const q = i/(n-1), a = lerp(a0,a1,q)+4; T([[x,y+q*7],ray(x,y+q*7,a,L*.42)],r*1.1,r*.5,m2,{z:z+n+i*.6}); } };
  // Eyes that blink: kind of eye, at x,y (dx apart from the middle on both sides)
  const LOOK = { slit:['cl.','.cc'], glow:['cc','lc'], tall:['c','l','c'], wide:['kccl','.cc.'], dot:['kk','kk'], bead:['wk','kk'], angry:['k...','ckk.','clc.'], sleepy:['kkk','.cc'], round:['.cc.','clkc','ckkc','.cc.'], spark:['.c.','clc','.c.'] };
  const COLD = [130,240,255], HOT = [255,214,96], RED = [255,86,60], GREEN = [140,255,160], VIOLET = [226,140,255];
  const look = (x,y,dx,kind='glow',c=HOT,l=[255,250,226],k=[26,14,18]) => { const px = LOOK[kind], lid = px.map((r,i)=>(i===px.length-1 ? 'k' : '.').repeat(r.length)); for(const s of dx ? [-1,1] : [1]) eyes.push({ x:x+s*dx, y, col:{ c, l, k, w:[255,255,255] }, px:s>0 && dx ? px.map(r=>[...r].reverse().join('')) : px, lid }); };
  // Heads, around 0,0 and about 24 wide
  function dragonHead(o={}){   // seen from the front
    const { m='a', jaw='a', z=20, open=0, horn='e', horns='back', brow='d', eye=HOT, kind='slit', snout=1, fangs=4, tag='hide' } = o;
    E(0,-1,z,10.4,8.6,9,m,{tag}); mirror0(()=>{ T([[-8,-4],[-9.6,-1],[-4,1.4]],2.2,1.4,brow,{z:z+7}); E(-8.6,3.4,z+1,4,4.4,5,m,{tag}); });
    E(0,6*snout,z+5,7.4,5.4,8,m,{tag}); E(0,3,z+7,5.4,4,7,m,{tag}); mirror0(()=>E(-2.8,5.4*snout,z+13,1.2,.9,1,'k')); E(0,(10+open*.5)*snout,z+3,6.2,2+open*.8,6,'k'); if(open>1.4) E(0,11+open*.9,z+6,3.2,1+open*.3,2,'t');
    T([[-6.4,9*snout+open*.6],[0,12*snout+open*1.4],[6.4,9*snout+open*.6]],2.1,2.1,jaw,{z:z+4}); teeth(-5.6,9*snout,5.6,9*snout,fangs,3,z+14,'w',1);
    if(horns==='back') mirror0(()=>T([[-7,-6],[-12,-11],[-12.6,-20]],2.8,.5,horn,{z:z-2})); if(horns==='wide') mirror0(()=>T([[-8,-5],[-17,-8],[-21,-17]],3,.5,horn,{z:z-2})); if(horns==='ram') mirror0(()=>T([[-7,-6],[-15,-11],[-19,-3],[-14,3],[-11,-1]],3.6,.8,horn,{z:z+2})); if(horns==='many') mirror0(()=>[[-6,-7,-98,15],[-9,-4,-140,15],[-10,1,-172,11],[-9,6,165,8]].forEach(([x,y,a,L])=>spike(x,y,a,L,2.1,horn,z-1))); if(horns==='nose'){ T([[0,2],[0,-5],[0,-15]],2.4,.5,horn,{z:z+13}); mirror0(()=>spike(-8,-5,-125,12,2.2,horn,z)); }
    if(eye) look(0,-1.4,5.6,kind,eye);
  }
  const mirror0 = fn => { const a = P.length, b = eyes.length; fn(); for(const [L,n] of [[P,a],[eyes,b]]) for(let i=n,e=L.length;i<e;i++) L.push(move(L[i], { flip:true })); };
  function dragonSide(o={}){   // looking left
    const { m='a', c='c', z=20, open=3, horn='e', horns=2, eye=HOT, tag='hide', L=1, beard } = o;
    E(2,-1,z,8.6,7,7.4,m,{tag}); F([[4,-7],[-4,-6],[-10*L,-2.4],[-17*L,-1.6],[-18.6*L,1.6],[-15*L,3.4],[-4,4],[6,5]],z+4,m,{bev:4,tag}); E(-16*L,-1.6,z+6,2.4,1.8,2,m); E(-16.6*L,-1.6,z+8,.8,.7,.6,'k');
    F([[5,3],[-4,4],[-14*L,3.4+open*.5],[-13.4*L,5+open],[-4,7+open*.8],[5,8]],z-1,'k'); F([[7,3],[4,8],[-3,8.6+open*.7],[-14*L,5+open*1.1],[-15*L,7.4+open*1.1],[-3,12+open*.8],[8,11]],z+2,m,{bev:2.4,tag}); E(-6*L,6.4+open*.6,z+1,5,1.1,1,'t');
    teeth(-16*L,3,0,4,6,3,z+7); teeth(-13*L,6+open*1.05,0,8+open*.7,5,-2.4,z+5); T([[5,-6],[0,-7.4],[-5,-4.6]],1.8,1.1,'d',{z:z+9}); for(let i=0;i<horns;i++) T([[5+i*2,-6+i*3],[13+i*2,-11+i*4],[21+i,-10+i*6]],2.7-i*.4,.5,horn,{z:z+3-i}); if(beard) for(let i=0;i<3;i++) spike(-2+i*4,11+open*.7-i,96,5,1.3,horn,z+1);
    if(eye) eyes.push({ x:-1.4, y:-2.4, col:{ c:eye, l:[255,250,226], k:[26,14,18] }, px:['cc.','.cl'], lid:['...','kkk'] });
  }
  function wolfHead(o={}){   // seen from the front
    const { m='a', c='c', z=20, open=0, eye=HOT, kind='slit', tag='fur' } = o;
    mirror0(()=>{ F([[-10,-3],[-11.4,-17],[-2.4,-8]],z,m,{bev:3,tag}); F([[-8.6,-6],[-9.8,-13.4],[-5,-8.4]],z+4,'j',{bev:1.4}); for(const [x,y,a,L] of [[-9,2,165,9],[-8.4,6,140,9],[-6,9,118,8]]) spike(x,y,a,L,3,m,z-2,tag); T([[-8,-4],[-6,-3.4],[-2,-.6]],1.7,1.1,'d',{z:z+8}); });
    E(0,0,z,10.4,9.4,9,m,{tag}); E(0,6,z+6,5.6,5,8,c); E(0,3,z+8,3.8,4.4,6,m); E(0,4.6,z+14.4,2.3,1.6,1.6,'k'); E(0,10+open*.6,z+5,4.4,1.3+open*.8,5,'k'); if(open>1){ E(0,11+open*.8,z+8,2.4,.8+open*.36,2,'t'); T([[-4,9.4+open],[0,12+open*1.6],[4,9.4+open]],1.6,1.6,c,{z:z+5}); } mirror0(()=>T([[-3.4,8.8],[-3.2,11.6]],1.1,.35,'w',{z:z+14}));
    if(eye) look(0,-1,4.8,kind,eye);
  }
  function skull(o={}){
    const { m='e', z=20, open=1, eye=GREEN, kind='glow', tag='bone', hollow='k' } = o;
    E(0,-3,z,10.4,10,10,m,{tag}); F([[-6.4,3],[6.4,3],[5.4,9],[-5.4,9]],z+7,m,{bev:2}); mirror0(()=>{ E(-4.4,-1,z+8.4,3.1,3.3,2,hollow); T([[-8,-4.6],[-4,-5.8],[-1.2,-3]],1.3,1,m,{z:z+10}); E(-7.6,3,z+5,2.4,1.8,2,m); }); F([[0,1.6],[1.6,5],[-1.6,5]],z+11,'k',{bev:.6});
    E(0,9+open,z+4,5,1.4+open*.8,4,'k'); F([[-6,6+open],[-4.6,9.4+open],[4.6,9.4+open],[6,6+open],[5,12.4+open*1.4],[0,14+open*1.4],[-5,12.4+open*1.4]],z+4,m,{bev:2}); for(let i=0;i<5;i++){ F([[-4.8+i*2,7.6],[-3.2+i*2,7.6],[-3.3+i*2,9.8],[-4.7+i*2,9.8]],z+10,'w',{bev:.5}); if(open>.4) F([[-4.8+i*2,10+open*1.3],[-3.2+i*2,10+open*1.3],[-3.3+i*2,8.4+open*1.3],[-4.7+i*2,8.4+open*1.3]],z+8,'w',{bev:.5}); }
    if(eye) look(0,-1,4.4,kind,eye);
  }
  function face(o={}){   // a person: skin l unless m says otherwise
    const { m='l', z=20, eye=[60,40,34], kind='bead', mouth='flat', nose=1, brow='k', w=1 } = o;
    E(0,0,z,8*w,9.4,8,m,{tag:'skin'}); E(0,5,z+2,6.4*w,5.4,6.6,m,{tag:'skin'}); if(nose) T([[0,-1],[0,2.6*nose]],1.2,1.6*nose,m,{z:z+8}); if(brow) mirror0(()=>T([[-5.8*w,-3.4],[-3.6*w,-4.4],[-1.4,-3]],.9,.8,brow,{z:z+8}));
    const M = { flat:[[-2.8,6],[0,6.2],[2.8,6]], smile:[[-3.6,5.2],[0,7.4],[3.6,5.2]], frown:[[-3,7],[0,5.6],[3,7]] }[mouth]; if(M) T(M,.75,.75,'k',{z:z+9}); if(mouth==='grin'){ F([[-4.6,4],[0,5.6],[4.6,4],[3,8],[0,9],[-3,8]],z+9,'k',{bev:.6}); teeth(-4,4.6,4,4.6,5,2,z+11,'w',.6); } if(mouth==='open') E(0,6.6,z+7,2.6,2+v()*.6,2,'k');
    if(eye) look(0,-.6,3.6*w,kind,eye);
  }
  // Ground to stand on, x from a to b
  const ground = (m, a=8, b=92, y=94, top) => { const n = Math.round((b-a)/14); for(let i=0;i<=n;i++){ const x = lerp(a+6,b-6,i/n); E(x,y+(i%2)*.8,8+i%2*4,9.4,3.6-(i%3)*.4,10,m,{tag:'ground'}); if(top) E(x+2,y-1.6+(i%2)*.8,13+i%2*4,7,1.7,8,top); } };
  // Patterns for a tag
  const paint = (on, m, test) => deco.push({ on, m, test });
  const scales = (on, m='d', s=5) => paint(on, m, (x,y)=>{ const r = floor((y+200)/s*1.25), u = ((x+200+(r%2)*s/2)%s)/s-.5, q = ((y+200)/s*1.25)%1; return abs(q-(1-u*u*3.4))<.2; });
  const fur = (on, m='d', s=4) => paint(on, m, (x,y)=>{ const r = floor((y+200)/s); return ((x+200+(r%3)*1.7+((y+200)%s)*.35)%(s*1.2))<.9 && (y+200)%s<s*.7; });
  const stripes = (on, m='d', gap=7, k=.4, w=2) => paint(on, m, (x,y)=>(((y+abs(x-50)*k+200)%gap)<w));
  const spots = (on, m='d', s=9, r=1.8) => paint(on, m, (x,y)=>{ const j = floor((y+200)/s); return hyp((x+200+(j%2)*s/2)%s-s/2,(y+200)%s-s/2)<r*(1+.35*sin(floor((x+200+(j%2)*s/2)/s)*5+j*3)); });
  const cracks = (on, m='o', w=.5) => paint(on, m, (x,y)=>abs(sin(x*.23+sin(y*.19)*1.6)*5+cos(y*.27+x*.07)*5-1.6)<w*1.5);
  const plates = (on, m='d', s=8) => paint(on, m, (x,y)=>(y+200)%s<1 || (x+200+(floor((y+200)/s)%2)*s*.6)%(s*1.2)<1);
  const folds = (on, m='d', g=8) => paint(on, m, (x,y)=>((x+(x-50)*(y-60)*-.006+sin(y*.09)*1.4+200)%g)<1.1);
  const shade = ([h,s,l],q) => [h,s,q<1 ? l*q : l+(100-l)*(q-1)];
  // ms: how long one round of movement takes. lift raises it above the trees, fit shrinks it into its picture and sink moves it up when it stands too low
  const bossModel = (draw, ms=3000, lift=3, fit=1.05, sink=0) => ({ ms, lift, fit, sink, n:64, f:t => { P = []; eyes = []; deco = []; ph = t; const r = draw(t)||{}; if(sink){ P = P.map(p=>move(p,{ y:-sink })); eyes = eyes.map(p=>move(p,{ y:-sink })); } return { parts:P, eyes, decals:deco, glow:r.glow||{}, mats:p => ({ d:shade(p.a,.62), h:shade(p.a,1.3), q:shade(p.c||p.a,.64), j:shade(p.x||p.a,.6), e:[42,30,78], t:[352,50,42], r:[2,68,46], o:[22,92,54], g:[44,98,62], n:[24,40,26], s:[214,12,60], i:[222,16,28], z:[190,82,70], v:[278,66,64], m:[104,36,34], b:[212,56,48], p:[338,58,64], l:[24,46,70], u:[172,56,48], f:[26,46,40], ...(r.mats ? r.mats(p) : {}) }) }; } });
  return { TAU, sin, cos, rad, lerp, abs, max, min, hyp, atan, floor, E, T, F, v, up, run, at, bob, mirror, mirror0, sides, ray, spike, claws, teeth, flame, bolt, rising, chain, crown, eyeball, sword, hand, paw, batWing, featherWing, look, eyes:()=>eyes, COLD, HOT, RED, GREEN, VIOLET, dragonHead, dragonSide, wolfHead, skull, face, ground, paint, scales, fur, stripes, spots, cracks, plates, folds, bossModel };
})();
