# Hero's Codex: guide for Claude

A pixel-art habit tracker: one web page, no server, no framework, saved on the phone. The owner isn't a developer. Explain changes by what they'll see in the app. **This repository is public: no personal details in any file or commit.**

`PLAN.md` says what is live, what is next and what was decided. Read it before suggesting or starting a feature.

## Rules
- Edit only `src/`. `index.html`, `preview.html`, `sw.js` and `version.json` are built: run `./build.sh` (Git Bash). It also writes the fingerprint of the script into the page: change a built file by hand and the app won't open.
- Every push to `main` goes live within minutes. Commit and push only when the owner says to put that version online.
- Design for iPhones of the last three to four years (375 to 440 points wide). Older and narrower phones should still work, but don't shape the design around them (owner's choice).
- Wording (owner's choice): plain and short, for an adult. No captions that say to tap something, no headings written as questions, no line that repeats its heading or button. Say that missed days are fine only on the way back after days away and at the egg; elsewhere give the bare rule. A little story ends on its joke or its object, never on what it means for you.
- No em dashes in app text. Keep the pixel-art style and the spirit of the original.
- The Friends tab writes to a database run by the original author. Never press "Create my friend card" in a test. Keep the friend card format (`v:1`) and the levelling curve as they are, so cards still compare.
- Progress already earned never goes down because of an update.

## Working cheaply
- Search first, then read only the part you need. Don't read all of `05-styles.css` (17k).
- One feature per chat. Put a new feature in its own file, as `src/app/25-boss.js` does.
- Add tests to `tests/tests.js` instead of writing one-off scripts. Take one or two screenshots for looks only.

## Map: `src/app/`, joined in name order into one script
| File | What's in it |
|---|---|
| 04-fonts.css | The lettering, from `fonts/`. Never load anything from another site: the page policy in `build.sh` blocks it |
| 05-styles.css, 09-page.html | Styles and the empty page |
| 06-layout.css | Tags in the camp, paired cards, skill rows, press feedback. Loaded after 05, so it wins |
| 07-sheets.css | Styles for the pop-ups: X, save bar, folds, switches, welcome, First steps |
| 08-days.css | Styles for status and journal, time away, the order of the day, a quest’s year, the backup card |
| 10-basics.js | `RULES`, dates, `esc`, `fmt` |
| 11-icons.js | `ICONS`: every icon as a 16x16 grid with light and dark tones; `svg(name)` draws one in the text colour around it. Sizes are in 06, in steps of 5.333px |
| 15-companion-colours.js, 16-boss-art.js | `SPR`: the colours of every companion and boss, and how a shiny one changes; portrait frames |
| 18-companions.js | `petDefs()`, names, tiers, shared drawing helpers |
| 19-companion-models.js | `MODELS`: companions redrawn in 16-bit from lit shapes, 48x48, with 12 frames of movement. `MODKIT` holds the drawing tools. Redraw more by adding a function in a `19-models-*.js` file. `sprSVG()` draws one on a screen, `pixelCanvas()` puts pixels on a canvas |
| 19-models-level5.js | The 13 other companions found at level 5, drawn the same way |
| 19-models-eggs.js | The 20 others in the first tier: egg companions, wisp and jackalope |
| 19-models-level10a.js | Half of the level 10 tier: the 12 tied to skills and abilities, gargoyle, wyvern, werewolf, naga, phantom |
| 19-models-level10b.js | The other half: the 17 matched to skills people name themselves, hikerbear to penguin, and the panther |
| 19-models-level15a.js | The 13 legendary beasts of the level 15 tier, pegasus to fenrir. `wing()` draws feathered wings |
| 19-models-level15b.js | The 12 giants and monsters of the level 15 tier, titan to emperorslime |
| 19-models-level15c.js | The 12 magic folk and spirits, vampire to tengu, and the lich (reading skills only). With these, every companion is redrawn |
| 19-models-bosses.js | The six weekly bosses in 16-bit: 64x64 on the boss screen, 48x48 in the camp (`n`). `lift` raises one above the trees, `fit` keeps it inside its picture. `bossAlive()` in 25 moves the big one |
| 19-models-bosses2.js | The first ones from the bounty board: `tower`, `lich`, `deep` |
| 19-models-bosses3.js, 4, 5 | The next 17, by place: Wildwood, Long Shore, Amber Dunes (3); Cinderlands, Frostgate, Thunder Peaks (4); Glowing Deep, Hollow Keep, Restless City (5) |
| 19-model-parts.js | `BOSSKIT`: ready parts to draw a boss with (heads, wings, hands, swords, flames, fur, scales). The list of parts is at the top |
| 19-models-boss-*.js | The other 94, one file for each place (peaks, ember, dunes, keep, wood, shore, frost, deep, city), made from those parts. A new boss is one function here plus a line in the return; `fit` and `sink` keep it inside its picture |
| 20-balance.js | What a quest is worth, from its name and size |
| 22-camp.js | Egg, embers (`EMBERS`), `CAMP` buildings, fire. How hot it burns: `campState()` in 35 |
| 22-shine.js | Shiny colors for a companion at full loyalty, for `SHINE.cost` embers: `state.shine.pets`, `shines(id)`. Its name, loyalty and id stay. Lucky shiny ones are companions of their own (`rare`), and only they carry the star |
| 24-trips.js | Expeditions, supplies, `FINDS` decorations (all of them) |
| 24-finds-more.js | `MORE_FINDS`: the decorations by place, season and the moving ones. `canFind()` says what a trip can bring home now, `decoSpots()` where each stands in the camp, `seasonOf(month)` |
| 25-boss.js | Weekly boss: `BOSS` numbers, `BOSSES`, `bossState()`, `bonusQuests()`, `recentForm()` (what you really did in your last fights, which can only make the next boss easier), the hoard, trophies (scenes are drawn in 55, `THEMES`). `lurking()`: the boss that waits because there is no daily or weekly quest yet |
| 25-bounty.js | The bounty board, and `bookHTML()`, the book of bosses by place: `makeBoard()` picks up to three posters a week from the bosses who live where the camp is and are not beaten yet (each is beaten once; `R.boss.cleared` lists the places where all are) (saved with the fight, or in `state.boss.next`), the book of bosses, trophies on a pole. A new boss needs a line in `BOSSES` (with its `place`, `weak` and `firm`) and `MOTES` (25), colours in 16, a model, and a trophy (`HEADS` in 55-items); `fam` says whose material it leaves. It fights in front of its own place unless it has scenery in `LAND` (56) |
| 26-companion-skills.js | `ALLY`: how each kind of companion helps against the boss, by loyalty, kept between the limits in `ALLY_FAIR`. Added up in `bossHits()` (25). `setParty()` works out inside `compute()` which two join the leader; `state.boss.party` keeps it by day |
| 26-relics.js | Relic gear: `GEAR` pieces and the material (`ore`) each needs, `RELIC` costs, forge screen, the stand by the fire. `readyToForge()` puts a sign over the forge in the camp. `gearLv(id, day)` gives a piece's level; material is counted from boss wins (`relics()`) |
| 26-relic-art.js | `GEAR_ART(id, level)`: the six pieces of gear on 64x64, built from parts (a shape, a material and a rounded edge) whose light works out by itself. `gearArt(id, width, level)` in 26-relics shows one; widths of 64, 128 or 192 stay sharp |
| 26-materials.js | `matArt(id, width, off)`: the six crafting materials in 16-bit, 32x32, made of lit faces and lumps. Widths of 34, 51 or 68 keep the pixels sharp; `off` fades one you don't have |
| 27-movement.js | How everything moves. `MOVES`: the eight ways companions move, each with a reaction (`reactPose`) and an attack (`fightPose`). `THROWS`: what they throw. `BOSS_MOVES`: the six ways bosses stand (`bossIdle`) and attack (`blowPose`). `drawPose()` bends a finished picture by whole rows of pixels, so no new drawings are needed. `BEDTIME`: when companions sleep. A new companion or boss needs its name in a list here (a test checks) |
| 27-vow.js | The morning oath, still called vow in the code and the save: `VOW` numbers, card, screen, wax seal |
| 28-away.js | Planned time away (`state.away.list`: `from`, `to` or empty, `why`; no limit, owner’s choice) and rest days (the condition `REST`). `awayOn(day)` is either one: streaks wait, no shield is used, and a day without a medal has `possible:0` and keeps what was possible in `asked`. `weekOf()` rates a week with such days in it, `awayEdit()` wraps every change so embers never fall, `waitFight()` (25) makes a boss fight wait. Marking a day must never take anything back (a test tries many) |
| 28-stars.js | Star map: `SKY` constellations and gifts, drawn from the 16-bit companions in night blue (`skyPaths()`). `skyOn(id, day)` says whether a gift counts that day. Stars come from gold days in `compute()` |
| 29-feats.js | Feats of strength: `FEAT` numbers, `FEATS` names, what to do and stories, `RANKS` (uncommon to artifact), `featDates()` works out the day each was done and how far along the others are, `farOf()` puts that into words, `claimFeats()` keeps it and drops a chest, `openChest()` is the opening, `title` the title each brings (`featTitle()`, listed by `titleDefs()` in 35), `featsHTML()` the haul in the tent. `state.feats`: `won` (the day) and `open` (chests opened) |
| 29-road.js | The road back: welcome and three lanterns after days away |
| 29-tales.js | "Build a habit in three weeks", in the tent: pick a quest, then the story that opens as you keep it. `TALES` text, endings and keepsakes, `taleDays()`. `state.tales.built`: the habits carried to the end |
| 30-saving.js | Defaults, sample save, `migrate`, `openSave`, `save` |
| 35-engine.js | `compute()`: replays the log day by day into `R`. `CALC` remembers what was worked out during one run and is empty again after it: never keep anything there that outlives the run. Streaks, shields, levels, medals, achievements (`achDefs`). `askOf(day, xp)`: a day asks for `RULES.dayCap` XP at most, from `state.fair.from` on; `raw` on a day keeps what the whole list was worth, `full` says every daily quest was done |
| 40-quests-page.js, 42-other-pages.js | `viewToday` (`weeklyHTML()`, `sidesHTML()`: the weekly and side lists), skills, the tent (`viewTrophies`, still `trophies` in the code), hero, settings |
| 41-hero-card.js | The top of the Hero tab: `heroCardHTML()` (the place where the camp is, portrait, companion, title, gear, numbers) and `heroSheet()`, the pop-up behind Edit for name, portrait and title |
| 41-status.js | Beside the name: `statusHTML()` (conditions as small signs, and the book), `statusSheet()`, `journalSheet(day)`, `yearsAgo()`, `journalShelfHTML()` in the tent. The ready-made conditions are in 18; raise `COND_PACK` when adding more, so older saves get them once |
| 41-day-parts.js | Your own order for daily quests: `when` (morning, day, evening) and `ord` on a quest, `dailyHTML()` the list with headings, `arrangeSheet()` the screen to drag them |
| 41-page-folds.js | The folds on the Hero tab and in the tent: `foldHTML(id, icon, name, count, body)` fills a group only when it is opened, and `pageOpen` remembers which are open until the app closes. `petsHTML()`, `achsHTML()`: the newest three in sight, everything in one fold (`all-pets`, `all-achs`, and `all-feats`, `all-boss` elsewhere) with the groups inside. Keep it so: the tent must not grow with what you collect (a test checks) |
| 43-boss-tab.js | `viewBoss()`: the fight, `spoilsHTML()` the reward, `crewHTML()` the party, `damageHTML()` the numbers in a fold, `bossLinksHTML()` the way to board, trophies and forge. `prizesHTML()`: the boss trophies, shown in the tent. `newHits()` finds what you have not seen yet, `partySheet()` picks who joins |
| 44-recaps.js | Recaps, in the tent as "The chronicle": `recapOf('2027-03')` or `recapOf('2027')` works one out, `monthSheet()` is the month on one page, `yearPages()` the year's pages (add one with `add(id, {...})`), `yearShow()` turns them, `recapNews()` says which one asks to be read. Only good news, never what was missed. `state.recaps.seen`: the ones opened |
| 44-quest-page.js | `questSheet(id, year)`: one quest and its year as squares, opened from its skill and the Tome. Only good news |
| 45-friends.js | Friend cards. `spriteData()` puts the 16-bit companion on a card as 40x40 pixels and at most 70 colours, which older versions can read too: keep it so |
| 46-card-safety.js | What a card gives away: `cardPetName()` and `cardTitle()` leave out the names of skills people made, `aboutHealth()` keeps quests out of "Show all". `hideCards()` takes cards down and keeps trying (`state.social.gone`), `fitCard()` limits a friend’s card, `backupText()` and `cardFromBackup()` handle cards in backups, `renewCopy()` cleans the safety copy after deleting. The Privacy note |
| 47-backup-note.js | The backup reminder: `state.backup` (`at` last one, `off` hidden), `backupDue()`, `backupLine()` in Settings, `backedUp()` after a backup |
| 54-scenery.js | `Scenery`: sky, sun, moon, mountains, trees (`pine`, `leafy`, `shroom`, `burnt`), volcano, ground, clouds, birds, smoke, firelight. `ramp()` gives six tones of a colour, `step()` picks one with light dithering. `glow()` is for still backgrounds, `glowing()` for lights drawn every frame. Called from 55, where `THEMES` holds each boss scene's colours |
| 29-weekly.js | What weekly quests bring: `WEEKLY` numbers, `weekGoal()` a goal as far as the week allowed it, `weekBest()` the week’s medal with the goals in it, `weekBook()` the streaks in weeks and the star, used by `compute()`. `R.weekly[id]`: `n`, `goal`, `run`, `best`. A day’s `pts` are its supplies and loyalty |
| 29-trail.js | The trail: `STOPS` (nine places), `LINKS` (the roads between them), `horizon()` what can be found next, `toChoose()` how many of those you may choose now (kept in `state.trail.owed`), `explore(id)` choosing one, `campAt()` ('road' while travelling), `setOut()`, `claimTrail()`, `stopState()` and `bossIn()` say who is where. A beaten place rests for seven days. `whenDay()`, `untilDay()` and `byDay()` put a day into words |
| 54-trail-lands.js, 54-trail-lands2.js | `LANDS`: the nine places painted behind the camp. `paintLand()` in 55 picks one, and `Camp.view(place, width, hour, month)` gives a picture of it |
| 59-war-table.js | `WAR` draws the map, wagon and small tent. `trailSheet()` is the map screen, `breakCamp()` setting out, `arrive()` arriving |
| 57-displays.js | `SLOTS`: what is on show in the tent. `displayThings()` lists what can be: add new kinds there |
| 55-buildings.js | `BUILD(id, level)`: the tent, watchtower, forge, garden and fire pit in 16-bit, as pixel lists with outline, lamps and flags. Painted by `stamp()` in 55-scene. `garden` also takes a width |
| 55-feat-items.js, 55-feat-more.js | `FEAT_ART`: the items for feats of strength and their chest. A new feat needs a line in `FEATS`, its day and how far along it is in `featDates()`, and a drawing here, at most 32x40 |
| 55-items-places.js, 55-items-seasons.js | `DECO_ART`: drawings of `MORE_FINDS`, about 24 wide and at most 33 high. A moving one gets `q` from 0 to 1 and must end where it began; `drawMovers()` in 55-scene shows its `MOVE_STEPS` steps |
| 55-items.js | `ITEMS({ id }, step)`: decorations, keepsakes, trophies, hoard chest, gear stand, bounty board and nest in 16-bit, painted with the tools of 55-buildings. `findArt()` (24) shows one on a screen. A new decoration needs a line in 24 and a drawing here or in the two files above |
| 50-render.js, 55-scene.js, 58-effects.js | `render()`, the top corners (`cornersHTML()`), the campfire canvas (`Camp`), sparks, sound, celebrations. A moving scene uses `covered(cv)` to rest when all of it is hidden and `nextPicture()` for its pace; `quietSoon()` puts the sound system to sleep. In CSS, animate only `opacity` and `transform`. One that never stops moves in `steps()`, and `restSigns()` (50) makes it rest out of sight: add new ones there. `Camp.mount()` waits a moment when the app opens, so the page shows first; `withCamp()` draws it at once for whatever needs it. In `Camp`, `AT` says where each place stands (158 art pixels high; `view()` still paints 132 for other screens), `placeTag()` hangs the boss's health over its head; `whatAt()` says what a tap hit, `poke()` makes it answer |
| 58-hearth.js | `Hearth`: the campfire crackle and piano, made in code, one piece through every page. `MOODS` is how each place sounds, `moodNow()` picks one, `battle()` lays out the drums and low strings of a boss fight. `PARTS` and `SONG` are the piece, bar by bar, and its end leads into its beginning; `note()` works out one string, `hold()` the soft chord underneath, `phrase()` plays one bar and says when the next one comes. `sync()` starts or stops it. Switch: `state.settings.hearth`, and sound must be on |
| 56-living-pet.js | `livingPet()`: a companion that breathes, reacts, sleeps and stretches on any canvas; used in the tent and, through `petPortrait()`, on its own page |
| 57-tent.js | `Tent`: the picture inside the tent. `whatAt()` says what a tap hit |
| 59-tent-news.js | What is new in the tent: `markTent()` puts a small sign (`markHTML()`) on each new thing or the fold it is in, `tentNewsHTML()` lists them, `showInTent()` goes there. A thing counts as seen once it was on the screen; `tentNew` keeps the signs until you leave. A new kind of thing needs its letter in `TENT_PARTS` |
| 59-camp-places.js | `PLACES`: what each place in the camp opens. `campSigns()` says which have something waiting. The Decorate screen: decorations can't be tapped in the scene, and at most `MAX_DECO` stand there. `state.look` keeps what was already seen |
| 56-arena.js | `Arena`: the battle on the Boss tab. `LAND` holds each boss's scenery, `step()` how each kind moves in, `effect()` what it throws |
| 60-changes.js | `mutate()`, ticking quests |
| 63-quest-ideas.js | `IDEAS`: the approved quest list by skill, and the screen to pick from it, folded by skill with one open at a time. Ask the owner before changing the list |
| 64-health.js | Steps from Apple Health: an iPhone Shortcut copies them and the app takes them over with one tap on Paste. An iPhone drops what stands behind the address of an installed app, so the numbers can't come that way. The text has a part for each kind of data: its name (`steps`), then the days, then a number for each day; a number on its own is today's. `readHealth()` reads it, `healthDay()` finds the day in any phone's way of writing dates, `takeHealth()` turns down what isn't from today or yesterday, `applyHealth()` enters it, `stepsValue()` says what steps are worth for a quest. For another kind of data, add a part to the text. What a person enters always wins: `setVal()` notes it with `byHand()`, and `state.health.fill` holds what Health entered, which may only go up and is kept for good: `fromHealth()` tells the engine, so synced steps never stand in for the exercise whose streak a shield guards. `costly()` tries out on a copy whether filling in yesterday would take back something earned; if so, yesterday stays as it was. `startSync()` is the Sync button: it starts the Shortcut named `SYNC_NAME`, which comes back by itself (`syncAddress()`). `syncSheet()` is its pop-up (`going`, `paste`, `done`), and `backFromSync()` brings it back when the iPhone opened the app anew. `SETUP` holds the steps of the setup, `healthBanner()` the banner in Settings. Tests use `onSync()` so no Shortcut starts |
| 61-sheets.js | Parts of every pop-up: `openSheet()` (adds the X; `holdPage()` keeps the page behind still, use it on any other full-screen layer; give a screen that draws itself again after a tap a name with `same`, so it changes in place), `how()` for the rules, `lrow()`, `switchRow()`, `oneOpen()` for folds, icon and ability pickers. Use these for new screens |
| 62, 65, 68 | Pop-up screens: quest and skill forms; day, camp, egg, shields, companion; conditions, backup, reset |
| 66-first-steps.js | The First steps card: `GUIDE`, worked out from the save. `state.guide.off`: the day it was done or hidden |
| 67-welcome.js | The welcome: name, companion, first quests (`WELCOME_IDEAS`, all from `IDEAS`) |
| 79-updates.js, `src/sw.js` | Opening from the copy on the phone, and updates. `sw.js` opens that copy only when nothing is in doubt: this version started properly here (`note('opened')`, used up by every opening) and the site said within three days that there is nothing newer (`note('newest')`). In any doubt it asks the site first, for four seconds at most. `sound()` refuses a version that is incomplete, changed by hand or can't be read as a script. A new version takes over by itself only while nothing has been touched (`checkForUpdate()`), otherwise at the next opening or when you come back (`cameBack()`). Keep the two ways apart: asking the site must not depend on `sound()`, or a mistake there could leave phones stuck |
| 80-events.js | One click handler for every `data-act`, midnight, start |

## How it fits together
- `state` is the save. `R` is everything worked out from it, never saved. Change things with `mutate(() => { ... })`: it saves, recomputes, redraws and celebrates.
- Store facts and derive the rest in `compute()`. Anything random is decided once and saved.
- New saved data: give it a `newThing()` with starting values and add it to `fillGaps()` in 30-saving.js, so older saves get it. Clear it in `resetProgress()`. Add it to `demoState()` so the sample shows it.
- Spendable totals (embers, supplies) must survive deleting a quest: see `keep` in `purgeQuest`.
- Use `esc()` on any text a person typed. Backups are cleaned in `cleanBackup`: if a new field holds free text, add its name to `FREE_TEXT`.
- Clocks can jump: handle the phone's clock going backwards.

## Away from the owner's computer (cloud sessions)
- The owner may be on a phone and can't open `preview.html`. Work on a branch, never push to `main`, and push the branch before you stop: unpushed work can be lost.
- Run `python3 tests/run.py`. Show new screens with `python3 tests/run.py --shot out.png "[data-act=boss]"` (it taps each selector in turn). Keep pictures out of the commit.
- Commit the built files too. When the owner is happy, open a pull request to `main`. Merging it puts it online: do it only when the owner says so in the chat, each time, or leave it to them. Say so in plain words.
- If `main` moved on, merge it into the branch, run `./build.sh` again instead of fixing conflicts in built files by hand, and retest.

## Testing
`python3 tests/run.py` (`python` on Windows) runs everything without a window; add a word to run only matching tests. In a cloud session that takes about two minutes, so run nothing else beside it. `--part 1/6` to `6/6` share the work: start four at a time. `--slow` before `--part` also names the slowest tests. Parts leave out `python3 tests/updates.py`: 16 cases of opening and updating in a real Chrome (half a minute), which plays the website and publishes good and broken versions. Run it before anything goes online, and after changing `sw.js`, 79, 80 or `build.sh`. Or by hand:
Start the `tests` server in `.claude/launch.json` and open `http://localhost:8123/tests/`. It splits the tests over four frames, takes about 10 seconds and prints one line, also in `window.result`. `?only=word` runs matching tests. To see that a new test catches a bug, build the old version elsewhere and pass `?app=../folder/`. `preview.html` shows the sample save. A fight lives in `boss.weeks` under its first day and lasts seven days: give it a first day before today, or an `at` before today, to keep its health fixed. Real iPhones, sound and offline use can't be tested here.
