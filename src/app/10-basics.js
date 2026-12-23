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
// Drawn in 11-icons.js. These are the ones people can pick from.
const COND_ICONS = ['drop','moon','sun','cloud','heart','flame','bolt','star','skull','shield','leaf','potion'];
const SKILL_ICONS = ['guitar','bolt','mountain','book','sword','flame','heart','star','shield','potion','dumbbell','leaf','cup','utensils','note','brush','camera','quill','home','coin','bike','phone','code','globe','pill','gamepad','briefcase','cart'];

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

