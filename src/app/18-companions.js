function hslc(h,s,l){ return `hsl(${Math.round(((h%360)+360)%360)} ${Math.round(Math.max(0,Math.min(100,s)))}% ${Math.round(Math.max(0,Math.min(100,l)))}%)`; }
function sprGrid(name){
  const sp = SPR[name] || SPR.slime, N = 32, g = Array.from({length:N}, ()=>Array(N).fill('.'));
  const rows = sp.rows.map(r => r.length===16 ? r + [...r].reverse().join('') : r);
  let minX = N, maxX = -1;
  rows.forEach(r=>[...r].forEach((ch,x)=>{ if(ch!=='.'){ minX=Math.min(minX,x); maxX=Math.max(maxX,x); } }));
  const dx = Math.round((N - 1 - maxX - minX)/2), top = N - 2 - rows.length;
  rows.forEach((r,y)=>[...r].forEach((ch,x)=>{ const X=x+dx, Y=y+top; if(ch!=='.' && X>=0 && X<N && Y>=0) g[Y][X]=ch; }));
  return g;
}
// Companions are drawn at 40x40: the 32x32 art is smoothed (Scale3x) and folded to 40x40, then lit from the upper left.
const SPR_N = 40, hdCache = {};
function hdGrid(name){
  if(hdCache[name]) return hdCache[name];
  const g = sprGrid(name), N = 32, M = 96, T = SPR_N, at = (x,y) => (x<0||y<0||x>=N||y>=N) ? '.' : g[y][x];
  const big = Array.from({length:M}, ()=>Array(M).fill('.'));
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const A=at(x-1,y-1),B=at(x,y-1),C=at(x+1,y-1),D=at(x-1,y),E=at(x,y),F=at(x+1,y),G=at(x-1,y+1),H=at(x,y+1),I=at(x+1,y+1), o=[E,E,E,E,E,E,E,E,E];
    if(B!==H && D!==F){
      o[0]= D===B?D:E; o[1]=(D===B&&E!==C)||(B===F&&E!==A)?B:E; o[2]= B===F?F:E;
      o[3]=(D===B&&E!==G)||(D===H&&E!==A)?D:E; o[5]=(B===F&&E!==I)||(H===F&&E!==C)?F:E;
      o[6]= D===H?D:E; o[7]=(D===H&&E!==I)||(H===F&&E!==G)?H:E; o[8]= H===F?F:E;
    }
    for(let i=0;i<9;i++) big[y*3+(i/3|0)][x*3+i%3] = o[i];
  }
  const st = M / T, out = Array.from({length:T}, ()=>Array(T).fill('.'));
  for(let y=0;y<T;y++) for(let x=0;x<T;x++){
    const c = {}; let n = 0;
    for(let j=0;j<3;j++) for(let i=0;i<3;i++){ const ch = big[Math.min(M-1,Math.floor((y+(j+.5)/3)*st))][Math.min(M-1,Math.floor((x+(i+.5)/3)*st))]; c[ch]=(c[ch]||0)+1; n++; }
    const solid = Object.entries(c).filter(([k])=>k!=='.').sort((a,b)=>b[1]-a[1]);
    out[y][x] = solid.length && n-(c['.']||0) >= 4 ? solid[0][0] : '.';
    if(out[y][x]!=='.'){ if(c.e>=2) out[y][x]='e'; else if((c.n||0)>=3) out[y][x]='n'; else if((c.w||0)>=3) out[y][x]='w'; }
  }
  // keep left/right symmetric creatures symmetric after the uneven rescale
  let mn=N, mx=-1; for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(g[y][x]!=='.'){ mn=Math.min(mn,x); mx=Math.max(mx,x); }
  const cs = mn+mx; let sym = mx>=0; for(let y=0;y<N&&sym;y++) for(let x=mn;x<=mx;x++) if(g[y][x]!==g[y][cs-x]){ sym=false; break; }
  if(sym){ const c2 = Math.round((cs+2)*T/N-1); for(let y=0;y<T;y++) for(let x=0;2*x<c2;x++) if(c2-x<T) out[y][c2-x] = out[y][x]; }
  return hdCache[name] = out;
}
// Pixels to SVG: neighbouring pixels of a colour become one run, and each colour is a single path.
function pixelPaths(px){
  const rows = {}, d = {};
  for(const [x,y,c] of px) (rows[c+'|'+y] = rows[c+'|'+y] || []).push(x);
  for(const key in rows){ const i = key.lastIndexOf('|'), c = key.slice(0,i), y = key.slice(i+1), xs = rows[key].sort((a,b)=>a-b);
    for(let a=0; a<xs.length; ){ let b = a; while(b+1<xs.length && xs[b+1]<=xs[b]+1) b++; d[c] = (d[c]||'') + `M${xs[a]} ${y}h${xs[b]-xs[a]+1.02}v1.02H${xs[a]}z`; a = b+1; } }
  return Object.entries(d).map(([c,p])=>`<path fill="${c}" d="${p}"/>`).join('');
}
function sprSVG(name, opts){
  opts = opts || {}; if(MODELS[name] && !opts.flat) return modelSVG(name, opts);   // redrawn in 16-bit: see 19-companion-models.js
  const width = opts.width || 96, locked = !!opts.locked, shiny = !!opts.shiny, N = SPR_N, k5 = N/32;
  const sp = SPR[name] || SPR.slime, g = hdGrid(SPR[name] ? name : 'slime');
  const handPicked = shiny && sp.shinyPal;   // some creatures have hand-picked shiny colours
  const shift = (shiny && !handPicked ? (sp.shinyShift != null ? sp.shinyShift : 150) : 0) + (opts.hue || 0);
  const pal = Object.assign({}, handPicked ? sp.shinyPal : sp.pal, opts.pal || {});
  const tone = (ch, k) => { const [h,s,l] = pal[ch]; return hslc(h + shift - k*7, s + (shiny?10:0) + (k<0 ? -k*4 : k*3), l + (shiny?4:0) - k*10); };
  const flat = { e: shiny ? '#ffffff' : (sp.e || '#120c0a'), w:'#f3eee4', n:'#1a1110' };
  const solid = (x,y) => y>=0 && y<N && x>=0 && x<N && g[y][x] !== '.';
  const key = [name, shiny, locked, shift, JSON.stringify(opts.pal||'')].join('|'), memo = sprSVG.memo[key];
  const out = memo ? memo.out.slice() : []; let minX = memo ? memo.minX : N, maxX = memo ? memo.maxX : 0, maxY = memo ? memo.maxY : 0;
  if(!memo) for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const ch = g[y][x];
    if(ch==='.'){ if(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)) out.push([x,y, locked?'#000':'#100a08']); continue; }
    minX=Math.min(minX,x); maxX=Math.max(maxX,x); maxY=Math.max(maxY,y);
    let col;
    if(locked) col = '#2c2522';
    else if(pal[ch]){
      let nx=0, ny=0, edge=9;   // which way this pixel faces, from the empty space around it
      for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){ if(!dx&&!dy) continue; const d=Math.hypot(dx,dy); if(d>4.2 || solid(x+dx,y+dy)) continue; nx+=dx/d; ny+=dy/d; edge=Math.min(edge,d); }
      const nl = Math.hypot(nx,ny) || 1; let v = (nx*-0.55 + ny*-0.83)/nl * Math.min(1, nl/2.5);
      if(edge>=4) v += 0.12;
      if(edge<=1.01 && v>0.25) v += 0.5;
      const below = solid(x,y+1) ? g[y+1][x] : '.', right = solid(x+1,y) ? g[y][x+1] : '.';
      if((below!=='.' && below!==ch && pal[below]) || (right!=='.' && right!==ch && pal[right])) v -= 0.6;   // line where two parts meet
      if(!solid(x,y+1)) v -= 0.35;
      let k = Math.max(-1, Math.min(1, Math.round(-v*1.6))); if(edge<=1.01 && v>0.6) k = -2;
      col = tone(ch, k);
    } else {
      col = flat[ch] || (pal.a ? tone('a',0) : '#888');
      if(ch==='e' && !shiny && !(solid(x-1,y-1) && g[y-1][x-1]==='e') && g[y][x+1]==='e' && g[y+1] && g[y+1][x]==='e') col = '#ffffff';   // glint
    }
    out.push([x,y,col]);
  }
  if(!memo) sprSVG.memo[key] = { out: out.slice(), minX, maxX, maxY };
  let extra = '', glowCol = '';
  const halo = gid => `<ellipse cx="${16*k5}" cy="${17*k5}" rx="${16*k5}" ry="${15*k5}" fill="url(#${gid})"/>`;
  if(opts.aura && !locked){ glowCol = opts.aura; const gid = 'la' + (++sprSVG.n); extra = `<defs><radialGradient id="${gid}"><stop offset="0" stop-color="${opts.aura}" stop-opacity=".42"/><stop offset="1" stop-color="${opts.aura}" stop-opacity="0"/></radialGradient></defs>${halo(gid)}`; }
  if(shiny && !locked){
    const gid = 'sg' + (++sprSVG.n), gc = pal.a ? tone('a',-1) : '#fff'; glowCol = gc;
    extra = `<defs><radialGradient id="${gid}"><stop offset="0" stop-color="${gc}" stop-opacity=".5"/><stop offset="1" stop-color="${gc}" stop-opacity="0"/></radialGradient></defs>${halo(gid)}`;
    for(const [x,y] of [[2,5],[35,9],[5,25],[36,27],[30,1]]) if(!solid(x,y)) out.push([x,y,'#fff6b0']);
  }
  const cx = (minX+maxX+1)/2, rw = Math.max(5,(maxX-minX+1)*0.4);
  const shadow = `<ellipse cx="${cx}" cy="${maxY+1.8}" rx="${rw}" ry="1.5" fill="#000" opacity=".38"/>`;
  sprSVG.last = { out, glow: glowCol };
  return `<svg viewBox="0 0 ${N} ${N}" width="${width}" height="${width}" shape-rendering="crispEdges" aria-hidden="true">${extra}${shadow}${pixelPaths(out)}</svg>`;
}
sprSVG.n = 0; sprSVG.memo = {};



// Companions: each skill has a level 5 pet, a different level 10 pet, and a shiny level 5 (1 in 1,000 per quest).
// Each ability has its own level 5 and level 10 pets. Everyone starts with Cat.
const STARTERS = [
  ['p_cat','cat','Cat','An orange tabby who followed you out the door one morning and never left.'],
  ['p_dog','dog','Dog','A loyal pup who would follow you into any dungeon, tail wagging the whole way.'],
  ['p_parrot','parrot','Parrot','A clever macaw who repeats your victories to anyone who will listen.'],
];
const SKILL_PETS = { pliability:['lizard','boa','kraken'], exercise:['hound','nightmare','pegasus'], selfconcept:['fox','turtle','kitsune'], hygiene:['hare','waterelemental','leviathan'], culture:['bat','beholder','vampire'], connection:['slime','kingslime','emperorslime'], creativity:['finch','phoenix','thunderbird'], health:['mandrake','treant','elk'], intellect:['owl','golem','lich'] };
const PET_NAMES = {
  exercise:    [['Trail Hound','Knows every path for miles and wants to run all of them.'],['Infernal Stallion','A nightmare of smoke and flame. Its hoofprints smolder for hours after a workout.'],['Pegasus','Moves so fast it simply takes off. No workout is too hard for it.']],
  selfconcept: [['Lotus Fox','Naps in perfect balance on one paw. Knows exactly who it is.'],['Turtle Monk','Has held the same pose for three hundred years. Still breathing deeply.'],['Nine-Tailed Kitsune','A tail for every lesson learned about itself. Perfectly still, perfectly aware.']],
  hygiene:     [['Fluffy Bunny','Grooms itself twelve times a day and looks wonderful every time.'],['Water Elemental','A living tide that keeps everything it touches fresh and clean.'],['Leviathan','A serpent of the clearest seas. Nothing murky survives near it.']],
  culture:     [['Matinee Bat','Watches from the rafters. Shushes no one.'],['Beholder','Never blinks during a show. Has a dozen eyes for every scene.'],['Vampire Lord','Has seen every play, film and concert for five hundred years. Still has opinions.']],
  connection:  [['Chatter Slime','Wobbles happily whenever someone says hello.'],['King Slime','Rules a kingdom of friends. Its crown has a jewel for each one.'],['Emperor Slime','Stood up one day and never sat back down. Its court is everyone it has ever met.']],
  pliability:  [['Limber Lizard','Bends around every rock on the trail without breaking stride.'],['Lithe Boa','Ties itself in knots on purpose. Untangles with a sigh of relief.'],['Kraken','Reaches eight directions at once. Never once pulled a muscle.']],
  creativity:  [['Lyre Finch','Hums your last idea back to you, slightly off-key.'],['Phoenix','Burns bright, starts fresh, and never stops creating.'],['Thunderbird','Every beat of its wings is a new idea. Every cry is a masterpiece.']],
  health:      [['Mandrake Sprout','Screams softly when thirsty. Quite polite about it.'],['Ancient Treant','Has outlived every illness in the forest by taking good care of itself.'],['Mossy Elk','Moss grows on its back and ferns sprout from its antlers. Strong, calm and well rested.']],
  intellect:   [['Wisened Owl','Peers over its spectacles at anything you have not finished reading.'],['Tome Golem','A guardian stitched from a hundred books. It remembers every page.'],['Lich','Spent a thousand years studying. Still has a list of books it wants to get to.']],
};
const ABILITY_PETS = {
  STR: [['rockgolem','Rock Golem','A boulder that decided to get up and lift things.'],['minotaur','Minotaur','Lifts boulders for fun. Has never skipped leg day.'],['reddragon','Red Dragon','The strongest creature in any sky. Carries mountains for fun.']],
  DEX: [['frog','Leaping Frog','Clears ten lily pads in a single hop and lands without a splash.'],['jackalope','Jackalope','Gone before you finish saying its name.'],['panther','Shadow Panther','Moves without a sound. Lands every jump.']],
  CON: [['dog','Stalwart Pup','Never tired, never sick, never leaves your side.',{a:[215,10,55], d:[215,15,30], c:[0,0,90], x:[200,70,45], y:[48,90,60]}],['unicorn','Healing Unicorn','Its horn glows when you take good care of yourself.'],['tortoise','World Tortoise','Carries a whole forest on its back and has never once needed a rest.']],
  INT: [['goblin','Goblin Hexer','Knows exactly one spell and casts it with total confidence. Very proud of the hat.'],['octowizard','Octopus Wizard','Eight arms means eight spellbooks open at once.'],['wingedeye','Winged Eye','Floats above everything and misses nothing.']],
  WIS: [['parrot','Sage Parrot','Repeats only the advice worth hearing twice.',{a:[225,70,45], x:[45,95,58], z:[190,70,50], c:[45,40,88], d:[28,40,30]}],['wisp','Magic Wisp','A drifting spark of old magic. It lights the way when you are unsure.'],['qilin','Qilin','Appears only to the wise. Walks on clouds without bending a blade of grass.']],
  CHA: [['butterfly','Butterfly','Every room gets a little brighter when it flutters in.'],['lion','Lion','Walks into a room and everyone turns to look. Roars only when it matters.'],['griffin','Griffin','Half lion, half eagle, and all charm. Kings have bowed to less.']],
};
const PET_LEVELS = [[5,'base'],[10,'elder'],[15,'legend']];
/* ============ Skill companions: auto-generated, then customisable ============ */
// Every creature in the library, with the word used in generated names.
const CREATURES = {
  hound:'Hound', fox:'Fox', hare:'Hare', slime:'Slime', bat:'Bat', mandrake:'Mandrake', owl:'Owl', finch:'Finch', frog:'Frog', lizard:'Lizard',
  mimic:'Mimic', goblin:'Goblin', rockgolem:'Rock Golem', butterfly:'Butterfly', wisp:'Wisp', jackalope:'Jackalope', dog:'Pup', parrot:'Parrot', cat:'Cat',
  nightmare:'Stallion', turtle:'Turtle', waterelemental:'Elemental', beholder:'Beholder', kingslime:'King Slime', phoenix:'Phoenix', treant:'Treant',
  golem:'Golem', boa:'Boa', gargoyle:'Gargoyle', minotaur:'Minotaur', wyvern:'Wyvern', unicorn:'Unicorn', octowizard:'Octopus', lion:'Lion',
  werewolf:'Werewolf', naga:'Naga', phantom:'Phantom', lich:'Lich', panther:'Panther', pegasus:'Pegasus', kitsune:'Kitsune', leviathan:'Leviathan',
  vampire:'Vampire', emperorslime:'Emperor Slime', thunderbird:'Thunderbird', elk:'Elk', reddragon:'Dragon', griffin:'Griffin', qilin:'Qilin',
  tortoise:'Tortoise', wingedeye:'Watcher', kraken:'Kraken', kingape:'King Ape', hermitcrab:'Hermit Crab', sphinx:'Sphinx', fenrir:'Fenrir',
  djinn:'Djinn', titan:'Titan', mindflayer:'Mind Flayer', colossus:'Colossus', elderdragon:'Elder Dragon',
  bookmouse:"Bookmouse",
  chefrat:"Chef Rat",
  armadillo:"Armadillo",
  mole:"Mole Miner",
  platypus:"Goggle Platypus",
  raccoon:"Thrifty Raccoon",
  hedgehog:"Zen Hedgehog",
  sheep:"Knitting Sheep",
  piggybank:"Piggy Bank",
  rubberduck:"Rubber Duck",
  rooster:"Early Rooster",
  axolotl:"Smiling Axolotl",
  chameleon:"Painter Chameleon",
  snail:"Steady Snail",
  bee:"Busy Bee",
  koi:"Koi",
  pufferfish:"Breathing Puffer",
  hikerbear:"Hiker Bear",
  rhino:"Iron Rhino",
  hippo:"Swim-Cap Hippo",
  kangaroo:"Boxing Kangaroo",
  bulldog:"Gym Bulldog",
  elephant:"Scholar Elephant",
  giraffe:"Reaching Giraffe",
  tiger:"Karate Tiger",
  sloth:"Sleepy Sloth",
  monkey:"Juggling Monkey",
  pelican:"Mail Pelican",
  croc:"Dental Croc",
  mantis:"Kung Fu Mantis",
  spider:"Weaver Spider",
  dragonfly:"Sprint Dragonfly",
  stagbeetle:"Stag Beetle",
  penguin:"Dapper Penguin",
  mermaid:"Mermaid",
  centaur:"Centaur Archer",
  hydra:"Hydra",
  cerberus:"Cerberus",
  cyclops:"Cyclops Smith",
  fairy:"Garden Fairy",
  dwarf:"Dwarf Artisan",
  gnome:"Garden Gnome",
  leprechaun:"Leprechaun",
  yeti:"Yeti",
  baku:"Dream Baku",
  tengu:"Tengu",
  sauropod:"Gentle Sauropod",
  lochness:"Loch Ness",
  kaiju:"Kaiju",
  oni:"Oni",
};
const TIER_POOLS = [
  ['hound','fox','hare','slime','bat','mandrake','owl','finch','frog','lizard','mimic','goblin','rockgolem','butterfly','wisp','jackalope','bookmouse','chefrat','armadillo','mole','platypus','raccoon','hedgehog','sheep','piggybank','rubberduck','rooster','axolotl','chameleon','snail','bee','koi','pufferfish'],
  ['nightmare','turtle','waterelemental','beholder','kingslime','phoenix','treant','golem','boa','gargoyle','minotaur','wyvern','unicorn','octowizard','lion','werewolf','naga','phantom','panther','hikerbear','rhino','hippo','kangaroo','bulldog','elephant','giraffe','tiger','sloth','monkey','pelican','croc','mantis','spider','dragonfly','stagbeetle','penguin'],
  ['pegasus','kitsune','leviathan','vampire','emperorslime','thunderbird','elk','reddragon','griffin','qilin','tortoise','wingedeye','kraken','kingape','hermitcrab','sphinx','fenrir','djinn','titan','mindflayer','colossus','elderdragon','mermaid','centaur','hydra','cerberus','cyclops','fairy','dwarf','gnome','leprechaun','yeti','baku','tengu','sauropod','lochness','kaiju','oni'],
];
// Words in a skill's name that suggest a themed set.
const THEMES = [
  [/run|jog|walk|hike|cardio|marathon/, ['hound','nightmare','pegasus']],
  [/swim|water|surf|sail|row|hydrat/, ['frog','waterelemental','leviathan']],
  [/climb|boulder|mountain/, ['lizard','wyvern','kingape']],
  [/read|book|study|learn|school|class|research/, ['owl','golem','lich']],
  [/writ|journal|poem|poet|blog|story/, ['owl','octowizard','sphinx']],
  [/music|guitar|piano|sing|drum|song|violin|band/, ['finch','phoenix','thunderbird']],
  [/yoga|meditat|mindful|breath|pray/, ['fox','turtle','kitsune']],
  [/stretch|flex|mobility|pilates|danc/, ['hare','boa','kraken']],
  [/friend|social|family|date|call|text|parent|kid/, ['slime','kingslime','emperorslime']],
  [/movie|film|art|museum|theat|paint|draw|photo/, ['bat','beholder','vampire']],
  [/plant|garden|flower|farm|compost/, ['mandrake','treant','elk']],
  [/clean|house|chore|tidy|laundry|dish|organi/, ['mimic','gargoyle','hermitcrab']],
  [/code|program|comput|tech|engineer|game/, ['goblin','octowizard','wingedeye']],
  [/lift|gym|strength|weight|muscle|workout/, ['rockgolem','minotaur','reddragon']],
  [/sleep|rest|nap|bed/, ['wisp','unicorn','qilin']],
  [/money|save|budget|financ|invest|work|job|career/, ['mimic','golem','djinn']],
  [/language|travel|spanish|french|german|japanese|explor/, ['parrot','naga','griffin']],
  [/pet|dog|cat|animal|horse|bird/, ['dog','lion','griffin']],
  [/cook|bake|chef|food|meal|kitchen|recipe/, ['mimic','turtle','hermitcrab']],
  [/bike|cycl|ski|skate|board/, ['jackalope','panther','fenrir']],
];
// Creatures that fit particular kinds of skill, by tier.
const CREATURE_MATCH = [
  ["bookmouse", 0, /read|book|study|novel|librar/],
  ["chefrat", 0, /cook|bak|chef|meal|kitchen|recipe|food/],
  ["armadillo", 0, /health|immun|vitamin|recover|resilien|doctor/],
  ["mole", 0, /work|job|focus|career|dig|deep/],
  ["platypus", 0, /swim|pool|lap|water|div/],
  ["raccoon", 0, /money|save|budget|thrift|frugal|coupon/],
  ["hedgehog", 0, /meditat|mindful|calm|zen|breath|therapy/],
  ["sheep", 0, /knit|crochet|sew|yarn|craft|quilt/],
  ["piggybank", 0, /save|saving|money|invest|bank|budget/],
  ["rubberduck", 0, /bath|shower|hygiene|skincare|debug|wash/],
  ["rooster", 0, /wake|morning|routine|early|alarm|sunrise/],
  ["axolotl", 0, /self|care|happy|smile|gratitude|regenerat/],
  ["chameleon", 0, /paint|draw|art|design|color|sketch|illustrat/],
  ["snail", 0, /patien|slow|habit|consisten|walk|steady/],
  ["bee", 0, /productiv|task|todo|chore|busy|garden|pollinat/],
  ["koi", 0, /calm|pond|fish|aquarium|relax|meditat/],
  ["pufferfish", 0, /breath|breathe|anxiety|stress|lung|calm/],
  ["hikerbear", 1, /hik|camp|outdoor|trail|nature|walk/],
  ["rhino", 1, /lift|strength|power|weight|heavy/],
  ["hippo", 1, /swim|pool|lap|water|aqua/],
  ["kangaroo", 1, /box|kickbox|fight|cardio|jump|hiit/],
  ["bulldog", 1, /gym|workout|train|exercise|crossfit/],
  ["elephant", 1, /study|exam|school|memor|learn|class|course|degree/],
  ["giraffe", 1, /stretch|goal|posture|reach|tall/],
  ["tiger", 1, /karate|martial|judo|taekwondo|self defen|kung/],
  ["sloth", 1, /sleep|rest|nap|bed|recover/],
  ["monkey", 1, /juggl|play|game|fun|hobby|circus|kids/],
  ["pelican", 1, /email|letter|mail|inbox|errand|message|text/],
  ["croc", 1, /teeth|floss|brush|dentist|dental|smile/],
  ["mantis", 1, /focus|disciplin|tai chi|martial|kung|patience/],
  ["spider", 1, /knit|weav|web|code|program|network|crochet/],
  ["dragonfly", 1, /sprint|run|speed|race|bike|fast/],
  ["stagbeetle", 1, /lift|strong|carry|grit|power/],
  ["penguin", 1, /social|party|date|network|event|dress|dinner/],
  ["mermaid", 2, /swim|ocean|surf|div|sea|beach/],
  ["centaur", 2, /archery|run|ride|horse|aim|target/],
  ["hydra", 2, /multitask|project|plan|manage|organi|juggl/],
  ["cerberus", 2, /guard|disciplin|home|pet|dog|security/],
  ["cyclops", 2, /craft|build|wood|diy|forge|fix|repair|smith|metal/],
  ["fairy", 2, /garden|plant|flower|kind|volunteer|nature/],
  ["dwarf", 2, /craft|build|diy|repair|woodwork|tinker|maker/],
  ["gnome", 2, /garden|yard|lawn|plant|grow|compost/],
  ["leprechaun", 2, /money|luck|invest|budget|wealth|finance/],
  ["yeti", 2, /ski|snow|cold|winter|plunge|ice|snowboard/],
  ["baku", 2, /sleep|dream|nap|bedtime|rest/],
  ["tengu", 2, /mountain|martial|hik|monk|disciplin|climb/],
  ["sauropod", 2, /walk|step|steps|stroll|gentle|commute/],
  ["lochness", 2, /patien|lake|mystery|swim|kayak|row|fish/],
  ["kaiju", 2, /strength|power|lift|beast|max/],
  ["oni", 2, /disciplin|grit|strength|tough|willpower/],
];
const TIER_TEXT = [
  (n,k)=>`A small ${n.toLowerCase()} that loves ${k.toLowerCase()} as much as you do.`,
  (n,k)=>`A seasoned ${n.toLowerCase()} that has learned a great deal about ${k.toLowerCase()} by your side.`,
  (n,k)=>`A legendary ${n.toLowerCase()}, born from years of ${k.toLowerCase()}.`,
];
const TIER_PREFIX = ['', 'Grand ', 'Legendary '];
function seeded(str){ let h = 2166136261; for(const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function petNameFor(sprite, skillName, tier){ const word = (String(skillName).trim().split(/\s+/)[0] || 'Hero'), noun = CREATURES[sprite] || 'Companion';
  const echo = noun.toLowerCase().includes(word.slice(0,3).toLowerCase());   // "Hiker Bear" for Hiking, not "Hiking Hiker Bear"
  return `${TIER_PREFIX[tier]}${echo ? '' : word+' '}${noun}`.slice(0,40); }
function usedSprites(exceptId){
  const used = new Set();
  for(const s of state.skills){ if(s.id===exceptId) continue; (skillTrio(s) || []).forEach(p=>used.add(p.sprite)); }
  for(const ab in ABILITY_PETS) ABILITY_PETS[ab].forEach(x=>used.add(x[0]));
  if(state.egg) used.add(state.egg.sprite);
  if(state.trips) state.trips.eggs.forEach(e=>used.add(e.sprite));
  return used;
}
// Build a set for a skill: a themed trio if the name suggests one, otherwise picks from each tier.
// Creatures already used elsewhere get a new colour so every skill's companions look its own.
function generatePets(skill, salt){
  const rnd = seeded(skill.id + '|' + skill.name + '|' + (salt||0)), used = usedSprites(skill.id), name = String(skill.name||'').toLowerCase();
  const theme = !salt && THEMES.find(([re])=>re.test(name));
  return [0,1,2].map(tier=>{
    const fits = !salt ? CREATURE_MATCH.filter(([k,t,re])=>t===tier && re.test(name) && !used.has(k)).map(x=>x[0]) : [];
    let sprite = fits.length ? fits[Math.floor(rnd()*fits.length)] : theme ? theme[1][tier] : null;
    if(!sprite){ const pool = TIER_POOLS[tier], fresh = pool.filter(x=>!used.has(x)), from = fresh.length ? fresh : pool; sprite = from[Math.floor(rnd()*from.length)]; }
    const hue = used.has(sprite) || salt ? 30 + Math.floor(rnd()*300) : 0;
    used.add(sprite);
    return { sprite, hue, name: petNameFor(sprite, skill.name, tier), desc: TIER_TEXT[tier](CREATURES[sprite]||'companion', skill.name||'practice'), auto:true };
  });
}
// A skill's three companions: its own saved set, the starter set for the built-in skills, or a generated set.
function skillTrio(s){
  if(Array.isArray(s.pets) && s.pets.length===3) return s.pets;
  const def = SKILL_PETS[s.id];
  if(def) return def.map((sprite,i)=>({ sprite, hue:0, name: PET_NAMES[s.id][i][0], desc: PET_NAMES[s.id][i][1] }));
  return null;
}
function petDefs(){
  const st = STARTERS.find(x=>x[0]===state.profile.starter) || STARTERS[0];
  const out = [{ id:st[0], group:'starter', sprite:st[1], form:'base', starter:true, pal: starterPal(st[1]), name:st[2], desc:st[3], how:'Starter companion' }];
  if(state.egg){ const kind = CREATURES[state.egg.sprite] || 'Companion'; out.push({ id:'p_egg', group:'egg', sprite:state.egg.sprite, form:'base', name:`Ember ${kind}`, desc:'Hatched beside your campfire after days of steady warmth. You are the first face it ever saw.', how:`Keep the egg warm for ${EGG_DAYS} days` }); }
  if(state.trips) state.trips.eggs.forEach((e,i)=>out.push({ id:'p_trail_'+i, group:'egg', sprite:e.sprite, form:'base', name:`Trail ${CREATURES[e.sprite] || 'Companion'}`, desc:'Found as an egg far from camp and carried home by a friend. It has been curious about the road ever since.', how:`Keep the egg warm for ${EGG_DAYS} days` }));
  for(const s of state.skills){
    let trio = skillTrio(s);
    if(!trio){ s.pets = generatePets(s); trio = s.pets; }   // older custom skills get their set the first time they're seen
    PET_LEVELS.forEach(([lv,form],i)=>out.push({ id:`p_${s.id}_${lv}`, group:'skill', skill:s.id, sprite:trio[i].sprite, hue:trio[i].hue||0, form, name:trio[i].name, desc:trio[i].desc, how:`${s.name} level ${lv}` }));
    out.push({ id:`p_${s.id}_rare`, group:'skill', skill:s.id, sprite:trio[0].sprite, hue:trio[0].hue||0, form:'rare', rare:true, name:`Shiny ${trio[0].name}`.slice(0,40), desc:`A rare, shimmering ${trio[0].name.toLowerCase()}. Few adventurers ever see one.`, how:`An elusive ${s.name} pet` });
  }
  for(const [ab,abName] of ABILITIES){
    ABILITY_PETS[ab].forEach(([sprite,name,desc,pal],i)=>{ const [lv,form] = PET_LEVELS[i];
      out.push({ id:`p_ab_${ab}_${lv}`, group:'ability', ability:ab, sprite, form, pal: pal || null, name, desc, how:`${abName} level ${lv}` });
      out.push({ id:`p_ab_${ab}_${lv}_shiny`, group:'ability', ability:ab, sprite, form:'rare', rare:true, pal: pal || null, needs:`p_ab_${ab}_${lv}`, name:`Shiny ${name}`, desc:`A rare, shimmering ${name.toLowerCase()}. Few adventurers ever see one.`, how:`An elusive ${abName} pet` }); });
  }
  return out;
}
// "Whiskers, the Cat" once you name a companion; otherwise just its kind.
const petNick = p => ((state.petNames||{})[p.id] || '').trim();
const petTitle = p => petNick(p) ? `${petNick(p)}, the ${p.name}` : p.name;
const petOrigin = p => p.starter ? 'Starter companion' : p.group==='egg' ? 'Campfire egg' : p.group==='ability' ? `${ABILITY_NAME[p.ability]} companion` : skillById(p.skill).name;
// Starter companions can be recoloured. Only the body colours change: light, dark-detail and accent colours stay.
const STARTER_COLORS = [['','Original',null],['red','Red',[0,72,48]],['yellow','Yellow',[48,90,55]],['blue','Blue',[215,70,50]],['black','Black',[230,8,17]]];
function starterPal(sprite){
  const col = STARTER_COLORS.find(x=>x[0]===state.profile.starterColor), sp = SPR[sprite];
  if(!col || !col[2] || !sp || !sp.pal || !sp.pal.a) return undefined;
  const [ah,as,al] = sp.pal.a, [th,ts,tl] = col[2], out = {};
  for(const k in sp.pal){ const [h,s,l] = sp.pal[k], dh = ((h - ah + 540) % 360) - 180;
    if(k!=='a' && (l >= 80 || s < 30 || Math.abs(dh) > 20)) continue;   // keep cream bellies, greys and accent colours
    out[k] = [th + dh, Math.max(0, Math.min(100, s * ts / Math.max(1, as))), Math.max(6, Math.min(92, l + (tl - al)))]; }
  return out;
}
const petLook = def => ({ shiny: !!def.rare, aura: def.form==='legend' ? '#f2cd78' : '', pal: def.pal || undefined, hue: def.hue || 0 });
function petArt(def, width, locked){ return sprSVG(def.sprite, { width, locked, ...petLook(def) }); }
const DEFAULT_CONDITIONS = () => [
  { id:'poisoned',  name:'Poisoned',  desc:'Sick today',                icon:'drop', kind:'bad'  },
  { id:'exhausted', name:'Exhausted', desc:'Didn’t sleep well',     icon:'moon', kind:'bad'  },
  { id:'happy',     name:'Happy',     desc:'In good spirits',           icon:'sun',  kind:'good' },
];
