/* ============ Festival nights in the camp: strings of lanterns, fireworks, and the keepsakes ============ */
// NIGHTS.strings() hangs the lights, NIGHTS.fireworks() paints one moment of the sky. Both only depend on the time s, so nothing is kept between two pictures but the painted strings. Called by draw() in 55-scene.
const NIGHTS = (()=>{
  const { rnd } = BUILD, TAU = Math.PI*2, FIRE = [['#fff0b8','#f7c04a','#b8641c'],['#ffe0ec','#f0609a','#8a2a5c'],['#dcfbff','#58c8e8','#1f6a96'],['#e6ffd8','#7ad86a','#2a7a3c'],['#f0e4ff','#a88af0','#553a9c'],['#ffe2cc','#f2683c','#94281a']];
  const PAPER = [['#ffe9a0','#f7a531','#a8480f',[255,170,70]],['#ffd0c0','#e8523c','#8a1a1c',[255,110,80]],['#d8f6ff','#6fb8e8','#24508a',[120,190,255]]];
  const OPEN = [[.37,17,.12,12],[.07,31,.22,9],[.77,26,.09,12]];   // the open sky between the numbers on the left, the boss and the hills: x and y, and how much they may differ
  const RISE = .9, BLOOM = 2.6, LANES = 3, STEPS = 8;   // seconds a rocket climbs, seconds its flower lasts, how many shoot at once, how many pictures the strings swing through

  // One flower of fire. q: 0 to 1. Every spark draws a short tail; gold ones (willow) hang down at the end. dot(x, y, colour, strength).
  function bloom(dot, x, y, q, r, C, n, willow){
    const out = 1-(1-q)**3, fade = q<.55 ? 1 : (1-q)/.45;
    for(let i=0;i<n;i++){ const a = (i+.5*(i&1))/n*TAU, far = r*(i&1 ? .62 : 1);
      if(q>.6 && rnd(i, Math.floor(q*14))>.72) continue;   // they go out one by one
      for(let k=3;k>=0;k--){ const v = out-k*.07; if(v<.06) continue; const fall = (willow ? 13 : 5)*q*q*(1-k*.12); dot(x+Math.cos(a)*far*v, y+Math.sin(a)*far*v*.94+fall, C[Math.min(2,k)], fade*(1-k*.16)); if(!k && q<.72 && !(i&1)) dot(x+Math.cos(a)*far*v+1, y+Math.sin(a)*far*v*.94+fall, C[0], fade); } }
    if(q<.14) for(const [i,j] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]) dot(x+i, y+j, C[0], 1-q*4); }
  // up: art pixels of sky above the picture. HOR: the horizon. still: one quiet moment, for phones that ask for less movement.
  function fireworks(g, W, up, HOR, s, { still, peak }={}){
    const clear = (x,y) => y<Scenery.skyline(x)+HOR-61, dot = (x,y,c,a) => { x = Math.round(x); y = Math.round(y); if(a<=0 || x<0 || x>=W || !clear(x,y)) return; g.globalAlpha = Math.min(1,a); g.fillStyle = c; g.fillRect(x,y,1,1); };
    for(let j=0;j<(peak ? LANES*2 : LANES);j++){
      const P = 4.4+j*.55, t = still ? RISE+BLOOM*.42 : (s+j*1.7)%P, n = still ? j : Math.floor((s+j*1.7)/P); if(!still && !peak && rnd(n+3,j+1)<.18) continue;   // now and then one stays out
      const [ax,ay,bx,by] = OPEN[j%3], x = Math.round(W*(up ? .08+(j%3+rnd(n,j+7))*.28 : ax+rnd(n,j+7)*bx)), y = Math.round(ay+rnd(n,j+13)*by-(up ? rnd(n,j+19)*up*.8 : 0)), r = 18+Math.round(rnd(n,j+23)*8), c = Math.floor(rnd(n,j+29)*FIRE.length), C = FIRE[c];
      if(t<RISE){ const q = 1-(1-t/RISE)**2, y0 = HOR-30, yy = y0+(y-y0)*q; for(let k=0;k<6;k++) dot(x+Math.sin(t*9-k*.5)*.7, yy+k*1.6, k<2 ? '#fff6d8' : '#d98a3a', (1-k/6)*(1-q*.35)); continue; }
      const q = (t-RISE)/BLOOM; if(q>=1) continue; const rgb = [1,3,5].map(i=>parseInt(C[1].slice(i,i+2),16));
      Scenery.glowing(g, x, y, r+8, rgb, .3*Math.sin(Math.min(1,q*3)*Math.PI/2)*(1-q)); bloom(dot, x, y, q, r, C, 26+(r&3)*2, c===0); }
    g.globalAlpha = 1; }

  /* ---- The strings: from the left edge to a pole behind the fire, and on to the right edge ---- */
  const TOP = 56, TALL = 48; let hung = {}, key = '';
  function paper(b, x, y, P, dark){ const lit = dark>.3; if(lit) Scenery.glow(b, x, y+3, 9, P[3], .5*dark);
    const box = (i,j,w,h,c) => { b.fillStyle = c; b.fillRect(x+i,y+j,w,h); }; box(-1,0,3,1,'#3a2214'); box(-2,1,5,5,P[1]); box(-3,2,7,3,P[1]); box(2,2,2,3,P[2]); box(-2,5,5,1,P[2]); box(-1,lit?2:1,2,lit?3:1,P[0]); box(-1,6,3,1,'#3a2214'); box(0,7,1,2,P[2]); }
  function paint(W, dark, step){
    const c = document.createElement('canvas'); c.width = W; c.height = TALL; const b = c.getContext('2d'), mid = Math.round(W*.47), night = v => v.map(x=>Math.round(x*(1-dark*.45)));
    [[-1,[122,80,48]],[0,[92,58,34]],[1,[58,34,22]]].forEach(([i,v])=>{ b.fillStyle = `rgb(${night(v)})`; b.fillRect(mid+i, 3, 1, TALL-5); }); b.fillStyle = `rgb(${night([226,176,80])})`; b.fillRect(mid-1,1,3,2); b.fillRect(mid,0,1,1);
    let n = 0; for(const [x0,y0,x1,y1] of [[0,6,mid,5],[mid,5,W,2]]){ const len = x1-x0, L = Math.max(3, Math.round(len/15)), rope = x => { const t = (x-x0)/len; return Math.round(y0+(y1-y0)*t+Math.sin(t*Math.PI)*9); };
      b.fillStyle = dark>.5 ? '#1a1012' : '#4a2e1c'; for(let x=x0;x<x1;x++) b.fillRect(x, rope(x), 1, 1);
      for(let i=0;i<L;i++,n++){ const x = Math.round(x0+(i+.5)*len/L); paper(b, x+Math.round(Math.sin(step/STEPS*TAU+n*1.3)*.75), rope(x)+1, PAPER[n%3], dark); } }
    return c; }
  function strings(g, W, dark, s){ const k = W+'|'+Math.round(dark*12); if(k!==key){ key = k; hung = {}; } const i = Math.floor(s*2)%STEPS; g.drawImage(hung[i] = hung[i] || paint(W, dark, i), 0, TOP); }
  return { strings, fireworks, bloom, FIRE, TOP, TALL };
})();

Object.assign(DECO_ART, (()=>{
  const { blob, dots, pole } = DECO_KIT;
  return {
    yearlantern(S){
      S.part(()=>{ dots(S,'white',[[-10,0,.8],[-9,0,.9],[-8,-1,.95],[-7,-1,.9],[-4,-1,.8],[-3,-1,.7],[-2,0,.6],[-1,0,.5]]); S.box(-8,0,6,1,'white',(u)=>.86-u*.3); });
      S.part(()=>pole(S,-7,-1,29,2)); S.part(()=>{ S.box(-9,-31,5,1,'gold',(u)=>.95-u*.4); S.box(-7,-32,2,1,'gold',.8); });
      S.part(()=>{ S.line(-5,-28,3,-28,'wood',(u)=>.76-u*.3); S.line(-5,-24,-2,-27,'wood',.5); S.put(4,-27,'wood',.5); });
      S.part(()=>S.box(3,-26,1,3,'gold',.7), true);
      S.part(()=>blob(S,3,-16,6.6,6,'red',(nx,ny,t,x,y)=>[Math.abs(nx)<.42 && Math.abs(ny)<.72 ? 'hot' : 'red', (Math.abs(nx)<.42 ? .72 : t+.12)-((x+20)%3===0 ? .16 : 0), 2])); S.lamps.push([3,-16,17]);
      S.part(()=>{ S.box(0,-23,7,2,'gold',(u)=>.95-u*.4); S.box(0,-10,7,1,'gold',(u)=>.85-u*.4); });
      S.part(()=>{ dots(S,'sun',[[3,-19,.98],[2,-18,.95],[3,-18,.98],[4,-18,.9],[1,-17,.9],[2,-17,.98],[3,-17,.99],[4,-17,.95],[5,-17,.85],[2,-16,.95],[3,-16,.98],[4,-16,.9],[2,-15,.9],[4,-15,.86],[1,-14,.8],[5,-14,.76]],1); }, true);   // a star
      S.part(()=>{ S.box(3,-9,1,2,'gold',.7); S.box(2,-7,3,4,'berry',(u,v,i,j)=>.86-u*.3-(j===3&&i===1?.3:0)); });
    },
  }; })());
