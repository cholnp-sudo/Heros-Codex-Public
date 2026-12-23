/* ============ Rules (tweak here) ============ */
const RULES = {
  weeklyPerWeek: 3,     // weekly quests count toward a 'full day' as if done 3 times a week
  sideCapDays: 2,       // side quests can move a skill, ability or character at most 2 full days in one day
  minFullDay: 30,       // a skill with no daily or weekly quests still needs this much XP for a full day
  streakShort: {days: 2, bonus: 0.10},
  streakLong:  {days: 7, bonus: 0.20},
  shields: {start: 1, max: 2, every: 5, guard: 7},   // begin with 1, hold up to 2, earn one per 5 medal days; used when a streak of 7+ days would break
  medals: {bronze: 0.50, silver: 0.75, gold: 0.90},
  rarePetChance: 1/1000  // per quest completed, for that skill's rare companion
};
const DEMO = !!window.XP_DEMO;
const APP_KIND = 'public';
const APP_VERSION = '__APP_VERSION__';
const STORE_KEY = DEMO ? 'heros-codex-public-demo-v1' : 'heros-codex-public-v1';   // separate from any other copy on the same site

/* ============ Icons ============ */
const ICONS = {
  guitar:'<circle cx="8" cy="16" r="5"/><circle cx="8" cy="16" r="1.3"/><path d="M11.6 12.4 19.5 4.5"/><path d="M17.8 2.8l3.4 3.4"/>',
  bolt:'<path d="M13 2.5 5.5 13.5h5.5l-1 8 7.5-11h-5.5z"/>',
  mountain:'<path d="M2 20.5 9 8l4 6.5 2.8-4L22 20.5z"/><path d="m7.2 11.2 1.8 1.6 1.4-1.4"/>',
  book:'<path d="M3.5 5.5c3-1.2 6-1.2 8.5.8 2.5-2 5.5-2 8.5-.8v13.2c-3-1.2-6-1.2-8.5.8-2.5-2-5.5-2-8.5-.8z"/><path d="M12 6.3v13.2"/>',
  sword:'<path d="M20.5 3.5 9.5 14.5"/><path d="M20.5 3.5v4.2M20.5 3.5h-4.2"/><path d="m6.5 12.5 5 5"/><path d="m4 20 4-4"/>',
  flame:'<path d="M12 2.8c.8 3.8 6 5.6 6 11.2a6 6 0 0 1-12 0c0-3 1.8-4.8 3-6 .2 2 1 3 2.2 3.2.2-3.2-.8-5.6.8-8.4z"/>',
  thumb:'<path d="M7 10v11"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 7.9a2 2 0 0 1-1.9 1.5H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.8a2 2 0 0 0 1.8-1.1L12 2a3.1 3.1 0 0 1 3 3.9z"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  star:'<path d="m12 2.8 2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 16.8l-5.5 3 1.2-6.2-4.6-4.3 6.2-.8z"/>',
  shield:'<path d="M12 2.8 20 6v6c0 5-3.4 8.2-8 9.2-4.6-1-8-4.2-8-9.2V6z"/>',
  potion:'<path d="M9.5 2.8h5M10.2 2.8v5.4L5 17.2A3 3 0 0 0 7.6 21.5h8.8a3 3 0 0 0 2.6-4.3l-5.2-9V2.8"/><path d="M7 15h10"/>',
  dumbbell:'<path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/>',
  leaf:'<path d="M5 19.5C5 10.5 10.5 4.8 20.5 4c-.8 10-6.5 15.5-15.5 15.5z"/><path d="m5 19.5 8.5-8.5"/>',
  // UI
  check:'<path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="3"/>',
  left:'<path d="m15 5-7 7 7 7"/>', right:'<path d="m9 5 7 7-7 7"/>',
  quests:'<path d="M6 3.5h10.5a2 2 0 0 1 2 2V19a1.5 1.5 0 0 0 3 0v-1.5H8.5"/><path d="M6 3.5a2.5 2.5 0 0 0-2.5 2.5v1h3"/><path d="M6 3.5v14a3 3 0 0 0 3 3h11"/><path d="M9.5 8h5.5M9.5 11.5h5.5"/>',
  skills:'<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M12 7.5v9M7.8 10l8.4 4M16.2 10l-8.4 4"/>',
  trophy:'<path d="M7.5 3.5h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5H4.5a3 3 0 0 0 3 4M16.5 5.5h3a3 3 0 0 1-3 4"/><path d="M12 13v3.5M8.5 20.5h7l-1-4h-5z"/>',
  hero:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.5 4-7 8-7s7.2 2.5 8 7"/>',
  crown:'<path d="m3.5 8 4.5 4 4-7 4 7 4.5-4-2 11h-13z"/>',
  drop:'<path d="M12 3c3 4.5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 3-6.5 6-11z"/><path d="M9.5 14.5c.3 1.5 1.3 2.5 2.8 2.8"/>',
  moon:'<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  cloud:'<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.6A3.8 3.8 0 0 1 17.5 18.5z"/>',
  skull:'<path d="M12 3a7.5 7.5 0 0 0-7.5 7.5c0 2.6 1.3 4.4 3 5.5V20h9v-4c1.7-1.1 3-2.9 3-5.5A7.5 7.5 0 0 0 12 3z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10.5 20v-2M13.5 20v-2"/>',
  paw:'<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12 11.5c-3 0-5.5 3.5-5.5 6 0 1.6 1.4 2.2 2.8 1.8 1-.3 1.8-.6 2.7-.6s1.7.3 2.7.6c1.4.4 2.8-.2 2.8-1.8 0-2.5-2.5-6-5.5-6z"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  cup:'<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3.5c0 1.2 1 1.3 1 2.5M12 3.5c0 1.2 1 1.3 1 2.5"/>',
  utensils:'<path d="M6 3v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M8 3v18"/><path d="M17.5 21V3c-2 1.2-3.5 4-3.5 7.5V13h3.5"/>',
  note:'<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  brush:'<path d="M20 3.5 11.5 12"/><path d="M11.5 12c-2.6-.6-5 1-5 3.6 0 1.9-1.4 2.9-3 3.4 3.3 2 8.4 1.2 8.9-2.8.2-1.6-.2-3-.9-4.2z"/>',
  camera:'<path d="M4 7.5h3.5L9 5h6l1.5 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  quill:'<path d="M20 4C11 5 6 11 5 20.5"/><path d="M20 4c-.5 6-4.5 10.5-11 12"/><path d="M9.5 11.5l3 3"/>',
  home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  coin:'<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.4-1-1.4-1.6-2.6-1.6-1.5 0-2.7.8-2.7 2.1 0 3 5.4 1.6 5.4 4.6 0 1.3-1.2 2.3-2.7 2.3-1.2 0-2.2-.6-2.6-1.6M12 6v1.6M12 16.6V18"/>',
  bike:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l3.5-7h6L18 16M9.5 9 8 6.5H6.5M15.5 9 14.5 6.5H17M12 16l-2.5-7"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  code:'<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4.5l-4 15"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.4 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.4-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
  pill:'<path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l7-7a4.95 4.95 0 0 1 7 7z"/><path d="m7 10 7 7"/>',
  gamepad:'<path d="M7 8h10a4 4 0 0 1 4 4.4l-.5 3.6a2.5 2.5 0 0 1-4.3 1.3L14.5 15h-5l-1.7 2.3A2.5 2.5 0 0 1 3.5 16L3 12.4A4 4 0 0 1 7 8z"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="15.5" cy="11" r=".6"/><circle cx="17.5" cy="13" r=".6"/>',
  briefcase:'<rect x="3" y="7.5" width="18" height="12" rx="1.5"/><path d="M9 7.5v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  cart:'<path d="M3 4h2.5l2.2 10.5h10.5l2-7.5H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.8 3.2-6 6.5-6s5.9 2.2 6.5 6"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.2c3 .1 5 2 5.5 5.3"/>',
  hourglass:'<path d="M6.5 2.8h11M6.5 21.2h11M7.5 2.8c0 5 9 6 9 9.2s-9 4.2-9 9.2M16.5 2.8c0 5-9 6-9 9.2s9 4.2 9 9.2"/>',
};
const COND_ICONS = ['drop','moon','sun','cloud','heart','flame','bolt','star','skull','shield','leaf','potion'];
const SKILL_ICONS = ['guitar','bolt','mountain','book','sword','flame','heart','star','shield','potion','dumbbell','leaf','cup','utensils','note','brush','camera','quill','home','coin','bike','phone','code','globe','pill','gamepad','briefcase','cart'];
function svg(name, extra){ return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra||''}>${ICONS[name]||ICONS.star}</svg>`; }

/* ============ Dates ============ */
const pad = n => String(n).padStart(2,'0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y,m,d] = k.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate()+n); return keyOf(d); };
const todayKey = () => keyOf(new Date());
const weekStart = k => { const d = parseKey(k); const off = (d.getDay()+6)%7; d.setDate(d.getDate()-off); return keyOf(d); }; // Monday
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function niceDate(k){ const d=parseKey(k); return `${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`; }

/* ============ Helpers ============ */
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');
function fmtMin(m){ m=m||0; const h=Math.floor(m/60), r=m%60; if(!h) return `${r}m`; return r? `${h}h ${r}m` : `${h}h`; }
const uid = p => p + '_' + Math.random().toString(36).slice(2,8);
const $ = s => document.querySelector(s);

/* ============ Defaults ============ */
const ABILITIES = [['STR','Strength'],['DEX','Dexterity'],['CON','Constitution'],['INT','Intelligence'],['WIS','Wisdom'],['CHA','Charisma']];
const ABILITY_NAME = Object.fromEntries(ABILITIES);
const AB_RGB = { STR:'233,92,66', DEX:'104,186,112', CON:'228,150,64', INT:'100,162,230', WIS:'174,134,230', CHA:'230,118,166' };
const abVar = ab => `--abr:${AB_RGB[ab]||AB_RGB.WIS}`;
const PAGE_TIERS = () => [{amt:15,xp:10},{amt:30,xp:20},{amt:50,xp:30}];
const TIME_TIERS = () => [{amt:30,xp:10},{amt:60,xp:20},{amt:90,xp:30}];
const GROUP_NAME = { exercise:'Exercise' };
const SCHEMA = 2;

