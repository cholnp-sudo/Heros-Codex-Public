/* ============ New XP for quests from before ============ */
// A quest keeps the XP it was made with until someone edits it. When the app weighs quests differently, this finds the ones that would get another value today and changes those people pick.
// Only from now on: changeQuest() (34) keeps every day that is over, and a quest that was done today changes tomorrow.
// Ideas that got another size on 2026-12-27: their size before. The new one is in IDEAS (63).
const WEIGHED = '2026-12-27', RESIZED = {   // the day of the last weighing: a card hidden before it comes back
  daily:{ quick:['Go to bed on time'] },
  weekly:{ quick:['Go over your money','Call family'], medium:['Sprint or hill session'], big:['Take an afternoon to rest','Watch a documentary or talk','Watch a film you chose on purpose','Watch a film in another language'] },
  side:{ quick:['Get a haircut','Write a letter by hand'], medium:['Hike a trail you\u2019ve never walked','Repair or upcycle something','Go to a talk or lecture','Plan the next three months','Do something that scares you a little','Go to a concert','Go to a local festival','Visit a historic site','Make someone\u2019s birthday special'], big:['Visit a museum or gallery','See a live show','Explore a town you don\u2019t know'] },
};
function newSize(t){ const kind = isSide(t) ? 'side' : isWeekly(t) ? 'weekly' : 'daily', was = RESIZED[kind][t.size]; if(!was || !was.some(n=>sameName(n, t.name))) return t.size;
  for(const S of Object.values(IDEAS)){ const i = (S[kind]||[]).find(x=>sameName(x[0], t.name)); if(i) return i[1] || t.size; } return t.size; }
const xpText = x => x.type==='tiers' ? x.tiers.map(y=>y.xp).join(' \u00b7 ') : String(x.xp);
// What a quest would get today, or null when that is what it has.
function newXP(t){ if(t.retired || t.deleted || t.type!=='once' && !(t.type==='tiers' && t.tiers && t.tiers.length) || isSide(t) && !t.repeat && R.sideDone[t.id]) return null;
  const size = newSize(t), now = { type:t.type, ...balanced({ ...t, size }) }, from = xpText({ type:t.type, xp:t.xp, tiers:t.type==='tiers' && [...t.tiers].sort((a,b)=>a.amt-b.amt) }), to = xpText(now);
  return from===to ? null : { t, size, now, from, to }; }
const newXPs = () => state.tasks.map(newXP).filter(Boolean);
const questsN = n => `${n} quest${n===1 ? '' : 's'}`;
function takeXP(ids){ const L = newXPs().filter(x=>ids.includes(x.t.id)); if(L.length) mutate(()=>{ for(const x of L) changeQuest(x.t, t=>{ if(x.size) t.size = x.size; if(t.type==='tiers') t.tiers = x.now.tiers; else t.xp = x.now.xp; }); state.balance.off = todayKey(); }); return L.length; }
// The card on the Quests page, until it is hidden or the XP is taken over. The row in Settings stays while a quest has an older value.
function xpCardHTML(){ const n = state.balance.off>=WEIGHED || backupDue() || awayAt(R.today) ? 0 : newXPs().length; return n ? `<div class="awaycard xpcard">${svg('star')}<span class="vm"><b>New XP for ${questsN(n)}</b><small>Time and effort were weighed again.</small></span><button type="button" class="btn gold" data-act="xp-new">Look</button><button type="button" class="notex" data-act="xp-off" aria-label="Hide">\u00d7</button></div>` : ''; }
function xpRowHTML(){ const n = newXPs().length; return n ? `<div class="rule">XP</div><div class="mlist"><div class="mrow"><div class="sigil">${svg('star')}</div><div class="mm"><b>New XP for ${questsN(n)}</b><span>Made before the app weighed quests again</span></div><button type="button" class="btn" data-act="xp-new">Look</button></div></div>` : ''; }
function xpSheet(){ const L = newXPs(); if(!L.length) return;
  openSheet(`<h2>New XP for your quests</h2>
    <p style="margin:0">From now on these quests earn what new ones do. What you have earned stays.</p>
    <div class="xplist">${L.map((x,i)=>switchRow('f-xpn'+i, true, esc(x.t.name), `${x.from} \u2192 <em class="num">${x.to} XP</em>`)).join('')}</div>
    ${L.some(x=>doneToday(x.t.id)) ? '<p class="hint" style="margin:0">Quests you finished today change tomorrow.</p>' : ''}
    <div class="savebar"><button class="btn primary" id="f-xpgo"></button></div>`, root=>{
    const go = root.querySelector('#f-xpgo'), on = () => L.filter((x,i)=>root.querySelector('#f-xpn'+i).checked).map(x=>x.t.id), show = () => { const n = on().length; go.disabled = !n; go.textContent = `Update ${questsN(n)}`; };
    root.querySelectorAll('input').forEach(x=>x.onchange = show); show();
    go.onclick = () => { const n = takeXP(on()); closeSheet(); if(n) toast('XP updated', questsN(n), 'star'); };
  });
}
