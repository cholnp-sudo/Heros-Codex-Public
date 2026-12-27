/* ============ The campfire egg ============ */
// Three kinds. days: how many days with a finished quest it takes. tier: which companions can be inside (TIER_POOLS in 18), hatched: the look and rank it comes out with. luck: out of a hundred eggs from the trail. The very first one is always spotted.
const EGGS = [
  { id:'spotted', name:'Spotted egg', days:3,  tier:0, form:'base',    luck:70 },
  { id:'veined',  name:'Veined egg',  days:6,  tier:1, form:'elder', luck:25 },
  { id:'golden',  name:'Golden egg',  days:10, tier:2, form:'legend',  luck:5 },
];
const EGG_WAS = 5;   // every egg took this long until state.hatch.from. Those from before have no kind: on days since then they need no more than a spotted one
const eggKind = e => EGGS.find(x=>x.id===e.kind) || EGGS[0], drawEgg = () => { let n = Math.random()*100; return (EGGS.find(x=>(n -= x.luck)<0) || EGGS[0]).id; };
const eggDays = (e, k) => e.kind ? eggKind(e).days : k >= state.hatch.from ? EGGS[0].days : EGG_WAS;
// How far along it is, from 0 to 4: the cracks it shows.
const eggStage = E => Math.min(4, Math.floor(E.warm/E.need*5));
function newHatch(){ state.hatch = { from: todayKey() }; }
function layEgg(kind){ const used = usedSprites(), all = TIER_POOLS[eggKind({ kind }).tier], pool = all.filter(x=>!used.has(x)), from = pool.length ? pool : all; return { sprite: from[Math.floor(Math.random()*from.length)], kind }; }
function newEgg(){
  const today = todayKey(); state.egg = { ...layEgg('spotted'), from: (state.created||today) >= addDays(today,-3) ? (state.created||today) : today };   // someone who just started gets credit for their first days
}
// Shields work from the day they arrive; streaks lost before that stay lost.
function newShields(){ state.shields = { from: todayKey(), seen: '' }; }
/* ============ The camp: embers, the fire and what you build ============ */
const EMBERS = { point:20, fullDay:150, oldDay:100, dayCap:2.5, base:.5, heat:1.5 };   // every quest at its biggest earns 150 (about 90 at the smallest sizes; 100 before state.fair.from); the fire makes half an ember to 2 an hour, by how much of today or yesterday was done. point: for each point of a day's medal (MEDAL_POINTS) and each time of a weekly quest
const CAMP = [
  { id:'fire',   name:'Fire pit',    icon:'flame',  cost:[60,200,500,1100,2200], eff:l=>`The fire makes ${50*l}% more embers.` },
  { id:'tent',   name:'Tent',        icon:'home',   cost:[100,350,900],          eff:l=>`The fire holds ${TENT_HOURS[l]} hours of embers while you’re away.${l>1?' Two companions can be out on trips.':''}` },
  { id:'garden', name:'Garden',      icon:'leaf',   cost:[120,400,1000,2000],    eff:l=>`Quests earn ${10*l}% more embers.` },
  { id:'forge',  name:'Forge',       icon:'shield', cost:[250,800,1800],         eff:l=>['','Hold up to 3 streak shields.','Hold 3 shields and earn one every 4 medal days.','Hold up to 4 shields and earn one every 4 medal days.'][l] },
  { id:'tower',  name:'Watchtower',  icon:'star',   cost:[300,900,2000],         eff:l=>`Shiny companions are ${SHINY_LUCK[l]} times as likely.` },
];
const TENT_HOURS = [24,36,48,72], SHINY_LUCK = [1,1.5,2,3], CAMP_TOTAL = CAMP.reduce((a,b)=>a+b.cost.length,0);
function newCamp(){ const t = todayKey(), c = state.created || t; state.camp = { from: c >= addDays(t,-3) ? c : t, pile:0, hours:0, at:Date.now(), rate:0, got:0, built:[] }; }
// A building's level on day k, so upgrades never change days that are already over.
const campLv = (id, k) => (state.camp.built||[]).reduce((n,b)=>b.id===id && (!k || b.k<=k) ? Math.max(n,b.l) : n, 0);
const shieldMax = k => { const l = campLv('forge',k); return RULES.shields.max + (l>=1) + (l>=3) + skyOn('tortoise',k); };
const shieldEvery = k => RULES.shields.every - (campLv('forge',k)>=2);
const emberSpent = () => state.trips.spent + (state.camp.built||[]).reduce((a,b)=>a+b.c,0) + gearSpent() + shineSpent() + townSpent();
const fireHours = () => TENT_HOURS[campLv('tent')] + 4*gearLv('yeti');   // how long the fire can burn before it waits for you
const embers = () => R.camp.earned + state.camp.got - emberSpent();
// The fire keeps the rate it had when you left. Time only counts up to what the camp can hold.
function campTick(){ const c = state.camp, now = Date.now(), use = Math.max(0, Math.min((now-c.at)/36e5, fireHours()-c.hours)); c.pile += c.rate*use; c.hours += use; c.at = now; return Math.floor(c.pile + 1e-9); }
function campSync(){ const n = campTick(), c = state.camp; if(Math.abs(c.rate-R.camp.rate) > 1e-9){ c.rate = R.camp.rate; storeQuietly(); } return n; }
const eggHue = sprite => { const p = (SPR[sprite]||{}).pal, c = p && (p.a || Object.values(p)[0]); return c ? c : [30,60,50]; };   // the shell hints at what is inside
const EGG_W = [4,6,8,8,10,10,12,12,12,12,12,12,10,10,8];
const EGG_CRACKS = [[], [[6,6],[7,7]], [[5,7],[8,8]], [[3,7],[4,8],[9,7],[10,6]], [[1,7],[2,6],[4,9],[5,10],[8,9],[6,5],[7,4]]];
// Lit like a ball from the upper left, with speckles. Light shines through the cracks on the last days.
function eggPixels(warm, sprite, kind){
  const [h,sat,lit] = eggHue(sprite || R.egg.sprite), px = [], L = Math.max(46,Math.min(66,lit)), S = Math.min(70,sat), stage = Math.min(warm,4), DI = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const tone = (k, spot) => { const d = [-24,-13,0,11,21,30][k]-(spot?17:0); return hslc(h+(2.5-k)*3, S*(d>16?.6:1)+(k<2?6:0), Math.max(12,Math.min(95,L+d))); };
  const vein = kind==='veined', gold = kind==='golden', veins = new Set(['3,2','4,3','4,4','5,5','5,6','4,7','3,8','3,9','2,10','6,6','7,7','8,7','9,8','9,9','8,10','8,11','7,12','6,9','6,10','5,11','8,3','9,4','9,5','10,6']);   // a golden one wears two bands in the color of who is inside
  const spots = new Set(vein || gold ? [] : ['3,3','4,3','3,4','8,2','9,9','10,9','9,10','10,10','2,10','3,10','2,11','6,12','7,12','10,5','5,1']), crack = new Set(EGG_CRACKS.slice(0,stage+1).flat().map(p=>p.join()));
  const inside = (x,y)=> y>=0 && y<EGG_W.length && x>=6-EGG_W[y]/2 && x<6+EGG_W[y]/2;
  for(let y=-1;y<=EGG_W.length;y++) for(let x=-1;x<=12;x++){
    if(!inside(x,y)){ if(inside(x-1,y)||inside(x+1,y)||inside(x,y-1)||inside(x,y+1)) px.push([x+1,y+1,hslc(h-8, S*.6, 9)]); continue; }
    const at = x+','+y, nx = (x-5.5)/6.4, ny = (y-8)/8.4, nz = Math.sqrt(Math.max(0,1-nx*nx-ny*ny)), l = .3-nx*.42-ny*.34+nz*.36+(DI[(y&3)*4+(x&3)]/16-.5)*.09;
    px.push([x+1,y+1, crack.has(at) ? '#2a1510' : stage>2 && y<9 && crack.has(x+','+(y-1)) && x>1 ? '#ffe08a' : x===3&&y===5||x===4&&y===5 ? hslc(h, S*.4, 97) : vein && veins.has(at) ? hslc(h+48, 92, 70) : gold && y!==5 && y!==10 && !((y===7 || y===8) && (x+y)%3===0) ? hslc(42+l*8, 78, Math.max(16,Math.min(90,12+l*82))) : tone(Math.max(0,Math.min(5,Math.floor(l*6))), spots.has(at))]);
  }
  return px;
}
function eggArt(width, warm, sprite, kind){ return `<svg width="${width}" height="${Math.round(width*17/14)}" viewBox="0 0 14 17" shape-rendering="crispEdges" aria-hidden="true">${pixelPaths(eggPixels(warm, sprite, kind))}</svg>`; }
