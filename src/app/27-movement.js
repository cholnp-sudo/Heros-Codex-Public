/* ============ Movement: how companions react and attack, and how bosses move ============ */
// The pictures stay as they are drawn (19-models-*). drawPose() bends one the way old consoles did: whole rows of pixels slide sideways or are doubled or dropped, never a blurred pixel.
// A pose: x, y (y is up), lean (the head sideways, the feet stay), grow (taller or shorter, in the middle), wide, wave and phase (rows swinging), alpha. Everything in whole pixels.
const drawPose = (g, img, x, y, foot, p) => {
  const n = img.height, w = img.width, wide = Math.round(p.wide||0), grow = Math.round(p.grow||0), lean = p.lean||0, wave = p.wave||0, X = Math.round(x+(p.x||0)-wide/2), Y = Math.round(y-(p.y||0)), was = g.globalAlpha; if(p.alpha!=null) g.globalAlpha = was*p.alpha;
  if(!grow && !wave && Math.abs(lean)<.5) g.drawImage(img, X, Y, w+wide, n);
  else { const a = Math.round(foot*.3), b = Math.round(foot*.84), k = (b-a+grow)/(b-a), at = r => r<=a ? r-grow : r<b ? Math.round(a-grow+(r-a)*k) : r, off = r => { const h = Math.max(0, (foot-r)/foot); return Math.round(lean*h**1.3+wave*Math.min(1,h*3)*Math.sin(r*.16+(p.phase||0))); };
    for(let r=0;r<n;){ const o = off(r); let e = r+1; while(e<n && off(e)===o && (e<=a)===(r<a) && (e>=b)===(r>=b)) e++; const y0 = at(r), h = at(e)-y0; if(h>0) g.drawImage(img, 0, r, w, e-r, X+o, Y+y0, w+wide, h); r = e; } }
  g.globalAlpha = was; };

// Which picture of its movement a creature shows. turns: how often it has gone round. A slow one gets pictures in between (their numbers end in a half), or it would change only three times a second.
const SLOW = 1300, frameOf = (ms, turns) => { const n = ms>SLOW ? MOD_FRAMES*2 : MOD_FRAMES; return Math.floor((turns%1+1)%1*n)%n*MOD_FRAMES/n; };

/* ---- Companions: eight ways to move ---- */
const MOVES = {
  wing: 'parrot phoenix reddragon bee wyvern dragonfly pegasus thunderbird griffin elderdragon wingedeye bat butterfly fairy finch owl pelican tengu',
  hop: 'mimic jackalope rubberduck rooster frog hare kangaroo penguin sheep mandrake hedgehog piggybank bookmouse chefrat gnome leprechaun platypus mole',
  leap: 'cat dog hound fox panther lion tiger werewolf nightmare unicorn raccoon kitsune fenrir cerberus centaur qilin monkey mantis lizard elk',
  heavy: 'rhino hippo elephant golem rockgolem minotaur hikerbear bulldog treant turtle tortoise armadillo sphinx titan colossus cyclops yeti sauropod kingape kaiju oni gargoyle dwarf giraffe sloth hermitcrab stagbeetle',
  ghost: 'wisp phantom beholder vampire baku', spell: 'octowizard goblin lich djinn mindflayer', swim: 'koi pufferfish axolotl waterelemental leviathan mermaid lochness kraken croc', coil: 'slime kingslime emperorslime snail boa naga hydra chameleon spider' };
const MOVE_OF = {}; for(const k in MOVES) for(const n of MOVES[k].split(' ')) MOVE_OF[n] = k;
const moveOf = sprite => MOVE_OF[sprite] || 'hop', MOVE_MS = { wing:1300, hop:800, leap:850, heavy:1050, ghost:1400, spell:1300, swim:1200, coil:1000, stretch:2000 };
const hump = q => q<=0 || q>=1 ? 0 : Math.sin(q*Math.PI), part = (q,a,b) => Math.max(0, Math.min(1, (q-a)/(b-a))), smooth = q => q*q*(3-2*q);
// What it does when you finish a quest or tap it. q: how far along, k: how big (1, or more on a gold day). beat: extra turns of its own movement, so wings flap faster.
function reactPose(kind, q, k){
  if(q<0 || q>=1) return {};
  if(kind==='wing') return { y:hump(q)**.7*15*k, x:Math.sin(q*6.283)*6*k, lean:Math.sin(q*6.283)*2, grow:q<.12 ? -3 : -3*hump(part(q,.88,1)), beat:2*smooth(q) };
  if(kind==='hop'){ const v = q<.56 ? q/.56 : (q-.56)/.44, down = q>.96 ? .5 : Math.min(v, 1-v); return { y:hump(v)*(q<.56 ? 11 : 6)*k, grow:down<.12 ? -4 : down<.3 ? 2 : 0, wide:down<.12 ? 4 : 0 }; }
  if(kind==='leap'){ if(q<.24) return { grow:-5*hump(q/.48), wide:3*hump(q/.48), lean:-3*q/.24, x:-3*q/.24 }; const v = part(q,.24,.72); return v<1 ? { y:hump(v)*13*k, x:-3+hump(v)*13*k, lean:3-6*v, grow:v<.4 ? 3 : 0 } : { x:-3*(1-part(q,.72,.9)), grow:-4*hump(part(q,.72,1)), wide:3*hump(part(q,.72,1)) }; }
  if(kind==='heavy'){ if(q<.22) return { grow:-3*q/.22, wide:2*q/.22 }; const v = part(q,.22,.6), y = v<.6 ? smooth(v/.6) : 1-((v-.6)/.4)**2; return v<1 ? { y:y*9*k, grow:2 } : { grow:-6*(1-part(q,.6,1))*Math.cos(part(q,.6,1)*9), wide:4*(1-part(q,.6,.9)), shake:q<.78 ? 1 : 0 }; }
  if(kind==='ghost'){ const v = q<.35 ? 1-q/.35 : q<.5 ? 0 : part(q,.5,.8); return { alpha:Math.round(v*5)/5, y:hump(q)*7*k, x:q<.42 ? -8*q : 11*k*(1-part(q,.8,1)), wave:2.4*(1-v), phase:q*26 }; }
  if(kind==='spell') return { y:hump(q)**.6*9*k, grow:2*hump(q), lean:Math.sin(q*12.57)*1.5, beat:smooth(q) };
  if(kind==='swim') return { y:Math.abs(Math.sin(q*6.283))*11*k, x:-Math.sin(q*6.283)*8*k, lean:Math.cos(q*6.283)*4*hump(q), wave:1.8*hump(q), phase:q*18, beat:smooth(q) };
  if(kind==='coil'){ const v = Math.cos(q*15.7)*(1-q)*Math.min(1,q*6), up = q>.16 && q<.45 ? hump(part(q,.16,.45))*8*k : 0; return { grow:-8*v, wide:5*v, y:up, wave:1.6*hump(q), phase:q*20 }; }
  // the first look of the morning: a long stretch with closed eyes, then a little shake
  if(q<.4) return { grow:-6*hump(q/.8), wide:4*hump(q/.8), lean:-4*q/.4, shut:true }; if(q<.72) return { grow:6*hump(part(q,.4,.72)), lean:-4+5*part(q,.4,.72), shut:q<.6 }; return { x:Math.round(Math.sin(q*70)*1.6*(1-q)*3), y:hump(part(q,.72,1))*4 };
}
// What goes with it, on top: dust, drops, feathers, sparks. dot(x, y, colour, alpha, w, h) paints; x, y: the middle of its feet.
function reactBits(dot, kind, q, k, x, y, cols){
  const [c1,c2] = cols; if(q<=0 || q>=1) return;
  if(k>1) for(let i=0;i<14;i++){ const a = i*.449+q*5, r = 14+q*24; dot(x+Math.cos(a)*r, y-20-Math.sin(a)*r*.8, i%3 ? '#f2cd78' : '#fff6c8', (1-q)*1.5, i%3 ? 1 : 2, i%3 ? 1 : 2); }
  if(kind==='wing') for(let i=0;i<4;i++){ const v = (q*1.2-i*.12); if(v>0 && v<1) dot(x-14+i*9+Math.sin(v*7+i)*4, y-26*k+v*26*k, i%2 ? c1 : c2, 1-v, 2, 1); }
  else if(kind==='hop' || kind==='leap'){ const at = kind==='hop' ? .56 : .72, v = (q-at)/.26; if(v>0 && v<1) for(let i=0;i<6;i++){ const s = i%2 ? 1 : -1; dot(x+s*(7+v*(5+i*2)), y-hump(v)*(2+i%3), '#d8c8a8', 1-v); } }
  else if(kind==='heavy'){ const v = (q-.6)/.4; if(v>0) for(let i=0;i<14;i++){ const s = i%2 ? 1 : -1; dot(x+s*(9+v*(6+i*1.7)), y-hump(v)*(3+i%4*2), i%3 ? '#cbb893' : '#8f7d62', 1.2-v, i%3 ? 1 : 2, i%3 ? 1 : 2); } }
  else if(kind==='ghost' || kind==='spell') for(let i=0;i<9;i++){ const a = i*.698+q*9, r = kind==='spell' ? 17 : 6+q*18; dot(x+Math.cos(a)*r, y-20+Math.sin(a)*r*(kind==='spell' ? .45 : .8), i%2 ? c1 : c2, hump(q)*1.3, i%3 ? 1 : 2, i%3 ? 1 : 2); }
  else if(kind==='swim') for(let i=0;i<12;i++){ const v = (q*1.3-i%4*.12); if(v<=0 || v>=1) continue; const s = i%2 ? 1 : -1; dot(x+s*(4+v*(4+i*1.4)), y-hump(v)*(9+i%5*3), i%3 ? '#7cc4f0' : '#e6f8ff', 1.2-v, 1, i%3 ? 2 : 1); }
  else if(kind==='coil') for(let i=0;i<6;i++){ const v = (q-.1)/.6; if(v>0 && v<1) dot(x+(i%2?1:-1)*(10+v*(3+i*2)), y-hump(v)*(4+i%3*3), i%2 ? c1 : c2, 1-v, 2, 1); } }
// Night is from nine in the evening until six. It sleeps then, unless you just woke it.
const BEDTIME = { from:21, to:6, awake:45000 }, nightNow = () => { const h = new Date().getHours(); return R && awayOn(R.today) || h>=BEDTIME.from || h<BEDTIME.to; };
const sleepPose = s => ({ grow:-6+Math.round(Math.sin(s*1.3)*1.4), wide:3, shut:true });
const drawZ = (dot, x, y, s) => { for(let j=0;j<2;j++){ const p = (s/3.4+j/2)%1, zx = x+p*9, zy = y-p*15, a = Math.min(1,p*5,(1-p)*3); for(const [i,k,w] of [[0,0,4],[2,1,1],[1,2,1],[0,3,4]]) dot(zx+i, zy+k, '#f2ead6', a, w, 1); } };

/* ---- What companions throw ---- */
// The picture (x and o are the two colours), how many, and how it flies: arc, line, fan (spread, then together), roll (along the ground) or swirl.
const THROWS = {
  feather:[['....xo','..xxo.','.xxo..','xxo...','x.....'],'#e8eef6','#9fb8d8',3,'fan'], flame:[],
  pebble:[['.xxxx.','xooxxx','xoxxxx','xxxxxx','.xxxx.'],'#a8a29a','#dcd6cc',2,'arc'], rock:[['.xxx.','xooxx','xoxxx','xxxxx','.xxx.'],'#8a7a68','#c8b498',3,'roll'], claw:[],
  wisp:[['..x..','.xox.','xooox','.xox.','..x..'],'#8f7cf0','#e8e0ff',4,'swirl'], star:[['..x..','..o..','xooox','..o..','..x..'],'#ffd76a','#fffbe0',4,'fan'],
  water:[['..xx..','.xoxx.','xooxxx','xoxxxx','xxxxxx','.xxxx.'],'#4fa8e8','#dff4ff',5,'fan'], goo:[['..xxx..','.xooxx.','xxoxxxx','xxxxxxx','.xxxxx.','..x.x..'],'#7ccf4a','#d8ffb0',2,'arc'],
  leaf:[['...xx','.xxox','xxoxx','xoxx.','x....'],'#5fae4a','#c0f088',5,'swirl'], coin:[['.xxx.','xoxxx','xoxox','xoxxx','.xxx.'],'#e0a83a','#fff2b0',4,'arc'],
  page:[['xxxx','xoox','xxxx','xoox','xxxx'],'#f2e8d0','#9a8a70',3,'swirl'], note:[['..xo.','..x.x','..x..','xxx..','xxx..'],'#e676a6','#ffd6e8',3,'fan'],
  needle:[['xxxxo'],'#e8d8b0','#ffffff',6,'line'], ink:[['..xxx.','.xoxxx','xxoxxx','xxxxxx','.xxxx.','x..x..'],'#4a3a78','#9a86d8',3,'arc'], web:[['x.x.x','.xox.','xooox','.xox.','x.x.x'],'#d8dce8','#ffffff',2,'line'],
  bolt:[], arrow:[['x....o','xxxxxx','x....o'],'#c89058','#f0f4fa',2,'line'], bone:[['x...x','xxxxx','x...x'],'#f2ead6','#ffffff',2,'arc'],
  carrot:[['....oo','..xxo.','.xxxx.','xxxx..','xx....'],'#f08a30','#7ccf4a',2,'arc'], snow:[['.xxxx.','xoooxx','xooxxx','xxxxxx','.xxxx.'],'#cfe6fa','#ffffff',3,'arc'], egg:[['.xx.','xoxx','xxxx','xxxx','.xx.'],'#f2e4cc','#ffffff',2,'arc'], heart:[['.x.x.','xoxxx','xxxxx','.xxx.','..x..'],'#f0708c','#ffd6e0',4,'fan'] };
const THROW_BY = { wing:'feather', hop:'pebble', leap:'claw', heavy:'rock', ghost:'wisp', spell:'star', swim:'water', coil:'goo' };
const THROW_OF = {}; for(const [k, L] of Object.entries({ flame:'phoenix reddragon wyvern elderdragon cerberus nightmare', leaf:'mandrake treant elk tortoise gnome monkey sauropod', coin:'piggybank leprechaun mimic raccoon', page:'bookmouse golem owl', note:'finch parrot',
  needle:'hedgehog pufferfish bee mantis', ink:'kraken octowizard', web:'spider', bolt:'thunderbird qilin titan', arrow:'centaur', bone:'dog hound', carrot:'hare jackalope', snow:'yeti penguin', egg:'rooster chefrat', heart:'butterfly fairy sheep' })) for(const n of L.split(' ')) THROW_OF[n] = k;
const throwOf = sprite => THROW_OF[sprite] || THROW_BY[moveOf(sprite)];
// Draws a throw on its way, v from 0 to 1. The last of a handful lands at 1. ground: how low things roll.
function drawThrow(dot, name, A, B, v, ground, few){
  if(v<=0) return; const [rows,c1,c2,many,way] = THROWS[name]||[];
  if(name==='flame'){ if(v>1.25) return; for(let i=0;i<(few?30:44);i++){ const p = ((i*.137+v*2.4)%1)*Math.min(1,v*1.7), a = v>1 ? 1-(v-1)*4 : 1, w = p*(few?6:11), x = A[0]+(B[0]-A[0])*p, y = A[1]+(B[1]-A[1])*p+Math.sin(i*2.4+v*20)*w; dot(x, y, p<.3 ? '#fff6c8' : p<.65 ? '#ffb23a' : i%2 ? '#f0602a' : '#b83a24', a*(1.1-p*.4), p<.3||few&&i%2 ? 2 : 3, p<.3||few&&i%2 ? 2 : 3); } return; }
  if(name==='bolt'){ if(v<.55 || v>1.2) return; const top = [B[0]+8, few ? 0 : 4], n = 9, on = v>.85 ? 1 : 0; let x0 = top[0], y0 = top[1]; for(let i=1;i<=n;i++){ const x = top[0]+(B[0]-top[0])*i/n+(i<n ? ((i*7+on*3)%5-2)*2.4 : 0), y = top[1]+(B[1]-top[1])*i/n, m = Math.ceil(Math.max(Math.abs(x-x0),Math.abs(y-y0))); for(let j=0;j<=m;j++){ dot(x0+(x-x0)*j/m-1, y0+(y-y0)*j/m, '#ffe066', 1, 3, 1); dot(x0+(x-x0)*j/m, y0+(y-y0)*j/m, '#ffffff', 1); } x0 = x; y0 = y; } return; }
  if(name==='claw'){ const q = (v-.72)/.55; if(q<0 || q>1) return; const u = few ? .5 : 1; for(const o of [-7,0,7]) for(let i=0;i<=22*u;i++){ const p = i/(22*u); if(p>q*2.4 || p<q*2.4-1.5) continue; const w = Math.max(1, Math.round(Math.sin(p*Math.PI)*3*u)); dot(B[0]+(o+9-p*18)*u-1, B[1]+(-11+p*22)*u, '#5a1420', 1, w+2, 1); dot(B[0]+(o+9-p*18)*u, B[1]+(-11+p*22)*u, w>1 ? '#ffffff' : '#ffd0c0', 1, w, 1); } return; }
  const n = few ? Math.min(2,many) : many, len = 1-.09*(n-1);
  for(let i=0;i<n;i++){ const q = (v-i*.09)/len; if(q<=0 || q>=1) continue; const side = i%2 ? 1 : -1, x0 = A[0]+(B[0]-A[0])*q; let x = x0, y = A[1]+(B[1]-A[1])*q;
    if(way==='arc') y -= hump(q)*((few ? 14 : 26)+i*5); if(way==='fan') y += hump(q)*side*(few ? 5 : 8+i*4); if(way==='line') y += (i-(n-1)/2)*(few ? 2 : 4); if(way==='swirl'){ y += Math.sin(q*11+i*1.7)*(few ? 4 : 10)*(1-q*.6); x += Math.cos(q*11+i*1.7)*(few ? 3 : 7)*(1-q); } if(way==='roll' && !few) y = ground-3-Math.abs(Math.sin(q*9+i))*7*(1-q*.4);
    for(let j=1;j<4;j++) dot(x-(B[0]-A[0])*.03*j, y+(j%2), j%2 ? c1 : c2, .6-j*.14);
    const flip = way==='line' ? 0 : Math.floor(q*8+i)%2, R = flip ? rows.map(r=>[...r].reverse().join('')) : rows, X = Math.round(x-R[0].length/2), Y = Math.round(y-R.length/2), each = f => R.forEach((r,b)=>[...r].forEach((ch,a)=>{ if(ch!=='.') f(X+a, Y+b, ch); }));
    each((a,b)=>{ dot(a-1,b,'#100a08',1,3,1); dot(a,b-1,'#100a08',1,1,3); }); each((a,b,ch)=>dot(a,b,ch==='o' ? c2 : c1)); } }
// How a companion attacks in its own way (Arena). The throw leaves around .18 and lands at .5. gap, up: how far away the boss is.
function fightPose(kind, q, gap, up, close){
  const back = part(q,.58,1), go = smooth(part(q,.06,.46))*(1-smooth(back));
  if(kind==='wing') return { x:gap*.42*go, y:34*go+Math.sin(q*22)*2*go-up*.2*go, lean:q<.5 ? 3*go : -2*go, beat:2*smooth(q) };
  if(kind==='hop'){ const v = q<.44 ? q/.22%1 : q>.6 ? part(q,.6,1)/.5%1 : 0, on = q<.44 || q>.6 && q<.97; return { x:gap*.34*(q<.44 ? q/.44 : q<.6 ? 1 : 1-part(q,.6,1)), y:on ? hump(v)*15 : 0, grow:on && Math.min(v,1-v)<.14 ? -4 : 0, wide:on && Math.min(v,1-v)<.14 ? 3 : 0, lean:q>.4 && q<.6 ? 4*hump(part(q,.4,.6)) : 0 }; }
  if(kind==='leap'){ if(q<.16) return { grow:-5*q/.16, wide:3*q/.16, x:-6*q/.16, lean:-3*q/.16 }; const v = q<.46 ? smooth(part(q,.16,.46)) : 1-smooth(part(q,.6,1)), far = close ? 1 : .5; return { x:-6*(1-v)*(q<.5?1:0)+gap*far*v, y:hump(q<.46 ? part(q,.16,.46) : part(q,.6,1))*(q<.46 ? 30 : 14)-up*.4*v, lean:q<.46 ? 4 : -1, trail:close && q>.18 && q<.44 }; }
  if(kind==='heavy'){ if(q<.1) return { grow:-5*q/.1, wide:3*q/.1 }; const v = part(q,.1,.3); return v<1 ? { y:hump(v**.8)*26, grow:3, x:4*v } : { x:4*(1-part(q,.6,1)), grow:-7*(1-part(q,.3,.6))*Math.cos(part(q,.3,.6)*8), wide:5*(1-part(q,.3,.5)), shake:q<.42 ? 2 : 0 }; }
  if(kind==='ghost'){ const out = part(q,.04,.2), there = q>=.2 && q<.72, v = there ? Math.min(part(q,.2,.32), 1-part(q,.62,.72)) : q<.2 ? 1-out : part(q,.76,.92); return { alpha:Math.round(v*5)/5, x:there ? gap*.72 : 0, y:there ? 16-up*.3+Math.sin(q*20)*3 : 0, wave:2.6*(1-v)+.6, phase:q*30 }; }
  if(kind==='spell') return { y:hump(part(q,0,.8))**.6*14, grow:q>.3 && q<.5 ? 3 : 0, lean:q<.36 ? -3*part(q,0,.36) : q<.52 ? 4 : 0, beat:smooth(q), rune:hump(part(q,.02,.66)) };
  if(kind==='swim') return { x:gap*.5*go, y:12*go+Math.abs(Math.sin(q*12))*4*go, lean:4*go, wave:1.6*go, phase:q*24, beat:smooth(q), surf:go };
  if(q<.26) return { grow:-10*smooth(q/.26), wide:7*smooth(q/.26), lean:-4*q/.26 }; if(q<.52) return { grow:9*hump(part(q,.26,.52)), lean:-4+14*hump(part(q,.26,.52)), wide:-2, x:6*hump(part(q,.26,.52)) }; const v = part(q,.52,1); return { grow:-6*Math.cos(v*11)*(1-v), wide:3*Math.cos(v*11)*(1-v) };   // coil: winds up and springs
}

/* ---- Bosses: six ways to move ---- */
const BOSS_MOVES = {
  slam: 'golem ape thunder wall coal bear yeti tower armor twice magma forge gate bridge colossus club shepherd champ burden bell crab claws crawl falls moldy snore cube twomind mansion knock swampy sulk maw bramble slime',
  cast: 'king lich storms hours mask chess giggle schedule arms ringmaster sleeves hats mull lamps devil goat judge flames numb floor valor spears count twitch moths painter ladies granny thrones cane pair antler oldmask band once beam',
  dive: 'dragon gale skies flash guest mist chains spark griffin wings rook faceless eater black',
  lash: 'deep worm crowns snake hues gnaw trio ring thousand octo drinker hush cling gales unseen webs sewer',
  charge: 'toad bones lion hound pale chain hunt midnight spikes tyrant mud hoarder', float: 'court gaze husk fickle veil lure' };
const BOSS_MOVE_OF = {}; for(const k in BOSS_MOVES) for(const n of BOSS_MOVES[k].split(' ')) BOSS_MOVE_OF[n] = k;
const bossMove = id => BOSS_MOVE_OF[id] || 'slam', BOSS_BLOW = 1500, BLOW_AT = .52;   // how long its attack takes, and when it lands
// Standing still is never quite still: it breathes, sways or hovers, in twelve steps a second. tired: under a third of its health.
function bossIdle(kind, s, tired, small){
  const u = small ? .7 : 1, t = Math.floor(s*12)/12, b = Math.sin(t*(tired ? 3.4 : 1.9)), low = tired ? -3*u : 0;
  if(kind==='slam') return { grow:low+b*2*u, lean:Math.sin(t*.8)*2*u }; if(kind==='charge') return { grow:low+Math.sin(t*2.6)*2*u, lean:Math.sin(t*1.3)*3*u, x:Math.sin(t*.65)*2*u };
  if(kind==='cast') return { grow:low+b*1.4*u, lean:Math.sin(t*1.1)*3*u }; if(kind==='dive') return { grow:low+b*2.4*u, lean:Math.sin(t*1.2)*2*u };
  if(kind==='lash') return { grow:low+b*1.6*u, lean:Math.sin(t*.9)*3*u, wave:1.5*u, phase:t*2.2 }; return { y:(tired ? 1 : 4)*u+Math.sin(t*1.6)*4*u, lean:Math.sin(t*.8)*2*u, wave:.9*u, phase:t*1.8 };
}
// Its attack, q of the way: it draws back first, so you see it coming. The party is on its left. Nobody is ever hurt: they jump clear or stand it out.
function blowPose(kind, q){
  const wind = smooth(part(q,0,.34)), hit = part(q,.38,BLOW_AT), rest = 1-smooth(part(q,.62,1));
  if(kind==='slam') return q<.38 ? { grow:-9*wind, wide:6*wind } : q<BLOW_AT ? { y:hump(hit)*20, grow:4 } : { grow:-8*Math.cos(part(q,BLOW_AT,1)*10)*(1-part(q,BLOW_AT,1)), wide:6*(1-part(q,BLOW_AT,.8)), shake:q<.66 ? 2 : 0 };
  if(kind==='charge') return q<.38 ? { x:9*wind, lean:7*wind, grow:-6*wind, wide:3*wind } : { x:9-(9+30*smooth(hit))*1+30*(1-rest), lean:q<BLOW_AT ? -8 : -8*rest+3*hump(part(q,.7,1)), grow:q<BLOW_AT ? 2 : -4*hump(part(q,BLOW_AT,.7)) };
  if(kind==='dive') return q<.38 ? { y:18*wind, x:6*wind, grow:3*wind } : { x:6-30*(q<BLOW_AT ? smooth(hit) : rest)+(q<BLOW_AT ? 0 : -6*(1-rest)), y:q<BLOW_AT ? 18*(1-hit) : 6*hump(part(q,.6,1)), lean:q<BLOW_AT ? -7*hit : -7*rest };
  if(kind==='lash') return q<.38 ? { lean:15*wind, grow:4*wind, wave:2, phase:q*30 } : { lean:q<BLOW_AT ? 15-37*smooth(hit) : -22*rest+4*hump(part(q,.75,1)), grow:q<BLOW_AT ? 0 : -3*rest, wave:2.5*rest, phase:q*30 };
  if(kind==='cast') return { lean:q<.34 ? 5*wind : 5*rest-11*hump(part(q,.34,.62)), grow:q<.34 ? 5*wind : 5*rest-5*hump(part(q,.34,.6)) };
  return { y:4+10*hump(part(q,0,.8)), wide:q<.36 ? -5*wind : 7*hump(part(q,.36,.7)), grow:q<.36 ? 4*wind : 0, wave:1.4, phase:q*24 };
}
// What it sends at the party. A: where it comes from, B: the party, ground: the floor.
function blowBits(dot, kind, q, A, B, ground, cols){
  const [c1,c2] = cols, v = part(q,.34,BLOW_AT+.04), late = (q-BLOW_AT)/.3;
  if(kind==='slam' && late>0 && late<1) for(let i=0;i<26;i++){ const p = i/26, x = A[0]-20-(A[0]-B[0])*late*1.1*p-p*8, h = hump(Math.min(1,late*1.2))*(3+(i*7)%9)*(1-Math.abs(p-late)); dot(x, ground-Math.max(0,h), i%3 ? '#cbb893' : '#8f7d62', 1.3-late, 2, 2); dot(A[0]+14+p*18*late, ground-h*.6, '#cbb893', 1-late, 2, 1); }
  if(kind==='charge' || kind==='dive'){ if(q>.38 && q<.6) for(let i=0;i<7;i++){ const x = A[0]+6+i*5-part(q,.38,.6)*22, y = A[1]-26+i*9; dot(x, y, '#ffffff', .75, 9-i%3*2, 1); } if(late>0 && late<.7) for(let i=0;i<8;i++){ const a = i*.785; dot(A[0]-52+Math.cos(a)*(4+late*18), A[1]+Math.sin(a)*(4+late*18), i%2 ? c1 : '#fff', 1-late*1.4, 2, 2); } }
  if(kind==='lash' && q>.42 && q<.68) for(let i=0;i<22;i++){ const p = i/22, a = 2.2+p*1.9, r = 48, f = part(q,.42,.54); if(p>f || p<f-.7) continue; dot(A[0]+Math.cos(a)*r*1.1, A[1]+6-Math.sin(a+.6)*r*.55, p>f-.2 ? '#ffffff' : c1, .9, 3, 2); }
  if(kind==='cast'){ if(q<.36) for(let i=0;i<10;i++){ const a = i*.628+q*14, r = 20*(1-q/.36)+3; dot(A[0]-24+Math.cos(a)*r, A[1]-6+Math.sin(a)*r, i%2 ? c1 : c2, 1, 2, 2); } else for(let i=0;i<3;i++){ const p = (q-.36-i*.05)/.17; if(p<0 || p>1.5) continue; const T = [B[0]+(i-1)*21, B[1]+(i%2 ? 6 : -4)]; if(p<1){ const x = A[0]-24+(T[0]-A[0]+24)*p, y = A[1]-6+(T[1]-A[1]+6)*p-hump(p)*(10+i*9); for(let j=1;j<5;j++) dot(x+j*4, y-j, j%2 ? c1 : c2, .8-j*.15, 2, 2); dot(x-3,y-2,'#100a08',1,7,5); dot(x-2,y-3,'#100a08',1,5,7); dot(x-2,y-2,c1,1,5,5); dot(x-1,y-1,c2,1,2,2); } else for(let j=0;j<8;j++) dot(T[0]+Math.cos(j*.785)*(3+(p-1)*22), T[1]+Math.sin(j*.785)*(3+(p-1)*22), j%2 ? c1 : c2, 1.5-p, 2, 2); } }
  if(kind==='float' && q>.36 && q<.8) for(let r=0;r<3;r++){ const p = (q-.36-r*.06)/.28; if(p<=0 || p>=1) continue; for(let i=-9;i<=9;i++){ const a = 3.14+i*.075; dot(A[0]+Math.cos(a)*(14+p*(A[0]-B[0])), A[1]+4+Math.sin(a)*(14+p*(A[0]-B[0]))*.8, i%2 ? c1 : c2, 1.2-p, 2, 2); } }
}
// A hit rocks it: back, over and to rest again. d: ms since, hard: a critical one.
const hurtPose = (d, hard) => { const k = Math.exp(-d/(hard ? 330 : 200))*(hard ? 1.7 : 1), w = Math.cos(d/75); return { x:5*k*Math.abs(w), lean:9*k*w, grow:-3*k*Math.max(0,w), wide:2*k*Math.max(0,w) }; };
const addPose = (...P) => { const o = {}; for(const p of P) for(const k in p) o[k] = k==='alpha' || k==='phase' || k==='shut' ? p[k] : (o[k]||0)+p[k]; return o; };
