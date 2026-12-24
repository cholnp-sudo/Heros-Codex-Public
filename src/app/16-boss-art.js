/* ============ Weekly boss art ============ */
// Only their colours: the bosses themselves are models in the 19-models-bosses files.
Object.assign(SPR, {
boss_toad: { pal:{a:[96,38,34], c:[62,42,66], x:[104,44,20], y:[44,82,54]} },
boss_bramble: { pal:{a:[128,34,24], d:[30,34,30], x:[32,30,46], y:[348,70,52]} },
boss_yeti: { pal:{a:[206,38,82], c:[214,34,46], d:[204,40,92], x:[222,22,30]} },
boss_golem: { pal:{a:[36,8,46], x:[30,10,26], y:[176,82,58], d:[92,40,34]} },
boss_dragon: { pal:{a:[4,66,38], c:[30,78,56], x:[352,50,22], y:[42,60,72]} },
boss_king: { pal:{a:[46,22,78], d:[268,36,30], c:[272,40,18], y:[44,80,54], x:[350,74,46]} },
boss_tower: { pal:{a:[250,14,30], x:[248,10,48], y:[40,66,50], r:[356,48,30], g:[32,98,60]} },
boss_lich: { pal:{a:[186,38,24], x:[172,44,38], e:[44,24,74], y:[42,66,52]} },
boss_storms: { pal:{a:[226,18,46], c:[230,22,30]} },
boss_deep: { pal:{a:[180,42,32], c:[158,30,66], y:[8,66,56]} },
boss_ape: { pal:{a:[48,16,82], c:[14,26,46], x:[28,34,34], y:[42,34,84]} },
boss_crab: { pal:{a:[12,66,48], c:[30,62,72], x:[206,16,42], y:[44,78,58]} },
boss_lure: { pal:{a:[222,36,32], c:[262,34,46], y:[40,60,50]} },
boss_worm: { pal:{a:[24,34,46], c:[36,62,62], x:[26,44,32], y:[42,80,58]} },
boss_bones: { pal:{a:[42,24,76], c:[36,58,60], x:[352,52,38], y:[42,70,54]} },
boss_hours: { pal:{a:[258,32,34], c:[30,32,62], x:[40,60,50], y:[42,72,54]} },
boss_gale: { pal:{a:[14,44,36], c:[34,58,58], x:[264,18,28], y:[38,78,54]} },
boss_bear: { pal:{a:[26,34,32], c:[30,34,58], x:[212,38,42], y:[44,70,56]} },
boss_coal: { pal:{a:[212,24,48], c:[204,18,84], x:[26,30,32], y:[42,56,50]} },
boss_crowns: { pal:{a:[43,72,46], c:[45,70,74], x:[20,52,34], y:[50,86,60]} },
boss_thunder: { pal:{a:[222,20,42], c:[16,38,62], x:[214,42,34], y:[42,66,54]} },
boss_wall: { pal:{a:[262,18,36], c:[340,38,46], x:[176,60,46], y:[176,80,62]} },
boss_court: { pal:{a:[292,30,38], c:[312,34,60], x:[40,20,86], y:[42,72,54]} },
boss_armor: { pal:{a:[204,14,46], c:[84,46,64], x:[352,44,36], y:[36,54,46]} },
boss_mask: { pal:{a:[214,40,28], c:[46,58,72], x:[12,52,38], y:[42,74,54]} },
boss_chess: { pal:{a:[258,16,22], c:[42,24,82], x:[352,58,34], y:[42,66,52]} },
boss_cling: { pal:{a:[262,28,15], c:[286,60,44], x:[210,12,28], y:[40,96,66]} },
});
// A frame around your portrait, won from a boss: pixels on a 36 by 36 grid.
function ringArt(id){
  const px = {}, put = (x,y,c)=>{ px[Math.round(x)+','+Math.round(y)] = c; }, C = 17.5, at = (deg,r)=>[C+Math.cos(deg*Math.PI/180)*r, C+Math.sin(deg*Math.PI/180)*r];
  const base = { briar:['#3f6b35','#2a4a26','#5d8f48'], rune:['#7b7672','#5a5552','#9a948e'], hollow:['#6a4a92','#43305e','#8d6cb8'] }[id]; if(!base) return '';
  for(let y=0;y<36;y++) for(let x=0;x<36;x++){ const d = Math.hypot(x-C,y-C); if(d<13.4 || d>16) continue; const lit = (C-x)+(C-y); put(x,y, d>15.1 || d<14.1 && lit>8 ? base[1] : lit>9 ? base[2] : base[0]); }
  const gem = (deg, a, b)=>{ const [x,y] = at(deg,14.8), X = Math.round(x), Y = Math.round(y); for(const [i,j] of [[0,-1],[-1,0],[1,0],[0,1]]) put(X+i,Y+j,a); put(X,Y,b); };
  if(id==='briar'){ for(let d=10;d<370;d+=24){ const [x,y] = at(d,16.6), [u,v] = at(d+3,17.6); put(x,y,'#8a6a42'); put(u,v,'#c9a86a'); } for(const d of [40,140,215,325]) gem(d,'#d8405e','#ff9aa8'); }
  if(id==='rune'){ for(let d=0;d<360;d+=30) for(const r of [13.6,14.6,15.6]){ const [x,y] = at(d,r); put(x,y,'#35302e'); } for(let d=15;d<360;d+=60){ const [x,y] = at(d,14.6), X = Math.round(x), Y = Math.round(y); put(X,Y,'#d9fffa'); put(X,Y-1,'#5ff5e0'); put(X,Y+1,'#5ff5e0'); put(X+1,Y,'#5ff5e0'); } }
  if(id==='hollow'){ ['y....y....y','yy..yyy..yy','yyyyyyyyyyy','yyryyryyryy','ooooooooooo'].forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch!=='.') put(12+i+.5, j, { y: i<5 ? '#f2cd78' : '#d9ad55', r:'#c9301c', o:'#8c6a2b' }[ch]); })); for(const d of [0,90,180]) gem(d,'#3fbf66','#c8ffd6'); }
  return `<svg class="ring" viewBox="0 0 36 36" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(Object.entries(px).map(([k,c])=>[...k.split(',').map(Number), c]))}</svg>`;
}
