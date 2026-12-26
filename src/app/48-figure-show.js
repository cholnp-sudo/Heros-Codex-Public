/* ============ Looking at a companion as a figure, from every side ============ */
// figureShow(id) fills the screen: the figure on a stand of wood. It turns by itself until it is touched, a finger turns it, two fingers bring it closer. Nothing is drawn while nothing moves.
// On your table: what is certain and what isn't. An iPhone opens a USDZ file in its own viewer when a link with rel="ar" whose first child is a picture is pressed, also when the app presses it, and also when the file is a blob made on the phone, as long as its type is FIGFILE.TYPE (WebKit's source: HTMLAnchorElement::handleClick and SystemPreviewController). It asks first ("View in AR?"), and nobody tells the page whether it opened. relList.supports('ar') is true only where the app around the page has switched this on. So the page never waits for an answer: it stays as it is, and the button can be pressed again. The name in download is for a browser that takes the link for a file: it then saves it instead of leaving the app.
// figureView(cv, V, plain) draws a figure on a canvas: with the graphics chip (WebGL), or block by block with plain means where there is none. at({ turn, tilt, near }) draws one picture, free() lets everything go.
// FIGSHOW.now: the figure that is on, for the tests.
const FIGSHOW = { now:null, turn:18000, light:[-.46,.7,.55], fov:.5 };   // turn: milliseconds for one round by itself. light: where it comes from, however the figure is turned
const canFigure = def => !!(def && MODELS[def.sprite]);
const figureButton = def => canFigure(def) ? `<button type="button" class="btn block" data-act="figure" data-id="${esc(def.id)}">${svg('cube')}3D figure</button>` : '';

// The stand: a round of wood under the feet, darker where little light comes between them. Made of the same blocks as the figure.
function* figureStand(V){
  const { N, D, col, hi, cx, cz } = V, foot = hi[1]; let r = 0;
  for(let z=0;z<D;z++) for(let y=max0(foot-7);y<foot;y++) for(let x=0;x<N;x++) if(col[(z*N+y)*N+x]) r = Math.max(r, Math.hypot(x+.5-cx, z+.5-cz));
  const R = Math.max(11, Math.min(23, Math.ceil(r)+2)), n = R*2+2, H = 4, S = { N:n, D:n, col:new Uint16Array(n*n*n), colors:[''], lit:new Set() }, put = c => { let i = S.colors.indexOf(c); return i>0 ? i : S.colors.push(c)-1; }, WOOD = ['#a8713f','#9a6538','#8c5a31','#7a4c29','#66401f','#4d2f18','#38210f'];
  yield;
  for(let z=0;z<n;z++) for(let x=0;x<n;x++){ const dx = x+.5-n/2, dz = z+.5-n/2, d = Math.hypot(dx,dz); if(d>R) continue; let shade = 0;
    for(let j=-3;j<=3;j++) for(let i=-3;i<=3;i++){ const X = Math.floor(cx+dx+i), Z = Math.floor(cz+dz+j), q = Math.hypot(i,j); if(q>3.3 || X<0 || Z<0 || X>=N || Z>=D) continue; for(let y=1;y<=4;y++) if(foot-y>=0 && col[(Z*N+foot-y)*N+X]){ shade += (4-q)/(y*24); break; } }
    const ring = Math.abs(Math.hypot(dx*.82+R*.24, dz)%4.2-2.1), grain = (ring<.6 ? 1 : 0)+((x*7+z*13)%11===0 ? 1 : 0), rim = d>R-1.2;
    for(let y=0;y<H;y++) if(y!==1 || d<=R-1) S.col[(z*n+y)*n+x] = put(WOOD[Math.min(6, y===0 ? (rim ? 0 : 1+grain)+Math.min(4,Math.round(shade*3.2)) : y===1 ? 5 : 2+((x*5+z*3)%7===0 ? 1 : 0)+(y===H-1 ? 1 : 0))]); }
  const all = yield* FIG3D.skin(S); return { ...S, ...all, R, H };
}
const max0 = v => v>0 ? v : 0;

// Figure and stand as one list of faces, and the same laid out for the graphics chip: place, direction and shade, color and glow of every corner.
function* figureParts(V){
  const { hi, stand, cx, cz } = V, sc = stand.N/2, P = [], top = hi[1];
  // Everything in blocks: 0 is the middle of the top of the stand, y goes up.
  const rgb = c => { const n = parseInt(c.slice(1),16); return [n>>16, n>>8&255, n&255]; }, take = function*(W, mx, my, mz, figure){ const C = W.colors.map(c=>c ? rgb(c) : null); for(const q of W.quads){ const n = [0,0,0]; n[q.a] = q.a===1 ? -q.s : q.s; P.push({ p:FIG3D.corners(q).map(([x,y,z])=>[x-mx, my-y, z-mz]), n, c:C[q.v], w:1-q.w*.075, g:W.lit.has(q.v) ? 1 : 0, figure }); if(!(P.length%500)) yield; } };
  yield* take(stand, sc, 0, sc, false); const from = P.length; yield* take(V, cx, top, cz, true);
  let wide = stand.R; for(const q of P) if(q.figure) for(const p of q.p) wide = Math.max(wide, Math.hypot(p[0],p[2]));
  yield; const n = P.length, pos = new Float32Array(n*18), nor = new Int8Array(n*24), co = new Uint8Array(n*24); let i = 0;
  for(const q of P){ for(const k of [0,1,2,0,2,3]){ pos.set(q.p[k], i*3); nor[i*4] = q.n[0]*127; nor[i*4+1] = q.n[1]*127; nor[i*4+2] = q.n[2]*127; nor[i*4+3] = q.w*127; co.set(q.c, i*4); co[i*4+3] = q.g*255; i++; } if(!(i%3000)) yield; }
  return { P, from, wide, pos, nor, co };
}
function figureView(cv, V, plain){
  const { lo, hi, stand } = V, tall = hi[1]-lo[1]; if(!V.parts){ const G = figureParts(V); let r; do r = G.next(); while(!r.done); V.parts = r.value; } const { P, from, wide, pos, nor, co } = V.parts;
  const F = 1/Math.tan(FIGSHOW.fov/2), mid = (tall-stand.H)/2, half = (tall+stand.H)/2, L = FIGSHOW.light;
  // How far the eye is, so that at no turn anything leaves the picture.
  const see = ({ turn, tilt, near=1, x=0, y=0, room=[1,0] }) => { const a = cv.width/cv.height, need = Math.max((half*1.08+wide*.2)*F, wide*1.06*F*room[0]/a)+wide*.75; return { ct:Math.cos(turn), st:Math.sin(turn), cp:Math.cos(tilt), sp:Math.sin(tilt), far:need, a, f:F*near*room[0], x, y:y+room[1] }; };   // room: how much of the height is free, and how far its middle is from the middle of the canvas
  let gl = null; if(!plain) try{ gl = cv.getContext('webgl', { antialias:true, alpha:true, stencil:true, premultipliedAlpha:true, powerPreference:'low-power' }); }catch(e){}
  if(!gl) return plainView();
  let prog = null, U = {}, ok = false; const count = P.length*6;
  function build(){
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }; prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, `attribute vec3 p; attribute vec4 n; attribute vec4 c; uniform vec4 r; uniform vec4 e; uniform vec3 l; uniform vec2 h; uniform float s; varying vec4 v; varying vec2 g;
      void main(){ vec3 q = vec3(p.x*r.x+p.z*r.y, p.y, -p.x*r.y+p.z*r.x); vec3 m = vec3(n.x*r.x+n.z*r.y, n.y, -n.x*r.y+n.z*r.x); if(s>.5) q = vec3(q.x-l.x/l.y*q.y, .06, q.z-l.z/l.y*q.y); g = q.xz;
      float a = c.a>.5 ? 1. : (.6+.72*max(0.,dot(m,l)))*n.w; v = s>.5 ? vec4(0.,0.,0.,.34) : vec4(min(c.rgb*a,1.),1.);
      q.y -= e.w; vec3 t = vec3(q.x, q.y*r.z-q.z*r.w, q.y*r.w+q.z*r.z); float d = e.z-t.z; gl_Position = vec4(t.x*e.x+h.x*d, t.y*e.y+h.y*d, 1.353*d-.706*e.z, d); }`));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, 'precision highp float; varying vec4 v; varying vec2 g; uniform float s, k; void main(){ if(s>.5 && dot(g,g)>k*k) discard; gl_FragColor = vec4(v.rgb*v.a, v.a); }'));
    gl.linkProgram(prog); if(!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false; gl.useProgram(prog);
    [['p',pos,3,gl.FLOAT,false],['n',nor,4,gl.BYTE,true],['c',co,4,gl.UNSIGNED_BYTE,true]].forEach(([name,data,n,type,norm])=>{ const b = gl.createBuffer(), a = gl.getAttribLocation(prog,name); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,n,type,norm,0,0); });
    for(const k of ['r','e','l','h','s','k']) U[k] = gl.getUniformLocation(prog,k); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true; }
  ok = build(); if(!ok) return null; let last = null; const lost = e => { e.preventDefault(); ok = false; }, back = () => { ok = build(); if(last) at(last); }; cv.addEventListener('webglcontextlost', lost); cv.addEventListener('webglcontextrestored', back);
  function at(o){ last = o; if(!ok) return; const E = see(o); gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    gl.uniform4f(U.r, E.ct,E.st,E.cp,E.sp); gl.uniform4f(U.e, E.f/E.a,E.f,E.far,mid); gl.uniform2f(U.h, E.x/E.a, E.y); gl.uniform3fv(U.l, L); gl.uniform1f(U.k, stand.R-.4);
    gl.uniform1f(U.s, 0); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.drawArrays(gl.TRIANGLES, 0, count);
    gl.uniform1f(U.s, 1); gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, from*6, count-from*6); }   // the shadow: the figure once more, laid flat away from the light. The stencil lets every spot darken only once
  return { kind:'webgl', faces:P.length, at, get lost(){ return !ok; }, free(){ cv.removeEventListener('webglcontextlost', lost); cv.removeEventListener('webglcontextrestored', back); const x = gl.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); ok = false; last = null; } };

  // Without a graphics chip: every face laid out by hand, the nearest one wins.
  function plainView(){
    const g = cv.getContext('2d'); let img = null, deep = null, dots = null, dark = null;
    const lay = (pts, colour, shadow) => { let y0 = 1e9, y1 = -1e9; for(const p of pts){ y0 = Math.min(y0,p[1]); y1 = Math.max(y1,p[1]); } const W = cv.width;
      for(let y=Math.max(0,Math.ceil(y0-.5)); y<=Math.min(cv.height-1,Math.floor(y1-.5)); y++){ let xa = 1e9, xb = -1e9, za = 0, zb = 0; for(let i=0,j=3;i<4;j=i++){ const A = pts[j], B = pts[i]; if((A[1]>y+.5)===(B[1]>y+.5)) continue; const t = (y+.5-A[1])/(B[1]-A[1]), x = A[0]+(B[0]-A[0])*t, z = A[2]+(B[2]-A[2])*t; if(x<xa){ xa = x; za = z; } if(x>xb){ xb = x; zb = z; } }
        for(let x=Math.max(0,Math.ceil(xa-.5)); x<=Math.min(W-1,Math.floor(xb-.5)); x++){ const z = za+(zb-za)*(xb>xa ? (x+.5-xa)/(xb-xa) : 0), i = y*W+x; if(z<=deep[i]) continue; if(!shadow){ dots[i] = colour; deep[i] = z; } else if(!dark[i]){ const c = dots[i]; dark[i] = 1; dots[i] = 0xff000000|(c>>16&255)*.66<<16|(c>>8&255)*.66<<8|(c&255)*.66; } } } };
    return { kind:'plain', faces:P.length, free(){ img = deep = dots = dark = null; }, at(o){ const W = cv.width, H = cv.height, E = see(o); if(!img || img.width!==W || img.height!==H){ img = g.createImageData(W,H); deep = new Float32Array(W*H); dots = new Uint32Array(img.data.buffer); dark = new Uint8Array(W*H); } dark.fill(0); deep.fill(0); dots.fill(0);
      const seen = ([X,Y,Z], flat) => { let x = X*E.ct+Z*E.st, z = -X*E.st+Z*E.ct, y = Y; if(flat){ x -= L[0]/L[1]*y; z -= L[2]/L[1]*y; y = .06; } const r = x*x+z*z; y -= mid; const d = E.far-(y*E.sp+z*E.cp); return [W/2+(x*E.f/d+E.x)*H/2, H/2-((y*E.cp-z*E.sp)*E.f/d+E.y)*H/2, 1/d, r]; };
      for(const q of P){ const n = [q.n[0]*E.ct+q.n[2]*E.st, q.n[1], -q.n[0]*E.st+q.n[2]*E.ct], a = q.g ? 1 : (.6+.72*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]))*q.w, c = q.c.map(v=>Math.min(255,v*a)|0); lay(q.p.map(p=>seen(p)), 0xff000000|c[2]<<16|c[1]<<8|c[0]); }
      for(let i=from;i<P.length;i++){ const s = P[i].p.map(p=>seen(p,true)); if(s.every(p=>p[3]<(stand.R-.4)**2)) lay(s, 0, true); }
      g.putImageData(img,0,0); } }; }
}

const letGoLater = file => { setTimeout(()=>URL.revokeObjectURL(file), 60000); };   // on its own, so the wait holds on to nothing but the address
const figureOf = id => { const p = petDefs().find(x=>x.id===id); return p && R.pets[id] && canFigure(p) ? { name:petTitle(p), sprite:p.sprite, look:petLook(p) } : null; };
function figureShow(id){
  const who = figureOf(id); if(!who || celebOpen || document.querySelector('.film')) return; celebOpen = true;   // other big moments wait until it is put away
  const el = document.createElement('div'), was = document.activeElement, still = STILL.matches, table = FIGFILE.can(); el.className = 'film figure'; el.tabIndex = -1; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label', `${who.name}, 3D figure`);   // film: it covers everything the way the film of a month does
  el.innerHTML = `<div class="figstage"><canvas aria-hidden="true"></canvas></div><h2 class="figname">${esc(who.name)}</h2>${table ? '<div class="filmbox"><button type="button" class="btn gold block" data-fig="table">On your table</button></div>' : ''}<button type="button" class="filmx" aria-label="Close">\u00d7</button>`;
  document.body.appendChild(el); holdPage(el); el.focus({ preventScroll:true });
  let cv = el.querySelector('canvas'), V = null, view = null, gone = false, frame = 0, last = 0, turn = still ? -.5 : -.7, tilt = .2, near = 1, x = 0, y = 0, spin = 0, self = !still, file = null, link = null, wants = false; const hands = new Map(), bound = (v,a,b) => Math.max(a, Math.min(b, v));

  /* ---- Drawing ---- */
  const edge = side => parseFloat(getComputedStyle(el)[side])||0, room = () => { const H = el.clientHeight||1, flat = innerWidth>innerHeight, a = edge('paddingTop')+(flat ? 14 : 64), b = edge('paddingBottom')+(flat ? 14 : table ? 84 : 40); return [(H-a-b)/H, (b-a)/H]; };
  let free = [1,0]; function fit(){ if(!view) return; const w = el.clientWidth, h = el.clientHeight, d = view.kind==='plain' ? 1 : Math.min(3, window.devicePixelRatio||1, Math.sqrt(36e5/(w*h||1))); cv.width = Math.max(1,Math.round(w*d)); cv.height = Math.max(1,Math.round(h*d)); free = room(); wake(); }
  function plainly(){ const c = document.createElement('canvas'); c.setAttribute('aria-hidden','true'); cv.replaceWith(c); cv = c; view = figureView(cv, V, true); }   // no graphics chip, or it was taken away and doesn't come back
  const draw = () => view.at({ turn, tilt, near, x, y, room:free });
  function step(t){ frame = 0; if(gone || !view) return; const ms = Math.min(50, t-last); last = t; if(self) turn += ms/FIGSHOW.turn*Math.PI*2; else if(!hands.size && spin){ turn += spin*ms; spin *= Math.exp(-ms/260); if(Math.abs(spin)<.00004) spin = 0; } draw(); if(self || spin && !hands.size) frame = requestAnimationFrame(step); }
  function wake(){ if(!frame && !gone && view){ last = performance.now(); frame = requestAnimationFrame(step); } }

  /* ---- Hands ---- */
  const closer = by => { near = bound(near*by, 1, 3.2); const m = (near-1)*.45; x = bound(x, -m, m); y = bound(y, -m, m); }, mid = () => { const L = [...hands.values()]; return { x:L.reduce((n,p)=>n+p.x,0)/L.length, y:L.reduce((n,p)=>n+p.y,0)/L.length, d:L.length>1 ? Math.hypot(L[0].x-L[1].x, L[0].y-L[1].y) : 0 }; };
  let from = null; const stage = el.querySelector('.figstage');
  stage.addEventListener('pointerdown', e=>{ if(hands.size>1 || e.button) return; self = false; spin = 0; hands.set(e.pointerId, { x:e.clientX, y:e.clientY }); try{ stage.setPointerCapture(e.pointerId); }catch(_){} from = { ...mid(), t:performance.now() }; });
  stage.addEventListener('pointermove', e=>{ const p = hands.get(e.pointerId); if(!p) return; p.x = e.clientX; p.y = e.clientY; const m = mid(), dx = m.x-from.x, dy = m.y-from.y, t = performance.now(), size = Math.min(innerWidth, innerHeight), H = innerHeight/2;
    if(hands.size>1){ x += dx/H; y -= dy/H; closer(from.d ? m.d/from.d : 1); } else { turn += dx/size*3.6; tilt = bound(tilt+dy/size*1.9, -.12, 1.25); const v = dx/size*3.6/Math.max(8, t-from.t); spin = still ? 0 : spin*.6+v*.4; } from = { ...m, t }; wake(); });
  const off = e => { if(!hands.delete(e.pointerId)) return; if(hands.size) from = { ...mid(), t:performance.now() }; else if(performance.now()-from.t>80) spin = 0; wake(); }; for(const k of ['pointerup','pointercancel']) stage.addEventListener(k, off);
  stage.addEventListener('wheel', e=>{ self = false; closer(Math.exp(-e.deltaY*.002)); wake(); }, { passive:true });
  el.addEventListener('keydown', e=>{ const k = { ArrowLeft:[-.2,0], ArrowRight:[.2,0], ArrowUp:[0,-.12], ArrowDown:[0,.12] }[e.key]; if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); close(); } else if(k){ e.preventDefault(); self = false; spin = 0; turn += k[0]; tilt = bound(tilt+k[1], -.12, 1.25); wake(); } else if(e.key==='+' || e.key==='-'){ self = false; closer(e.key==='+' ? 1.2 : 1/1.2); wake(); } });

  /* ---- The table ---- */
  const put = () => { if(!file){ wants = true; const b = el.querySelector('[data-fig]'); if(b){ b.disabled = true; b.textContent = 'One moment'; } return; } link.click(); };
  function ready(bytes){ file = URL.createObjectURL(new Blob([bytes], { type:FIGFILE.TYPE })); link = document.createElement('a'); link.rel = 'ar'; link.href = file; link.download = 'companion.usdz'; link.hidden = true; link.appendChild(new Image()); el.appendChild(link); const b = el.querySelector('[data-fig]'); b.disabled = false; b.textContent = 'On your table'; if(wants) put(); }

  function close(){ if(gone) return; gone = true; cancelAnimationFrame(frame); removeEventListener('resize', fit); if(view) view.free(); if(file) letGoLater(file); el.remove(); cv.width = cv.height = 1; view = V = null; hands.clear(); FIGSHOW.now = null; if(was && was.isConnected) was.focus({ preventScroll:true }); nextCelebration(); }   // the file stays a minute longer, in case the viewer is still reading it
  el.addEventListener('click', e=>{ if(e.target.closest('.filmx')) close(); else if(e.target.closest('[data-fig]')) put(); }); addEventListener('resize', fit);
  FIGSHOW.now = { el, close, get view(){ return view; }, get frame(){ return frame; }, get gone(){ return gone; }, get at(){ return { turn, tilt, near, x, y, self, spin }; }, get link(){ return link; }, get file(){ return file; } };
  (async()=>{ const over = () => gone; try{ V = await FIG3D.make(who.sprite, who.look, over); if(!V) return; const S = await FIG3D.inPauses(figureStand(V), over); if(!S) return; V.stand = S; if(!(V.parts = await FIG3D.inPauses(figureParts(V), over))) return; view = figureView(cv, V); if(!view) plainly(); else cv.addEventListener('webglcontextlost', ()=>setTimeout(()=>{ if(!gone && view && view.lost){ view.free(); plainly(); fit(); } }, 1500)); fit(); el.classList.add('on');
      if(table){ const F = await FIGFILE.make(V, FIGFILE.TALL, over); if(F && !gone) ready(F.bytes); } }catch(e){ if(!gone && !view) close(); else if(!gone && table && !file){ const b = el.querySelector('.filmbox'); if(b) b.remove(); } console.error(e); } })();
}
