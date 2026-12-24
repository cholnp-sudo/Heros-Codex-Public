/* ============ Inside the tent ============ */
// A canvas on top of the tent page, drawn at the size of the camp. A striped pavilion whose back flaps open onto the place where the camp stands (LANDS), two lanterns,
// your medals and two plaques on the left wall, a bookcase with three cubbies on the right, a pedestal (57-displays decides what stands in them), your companion on the rug, and the war table in the middle: tap it to travel (59-war-table).
// The tent's level shows: patches at first, then gold trim, strings of lights, a bookcase, and curtains with stars on the roof.
const Tent = (()=>{
  const Z = devicePixelRatio>1 && Math.round(devicePixelRatio*4/3)/devicePixelRatio || 4/3, H = 194, EAVE = 44, FLOOR = 128, TABLE = 138, FPS = 12, { mix, css, ramp } = Scenery;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), bg = document.createElement('canvas'); cv.className = 'campcv tentcv'; cv.style.height = H*Z+'px'; cv.setAttribute('aria-hidden','true');
  let W = 0, last = 0, on = false, seen = true, pal = null, spots = [], chapter = 0, flag = null, lights = [], shown = {};
  const RED = [158,48,42], CREAM = [214,184,136], WOOD = [128,82,50], GOLD = [214,160,72], BLUE = [58,72,132], INK = '#1a0d10', DITH = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
  const tone = (T, v, x, y) => T[Math.max(0,Math.min(5,Math.floor(v*6+DITH[(y&3)*4+(x&3)]*.9)))], rnd = (x,y) => { const v = Math.sin(x*127.1+y*311.7)*43758.5453; return v-Math.floor(v); };
  const box = (b,x,y,w,h,c) => { b.fillStyle = c; b.fillRect(Math.round(x),Math.round(y),w,h); };
  const put = (b, A, x, y) => { for(const [i,j,c,light] of A.px){ b.fillStyle = css(light ? c : mix(c,[30,14,34],.12)); b.fillRect(x+i, y+j, 1, 1); } };
  const lamps = () => [Math.round(W*.27), Math.round(W*.73)], tableAt = () => Math.round(W/2);
  // How light a spot is: two lanterns, the candle on the table, and a little day through the back.
  const lit = (x, y) => { const [a,c] = lamps(), f = (cx,cy,r) => Math.max(0, 1-Math.hypot((x-cx)*.8, y-cy)/r); return Math.min(1, Math.max(f(a,40,W*.36), f(c,40,W*.36))*.8+f(W/2,TABLE,W*.3)*.45); };
  function timber(b, x, y, w, h, tint){ const T = ramp(tint||WOOD,.18), flat = w>h; box(b,x-1,y-1,w+2,h+2,INK); for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const across = flat ? j/(h-1||1) : i/(w-1||1), grain = flat ? rnd(Math.floor((x+i)/7),j) : rnd(i,Math.floor((y+j)/7)); b.fillStyle = tone(T, .72-across*.4+(grain-.5)*.16+lit(x+i,y+j)*.14, x+i, y+j); b.fillRect(x+i,y+j,1,1); } }
  function roofAndWalls(b, l){
    const cx = W/2, R0 = ramp(RED,.24), C0 = ramp(l ? CREAM : [176,70,56],.24), Rw = ramp(mix(RED,[60,24,44],.34),.24), Cw = ramp(mix(l ? CREAM : [176,70,56],[72,40,52],.36),.24), G = ramp(GOLD,.1), P = ramp([116,78,52],.3), Gw = ramp(mix(GOLD,[120,40,40],.42),.24);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const L = lit(x,y); let c;
      if(y<EAVE){ const a = (x-cx)/(y+30), q = a*7.5+100.5, i = Math.floor(q), f = q-i; c = tone(i&1 ? C0 : R0, .1+L*.62+Math.sin(f*3.14)*.12-(f<.07||f>.93?.16:0)+y/EAVE*.06, x, y); }   // panels running up to the top of the pole
      else if(y<FLOOR-15){ const q = (x-cx)/9+200, i = Math.floor(q), f = q-i, u = ((x-cx)%22+33)%22-11, v = ((y-EAVE+(Math.floor((x-cx+11)/22)&1)*9)%18)-9, sprig = l && Math.abs(u)+Math.abs(v)*1.2<3.2 && Math.abs(u)+Math.abs(v)*1.2>1.4; c = tone(sprig ? Gw : i%6===0 && !l ? Cw : Rw, (sprig ? .1 : .16)+L*.5+Math.sin(f*6.28+.6)*.07-(y-EAVE<12 ? .2-(y-EAVE)*.016 : 0), x, y); }   // hung cloth with a woven sprig
      else if(y<FLOOR){ const j = y-FLOOR+15, p = ((x-cx)%24+36)%24, frame = j>4 && j<13 && p>2 && p<22; c = j<2 ? tone(G, .5+L*.4-j*.25, x, y) : tone(P, .3+L*.44-(j===2?.2:0)+(frame ? (j===5||p===3 ? -.16 : j===12||p===21 ? .12 : -.05) : 0)+(rnd(x>>3,y)-.5)*.08-(p===0?.2:0), x, y); }   // wooden panelling
      else { const d = y-FLOOR, row = Math.floor(Math.sqrt(d*4.2)), near = Math.sqrt(d*4.2)-row<.16+.1/(d+1), at = (x-cx)/(1+d/70), n = Math.floor(at/26+row*.37); c = tone(P, .18+L*.42+(rnd(n,row)-.5)*.16+(rnd(x>>2,y)-.5)*.06-(near?.2:0)-(Math.abs(at/26+row*.37-n)<.03?.18:0), x, y); }   // floorboards, wider towards you
      b.fillStyle = c; b.fillRect(x,y,1,1); }
    // the scalloped edge where roof meets wall
    for(let x=0;x<W;x++){ const q = ((x-cx)/14+100.5), i = Math.floor(q), f = q-i, h = Math.round(4+Math.sin(f*3.14)*5); for(let j=0;j<h;j++){ b.fillStyle = j===h-1 ? (l ? G[4] : R0[1]) : tone(i&1 ? R0 : C0, .3+lit(x,EAVE+j)*.56-(f<.08?.2:0), x, EAVE+j); b.fillRect(x,EAVE+j,1,1); } box(b,x,EAVE+h,1,1,'rgba(16,6,12,.6)'); box(b,x,EAVE-1,1,1,l ? G[x%4?4:5] : INK); }
    box(b,0,FLOOR-1,W,1,'rgba(16,6,12,.7)'); box(b,0,FLOOR,W,2,'rgba(16,6,12,.35)');
    if(!l) for(const [x,y] of [[W*.1,22],[W*.83,26],[W*.62,14]]) for(let j=0;j<9;j++) for(let i=0;i<9;i++) box(b,x+i,y+j,1,1,i%8&&j%8 ? css(mix(CREAM,[60,30,30],.3)) : (i+j)%2 ? INK : css(CREAM));
    if(l>2) for(let i=0;i<26;i++){ const y = 4+Math.floor(rnd(i,3)*(EAVE-12)), x = Math.round(rnd(i,7)*W); if((Math.floor((x-cx)/(y+30)*7.5+100.5)&1)===0){ box(b,x,y,1,1,'#ffe9a0'); if(i%4===0){ box(b,x-1,y,3,1,G[4]); box(b,x,y-1,1,3,G[4]); box(b,x,y,1,1,'#fff6d0'); } } }
  }
  /* ---- The back of the tent, open to the land ---- */
  function door(b, l){
    const cx = Math.round(W/2), w = 33, top = 62, inside = (x, y) => y<top+17 ? Math.abs(x)<Math.sqrt(Math.max(0,1-((top+17-y)/17)**2))*w : Math.abs(x)<w, pic = Camp.view(campAt(), 268, new Date().getHours()+new Date().getMinutes()/60), p = pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data;
    const x0 = Math.round(268*(DOORS[campAt()]||.3)); for(let y=top-1;y<FLOOR;y++) for(let i=-w-1;i<=w+1;i++){ if(!inside(i,y)){ if(inside(i-1,y)||inside(i+1,y)||inside(i,y+1)) box(b,cx+i,y,1,1,INK); continue; } const k = ((y-top+26)*pic.width+Math.max(0,Math.min(pic.width-1,x0+i)))*4; box(b,cx+i,y,1,1,`rgb(${p[k]},${p[k+1]},${p[k+2]})`); }
    // flaps tied back on both sides, with the light of outside on their edge
    const T = ramp(l>1 ? BLUE : mix(RED,[200,90,60],.3),.12), G = ramp(GOLD,.05); for(const s of [-1,1]) for(let y=top-4;y<FLOOR+1;y++){ const v = (y-top)/(FLOOR-top), pinch = .62, wide = v<pinch ? 19-Math.max(0,v)*20 : 6.6+(v-pinch)*20, edge = w+7-wide; for(let i=0;i<wide;i++){ const x = cx+s*Math.round(edge+i)-(s<0?1:0); if(y<top+14 && Math.abs(edge+i)<w*.55) continue; box(b,x,y,1,1, i<1 ? T[5] : tone(T, .62-i/wide*.42+Math.sin(i*1.25+v*3)*.13+lit(x,y)*.12, x, y)); } if(Math.abs(v-pinch)<.035) for(let i=-1;i<8;i++) box(b,cx+s*Math.round(edge+i)-(s<0?1:0),y,1,1,G[y%2?4:3]); }
    // the frame: two carved posts and a beam
    for(const s of [-1,1]){ const x = cx+s*(w+9)-2; timber(b,x,EAVE+9,5,FLOOR-EAVE-7); for(const y of [EAVE+13,FLOOR-9]){ box(b,x-1,y,7,3,G[3]); box(b,x-1,y,7,1,G[5]); } } }
  const DOORS = { wood:.24, shore:.3, dunes:.4, ember:.3, peaks:.3, frost:.42, deep:.36, keep:.2, city:.4 };   // which part of each place shows through the door
  /* ---- Rug, medals, shelf and furniture ---- */
  function rug(b, l){
    const cx = W/2, cy = FLOOR+38, rx = Math.min(W*.47,150), ry = 25, U = ramp(BLUE,.2), R0 = ramp(RED,.2), G = ramp(GOLD,.12);
    for(let y=Math.floor(cy-ry);y<=cy+ry+1;y++) for(let x=Math.floor(cx-rx);x<=cx+rx;x++){ const dx = (x-cx)/rx, dy = (y-cy)/ry, d = Math.hypot(dx,dy); if(d>1){ if(Math.hypot(dx,(y-cy-1)/ry)<1) box(b,x,y,1,1,INK); continue; }
      const a = Math.atan2(dy,dx), petal = Math.abs(((a/6.2832*22+22)%1)-.5)*rx*.24 < 2.6-Math.abs(d-.73)*26, T = d>.95 ? (Math.floor(a*46)%2 ? G : R0) : d>.87 ? R0 : d>.84 ? G : d>.6 ? (petal && Math.abs(d-.73)<.055 ? G : U) : d>.57 ? G : l>1 && Math.sin(a*8)*.12+.4>d && d>.2 ? U : R0; b.fillStyle = tone(T, .26+lit(x,y)*.5+(y&1?.03:0), x, y); b.fillRect(x,y,1,1); } }
  function medals(b){
    const own = ['bronze','silver','gold'].filter(m=>R.c.medals[m]), x0 = Math.round(W*.045), x1 = Math.round(W*.045)+54; for(let x=x0;x<=x1;x++) box(b,x,57+Math.round(Math.sin((x-x0)/(x1-x0)*3.14)*3),1,1,INK); for(const x of [x0,x1]) box(b,x-1,55,3,3,css(GOLD));
    own.forEach((m,i)=>{ const x = x0+10+i*17, y = 59+(i===1?1:0), U = ramp(BLUE,.1), M = ramp({ bronze:[190,116,62], silver:[176,186,196], gold:[240,190,70] }[m],0);
      for(let j=0;j<10;j++){ box(b,x-2,y+j,2,1,U[4]); box(b,x,y+j,1,1,css(RED)); box(b,x+1,y+j,2,1,U[2]); } for(let j=-6;j<=6;j++) for(let k=-6;k<=6;k++){ const d = k*k+j*j; if(d<=40) box(b,x+k,y+15+j,1,1,d>30 ? INK : (Math.abs(k)+Math.abs(j)<3 ? M[5] : M[Math.max(0,Math.min(5,Math.floor(3.2-(k+j)*.26+(d>17?1:0))))])); } }); }
  // One thing in its place, standing on y. hang: centred on y instead.
  function show(b, slot, x, y, hang){ const t = shown[slot]; if(!t) return false; const s = thingSize(t.id); put(b, s.A, x-Math.round(s.w/2)-s.x0, hang ? y+Math.round(s.h/2)-s.y1 : y-s.y1); return true; }
  const slotSpot = (id, x0, y0, x1, y1) => spots.push({ id:'slot:'+id, x0, y0, x1, y1 });
  function plaques(b){
    const T = ramp([112,70,44],.14), G = ramp(GOLD,.05), x0 = Math.round(W*.045)+13; [['wall1',x0],['wall2',x0+38]].forEach(([id,cx])=>{ const y0 = 84, h = 33, wide = j => j<4 ? 11+j*1.4 : j<20 ? 16 : 16-((j-20)/13)**1.7*13;
      for(let j=-1;j<=h;j++) for(let i=-18;i<=18;i++){ const w = wide(Math.max(0,Math.min(h-1,j))), d = w-Math.abs(i), rim = j<0||j>=h||d<0; if(d<-1 || (rim && d<-.9)) continue; box(b,cx+i,y0+j,1,1, rim ? INK : d<2||j<2||j>h-3 ? G[i<0||j<2?4:2] : tone(T, .62-(i+16)/32*.3+(rnd(i>>2,j)-.5)*.1-(d<3||j===2?.2:0), cx+i, y0+j)); }
      box(b,cx,y0-4,1,3,INK); if(!show(b, id, cx, y0+15, true)){ box(b,cx-1,y0+13,3,3,G[2]); box(b,cx,y0+13,1,2,G[5]); } slotSpot(id, cx-18, y0-4, cx+18, y0+h+1); }); }
  function books(b, from, to, y, n, seed){ for(let i=from,k=0;i<to-2 && k<n;k++){ const r = q => rnd(k*3+seed,q+seed), bw = 2+Math.floor(r(1)*3), h = 10+Math.floor(r(2)*7), T = ramp([[150,52,48],[62,84,140],[84,124,76],[186,142,68],[112,76,132],[60,110,116]][Math.floor(r(3)*6)],.12); if(i+bw>to) break; box(b,i,y-h-1,bw+1,h+1,INK); for(let j=0;j<h;j++) for(let u=0;u<bw;u++) box(b,i+u,y-h+j,1,1,T[j===0?5:u===0?4:u===bw-1?1:3]); if(bw>2){ box(b,i,y-h+3,bw,1,css(GOLD)); box(b,i,y-3,bw,1,css(GOLD)); } i += bw+1; } }
  function bookcase(b, l){
    const w = 66, x = W-Math.round(W*.03)-w, y0 = 58, rows = [83,106,FLOOR+1], D = ramp([62,36,34],.3), G = ramp(GOLD,.05);
    for(let y=y0;y<FLOOR+2;y++) for(let i=0;i<w;i++){ b.fillStyle = tone(D, .3+lit(x+i,y)*.3+(i%9===0?-.16:0), x+i, y); b.fillRect(x+i,y,1,1); }
    timber(b,x,y0,3,FLOOR-y0+3); timber(b,x+w-3,y0,3,FLOOR-y0+3); timber(b,x-2,y0-4,w+4,4); box(b,x-2,y0-4,w+4,1,G[4]); timber(b,x-1,FLOOR+1,w+2,4);
    rows.forEach((y,k)=>{ const id = 'shelf'+(k+1), left = k!==1, sx = left ? x+4 : x+w-31, cw = 27, top = (k ? rows[k-1] : y0)+(k?3:0); Scenery.glow(b, sx+13, y-8, 15, [255,190,110], .34); if(k<2) timber(b,x+3,y,w-6,3);
      timber(b, left ? sx+cw : sx-2, top, 2, y-top); for(let i=0;i<cw;i++) if(i%2===0) box(b,sx+i,top,1,1,G[3]); if(!show(b, id, sx+13, y-1)){ box(b,sx+9,y-3,9,2,'#8c2c30'); box(b,sx+8,y-1,11,1,G[2]); }   // an empty cubby holds a little cushion
      books(b, left ? sx+cw+3 : x+4, left ? x+w-4 : sx-3, y, 3+l*4, k*7+1); slotSpot(id, sx-1, top, sx+cw+1, y+1); }); chapter = taleReady() ? x+w/2 : 0; if(chapter) spots.push({ id:'tale', x0:x+w/2-9, y0:y0-20, x1:x+w/2+9, y1:y0-2 }); spots.push({ id:'shelf', x0:x-2, y0:y0-4, x1:x+w+2, y1:FLOOR+3 }); }
  function pedestal(b){
    const cx = Math.round(W/2)+74, y = FLOOR+34, T = ramp([150,146,166],.14), V = ramp(RED,.08), G = ramp(GOLD,.05); box(b,cx-13,y,27,2,'rgba(10,4,12,.4)');
    for(let j=0;j<20;j++){ const w = j<4 ? 11 : j<6 ? 9 : j<16 ? 7 : j<18 ? 9 : 11; for(let i=-w-1;i<=w+1;i++) box(b,cx+i,y-20+j,1,1, Math.abs(i)>w ? INK : j<2 ? V[i<0?5:3] : j===2 ? G[i<0?5:3] : tone(T, .78-(i+w)/(2*w)*.5-(j===4||j===6||j===16?.2:0)+(w===7&&i%3===0?-.12:0), cx+i, y-20+j)); } box(b,cx-11,y-21,23,1,INK);
    if(!show(b, 'stand', cx, y-20)){ box(b,cx-6,y-23,13,2,V[4]); box(b,cx-7,y-21,15,1,G[3]); } slotSpot('stand', cx-14, y-52, cx+14, y); }
  /* ---- The war table: thick oak, a map held down by a dagger, a compass and a candle, and a red flag where the camp is ---- */
  function table(b){
    const cx = tableAt(), y0 = TABLE, y1 = TABLE+24, half = y => 45+(y-y0)*.42, T = ramp([140,88,52],.1), G = ramp(GOLD,.05), PAPER = ramp([226,198,146],.02), SEA = ramp([112,150,160],.05);
    for(let y=y1+18;y<y1+25;y++) for(let x=cx-60;x<=cx+60;x++) if(Math.hypot((x-cx)/60,(y-y1-20)/6)<1) box(b,x,y,1,1,'rgba(10,4,12,.42)');
    for(const s of [-1,1]){ const x = cx+s*41-4; timber(b,x,y1+6,8,16,[118,72,44]); box(b,x-1,y1+18,10,1,INK); timber(b,x-1,y1+19,10,3,[118,72,44]); } timber(b,cx-36,y1+14,72,3,[104,64,40]);
    for(let y=y0-1;y<=y1;y++){ const w = Math.round(half(y)); for(let x=-w-1;x<=w+1;x++) box(b,cx+x,y,1,1, Math.abs(x)>w||y<y0 ? INK : T[Math.max(0,Math.min(5,Math.floor((.6+(rnd(Math.floor((x+99)/11),Math.floor((y-y0)/5))-.5)*.16-((y-y0)%5===4?.17:0)+(y===y0?.2:0))*6)))]); }
    const e = Math.round(half(y1)); for(let j=0;j<6;j++) for(let x=-e;x<=e;x++) box(b,cx+x,y1+j+1,1,1, j===5 ? INK : j===0 ? T[5] : (x+e)%14===7&&j===2 ? G[5] : T[j<3?3:1]); for(const s of [-1,1]) for(let j=0;j<6;j++) for(let i=0;i<4;i++) box(b,cx+s*(e-1-i),y1+j+1,1,1,G[j===0?5:j<4?3:1]);
    // the map, seen lying down
    const m0 = y0+3, m1 = y1-2, mh = y => 33+(y-m0)*.4, spot = p => { const v = p.at[1]/MAPH, y = m0+1+v*(m1-m0-2); return [Math.round(cx+(p.at[0]/MAPW*2-1)*mh(y)*.9), Math.round(y)]; }, land = (u,v) => Math.sin(u*5+1)*.12+Math.sin(v*7+u*3)*.1+.92-Math.hypot(u*.98,(v-.5)*1.75);
    for(let y=m0;y<=m1;y++){ const w = Math.round(mh(y)); for(let x=-w;x<=w;x++){ const u = x/w, v = (y-m0)/(m1-m0), k = land(u,v); box(b,cx+x,y,1,1, Math.abs(x)===w||y===m0||y===m1 ? PAPER[y===m1?1:2] : Math.abs(x)>w-3 ? PAPER[4] : k>.1 ? PAPER[(rnd(x>>1,y)>.8)?4:5] : k>.03 ? css([150,112,72]) : SEA[(x+y*3)%7===0?5:4]); } }
    for(const s of [-1,1]) for(let y=m0-1;y<=m1+1;y++){ const x = cx+s*Math.round(mh(y)+1); box(b,x-1,y,3,1,INK); box(b,x-(s>0?1:0),y,2,1,PAPER[s<0?5:3]); }   // rolled edges
    const L = STOPS.map(spot); L.forEach(([x,y],i)=>{ const [X,Y] = L[(i+1)%L.length]; for(let k=0;k<=8;k+=2) box(b,x+(X-x)*k/8,y+(Y-y)*k/8,1,1,'#8a4a34'); }); STOPS.forEach((p,i)=>{ const [x,y] = L[i], own = state.trail.found[p.id]; box(b,x-1,y-1,3,2,own ? '#3f6a4a' : '#8c7656'); if(own) box(b,x,y-1,1,1,'#8fd08a'); }); flag = L[STOPS.findIndex(p=>p.id===campAt())];
    // what holds it down
    const kx = cx-39, ky = y1-5; for(let i=0;i<11;i++) box(b,kx-1+i,ky-Math.floor(i/3),1,1,i<3?'#6a3a2a':i===3?G[4]:i>9?'#ffffff':'#cfd6e2'); box(b,kx+2,ky-3,1,5,G[3]);
    for(let j=-3;j<=3;j++) for(let i=-4;i<=4;i++){ const d = Math.hypot(i/4.4,j/3.2); if(d<=1.05) box(b,cx+41+i,y1-6+j,1,1,d>.78 ? G[j<0?5:2] : i===0 && j<1 ? '#c23a2c' : i===0 ? '#3a4660' : '#f2ead2'); }
    for(let j=0;j<8;j++) box(b,cx+37,y0-6+j,3,1,j===0?'#fff6d8':j>5?G[3]:'#e8dcc0'); box(b,cx+39,y0-5,1,6,'#b8a884'); box(b,cx+35,y0+2,7,1,G[4]); box(b,cx+35,y0+3,7,1,G[1]);
    for(let i=0;i<9;i++){ box(b,cx-41+i,y0+1,1,3,PAPER[i%8?4:2]); } box(b,cx-38,y0+1,2,3,'#a8322a');   // a rolled letter with a ribbon
    spots.push({ id:'table', x0:cx-e-2, y0:y0-16, x1:cx+e+2, y1:y1+24 }); }
  // The picture is kept, and painted again only when something in it has changed. The view through the door follows the hour, every ten minutes.
  let kept = '';
  function paint(){
    const now = onDisplay(), key = JSON.stringify([W, campLv('tent'), campAt(), Math.floor(Date.now()/6e5), ['bronze','silver','gold'].map(m=>!!R.c.medals[m]), Object.entries(now).map(([k,t])=>[k,t&&t.id]), forged().length ? gearStand().id : '', Object.keys(state.trail.found).sort(), !!taleReady()]); if(key===kept) return; kept = key;
    bg.width = W; bg.height = H; spots = []; lights = []; shown = now; const b = bg.getContext('2d'), l = campLv('tent'), cx = Math.round(W/2);
    roofAndWalls(b,l); door(b,l); spots.push({ id:'door', x0:cx-34, y0:56, x1:cx+34, y1:FLOOR }); rug(b,l); medals(b); plaques(b); bookcase(b,l);
    // a string of little lights, once the tent has grown
    if(l>1) for(const [x0,x1] of [[4,cx-42],[cx+42,W-4]]) for(let x=x0;x<=x1;x++){ const y = EAVE+10+Math.round(Math.sin((x-x0)/(x1-x0)*3.14)*5); box(b,x,y,1,1,INK); if((x-x0)%9===4) lights.push([x,y+1]); }
    pedestal(b); const gx = W-Math.max(20,Math.round(W*.075)); put(b, ITEMS(forged().length ? gearStand() : { id:'hoard1' }), gx, FLOOR+30); spots.push({ id:'gear', x0:gx-14, y0:FLOOR+4, x1:gx+14, y1:FLOOR+34 }); table(b);
  }
  function loadPal(){ const def = currentCompanion(), k = def ? def.id+(state.profile.starterColor||'') : ''; if(pal && pal.k===k) return; pal = { k }; if(def) Object.assign(pal, { sprite:def.sprite, look:petLook(def), ms:MODELS[def.sprite].ms, frames:[], maxY:modelPixels(def.sprite, petLook(def), 0).maxY }); }
  function frame(i, shut){ const k = i+(shut ? 'z' : ''); if(pal.frames[k]) return pal.frames[k]; const P = modelPixels(pal.sprite, pal.look, i); return pal.frames[k] = pixelCanvas(P.out.concat(shut ? P.shut : P.open), MOD_N); }
  const petAt = () => Math.max(20, Math.round(W*.13));
  function draw(t){
    const s = STILL.matches ? 0 : t/1000, cx = tableAt(); g.imageSmoothingEnabled = false; g.drawImage(bg,0,0);
    lights.forEach(([x,y],i)=>{ const c = ['#ffd76a','#ff9a6a','#8fd0ff','#a8e08a'][i%4], up = Math.sin(s*2+i*1.9)>-.4; box(g,x-1,y,3,3,up ? c : '#8a6a50'); if(up){ box(g,x,y+1,1,1,'#fffbe0'); Scenery.glowing(g,x,y+1,7,[255,200,120],.22); } });
    lamps().forEach((x,k)=>{ const sway = Math.round(Math.sin(s*1.1+k*1.7)*1.6), lx = x+sway; for(let y=0;y<26;y++) box(g,x+Math.round(sway*y/26),y,1,1,INK); Scenery.glowing(g,lx,34,38,[255,190,96],.2+.03*Math.sin(s*7+k*2)); box(g,lx-5,26,11,16,INK); box(g,lx-2,24,5,2,INK); box(g,lx-4,27,9,2,'#8a90a8'); box(g,lx-4,40,9,1,'#5b5f74'); box(g,lx-3,29,7,11,'#f2a53a'); box(g,lx-2,31,5,8,'#ffe08a'); box(g,lx-1,34,3,4,'#fffbe0'); box(g,lx,29,1,11,'rgba(26,13,16,.35)'); });
    // the candle on the table, and the flag where the camp stands
    const f = Math.sin(s*9)*.5+Math.sin(s*5.3)*.5; Scenery.glowing(g,cx+38,TABLE-10,30,[255,180,90],.24+.04*f); box(g,cx+38,TABLE-9,1,3,'#fffbe0'); box(g,cx+38+(f>.4?1:f<-.4?-1:0),TABLE-11,1,2,'#ffc04a'); box(g,cx+37,TABLE-8,3,2,'#ffb03a'); box(g,cx+38,TABLE-8,1,2,'#fffbe0');
    if(flag){ const [x,y] = flag, w = Math.sin(s*3)>0; box(g,x,y-11,1,11,INK); box(g,x+1,y-11,7,5,INK); box(g,x+1,y-10,6,1,'#f0604a'); box(g,x+1,y-9+(w?0:1),6,2,'#d2452f'); box(g,x+1,y-9+(w?1:0),2,1,'#f0604a'); box(g,x-1,y,3,1,'rgba(60,20,20,.5)'); }
    const sign = (x, y0) => { const y = y0+Math.round(Math.sin(s*3.2)*2); Camp.SIGN.forEach((r,j)=>[...r].forEach((ch,k)=>{ if(ch!=='.') box(g,x-4+k,y+j,1,1,Camp.SIGNC[ch]); })); }; if(trailNews()) sign(cx, TABLE-20); if(chapter) sign(chapter, 41);   // a chapter waits on the bookcase
    if(pal && pal.sprite){ const x = petAt()-24+4, y = H-7-pal.maxY; g.globalAlpha = .34; box(g,x+9,H-8,30,2,'#000'); box(g,x+13,H-9,22,4,'#000'); g.globalAlpha = 1; if(nightNow()){ drawPose(g, frame(0, true), x, y, pal.maxY, STILL.matches ? { grow:-6, wide:3 } : sleepPose(s)); drawZ((a,b,c,o=1,w=1,h=1)=>{ g.globalAlpha = Math.max(0,o); box(g,a,b,w,h,c); g.globalAlpha = 1; }, x+33, y+8, STILL.matches ? 1 : s); } else g.drawImage(frame(STILL.matches ? 0 : Math.floor(t%pal.ms/pal.ms*MOD_FRAMES)), x, y); }
    if(!STILL.matches) for(let i=0;i<9;i++){ const x = (rnd(i,1)*W+s*(1.5+rnd(i,2)*2))%W, y = 50+(rnd(i,4)*80+Math.sin(s*.4+i)*7); g.globalAlpha = .25+.2*Math.sin(s*.9+i*2); box(g,x,y,1,1,'#ffe9b8'); } g.globalAlpha = 1;   // dust in the lamplight
  }
  // What a tap hit. The companion stands in front of everything, and the table is the biggest target.
  function whatAt(e){ const r = cv.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*W, y = (e.clientY-r.top)/r.height*H, inn = (q, m) => x>=q.x0-m && x<=q.x1+m && y>=q.y0-m && y<=q.y1+m, by = id => spots.find(q=>q.id===id);
    if(chapter && inn(by('tale'),3)) return 'tale'; if(inn(by('table'),2)) return 'table'; if(pal && pal.sprite && Math.abs(x-petAt()-4)<22 && y>H-48) return 'pet'; const s = spots.find(q=>q.id.startsWith('slot:') && inn(q,1)); if(s) return s.id; return ['gear','shelf','door'].find(id=>inn(by(id),2)) || ''; }
  function loop(t){ if(!cv.isConnected || STILL.matches || !seen){ on = false; return; } if(t-last < 1000/FPS-4) return requestAnimationFrame(loop); last = t; if(!covered(cv)) draw(t); nextPicture(loop, FPS); }
  function start(){ if(!on && cv.isConnected && seen && !STILL.matches){ on = true; requestAnimationFrame(loop); } }
  if(window.IntersectionObserver) new IntersectionObserver(es=>{ seen = es[es.length-1].isIntersecting; start(); }).observe(cv);   // it rests once you scroll past it
  function mount(){ const slot = $('#tentslot'); if(!slot) return; slot.appendChild(cv); W = Math.max(220, Math.ceil(slot.clientWidth/Z)); cv.width = W; cv.height = H; cv.style.width = W*Z+'px'; loadPal(); paint(); seen = true; draw(performance.now()); start(); }
  window.addEventListener('resize', ()=>{ if(cv.isConnected) mount(); });
  return { mount, whatAt };
})();
