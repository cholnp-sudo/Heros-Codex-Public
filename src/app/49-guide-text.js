/* ============ The Guide: its text. The screen is in 49-guide.js ============ */
// Whoever changes how something works changes its topic here, in the same go.
// Every number comes from the constants the app itself uses, never typed in: a test looks for typed ones. Where none exists (the seven days of a fight) it is written as a word.
// BOOK holds the chapters. A topic: id, name, find (other words people may look for), say() with its paragraphs and tables, and see: topics that belong to it. Nothing here runs before the guide is opened.
// Surprises stay surprises: say that something exists and how to find it, never list the bosses, companions, feats, gifts or endings.
// The roads of the trail: hours for one road, and with a gate at either end.
const GUIDE_ROADS = { hours:ROAD_H, gate:GATE_H };
// How many roads the two places furthest apart have between them.
const farRoads = () => Math.max(...STOPS.map(p=>{ const D = { [p.id]:0 }, L = [p.id]; for(const id of L) for(const n of nextTo(id)) if(!(n in D)){ D[n] = D[id]+1; L.push(n); } return Math.max(...Object.values(D)); }));

/* ---- Small helpers for the text ---- */
const NUM_WORDS = ['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'], nw = n => NUM_WORDS[n] || fmt(n), Nw = n => { const w = nw(n); return w[0].toUpperCase()+w.slice(1); };
const nth = n => ['','first','second','third','fourth','fifth','sixth'][n] || n+'th', pct = x => Math.round(x*1000)/10+'%', andList = L => L.length<2 ? L.join('') : L.slice(0,-1).join(', ')+' and '+L[L.length-1], num1 = x => (Math.round(x*100)/100).toLocaleString('en-US'), hourOf = h => `${h%12||12} ${h<12 ? 'a.m.' : 'p.m.'}`;
const timesWord = n => n===2 ? 'twice' : nw(n)+' times';
// A small table. A row: [name, value, a line under the name, a picture].
const gbTable = rows => `<div class="gbtable">${rows.filter(Boolean).map(([l, r='', s='', pic=''])=>`<div>${pic ? `<i class="gbpic">${pic}</i>` : ''}<span><b>${l}</b>${s ? `<small>${s}</small>` : ''}</span>${r!=='' ? `<em class="num">${r}</em>` : ''}</div>`).join('')}</div>`;
const gbEmber = n => `<i class="ember"></i>${n}`, medalName = m => m[0].toUpperCase()+m.slice(1);
const levelDays = lv => { let n = 0; for(let l=1; l<lv; l++) n += daysForLevel(l); return n; }, petLevels = () => andList(PET_LEVELS.map(p=>p[0]));

const BOOK = [
  { id:'start', name:'The first week', about:'What to do, in order', pic:()=>findArt({ id:'lantern' }, 48), topics:[
    { id:'first-day', name:'The first day', find:'beginner begin start new tutorial how to', say:()=>[
      'A quest is something you want to do again and again, such as a walk or a few pages of a book. Two or three are enough to begin with. The app has a list of ideas, and you can write your own.',
      'Finishing a quest earns XP for your hero and embers for the camp. Everything you add before your first tick counts toward that day’s medal. Whatever comes later helps the medal once it is done, and is asked for from the next day.'], see:['quest-kinds','medals'] },
    { id:'first-camp', name:'The next days', find:'beginner build first', say:()=>[
      `The first embers go into the camp. The fire pit costs ${CAMP[0].cost[0]} embers and makes the fire earn more.`,
      `An egg lies by the fire. It hatches after ${nw(EGGS[0].days)} days on which you finish a quest, and they don’t have to be in a row. The companion you picked at the start is with you from the first day.`], see:['buildings','egg'] },
    { id:'first-boss', name:'The first boss', find:'beginner enemy monster', say:()=>[
      'From the second day on, with a daily or weekly quest on your list, a boss comes to the camp. Its health fits your quests. Every quest you finish is a hit, and you have seven days to beat it.'], see:['boss-hits','boss-time'] },
    { id:'opens-later', name:'Things that open later', find:'unlock locked when missing', say:()=>[
      gbTable([['The first boss, the journal and shields','','On the second day'],['The morning oath','','On the third day'],['Decorating the camp','','With the first decoration'],['Your own order for quests','','With a fourth daily quest'],['Expeditions','','With a second companion'],['Relic gear','','With a forge in the camp and something a boss left behind'],['Towns','','Once every building of the camp stands'],['Shiny colors','','For a companion with the highest loyalty']])], see:['trips','gear','towns'] },
    { id:'tabs', name:'Finding your way', find:'navigation menu tabs screen page where swipe', say:()=>[
      gbTable([['Quests','','The camp and today’s lists',svg('quests')],['Skills','','Levels of your skills and abilities',svg('skills')],['Boss','','The fight, your party, the bounty board',svg('skull')],['Hero','','Your look, records and skills to edit',svg('hero')],['Friends and Settings','','In the corners at the top',svg('gear')]]),
      'Swiping sideways over the lists changes the day. A pop-up closes when you pull it down.'], see:['camp-places'] } ] },

  { id:'quests', name:'Quests', about:'Kinds, size, amounts, changes', pic:()=>sealArt(48, true), topics:[
    { id:'quest-kinds', name:'Daily, weekly and side quests', find:'habit task todo to-do repeatable chore type goal', say:()=>[
      gbTable([['Daily','','Counts toward the medal of the day'],['Weekly','','A goal of so many times a week, on any days'],['Side quest','','Done once, or again on any day if it is repeatable']]),
      'All of them earn XP and embers. Side quests are not part of the day’s medal. Weekly quests only help a short daily list to gold, and weekly goals can lift the medal of the week.'], see:['weeks','weekly-streaks'] },
    { id:'quest-size', name:'Size and XP', find:'worth points quick medium big value difficulty', say:()=>[
      'The app works out what a quest is worth from its name and how it counts. When it guesses wrong, choose another size.',
      'When a new version weighs quests differently, yours keep their XP. A card on the Quests page and a row in Settings then show the new values, and you pick which quests take them. Earlier days keep what they earned.',
      gbTable(SIZES.map(([id,name])=>[name, SIZE_XP[id]+' XP', SIZE_HINT[id].replace(/\.$/,'')])),
      'A side quest you do only once is measured in larger steps.',
      gbTable(SIZES.map(([id,name])=>[name, SIDE_XP[id]+' XP', SIDE_HINT[id].replace(/\.$/,'')]))], see:['xp','quest-amounts'] },
    { id:'quest-amounts', name:'Amounts', find:'bubbles tiers steps minutes pages reps miles kilometers units count log number', say:()=>[
      `A quest can have up to three bubbles, such as ${TIER_AMOUNTS.pages.slice(0,2).join(', ')} and ${TIER_AMOUNTS.pages[2]} pages. The more you do, the more XP, and the biggest bubble is the most it gives in a day.`,
      'Minutes, pages, miles, kilometers and sets earn what their time is worth. The first minutes are worth the most. Hard exercise, such as a run or strength training, counts as more minutes than it took.',
      gbTable(TIME_XP.filter(x=>x[0]).map(([m,x])=>[fmtMin(m), x+' XP'])),
      'For reps and units of your own, the biggest bubble earns the XP of the quest’s size and smaller ones a part of it. A checkbox can also ask how much you did, for the Tome of Records only.'], see:['records','sit'] },
    { id:'quest-exercise', name:'Exercise', find:'workout gym sport training group', say:()=>[
      'Quests marked as exercise share one place in the day’s medal, worth as much as the biggest of them. Any one of them fills it, also a smaller one, and part of a quest fills that part. The others still earn XP.'], see:['medals'] },
    { id:'quest-days', name:'Days and times of day', find:'schedule weekday weekend morning evening order sort arrange', say:()=>[
      'A daily quest can run on any days of the week. On its days off its streak waits and the medal doesn’t ask for it. Doing it anyway earns XP as always.',
      'Daily quests can also be sorted into morning, day and evening. The list always keeps that order, with quests for any time at the end.'], see:['streaks-daily'] },
    { id:'quest-change', name:'Changing and retiring', find:'edit delete remove archive restore bring back new add', say:()=>[
      'The icon and name of a quest on the Quests tab lead to its page, with its year and the buttons Edit and Remove.',
      'Changing a quest never changes a day that is over. A quest already done today changes from tomorrow. A new quest earns XP at once and helps the medal of the day once it is done. The medal only asks for it from the next day.',
      'Remove offers two ways. Retiring takes a quest off your lists and keeps its XP. It waits under Retired quests on the Hero tab and can be brought back.',
      'Deleting a quest takes its XP away, so levels and medals can go down, and companions and achievements that needed it can go too. Embers and stars stay. A quest that has never been done, and a side quest done only once, can only be deleted.'], see:['medals','levels'] },
    { id:'quest-past', name:'Earlier days', find:'forgot yesterday past backfill history missed tick late undo untick mistake wrong', say:()=>[
      'Quests can still be ticked on days that are over. Medals, streaks and levels are worked out again as if you had done it that day. On any day, ticking a finished quest again takes it back.'], see:['tabs'] } ] },

  { id:'day', name:'Your day', about:'XP, medals, levels, skills', pic:()=>medalArt('gold').replace('width="24" height="28"', 'width="44" height="52"'), topics:[
    { id:'xp', name:'XP', find:'experience points score earn', say:()=>[
      'The XP of a finished quest counts for its skill, for the ability of that skill and for your hero. A streak adds to it.',
      `Petting your companion for the first time in a day earns your hero ${1} XP.`], see:['quest-size','streaks-daily'] },
    { id:'medals', name:'The medal of the day', find:'bronze silver gold coin percent perfect flawless', say:()=>[
      'It compares the XP of the daily quests you finished with what all of today’s daily quests are worth, before streak bonuses. A quest added today helps once it is done, but isn’t asked for until tomorrow. Once done, it counts in what the day asks for too. Quests marked as exercise share one place, and any one of them fills it.',
      gbTable(['bronze','silver','gold'].map(m=>[medalName(m), pct(RULES.medals[m]), `${MEDAL_POINTS[m]*EMBERS.point} embers, ${MEDAL_POINTS[m]} loyalty`, medalArt(m)])),
      `Up to ${RULES.dayCap} XP, a day asks for your whole list. ${longListRule()}`,
      `A gold day asks for at least ${RULES.goldLeast} XP. When your daily quests are worth less, weekly quests done that day fill what is missing.`,
      `A perfect day is one with every daily quest finished, each at its biggest bubble.`,
      `The loyalty is for the companion you travel with. The two others in your party earn ${nw(HELPER_POINT)} each with any medal.`], see:['embers','loyalty','stars','quest-change','quest-exercise'] },
    { id:'weeks', name:'The medal of the week', find:'monday sunday weekly goals calendar', say:()=>[
      'A week runs from Monday to Sunday and has the same marks as a day. Weekly goals are added in when that makes the medal better.',
      'Days away and rest days are left out of it, unless they earned a medal that makes the week better.'], see:['quest-kinds','away'] },
    { id:'levels', name:'Levels', find:'level up progress rank', say:()=>[
      'Levels are measured in full days. A full day is everything you planned for a skill, an ability or your hero, with weekly quests counted by their share. Part of a day counts as that part.',
      'So a longer list makes a full day worth more XP, and it doesn’t make you level faster. Levels you have earned stay when you add or change quests.',
      gbTable([2, ...PET_LEVELS.map(p=>p[0])].map(l=>['Level '+l, `${levelDays(l)} full days in all`])),
      `Side quests move a level by at most ${nw(RULES.sideCapDays)} full days in one day.`], see:['xp','finding'] },
    { id:'skills', name:'Skills', find:'area category hobby rename add', say:()=>[
      `A skill is what a quest trains. You can rename skills, give them another icon or ability, and add or delete them on the Hero tab. Deleting a skill deletes its quests, their XP and its companions too.`,
      `A skill brings companions at levels ${petLevels()}, and a title for your hero at levels ${andList(PET_LEVELS.slice(0,2).map(p=>p[0]))}.`], see:['finding','titles'] },
    { id:'abilities', name:'Abilities', find:'strength dexterity constitution intelligence wisdom charisma attribute stats', say:()=>[
      `Every skill builds one of ${nw(ABILITIES.length)} abilities. An ability grows with all of its skills together and has companions of its own.`,
      gbTable(ABILITIES.map(([ab,name])=>[`<span class="gbab" style="${abVar(ab)}">${name}</span>`, '', state.skills.filter(s=>s.ability===ab).map(s=>esc(s.name)).join(', ') || 'None of your skills']))], see:['boss-weak','party'] } ] },

  { id:'streaks', name:'Streaks and days off', about:'Streaks, shields, rest, time away', pic:()=>gearArt('golem', 64, 2), topics:[
    { id:'streaks-daily', name:'Streaks', find:'row chain consecutive bonus flame', say:()=>[
      'A streak counts the days in a row on which you finished a quest. It adds XP to that quest.',
      gbTable([RULES.streakShort, RULES.streakLong].map(s=>[`From day ${s.days}`, `+${pct(s.bonus)} XP`])),
      `On a quest’s days off, on rest days and on days away the streak waits. From day ${BOSS.edgeFrom} on it also makes the quest hit bosses harder.`], see:['shields','boss-hits'] },
    { id:'weekly-streaks', name:'Streaks of weekly quests', find:'weeks row goal', say:()=>[
      `These count in weeks. A week in which you reach the goal adds one. A week with at least ${WEEKLY.half===.5 ? 'half' : pct(WEEKLY.half)} of the goal makes the streak wait. With less it ends, unless a rest day or a day away fell in that week. The bonus is the same: +${pct(RULES.streakShort.bonus)} XP from week ${RULES.streakShort.days} and +${pct(RULES.streakLong.bonus)} from week ${RULES.streakLong.days}.`], see:['quest-kinds'] },
    { id:'shields', name:'Streak shields', find:'protect freeze save lost streak missed', say:()=>[
      `When a daily quest with a streak of ${nw(RULES.shields.guard)} days or more is missed, a shield is used by itself at the end of the day. It covers every streak you missed that day: they don’t grow, and they don’t end.`,
      `You start with ${nw(RULES.shields.start)} and can hold ${nw(RULES.shields.max)}. While there is room, every ${nw(RULES.shields.every)} days with a medal earn a new one. The forge in the camp makes room for more. In the calendar, a day with a shield has a dashed gold ring.`], see:['buildings','rest-days'] },
    { id:'rest-days', name:'Rest days', find:'sick ill tired pause break day off condition', say:()=>[
      'Rest day is a switch in the journal. On such a day streaks wait and no shield is used. Quests you finish still count.'], see:['conditions','away'] },
    { id:'away', name:'Time away', find:'vacation holiday trip travel pause sick break absence', say:()=>[
      'Days off can be planned from the journal, with a first and a last day, or without a last day if you don’t know it yet. There is no limit.',
      'Each of these days works like a rest day. The seven days of a boss fight skip rest days and days away on which you finish nothing.'], see:['rest-days','weeks'] },
    { id:'road-back', name:'The road back', find:'lanterns return welcome missed days lapse comeback', say:()=>[
      `After ${nw(ROAD.gap)} or more days without a finished quest, ${nw(ROAD.pay.length)} lanterns lead back to the fire. Finishing any one quest lights the next, on any ${nw(ROAD.pay.length)} days. There is no deadline.`,
      gbTable(ROAD.pay.map((e,i)=>[`The ${nth(i+1)} lantern`, gbEmber(e), '', lampArt(true, 20)])),
      'Missed days are fine. Your levels, your camp and everyone in it are as you left them.'], see:['embers'] } ] },

  { id:'camp', name:'The camp', about:'Embers, fire, buildings, egg', pic:()=>artSVG(BUILD('tower', 3), 56), topics:[
    { id:'embers', name:'Embers', find:'money currency coins gold cash earn spend income', say:()=>[
      'Embers pay for everything you build and forge. They come from many sides:',
      gbTable([['Quests', 'up to '+gbEmber(EMBERS.fullDay), 'For everything you planned for the day, before bonuses. Smaller bubbles earn less'],['The fire', gbEmber(`${num1(EMBERS.base)} to ${num1(EMBERS.base+EMBERS.heat)}`), 'Every hour, before upgrades'],['A kept oath', gbEmber(VOW.embers)],['A medal', gbEmber(['bronze','silver','gold'].map(m=>MEDAL_POINTS[m]*EMBERS.point).join(', ')), 'For a bronze, silver and gold day'],['A weekly quest', gbEmber(EMBERS.point), `Each time, up to its goal. With the medal ${WEEKLY.most*EMBERS.point} a day at most`],['A beaten boss', gbEmber(`${BOSS.embers} to ${BOSS.embers+BOSS.more*BOSS.moreWins}`), 'And its hoard'],['A chapter of a story', gbEmber(TALE.chapter), `An ending: ${TALE.ending}`]]),
      `Doing more than you planned brings more embers too, up to ${num1(EMBERS.dayCap)} full days’ worth in one day. Embers only go down when you spend them.`], see:['fire','buildings'] },
    { id:'year', name:'A quest for the year', find:'tree acorn goal yearly resolution big grow plant 2027 target', say:()=>[
      `Pick one of your quests, or a whole skill, and a goal for the year. You can plant the acorn on the Camp screen until ${letterDay(YEAR.last)}. Everything since New Year’s Day counts by itself.`,
      `The tree grows ${nw(YEAR_FULL)} times and is full grown at the goal, which also brings a title. You can change the goal all year, and what has grown stays. On New Year’s Day there is room for a new acorn.`], see:['letter','titles','recaps'] },
    { id:'fire', name:'The fire', find:'campfire heat hot burn gather collect idle', say:()=>[
      'Any finished quest lights the fire, and it burns through the next day. The more of your quests you did today or the day before, the hotter it burns and the more embers it makes. Days off don’t put it out.',
      `It holds the embers of ${TENT_HOURS[0]} hours and then waits until you gather them. A better tent lets it hold up to ${TENT_HOURS[TENT_HOURS.length-1]} hours.`], see:['embers','buildings'] },
    { id:'buildings', name:'Buildings', find:'upgrade build tent garden forge watchtower fire pit cost price', say:()=>[
      `There are ${nw(CAMP.length)} buildings, each with several levels. A building helps from the day it stands, and what you build stays.`,
      gbTable(CAMP.map(b=>[b.name, gbEmber(`${fmt(b.cost[0])} to ${fmt(b.cost[b.cost.length-1])}`), `First level: ${b.eff(1)}<br>Level ${b.cost.length}: ${b.eff(b.cost.length)}`]))], see:['towns','gear'] },
    { id:'camp-places', name:'Places in the camp', find:'where open map star tower board tent weather snow rain night dark sign', say:()=>[
      'Most things in the camp open something. The Camp screen, behind the ember count, lists the same places as buttons.',
      gbTable([['Tent','','Trophies, chronicle, stories and the war table'],['Fire','','Gathers the embers it made'],['Forge','','Relic gear'],['Watchtower, night sky','','The star map'],['Notice board','','The bounty board'],['Boss','','The fight'],['Your companion','','Its loyalty, its boss skill and its name'],['Houses of a town','','The town of this place']]),
      'A sign over a place means something is waiting there. The sky follows the clock, and the weather follows the season.'], see:['tent-room','stars'] },
    { id:'decorations', name:'Decorations', find:'decorate ornament item find collect season festival holiday new year', say:()=>[
      `Companions bring decorations home from expeditions. There are ${FINDS.length}. Some are only found while the camp is in a certain place, or in a certain season. Every ending of a story leaves one more, called a keepsake.`,
      'On New Year’s Eve the camp dresses up, and a quest finished that day leaves a keepsake too.',
      `Up to ${nw(MAX_DECO)} stand in the camp at once, and you choose which.`], see:['trips','stories'] },
    { id:'egg', name:'The egg', find:'hatch warm pet baby', say:()=>[
      'An egg becomes warmer on every day with a finished quest. The days don’t have to be in a row, and missed days do it no harm.',
      gbTable(EGGS.map(x=>[x.name, `${x.days} warm days`, `${pct(x.luck/100)} of those from the trail`])),
      `The first one is always spotted. The rarer the egg, the rarer who is inside, and that stays a secret until it hatches. Later, companions sometimes bring another egg home from an expedition, up to ${nw(MAX_TRAIL_EGGS)} more.`], see:['finding','trips'] },
    { id:'sit', name:'Sitting by the fire', find:'timer focus pomodoro clock minutes meditate concentrate bench log flame campfire icon', say:()=>[
      'The camp fills the screen while you do something that takes time. You choose a quest and a number of minutes, and stars light up over the camp as they pass. It goes on while the phone is locked or the app is closed.',
      'It starts from the Camp screen, or from the small campfire on the row of a quest. Quests in minutes have it, and so do those done sitting still, such as reading, writing or meditating. The switch for it is in the form of a quest, under More options.',
      'A quest measured in minutes gets the time you sat, also when you get up early. If that is less than its first bubble, it waits for your next sitting that day. Any other quest is finished at the end. You can also sit without a quest.'], see:['quest-amounts'] } ] },

  { id:'companions', name:'Companions', about:'Finding them, loyalty, expeditions', pic:()=>{ const c = currentCompanion(); return c ? petArt(c, 56) : sprSVG('cat', { width:56 }); }, topics:[
    { id:'finding', name:'Finding companions', find:'pet animal creature get new unlock tier legend collect', say:()=>[
      `You start with one of ${nw(STARTERS.length)}. Each skill has one waiting at levels ${petLevels()}, and so does each ability. Skills you make yourself get companions of their own.`,
      'Others hatch from eggs. All the ones you found, and the shapes of the others, are in the tent.'], see:['levels','egg'] },
    { id:'shiny-luck', name:'Shiny companions', find:'rare lucky chance odds star', say:()=>[
      `A shiny companion has other colors and a star, and counts as a companion of its own. The first companion of every skill has a shiny one.`,
      `A finished quest has a chance of about one in ${fmt(1/RULES.rarePetChance)} to bring the shiny one of its skill. The chance is shared out among the daily quests of that skill, so more quests don’t improve it.`,
      `Some say rarer things follow once you have found a companion of an ability. A watchtower makes shiny companions up to ${nw(Math.max(...SHINY_LUCK))} times as likely.`], see:['shiny-colors','buildings'] },
    { id:'traveling', name:'Traveling together', find:'choose select active companion partner pet', say:()=>[
      'One companion travels with you, chosen on its own page. All of them are in the tent. It rests by your fire, leads your party against the boss and gains the most loyalty. The others stay at camp, help in your party or go on expeditions.',
      `Each of them can have a name of your choice. Companions sleep from ${hourOf(BEDTIME.from)} to ${hourOf(BEDTIME.to)}, and all day on rest days and days away.`], see:['loyalty','party'] },
    { id:'loyalty', name:'Loyalty', find:'friendship bond bonded pal friend hearts', say:()=>[
      `The companion that travels with you earns loyalty points at the end of a day: ${nw(MEDAL_POINTS.bronze)}, ${nw(MEDAL_POINTS.silver)} or ${nw(MEDAL_POINTS.gold)} for a bronze, silver or gold day, and one each time you do a weekly quest, up to its goal. ${Nw(WEEKLY.most)} points a day are the most.`,
      `The two others in your party earn ${nw(HELPER_POINT)} each on a day with any medal, with or without a boss.`,
      gbTable(LOYALTY.map(([n,name])=>[name, n+' points'])),
      `Each step makes its boss skill stronger and lets it find something on an expedition ${pct(TRIP_BOND)} more often. The highest one opens the way to shiny colors.`], see:['party','shiny-colors'] },
    { id:'trips', name:'Expeditions', find:'supplies supply food pack bag trip adventure send journey explore away', say:()=>[
      `A companion that doesn’t travel with you can go on a trip. A tent of level ${TWO_TRIPS} makes room for two trips at a time. Whoever is away can’t help against the boss.`,
      gbTable(TRIPS.map(t=>[t.name, `${t.hours} hours`, `${t.cost} embers`, svg(t.icon)])),
      'Any trip may bring a decoration, the longer ones more often. They sometimes bring an egg too, while none lies by your fire. After a trip without a find, the next one to the same destination is more likely to have one.'], see:['decorations','egg'] },
    { id:'shiny-colors', name:'Shiny colors', find:'buy color recolor shiny price', say:()=>[
      `A companion with the highest loyalty can get the colors of a shiny one for ${fmt(SHINE.cost)} embers, for good. It stays the same companion, with its name, loyalty and boss skill, and you can switch the colors off.`], see:['loyalty','embers'] },
    { id:'figures', name:'3D figures', find:'figure statue model turn rotate camera room table augmented reality ar', say:()=>[
      'The page of a companion you have found has a 3D figure of it, made of its own pixels. A finger turns it, and two fingers bring it closer.',
      `On an iPhone that can do it, On your table hands the figure to the phone’s own viewer, which asks before it opens. The camera then shows it in front of you, about ${nw(Math.round(FIGFILE.TALL*39.37))} inches tall. Hero’s Codex never sees the camera’s picture.`], see:['finding','shiny-colors'] } ] },

  { id:'boss', name:'The boss', about:'Hits, party, bounties, gear', pic:()=>gearArt('bramble', 64, 2), topics:[
    { id:'boss-time', name:'A fight of seven days', find:'enemy monster win lose reward time week', say:()=>[
      'A boss stays for seven days from the day you meet. Rest days and days away on which you finish nothing are not counted. If time runs out it leaves, there is no reward, and it may come back later.',
      `Beating it earns between ${BOSS.embers} and ${BOSS.embers+BOSS.more*BOSS.moreWins} embers, more for every boss you beat before it, a trophy, and material for gear. Each boss is beaten once.`,
      'After a win no new boss comes to that place for up to seven days. To fight sooner, move the camp to another place.'], see:['hoard','trophies','roads'] },
    { id:'boss-health', name:'Its health', find:'hp strength difficulty hard easy tough', say:()=>[
      `A boss arrives with about ${pct(BOSS.share)} of the damage your quests can do in a normal week. If you did much less in your last fights, it comes down to match. On the day it arrives it still follows changes to your quests.`,
      gbTable([['A new quest','','Adds no health for '+BOSS.newDays+' days'],[`More than ${BOSS.dayCap} XP a day`,'','Adds no health either']]),
      `Every boss that gets away makes all later ones easier. The ${pct(BOSS.share)} drops by ${Math.round(BOSS.down*100)} points each time, to ${pct(BOSS.least)} at the lowest.`,
      `Every win makes the bosses of that place ${pct(BOSS.tough)} tougher, up to ${pct(BOSS.tough*BOSS.toughMax)}.`], see:['boss-hits'] },
    { id:'boss-hits', name:'Hits', find:'damage attack strike fight critical', say:()=>[
      'Every finished quest is a hit on the boss.',
      gbTable([['A daily quest','its XP'],['A side quest','its XP',`At most ${pct(BOSS.sideCap)} of the boss’s health`],['A weekly quest', timesWord(BOSS.weekly)+' its XP'],['A streak', 'up to +'+pct(BOSS.edgeMax), `+${pct(BOSS.edge)} for each day of it, from day ${BOSS.edgeFrom} on`],['The ability it is weak to', '+'+pct(BOSS.weak)],['The ability it resists', '-'+pct(BOSS.firm)],['A kept oath','up to twice'],['Your party','','Adds hits of its own']])], see:['boss-weak','oath','party'] },
    { id:'boss-weak', name:'Weak and resists', find:'weakness resistance ability strong', say:()=>[
      `Every boss is weak to one ability and resists another. Quests of skills that build the first hit ${pct(BOSS.weak)} harder, and those of the second ${pct(BOSS.firm)} less. Both are on its poster and on the Boss tab.`], see:['abilities','bounties'] },
    { id:'oath', name:'The morning oath', find:'vow promise daily critical hit swear', say:()=>[
      `You promise to finish one daily or weekly quest today. Keeping it makes that quest a critical hit, with up to twice the damage. The extra part is at most ${pct(VOW.cap)} of the boss’s health, before gear. It also earns ${VOW.embers} embers, with or without a boss.`,
      'You can choose another quest until the first one of the day is finished. An oath that isn’t kept has no effect.'], see:['boss-hits'] },
    { id:'party', name:'Your party', find:'team helpers allies companion skill group', say:()=>[
      `Three companions fight with you. The one you travel with leads at full strength. Two others from camp help at ${ALLY_FAIR.part===1/3 ? 'a third' : pct(ALLY_FAIR.part)} of theirs, and all three are of different kinds. The app picks the most loyal ones, and you can choose others on the Boss tab.`,
      gbTable(Object.entries(ALLY).map(([k,A])=>[A.name, '', `${ABILITY_NAME[k] || 'Starters and hatched'}: ${A.plain}`])),
      `A leader adds between ${pct(ALLY_FAIR.low[0]/100)} and ${pct(ALLY_FAIR.high[0]/100)} to a day’s damage when it is new, and between ${pct(ALLY_FAIR.low[3]/100)} and ${pct(ALLY_FAIR.high[3]/100)} with the highest loyalty.`], see:['loyalty','traveling'] },
    { id:'hoard', name:'The hoard', find:'chest treasure early win bonus after', say:()=>[
      `A boss that is beaten early leaves its hoard open for the rest of the seven days. Every ${BOSS.hoard} damage then adds an ember, up to what you had planned for the week.`], see:['embers'] },
    { id:'bounties', name:'The bounty board', find:'choose pick boss poster wanted book', say:()=>[
      'It has up to three posters of bosses who live where the camp is. All would have the same health, and you can change your mind until your first hit. If you choose none, the top one comes.',
      `There are ${BOSSES.length} bosses on the trail. The book of bosses keeps the ones you beat.`], see:['boss-weak','places'] },
    { id:'gear', name:'Relic gear', find:'material forge craft weapon armor equipment ore sword helm cloak boots', say:()=>[
      `Every beaten boss leaves one piece of material. Its poster says which. With a forge in the camp, material and embers become one of ${nw(GEAR.length)} pieces of gear. Your hero wears them, and they never wear out.`,
      gbTable(RELIC.rank.map((r,i)=>[r, gbEmber(RELIC.cost[i]), `${Nw(RELIC.need[i])} piece${RELIC.need[i]===1 ? '' : 's'} of material`])),
      gbTable(GEAR.map(g=>[g.name, '', `${g.ore}<br>${g.eff(1)}<br>${RELIC.rank[2]}: ${g.eff(3)}`, matArt(g.id, 34)]))], see:['buildings','look'] } ] },

  { id:'trail', name:'The trail and the towns', about:'Travel, places, building towns', pic:()=>`<img class="gbland" alt="" src="${Camp.view(campAt(), 132).toDataURL()}">`, topics:[
    { id:'places', name:'Places', find:'map world location region land biome', say:()=>[
      `The camp stands in one of ${nw(STOPS.length)} places. Each has its own land, its own bosses and decorations found nowhere else, and the app takes on its colors. The war table in the tent shows the map.`,
      'After a win a place is quiet for up to seven days. Once everyone there is beaten, it stays at peace.'], see:['roads','bounties'] },
    { id:'roads', name:'Traveling', find:'travel move go leave road gate hours map distance set out', say:()=>{ const { hours, gate } = GUIDE_ROADS; return [
      `Every place on the map can be chosen at any time. A road between two neighboring places takes ${hours} hours. A place further away takes one road after the other, at most ${nw(farRoads())} of them. You find a place when you pass through or arrive.`,
      `A road takes ${gate} hours when a town at either end has a gate, the ${nth(TOWN.gate)} step of a town. The hours are set when the camp leaves.`,
      'When a quest is already done on the day you arrive, the boss there comes the next day.',
      'You can also leave in the middle of a boss fight. The fight then ends without a reward, and that boss waits there with full health. On the way you can turn back, or stop at a place that is still ahead.']; }, see:['towns','boss-time'] },
    { id:'towns', name:'Towns', find:'village houses city build people gate', say:()=>[
      `Once every building of the camp stands, embers can build a town in every place you have found, wherever the camp is. A town has ${nw(TOWN.cost.length)} steps, and someone moves in with each.`,
      gbTable(TOWN.cost.map((c,i)=>[i+1===TOWN.gate ? 'A gate' : i<TOWN_STEP.length ? TOWN_STEP[i] : 'Something no other town has', gbEmber(fmt(c)), i+1===TOWN.gate ? `Roads to and from here take ${GUIDE_ROADS.gate} hours` : i+1===TOWN.cost.length ? 'And a title for your hero' : ''])),
      'After dark the windows light up behind the camp.'], see:['roads','titles'] } ] },

  { id:'tent', name:'The tent', about:'Trophies, feats, stories, stars', pic:()=>artSVG(BUILD('tent', 3), 56), topics:[
    { id:'tent-room', name:'Inside the tent', find:'inside display shelf show room collection museum', say:()=>[
      'The tent holds everything you have gathered: the chronicle, feats of strength, boss trophies, companions and achievements. The war table and your displays stand in the picture on top. New things carry a small sign until you have seen them.',
      `Displays are ${nw(SLOTS.length)} places on the wall, the shelves and a pedestal. They show items from feats, boss trophies, books, and decorations that don’t stand in the camp.`], see:['decorations','places'] },
    { id:'trophies', name:'Boss trophies', find:'reward scene frame mount prize', say:()=>[
      'Every beaten boss leaves a trophy, and there are three kinds.',
      gbTable([[KIND.scene,'','Another land behind the camp'],[KIND.frame,'','Around the portrait of your hero'],[KIND.mount,'','Stands beside the tent, or hangs in it']])], see:['boss-time'] },
    { id:'feats', name:'Feats of strength', find:'challenge achievement chest item legendary artifact hard', say:()=>[
      `There are ${FEATS.length} unusual deeds, each done once. Until then you see the shape of its item, what it takes and how far along you are. Afterward a chest waits in the camp, with the item and a title for your hero inside. What you did before counts as well.`,
      `Their ranks, from weeks of work to a year or longer: ${andList(RANKS.filter(Boolean).map((r,i)=>i ? r.toLowerCase() : r))}.`], see:['titles','achievements'] },
    { id:'achievements', name:'Achievements', find:'badges awards medal milestone', say:()=>[
      'These are smaller marks along the way, for streaks, medals, levels, companions, the camp and much else. Every skill has its own row, for the number of quests done. Some of them bring a title.'], see:['titles','friends'] },
    { id:'stories', name:'Stories', find:'tale habit three weeks chapter book read keepsake ending', say:()=>[
      `You tie one of ${nw(TALES.length)} tales to a daily or weekly quest. A chapter opens after ${andList(TALE.need.map(nw))} more days of doing it, ${TALE.need.reduce((a,b)=>a+b,0)} in all for a quest you do every day, and fewer for one with fewer days a week. They don’t have to be in a row.`,
      `Each chapter brings ${TALE.chapter} embers. In chapter ${nw(TALE.fork)} you decide how the tale ends. The ending brings ${TALE.ending} embers and, the first time, a keepsake for the camp. Every tale has two endings.`], see:['decorations'] },
    { id:'stars', name:'The star map', find:'constellation sky gift gold night', say:()=>[
      `Every gold day lights a star. So does a week in which you reach ${pct(RULES.medals.gold)} of all your weekly goals. ${SKY_TOTAL} stars make ${nw(SKY.length)} constellations.`,
      'A finished constellation gives the camp a gift for good, from the next day on. The map says what it is, and you can choose which one fills next.'], see:['medals'] },
    { id:'recaps', name:'The chronicle', find:'recap summary month year review calendar history statistics film video movie share clip', say:()=>[
      `It has a page for every month, and a small show for every year, ready from ${parseKey(R.today.slice(0,4)+RECAP.ready).toLocaleDateString('en-US', { month:'long', day:'numeric' })} on. They tell what went well. The calendar with your medals and the journal are here too.`,
      `A month with at least ${nw(FILM.least)} days on which you finished something also has a short film: your camp day by day, with a tune made from the quests you did. It can be saved as a video, and the names of your quests are not in it.`], see:['journal','weeks'] } ] },

  { id:'hero', name:'Hero and friends', about:'Look, titles, journal, friend cards', pic:()=>heroHead(state.hero, heroGear()), topics:[
    { id:'look', name:'The look of your hero', find:'avatar character creator appearance hair face clothes outfit portrait photo name', say:()=>[
      `${andList(LOOK_PARTS.map((p,i)=>i ? p.name.toLowerCase() : p.name))} can be changed at any time, on the Hero tab. The dice pick a look at random. Relic gear is worn over it, and the helm can be left off.`,
      'The round portrait shows your hero, or a photo if you prefer. A frame around it comes from a boss.'], see:['gear','trophies'] },
    { id:'titles', name:'Titles', find:'name rank honor under', say:()=>[
      'The title stands under your hero’s name. You choose one from those you have. They come from your level, from skills, a few achievements, feats of strength and finished towns.'], see:['feats','towns'] },
    { id:'conditions', name:'Conditions', find:'mood feeling sick happy tired status symptom', say:()=>[
      `On the page of a day you can mark how you were. The ${nw(CONDS_SHOWN)} you use most are in sight, and More shows the others. Conditions are notes for yourself and change nothing. You can add your own and edit them there.`], see:['rest-days'] },
    { id:'journal', name:'The journal', find:'diary notes write entry', say:()=>[
      'The book beside your name opens the page of the day. It has the medal, a place to write, your conditions, the quests you did, and a switch for a rest day. The medals at the top lead to the days around it, and the calendar in the tent to any other. What you wrote on the same day in earlier years is there too. The journal stays on this phone unless you save it in a backup or in your history, and is never on a friend card.'], see:['letter','recaps','conditions'] },
    { id:'letter', name:'A letter to yourself', find:'write seal sealed envelope wax future december open year end', say:()=>[
      `In January you can write one on the Quests page, and until ${letterDay(LETTER.last)} in the tent. Once sealed, it can’t be read or changed before ${letterDay(LETTER.opens)}, only burned. Old letters stay in the tent. They are never on a friend card.`], see:['journal','recaps'] },
    { id:'records', name:'Records', find:'statistics stats tome history total best chart graph', say:()=>[
      'The Tome of Records on the Hero tab adds up everything you did, by skill and by quest. Every quest also has a page of its own with its year in squares.'], see:['quest-amounts'] },
    { id:'friends', name:'Friend cards', find:'share social code multiplayer thumbs up public privacy online', say:()=>[
      `A friend card is only made if you create one, on the Friends page. Whoever has your code can see it. ${cardFacts}`,
      'Names of skills you made yourself are left out of the companion and the title, but an achievement you choose can name one. The journal and conditions are never shared. Friends can give a thumbs up to quests you made public.',
      'Cards are kept in an online database run by the maker of the original Hero’s Codex. Stop sharing your card before you delete the app, because without the app it can’t be taken down.'], see:['achievements','saving'] } ] },

  { id:'data', name:'Your data', about:'Backup, Apple Health, updates', pic:()=>chestIcon(44), topics:[
    { id:'saving', name:'Where everything is kept', find:'save storage privacy account cloud sync phone data password login', say:()=>[
      'All of your progress is on this phone, without an account. Deleting the app deletes it too. Once a day the app also makes a safety copy for itself, in case the save is ever damaged. It is on the same phone, so it doesn’t replace a backup.'], see:['backup','friends'] },
    { id:'backup', name:'Backups', find:'export import restore new phone transfer move copy file lost broken', say:()=>[
      `A backup is a file, or a text you can copy, with everything in it. Restoring it replaces everything in the app, also on another phone. It isn’t locked, so whoever has it can read your journal and letters and change your friend card.`,
      `A small card reminds you ${BACKUP.first} days after your first quest, and then ${BACKUP.again} days after the last backup.`], see:['reset'] },
    { id:'history', name:'Your history as a text', find:'export download data upload advice recommendations analysis csv file every day', say:()=>[
      'Settings can save a text file with everything you did: a summary, every quest, every month and every day with what was done and what was left. It is made for reading, by you or by an assistant you ask for advice.',
      'How you felt and the reason for time away are in it unless you switch them off, the journal only when you switch it on. Letters and your friend code are never in it. The file can’t be restored. That is what a backup is for.'], see:['backup','journal'] },
    { id:'health', name:'Steps from Apple Health', find:'iphone watch walk sync shortcut pedometer fitness', say:()=>[
      'On an iPhone, Sync now in Settings fills in daily quests that count steps, for today and yesterday. A Shortcut you make once reads the steps, and the setup there shows how. What you enter yourself always stays, and the steps never leave the phone.'], see:['quest-amounts'] },
    { id:'install', name:'On your Home Screen', find:'install download app icon offline internet android safari chrome notification reminder', say:()=>[
      'On an iPhone, open the page in Safari, choose Share and then Add to Home Screen. On Android, Chrome has the same in its menu. The app then fills the screen and works without internet. It sends no notifications.'], see:['updates'] },
    { id:'updates', name:'Updates', find:'version new refresh', say:()=>[
      'A new version loads in the background and opens the next time you start the app or come back to it. The version number is at the bottom of Settings, with a button to look for a newer one.'], see:['backup'] },
    { id:'sound', name:'Sound and music', find:'audio volume mute quiet noise piano', say:()=>[
      'Sound effects and the campfire music are off until you turn them on in Settings. The music needs the sound effects. It sounds different in the tent, and a boss fight has drums.'], see:['sit'] },
    { id:'reset', name:'Starting over', find:'reset erase delete clear restart fresh', say:()=>[
      'Reset all progress is at the bottom of Settings. It erases XP, medals, achievements, history, the camp and towns, trophies, gear and the companions you found. Your quests, skills, name, look, friends, journal and letters stay. Only a backup can bring the rest back.',
      'The welcome comes next. There you can change your name, look and companion, and leave out quests you no longer want. The first days are simple again.'], see:['backup'] } ] },

  { id:'words', name:'Words', about:'Every term from A to Z', pic:()=>bookArt(40, true), topics:[] },
];

// The words: [term, its topic, what it means, other words people may look for].
const WORDS = [
  ['Ability', 'abilities', ()=>`One of ${nw(ABILITIES.length)} traits, such as Strength, that grows with the skills behind it.`, 'attribute stat'],
  ['Achievement', 'achievements', ()=>'A mark for something reached, kept in the tent.', 'badge award'],
  ['Backup', 'backup', ()=>'A file with everything in it, for a new phone or an accident.', 'export'],
  ['Boss', 'boss-time', ()=>'A creature that stands at your camp for seven days. Finished quests hit it.', 'enemy monster'],
  ['Book of bosses', 'bounties', ()=>'The bosses you beat, place by place, on the bounty board.', ''],
  ['Boss skill', 'party', ()=>'How a companion helps in a fight. It gets stronger with loyalty.', 'ability power'],
  ['Bounty board', 'bounties', ()=>'Posters of the bosses you can fight next.', 'wanted'],
  ['Bubble', 'quest-amounts', ()=>'One of up to three amounts on a quest, each with its own XP.', 'tier step'],
  ['Calendar', 'recaps', ()=>'Your days with their medals, in the chronicle.', 'month week'],
  ['Camp', 'camp-places', ()=>'Your home on the Quests page: fire, tent, buildings and companions.', 'base home'],
  ['Chest', 'feats', ()=>'Stands in the camp after a feat of strength, with an item in it.', ''],
  ['Chronicle', 'recaps', ()=>'The shelf in the tent with a page for every month and a show for every year.', 'recap'],
  ['Companion', 'finding', ()=>'A creature you found. One travels with you, the others stay at camp.', 'pet animal'],
  ['Condition', 'conditions', ()=>'A note in the journal for how you are that day.', 'mood status'],
  ['Constellation', 'stars', ()=>'A group of stars on the star map. A finished one brings a gift.', 'sky'],
  ['Critical hit', 'oath', ()=>'The stronger hit of a kept oath.', 'crit'],
  ['Decoration', 'decorations', ()=>'Something for the camp, found on expeditions.', 'ornament'],
  ['Display', 'tent-room', ()=>'A place in the tent where you put something on show.', 'shelf'],
  ['Egg', 'egg', ()=>`Hatches after ${nw(EGGS[0].days)} to ${nw(EGGS[2].days)} days with a finished quest, depending on its kind.`, 'hatch'],
  ['Embers', 'embers', ()=>'What you build and forge with. Quests and the fire earn them.', 'money currency coins'],
  ['Exercise', 'quest-exercise', ()=>'Quests that share one place in the day’s medal.', 'workout sport'],
  ['Expedition', 'trips', ()=>'A trip for a companion that isn’t traveling with you.', 'adventure'],
  ['Feat of strength', 'feats', ()=>'An unusual deed with a chest at the end.', 'challenge'],
  ['Friend card', 'friends', ()=>'A small card with your hero that friends can see if you create one.', 'share social'],
  ['Full day', 'levels', ()=>'Everything you planned for a skill, an ability or your hero on one day. Levels are measured in it.', ''],
  ['Gate', 'roads', ()=>`The ${nth(TOWN.gate)} step of a town. Roads to and from it take ${GUIDE_ROADS.gate} hours.`, 'faster travel'],
  ['Gold day', 'medals', ()=>`A day with at least ${pct(RULES.medals.gold)} of its XP, and with ${RULES.goldLeast} XP or more to do. Silver starts at ${pct(RULES.medals.silver)}, bronze at ${pct(RULES.medals.bronze)}. A long list asks for less.`, 'silver bronze medal'],
  ['Hit', 'boss-hits', ()=>'A finished quest, as damage to the boss.', 'damage attack'],
  ['Hoard', 'hoard', ()=>'The chest a boss leaves open when it is beaten early.', 'treasure'],
  ['Journal', 'journal', ()=>'A page to write on for each day.', 'diary'],
  ['Keepsake', 'stories', ()=>'A decoration left by the ending of a story.', 'souvenir'],
  ['Lantern', 'road-back', ()=>`One of ${nw(ROAD.pay.length)} lights on the road back.`, ''],
  ['Leader', 'party', ()=>'The companion you travel with, in a boss fight.', ''],
  ['Level', 'levels', ()=>'How far a skill, an ability or your hero has come, measured in full days.', 'rank'],
  ['Loyalty', 'loyalty', ()=>'How close a companion is to you. It grows on the days you travel together, and on medal days for the two others in your party.', 'friendship bond'],
  ['Material', 'gear', ()=>'What a beaten boss leaves behind, to forge gear from.', 'ore'],
  ['Medal', 'medals', ()=>'Bronze, silver or gold for a day or a week.', 'coin'],
  ['Oath', 'oath', ()=>'The quest you promise to finish today.', 'vow promise'],
  ['Party', 'party', ()=>'The three companions in a boss fight.', 'team'],
  ['Perfect day', 'medals', ()=>'A day with every daily quest finished.', 'flawless'],
  ['Place', 'places', ()=>`One of ${nw(STOPS.length)} stops on the trail, with its own land and bosses.`, 'location'],
  ['Poster', 'bounties', ()=>'Shows a boss, its weak spot and what it leaves.', ''],
  ['Quest', 'quest-kinds', ()=>'Something you want to do: daily, weekly or once.', 'habit task todo'],
  ['Relic gear', 'gear', ()=>`${Nw(GEAR.length)} pieces your hero wears, forged from material and embers.`, 'equipment armor weapon'],
  ['Resists', 'boss-weak', ()=>'Quests for this ability hit the boss less.', 'resistance'],
  ['Rest day', 'rest-days', ()=>'A condition that makes streaks wait for a day.', 'sick pause'],
  ['Retire', 'quest-change', ()=>'Take a quest off the lists and keep its XP.', 'archive'],
  ['Road', 'roads', ()=>`The way between two neighboring places. It takes ${GUIDE_ROADS.hours} hours.`, 'travel'],
  ['Safety copy', 'saving', ()=>'What the app keeps for itself once a day, in case the save is damaged.', ''],
  ['Shield', 'shields', ()=>'Keeps your streaks when a day is missed.', 'freeze protect'],
  ['Shiny', 'shiny-luck', ()=>'A rare companion in other colors, found by luck.', 'rare'],
  ['Shiny colors', 'shiny-colors', ()=>'The look of a shiny companion, bought with embers.', 'buy'],
  ['Side quest', 'quest-kinds', ()=>'Something you do once, or any time if it is repeatable.', 'chore'],
  ['Skill', 'skills', ()=>'What a quest trains.', 'category'],
  ['Star', 'stars', ()=>'Lit by a gold day or by your weekly goals.', ''],
  ['Story', 'stories', ()=>'A tale that opens chapter by chapter as you keep a habit.', 'tale'],
  ['Streak', 'streaks-daily', ()=>'Days in a row with the same quest finished. For weekly quests, weeks.', 'row chain'],
  ['Time away', 'away', ()=>'Days off you plan ahead.', 'vacation holiday'],
  ['Title', 'titles', ()=>'The words under your hero’s name.', ''],
  ['Tome of Records', 'records', ()=>'Your numbers since the first day, on the Hero tab.', 'statistics'],
  ['Town', 'towns', ()=>'Houses you build with embers in a place on the trail.', 'village'],
  ['Trail', 'places', ()=>`The map of ${nw(STOPS.length)} places and the roads between them.`, 'map'],
  ['Trophy', 'trophies', ()=>'What a beaten boss leaves you: a scene, a frame or something to put up.', 'prize'],
  ['War table', 'places', ()=>'The table in the tent with the map on it.', 'map'],
  ['Weak', 'boss-weak', ()=>'Quests for this ability hit the boss harder.', 'weakness'],
  ['Weekly goal', 'quest-kinds', ()=>'How often you want to do a weekly quest from Monday to Sunday.', ''],
  ['XP', 'xp', ()=>'Points a quest earns for its skill, its ability and your hero.', 'experience points'],
];
