/* ============ More decorations: two from each place on the trail, three for each season, and six that move ============ */
// Companions find them on any trip, next to the three that belong to it. place: only on trips sent while you camp there. season: only on trips sent in that season, every year. moves: how long one round of its movement takes, in ms.
// at: where it likes to stand; when something is there already it takes the next free spot (decoSpots). tall: rather at the back. Drawn by its id in 55-items-places and 55-items-seasons.
const MOVE_STEPS = 24, SEASONS = { winter:'Winter', spring:'Spring', summer:'Summer', autumn:'Autumn' };
const seasonOf = m => m===11||m<2 ? 'winter' : m<5 ? 'spring' : m<8 ? 'summer' : 'autumn';   // m: 0 for January
// The free ground: above the fire, between your hero and the tent, behind your companion (high enough to be seen over a tall one), between tower and garden, beside the tower; in front of the tent (egg and chests stand before it), and left and right of the companion.
const BACK_SPOTS = [[.5,101],[.725,101],[.285,88],[.145,108],[.03,106]], FRONT_SPOTS = [[.815,117],[.94,117],[.385,129],[.135,130]];
const MORE_FINDS = [
  { id:'stumphouse', name:'Stump house', place:'wood', tall:1, at:[.725,101] }, { id:'glowcap', name:'Glowcap lamp', place:'wood', tall:1, at:[.5,101] },
  { id:'shellarch', name:'Seashell arch', place:'shore', tall:1, at:[.285,88] }, { id:'anchor', name:'Old anchor', place:'shore', tall:1, at:[.725,101] },
  { id:'cactus', name:'Flowering cactus', place:'dunes', tall:1, at:[.5,101] }, { id:'obelisk', name:'Little obelisk', place:'dunes', tall:1, at:[.725,101] },
  { id:'brazier', name:'Ember brazier', place:'ember', tall:1, at:[.285,88] }, { id:'geode', name:'Fire geode', place:'ember', at:[.815,117] },
  { id:'rod', name:'Lightning rod', place:'peaks', tall:1, at:[.5,101] }, { id:'eyrie', name:'Eagle’s nest', place:'peaks', tall:1, at:[.725,101] },
  { id:'icelantern', name:'Ice lantern', place:'frost', at:[.94,117] }, { id:'runestone', name:'Frozen runestone', place:'frost', tall:1, at:[.285,88] },
  { id:'jellylamp', name:'Jellyfish lamp', place:'deep', tall:1, at:[.5,101] }, { id:'stalagmites', name:'Singing stalagmites', place:'deep', tall:1, at:[.725,101] },
  { id:'armour', name:'Empty armour', place:'keep', tall:1, at:[.725,101] }, { id:'candelabra', name:'Ghost candles', place:'keep', tall:1, at:[.5,101] },
  { id:'clock', name:'Street clock', place:'city', tall:1, at:[.285,88] }, { id:'carousel', name:'Carousel horse', place:'city', tall:1, at:[.725,101] },
  { id:'snowman', name:'Snowman', season:'winter', tall:1, at:[.725,101] }, { id:'lightfir', name:'Midwinter tree', season:'winter', tall:1, at:[.5,101] }, { id:'sled', name:'Sled of gifts', season:'winter', at:[.94,117] },
  { id:'cherry', name:'Cherry sapling', season:'spring', tall:1, at:[.5,101] }, { id:'tulips', name:'Tub of tulips', season:'spring', at:[.815,117] }, { id:'ducks', name:'Puddle ducks', season:'spring', at:[.94,117] },
  { id:'sunflowers', name:'Sunflowers', season:'summer', tall:1, at:[.5,101] }, { id:'parasol', name:'Beach parasol', season:'summer', tall:1, at:[.725,101] }, { id:'beehive', name:'Straw beehive', season:'summer', tall:1, at:[.285,88] },
  { id:'jack', name:'Grinning pumpkins', season:'autumn', at:[.815,117] }, { id:'scarecrow', name:'Scarecrow', season:'autumn', tall:1, at:[.725,101] }, { id:'hedgehog', name:'Hedgehog in the leaves', season:'autumn', at:[.385,129] },
  { id:'windchime', name:'Wind chime', moves:3600, tall:1, at:[.5,101] }, { id:'pond', name:'Fish pond', moves:7200, at:[.94,117] }, { id:'windmill', name:'Little windmill', moves:3600, tall:1, at:[.725,101] },
  { id:'fireflies', name:'Jar of fireflies', moves:8000, at:[.815,117] }, { id:'orrery', name:'Brass planets', moves:9600, tall:1, at:[.285,88] }, { id:'birdbath', name:'Birdbath', moves:6400, tall:1, at:[.5,101] },
];
// What a trip can bring home now, each with its chance next to the others: the moving ones are rare.
const canFind = id => FINDS.filter(f=>f.trip ? f.trip===id : f.place ? f.place===campAt() : f.season ? f.season===seasonOf(new Date().getMonth()) : true).filter(f=>!state.trips.finds[f.id] && !state.trips.out.some(o=>o.find===f.id)).map(f=>[f, f.moves ? .4 : 1]);
function pickFind(L){ let r = Math.random()*L.reduce((n,x)=>n+x[1],0); for(const [f,w] of L) if((r -= w)<0) return f; return L[L.length-1][0]; }
// Every kind of decoration found on trips, with what is needed to find the rest. A place that is not on your map yet stays a secret.
function findKinds(){
  const know = p => state.trail.found[p.id], kind = (id, name, icon, how, test, off) => { const all = FINDS.filter(test); return { id, name, icon, how, all, have:all.filter(f=>state.trips.finds[f.id]), off }; };
  return [...TRIPS.map(t=>kind(t.id, t.name, t.icon, `Trips to the ${t.name}`, f=>f.trip===t.id)), ...STOPS.filter(know).map(p=>kind(p.id, p.name, 'globe', 'Any trip while you camp here', f=>f.place===p.id, campAt()!==p.id)),
    ...Object.entries(SEASONS).map(([s,n])=>kind(s, n, 'leaf', `Any trip in ${n.toLowerCase()}, every year`, f=>f.season===s, seasonOf(new Date().getMonth())!==s)), kind('moves', 'Ones that move', 'star', 'Any trip, now and then', f=>!!f.moves)]; }
// Where everything stands: those with a fixed place first, then each new one on the spot it likes, or else the one where it covers the least. W: the width of the camp. avoid: boxes to keep clear. Returns { f, x, y } for each.
const roams = f => !!f.fest || MORE_FINDS.includes(f);   // has no fixed place
function decoSpots(shown, W, avoid=[]){
  const at = (f, [ax,ay], keepIn) => { const s = thingSize(f.id), x = keepIn ? Math.max(1-s.x0, Math.min(W-1-s.x0-s.w, Math.round(W*ax))) : Math.round(W*ax); return { f, x, y:ay, box:[x+s.x0, ay+s.y1-s.h+1, x+s.x0+s.w, ay+s.y1+1] }; };
  const over = (a, b) => Math.max(0, Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0, Math.min(a[3],b[3])-Math.max(a[1],b[1])), out = shown.filter(f=>!roams(f)).map(f=>at(f, f.at)), taken = [...avoid, ...out.map(q=>q.box)];
  for(const f of shown.filter(roams)){ let best = null, low = 1e9; for(const p of [f.at, ...(f.tall ? [...BACK_SPOTS, ...FRONT_SPOTS] : [...FRONT_SPOTS, ...BACK_SPOTS])]){ const q = at(f, p, true), n = taken.reduce((m,b)=>m+over(b,q.box),0); if(n<low){ low = n; best = q; } if(!n) break; } taken.push(best.box); out.push(best); }
  return out; }
