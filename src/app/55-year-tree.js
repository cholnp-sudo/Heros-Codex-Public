/* ============ The tree of the year in 16-bit: seven sizes, four seasons ============ */
// YEARTREE.get(size, season): the same kind of pixel list as the buildings (55-buildings), standing on y 0, for stamp() in 55-scene. size: 0 the acorn, 6 full grown with lanterns.
// In the camp it stands between the bounty board and the forge. Its roots stay within 8 pixels to each side, and whatever is wider starts 24 above the ground, so it never touches them or their signs (a test checks).
const YEARTREE = (()=>{
  const { sheet, rnd } = BUILD, { clamp } = DECO_KIT, memo = {}, art = {};
  // What the leaves are made of in each season: their colour, how light they are, and blossoms or yellow leaves in between: colour, how many, how much lighter.
  const LEAVES = { spring:['leaf',0,'rose',.16,.3], summer:['leaf',0], autumn:['pump',0,'straw',.13,.04], winter:['leaf',-.12] };
  const clump = (S, [cx,cy,rx,ry], [m,light,spot,many,more]) => { for(let y=Math.ceil(cy-ry);y<=cy+ry;y++) for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){ const nx = (x-cx)/rx, ny = (y-cy)/ry, d = nx*nx+ny*ny; if(d>1 || d>.8 && rnd(x*3,y*7)<.34) continue;
    const row = Math.floor((y+Math.floor(x/3)%2)/2), leaf = rnd(Math.floor((x+row)/3), row), t = .56+light-nx*.26-ny*.36+(leaf-.5)*.36-(d>.82 ? .1 : 0), on = spot && d<.86 && rnd(x*5+1,y*3+2)<many; S.put(x, y, on ? spot : m, clamp(on ? t+more : t)); } };
  const snow = (S, [cx,cy,rx,ry]) => { for(let x=-Math.round(rx*.72);x<=rx*.6;x++) for(let j=0;j<3+(rnd(x,cy)>.5);j++) S.put(cx+x, cy-Math.sqrt(1-(x/rx)**2)*ry+j, 'white', .95-j*.1-(x+rx)/(2*rx)*.2); };
  const limb = (S, x0, y0, x1, y1, w0, w1) => { const n = Math.ceil(Math.hypot(x1-x0,y1-y0))*2; for(let i=0;i<=n;i++){ const q = i/n, x = x0+(x1-x0)*q, y = y0+(y1-y0)*q, w = w0+(w1-w0)*q; for(let j=0;j<Math.max(1,Math.round(w));j++){ const X = Math.round(x-w/2+j), Y = Math.round(y); S.put(X,Y,'wood',clamp(.78-j/Math.max(1,w)*.5-(rnd(X,Math.floor(Y/3))>.72 ? .14 : 0))); } } };
  // The clumps of leaves of each size: middle and radii.
  const CROWN = [,, [[0,-15,5,4.5]], [[-4,-28,6.4,4.8],[5,-29,6.4,5],[0,-34,7,6]],
    [[-8,-35,7,5],[8,-36,7.4,5.4],[-4,-43,8,6.4],[6,-44,7,6],[0,-38,8,6]],
    [[-12,-34,8,6],[12,-35,8.4,6.4],[-8,-44,9,7.4],[8,-46,9,7.4],[0,-52,8.6,7],[0,-38,10,7]],
    [[-16,-37,9,7],[16,-38,9.4,7.4],[-12,-48,10,8],[12,-50,10,8.2],[0,-58,10.6,8.4],[0,-48,8,6],[-7,-41,10,7],[8,-42,10,7]]], TRUNK = [,,1.6,3,4.6,6.2,7.4];
  const LAMPS = [[-18,-34],[-10,-36],[1,-36],[11,-36],[19,-35],[-6,-49],[8,-51]];
  function make(l, season){
    const S = sheet(), w = l<2 ? 6 : Math.min(7, 4+l);
    S.part(()=>{ for(let x=-w;x<=w;x++) for(let y=-Math.round(Math.sqrt(1-(x/(w+.5))**2)*(l<2 ? 3 : 2));y<=0;y++) S.put(x,y,'soil',.66-(x+w)/(2*w)*.4-(y===0 ? .12 : 0)); });
    if(l<2){ S.part(()=>S.box(5,-9,1,9,'wood',.7)); S.part(()=>{ S.box(3,-11,6,4,'cream',(u,v)=>.9-u*.3-v*.16); S.put(5,-9,'leaf',.6); S.put(6,-10,'leaf',.6); }); }   // a little sign
    if(l===2){ S.part(()=>S.box(6,-17,1,17,'wood',.7)); S.part(()=>S.line(1,-9,6,-9,'cream',.7), true); }   // a stake holds it
    if(l===0) S.part(()=>{ S.box(-2,-6,4,3,'wood',(u,v)=>.92-u*.4-v*.1); S.box(-1,-3,2,1,'wood',.4); S.box(-2,-7,4,1,'soil',.36); S.put(0,-8,'soil',.4); });
    if(l===1){ S.part(()=>S.box(-1,-9,1,7,'leaf',.6)); S.part(()=>[[-5,-10,.9],[-4,-11,.95],[-3,-11,.8],[-4,-10,.7],[-3,-10,.7],[-2,-9,.6],[1,-12,.7],[2,-12,.8],[0,-11,.7],[1,-11,.6],[2,-11,.5],[0,-10,.5]].forEach(([x,y,t])=>S.put(x,y,'leaf',t))); }
    if(l<2) return S.done();
    const C = CROWN[l], h = -Math.min(...C.map(c=>c[1])), t = TRUNK[l], leaves = LEAVES[season] || LEAVES.summer;
    // The trunk and the branches go on into the leaves, which are painted over them.
    S.part(()=>{ limb(S,0,-1,0,-h*.8,t,t*.55); if(l>3) for(const [i,f] of [[0,.36],[1,.41]]) limb(S, 0, -h*f, C[i][0]*.8, C[i][1], t*.55, 1.8); if(l===3){ limb(S,0,-17,-4,-27,1.8,1); limb(S,0,-19,4,-28,1.8,1); } if(l>2) for(const s of [-1,1]) limb(S, s*t*.3, -3, s*Math.min(5.6,t*.5+2.6), 0, 2.4, 1.4); });
    if(l>4) S.part(()=>{ for(let j=0;j<3;j++){ S.put(-1,-13+j,'wood',j===1 ? .06 : .1); S.put(0,-13+j,'wood',j===1 ? .06 : .1); } });   // someone lives here
    for(const c of C.slice().sort((a,b)=>a[1]-b[1])) S.part(()=>clump(S, c, leaves)); if(season==='winter') for(const c of C) S.part(()=>snow(S, c), true);
    if(l===YEAR_FULL) for(const [x,y] of LAMPS){ S.part(()=>S.box(x,y-3,1,3,'wood',.3), true); S.part(()=>{ S.box(x-1,y,3,3,'sun',(u,v)=>.98-u*.16-v*.12,2); S.box(x-1,y-1,3,1,'gold',.6); }); S.lamps.push([x,y+1,9]); }
    return S.done(); }
  const get = (l, season) => memo[l+season] = memo[l+season] || make(l, season);
  // For a screen. box: how many pixels wide and high the picture is.
  const pic = (l, season, width, [w,h] = [58,72]) => { const k = [l,season,width,w].join('|'); return art[k] = art[k] || `<svg width="${width}" height="${Math.round(width*h/w)}" viewBox="${-Math.floor(w/2)} ${2-h} ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(get(l,season).px.map(([x,y,c])=>[x,y,Scenery.css(c)]))}</svg>`; };
  return { get, svg:pic };
})();
