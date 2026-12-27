/* ============ What a friend card gives away, and how to take one down ============ */
// Skills people name themselves can say something private ("Physical therapy"), and so do the companions and titles named after them. The card leaves that name out.
const PET_FORMS = { base:['',0], elder:['Grand ',1], legend:['Legendary ',2], rare:['Shiny ',0] };
const echoesSkill = (text, s) => (String(s.name||'').toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []).some(w=>String(text||'').toLowerCase().includes(w));
function cardPetName(p){
  const s = p.group==='skill' && state.skills.find(x=>x.id===p.skill), [word, at] = PET_FORMS[p.form] || ['',0], own = s && Array.isArray(s.pets) && s.pets.length===3 && s.pets[at];
  if(!own || !(own.auto || echoesSkill(p.name, s))) return petTitle(p);
  const kind = word + (CREATURES[p.sprite] || 'Companion'), nick = petNick(p); return nick ? `${nick}, the ${kind}` : kind;
}
function cardTitle(){
  const T = titleDefs(R), t = T.find(x=>x.id===state.profile.title && x.ok), s = t && t.skill && state.skills.find(x=>x.id===t.skill), plain = T.filter(x=>x.id[0]==='L' && x.ok).pop().name;
  if(!s) return currentTitle(R);
  const first = defaultState().skills.find(x=>x.id===s.id);   // the titles a starting skill came with are fine
  return t.name && ((first && first.titles.includes(t.name)) || ((s.titles||[]).length && !echoesSkill(t.name, s))) ? t.name : plain;
}
// Quests that may say something about someone's health. "Show all" passes over them: only a tap on the quest itself makes one public.
const HEALTH_WORDS = /\b(meds?|medic\w*|pills?|tablets?|dos(e|es|age)|insulin|inhaler|inject\w*|vitamins?|supplements?|prescri\w*|therap\w*|counsel\w*|psych\w*|doctor|dentist|clinic|hospital|blood|glucose|weigh\w*|diet\w*|calorie\w*|sober|sobriety|alcohol|drinking|smok\w*|nicotine|vap(e|es|ing)|anxi\w*|depress\w*|mood|panic|trauma|grief|fertility|pregnan\w*|symptom\w*|pain|rehab\w*|recovery|physio\w*)\b/i;
const aboutHealth = t => t.skill==='health' || HEALTH_WORDS.test(t.name) || HEALTH_WORDS.test(skillById(t.skill).name);

// A card is off the internet only once the server has said so. Until then its code and key wait in S.gone, and the app keeps trying.
// A save from before this existed: whoever had stopped sharing gets it asked for once more, in case it never arrived.
function cardsToHide(S){ if(!Array.isArray(S.gone)) S.gone = !S.on && CODE_RE.test(S.code) && S.secret ? [{ code:S.code, secret:S.secret }] : []; return S.gone; }
function dropCard(S){ if(S.code && !cardsToHide(S).some(x=>x.code===S.code)) S.gone.push({ code:S.code, secret:S.secret }); }
var hiding = false;
async function hideCards(){
  const S = soc(); if(hiding || !socialReady() || !cardsToHide(S).length) return; hiding = true;
  while(S.gone.length){ const g = S.gone[0];
    try{ await rpc('publish_card', { p_code:g.code, p_secret:g.secret, p_card:{ v:1, hidden:true } }); }catch(e){ break; }
    S.gone = S.gone.filter(x=>x!==g); }
  hiding = false; storeQuietly(); if(S.on) schedulePublish(); if(view==='friends') render();
}
function stopSharing(){ const S = soc(); cardsToHide(S); S.on = false; dropCard(S); save(); render(); hideCards(); }
function newCodeSheet(){
  openSheet(`<div class="label" style="color:var(--gold)">Friend card</div><h2>Get a new code?</h2>
    <p style="margin:0">Your old code stops working, and everyone who has it no longer sees your card. Give the new code to the friends you want to keep.</p>
    <p class="hint" style="margin:0">Your progress and your list of friends stay as they are.</p>
    <button class="btn gold block" id="f-yes">Get a new code</button><button class="btn block" id="f-cancel">Keep my code</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-yes').onclick = ()=>{ const S = soc(); dropCard(S); Object.assign(S, { code:randCode(), secret:randSecret(), lastPub:0, thumbs:[], seenThumbs:[] }); pubTries = 0; save(); closeSheet(); render(); toast('Your new code', S.code, 'users'); hideCards(); publishCard().then(()=>{ if(view==='friends') render(); }); }; });
}

// Cards of friends are only a copy. One that is far too big is cut down, and when the phone is out of room they all make way for your own progress.
const CARD_MAX = 40000;
function fitCard(c){
  if(!isObj(c)) return null; const fits = x => JSON.stringify(x).length <= CARD_MAX; if(fits(c)) return c; const d = { ...c, pic:'' };
  return fits(d) ? d : { v:1, name:String(c.name||'').slice(0,40), title:String(c.title||'').slice(0,40), lvl:Number(c.lvl)||1 };
}
function makeRoom(){ const S = state.social; if(!S || !isObj(S.cache) || !Object.keys(S.cache).length) return false; S.cache = {}; return true; }

// A backup leaves out the cards of friends: they load again by themselves. Your own code and its key stay in, so your card moves to a new phone with you.
const backupText = () => JSON.stringify({ ...state, backup:{ ...state.backup, at:todayKey() }, ...(state.social ? { social:{ ...state.social, cache:{}, thumbs:[] } } : {}) });   // it knows the day it was made
// Before a backup takes over: keeps this phone's own card if the backup has none, and never starts sharing by itself. True when there is something to ask.
function cardFromBackup(now, next){
  const has = x => isObj(x) && CODE_RE.test(x.code) && typeof x.secret==='string' && x.secret.length>=20, codes = x => (Array.isArray(x) ? x : []).filter(c=>CODE_RE.test(c)), was = has(now) ? now : null, S = next.social;
  if(S !== undefined && !isObj(S)) delete next.social;
  if(isObj(next.social)){ S.friends = codes(S.friends); S.cache = isObj(S.cache) ? S.cache : {}; S.gone = (Array.isArray(S.gone) ? S.gone : []).filter(has); }
  if(!has(next.social)){ if(was) next.social = { ...was, friends:[...new Set([...codes(was.friends), ...codes((next.social||{}).friends)])] }; else if(next.social) next.social.on = false; return false; }
  if(was && was.code===S.code){ S.on = was.on; S.gone = [...cardsToHide(was)]; return false; }
  if(was){ S.gone.push(...cardsToHide(was).filter(x=>x.code!==S.code)); if(was.on) S.gone.push({ code:was.code, secret:was.secret }); }
  const ask = !!S.on; S.on = false; return ask;
}
function sharedCardSheet(){
  const S = soc();
  openSheet(`<div class="label" style="color:var(--gold)">Friend card</div><h2>Keep sharing your card?</h2>
    <p style="margin:0">This backup comes with a friend card, <b>${esc(S.code)}</b>. If the backup is yours, keep it, and friends go on seeing your progress.</p>
    <button class="btn gold block" id="f-yes">Keep sharing it</button><button class="btn block" id="f-cancel">Not on this phone</button>`, root=>{
    root.querySelector('#f-cancel').onclick = closeSheet;
    root.querySelector('#f-yes').onclick = ()=>{ S.on = true; S.gone = S.gone.filter(x=>x.code!==S.code); save(); closeSheet(); render(); }; });
}

// The app's own copy of the save, made again after something was deleted for good, so the deleted thing isn't in there either.
function renewCopy(){ try{ const raw = localStorage.getItem(STORE_KEY); if(raw && raw===lastRaw) localStorage.setItem(GOOD_KEY, JSON.stringify({ day:todayKey(), raw })); }catch(e){} }
function dropDamaged(){ confirmDelete('Delete the damaged save?', 'This erases the damaged copy that was set aside. Your progress in the app stays as it is.', ()=>{ try{ localStorage.removeItem(DAMAGED_KEY); }catch(e){} }); }

const cardFacts = 'Your card shows your name, photo, title, level, companion and abilities, up to three achievements you choose with the day you earned them, and when it was last updated. Quests are only on it if you make them public.';
const privacyHTML = () => `<div class="rule">Privacy</div>
  <details class="how"><summary><i>?</i>What stays on this phone</summary>
    <p>Your quests, steps, journal, letters, conditions and progress are kept on this phone. There is no account, no ads and no tracking.</p>
    <p>Only the Friends page sends anything, and only once you add a friend or create a card. Cards are kept in an online database run by the maker of the original Hero\u2019s Codex, who could read them. So can anyone with your code.</p>
    <p>Anyone who can open this phone, or who has a backup of yours, can read everything in it.</p>
    <p>Stop sharing your card before you delete the app. Without the app it can\u2019t be taken down.</p></details>`;
