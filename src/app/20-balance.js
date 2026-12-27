/* ============ Balance: the app decides what every quest is worth ============ */
const SIZES = [['quick','Quick'],['medium','Medium'],['big','Big']];
const SIZE_XP = { quick:10, medium:20, big:30 }, SIDE_XP = { quick:30, medium:60, big:100 };
const SIZE_HINT = { quick:'About 10 minutes or less.', medium:'About 15 to 40 minutes.', big:'45 minutes or more, or a real effort.' };
const SIDE_HINT = { quick:'Done within an hour.', medium:'Takes an afternoon.', big:'Takes days of work.' };
// Minutes to XP. The first minutes are worth the most, so showing up always counts and marathons never take over.
const TIME_XP = [[0,0],[5,5],[10,10],[20,15],[30,20],[60,30],[90,35],[120,40]];
const TIER_AMOUNTS = { min:[30,60,90], pages:[15,30,50], reps:[10,20,30], miles:[1,3,5], km:[2,5,8], sets:[1,2,3] };
function xpForMinutes(m){ let i = 1; while(i < TIME_XP.length-1 && TIME_XP[i][0] < m) i++; const [a,x] = TIME_XP[i-1], [b,y] = TIME_XP[i]; return Math.min(40, x + (y-x)*Math.max(0,m-a)/(b-a)); }
const sizeForMinutes = m => m<=12 ? 'quick' : m<45 ? 'medium' : 'big';
const QUICK_WORDS = /^(?:no|avoid|skip)\b|\b(brush\w*(?! up)|floss\w*|teeth|water|hydrat\w*|vitamins?|meds?|medicine|medication|pills?|supplements?|creatine|journal\w*|reflect\w*|gratitude|grateful|stretch\w*|weigh(?:ing|-?in)?|shower\w*|skin ?care|sunscreen|make (my |the |your )?bed|call|text|email|reach out|pray\w*|breath\w*|posture|wake up|(?:track|log) (?:my |the )?(?:calories|food|meals?|macros|spending|water|sleep|mood|weight)|protein|dishes|tidy)\b/;
const BIG_WORDS = /\b(work ?outs?|gym|strength|weights?|weight ?lifting|lift\w*|cardio|runs?(?! errands)|running|jog\w*|rides?|riding|cycl\w*|bik(e|es|ing)|peloton|swim\w*|row|rowing|hik(e|es|ing)|climb\w*|spin|crossfit|martial arts|soccer|basketball|tennis|deep clean\w*|study|studying|homework|project|marathon)\b/;
// Hard exercise asks more of you than sitting still for as long, so its minutes count one and a half times. Walks and stretching count as they are.
const HARD = 1.5, HARD_WORDS = /\b(work ?outs?|gym|strength|weights?|weight ?lifting|lift\w*|cardio|hiit|sprint\w*|runs?(?! errands)|running|jog\w*|rides?|riding|cycl\w*|bik(e|es|ing)|peloton|swim\w*|row|rowing|hik(e|es|ing)|climb\w*|spin|crossfit|martial arts|boxing|soccer|basketball|tennis|push-?ups?|squats?)\b/;
const effortOf = name => { const n = String(name||'').toLowerCase(); return HARD_WORDS.test(n) && !/^(?:no|avoid|skip)\b|\b(stretch\w*|walk\w*|read\w*|watch\w*)\b/.test(n) ? HARD : 1; };
const BIG_SIDE = /\b(projects?|finish\w*|trips?|travel\w*|build\w*|renovat\w*|paint|garage|basement|move|moving|novel|course|exam|certif\w*|marathon|race|century|website|essay|thesis|paper|taxes)\b/;
// A quest's size from its name. '' when the name gives nothing away.
function sizeFromName(name, side){
  const n = String(name||'').toLowerCase(), hr = n.match(/(\d+(?:\.\d+)?)\s*-?\s*(?:h|hrs?|hours?)\b/), mi = n.match(/(\d+)\s*-?\s*(?:m|mins?|minutes?)\b/), pg = n.match(/(\d+)\s*-?\s*pages?\b/);
  if(side) return BIG_SIDE.test(n) ? 'big' : /\b(call|text|email|book an?|schedule|return|buy|order|mail|cancel|renew|print)\b/.test(n) ? 'quick' : '';
  if(hr || mi || pg) return sizeForMinutes(((hr ? hr[1]*60 : 0) + (mi ? +mi[1] : 0))*effortOf(n) + (pg ? pg[1]*2 : 0));
  return QUICK_WORDS.test(n) ? 'quick' : BIG_WORDS.test(n) ? 'big' : '';
}
const sizeOf = t => t.size || sizeFromName(t.name, t.cadence==='side') || 'medium';
// Rough minutes for one unit, for units that can be turned into time.
function unitMinutes(unit, name){ const n = String(name||'').toLowerCase(), wheels = /\b(rides?|riding|cycl\w*|bik\w*|peloton|spin)\b/.test(n), walk = /\b(walk\w*|hik\w*)\b/.test(n), mile = wheels ? 4 : walk ? 19 : 11;
  return { min:1, pages:2, sets:4, miles:mile, km:mile/1.609 }[unit] || 0; }
function balancedTiers(t){
  const L = t.tiers.map(x=>({...x})).sort((a,b)=>a.amt-b.amt), per = unitMinutes(t.unit, t.name)*effortOf(t.name), top = L[L.length-1].amt, cap = SIZE_XP[sizeOf(t)];
  const r5 = v => Math.max(5, Math.round(v/5)*5); L.forEach(x=>{ x.xp = r5(per ? xpForMinutes(x.amt*per) : cap*(.4+.6*x.amt/top)); });
  for(let i=L.length-2;i>=0;i--) L[i].xp = Math.max(5, Math.min(L[i].xp, L[i+1].xp-5));   // every bigger bubble is worth more
  for(let i=1;i<L.length;i++) L[i].xp = Math.max(L[i].xp, L[i-1].xp+5);
  return L;
}
function balanced(t){ return t.type==='tiers' ? { tiers: balancedTiers(t) } : { xp: (t.cadence==='side' && !t.repeat ? SIDE_XP : SIZE_XP)[sizeOf(t)] }; }
const BAL_KEYS = ['type','xp','unit','tiers','target','perWeek'], balSnap = t => Object.fromEntries(BAL_KEYS.map(k=>[k, t[k]]));
// Older saves had hand-typed XP. Convert once: days before today keep the values they were earned with.
function rebalance(s){
  const today = todayKey(), news = [];
  for(const t of s.tasks){
    if(t.retired || t.deleted || (t.type!=='once' && t.type!=='tiers')) continue;
    const side = t.cadence==='side', old = JSON.parse(JSON.stringify(balSnap(t)));
    if(t.type==='once' && !t.size && !sizeFromName(t.name, side)){   // the name says nothing: use the old value as a clue
      if(side){ if(t.xp>=100) t.size = 'big'; else if(t.xp<=30) t.size = 'quick'; } else if(t.xp<=12) t.size = 'quick'; else if(t.xp>30) t.size = 'big'; }
    Object.assign(t, balanced(t)); const top = x => x.type==='tiers' ? Math.max(...x.tiers.map(y=>y.xp)) : x.xp;
    if(JSON.stringify(balSnap(t).tiers||t.xp) === JSON.stringify(old.tiers||old.xp)) continue;
    (t.hist = t.hist || []).push(Object.assign({ until: today }, old)); news.push([t.name, top(old), top(t), t.type==='tiers']);
  }
  s.balance = { v:1, from: today }; if(news.length) s.balance.news = news;
}
