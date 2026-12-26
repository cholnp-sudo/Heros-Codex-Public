# Work log

A running log of the version being built on this branch, so any session can pick up from here. It is deleted before the version goes online; decisions move to `PLAN.md`.

## Asked for by the owner (26 December 2026)
1. Fix the progress bugs. Agreed with it: a new quest counts toward the medal from the next day on.
2. Finish three things: your hero drawn in the camp and the fight, real firelight at night, pop-ups that close by pulling them down and days that turn with a swipe.
3. A better looking hero: "the head looks especially awkward", "the hair looks awkward on the head, in particular the top left corner", "the smile looks very strange" (all three redrawn since).
4. A light version of a character creator.
5. Put it online when it is done: a pull request to `main`, merged once every test passes. Approved in the chat, twice.

Not asked for, ideas for later: towns, a companion on your table, sit by the fire, a film of your month.

## How the work is split
Seven parts, each built in its own copy of commit `47e763d`, then attacked and mended by a second pair of eyes. The orders for each part are in `prototypes/parts/briefs.js`. Their work so far is saved every ten minutes as `prototypes/parts/<name>.patch`, to be applied to that commit:

    git checkout -b part 47e763d && git apply --3way prototypes/parts/<name>.patch

| Part | What it is | Files |
|---|---|---|
| head | six more hair styles, beards, glasses and more, a helm that looks like the one in the forge | 19-model-hero.js (head) |
| body | three builds, four outfits, gear on top, a better strike | 19-model-hero.js (rest) |
| creator | the character creator, in the welcome, on the Hero tab and once as a card | 41-hero-look.js, 08-creator.css, 41-hero-card.js, 67 |
| fixes | edits never cost progress already earned | 35, 62, 68, 30 |
| camp | a place for everyone, softer light, never darker than before | 55-scene.js, 54-light.js |
| fight | places for hero and three companions, light only on hits | 56-arena.js |
| touch | pull down, swipe days, four small annoyances | 61-pull-down.js, 48-swipe-days.js, 40, 25, 28 |

## Still to do after the parts
1. Join them (tests/tests.js: keep the additions of all). Order: head, body, creator, fixes, touch, camp, fight.
2. `./build.sh`, all tests in six parts, `python3 tests/updates.py`.
3. Look at every changed screen at 320, 375, 390 and 440 wide, by day and at night, with movement on and off, with an older save.
4. A review of the whole change: saves, wording rules, speed.
5. `CLAUDE.md` map and `PLAN.md`. Delete `prototypes/` and this file.
6. Pull request to `main`, merge, check that it is live.

## Log (times in UTC)
- 05:20 Four redesigns of the hero compared. Chosen: the head of the first on the body of the third.
- 05:23 Smile redrawn: small, centred, soft corners. Even light on the face, no red in the shade of the skin. Saved as `47e763d`.
- 05:25 All seven parts started.
- 05:28 Work so far saved:
  - head: 0 saves, last "Work in progress: the hero's face", 22 lines new
- 05:38 Work so far saved:
  - head: 2 saves, last "Work in progress: beards, glasses, freckles, scar, earring and a firm face in the strike", 81 lines new
  - body: 7 saves, last "Work in progress: the hero's shoulders", 69 lines new
  - creator: 2 saves, last "The creator: everything fits on a phone, drawn between the frames", 168 lines new
  - fixes: 1 saves, last "Work in progress: a day that is over keeps what the quests were, and floors that hold overnight", 143 lines new
  - camp: 2 saves, last "Camp: a clear pool of light, up softly from dusk", 92 lines new
  - fight: 1 saves, last "Work in progress: the party has a place for four, the strike follows the blade, light only for real hits", 139 lines new
  - touch: 3 saves, last "Work in progress: pulling and swiping, the days keep their place", 91 lines new
- 05:44 First versions of all parts exist. Looked at the hero: twelve hair styles, helm with the face plate pushed up (chosen from three), four outfits by three builds, the strike: good. Trial join of all parts: one clash only, in viewToday() of 40-quests-page.js (creator adds lookCardHTML(), touch wraps the lists in .daylists): keep both. For tests/tests.js use 'merge=union' in .git/info/attributes.
- 05:44 Work so far saved:
  - head: 5 saves, last "The hero's head: tests for hair, mouth, beards, extras and helm; the scar on the cheek", 80 lines new
  - body: 12 saves, last "The hero's body: a clearer comment", 73 lines new
  - creator: 5 saves, last "Test the reset for real", 195 lines new
  - fixes: 2 saves, last "Work in progress: the day of a change is never harder than its morning", 174 lines new
  - camp: 3 saves, last "Camp: light pictures are kept, and things are looked up only after changes", 105 lines new
  - touch: 4 saves, last "Tests for pulling, swiping, the arrow, the fold, one notice, the stars", 105 lines new
- 05:48 Work so far saved:
  - head: 9 saves, last "Test helpers for the head get names of their own", 80 lines new
  - body: 12 saves, last "The hero's body: a clearer comment", 73 lines new
  - creator: 8 saves, last "The creator's tests hold with any artwork", 202 lines new
  - fixes: 4 saves, last "Work in progress: tests for changes that must not cost anything", 216 lines new
  - camp: 5 saves, last "Camp: one new picture at a time", 121 lines new
  - fight: 1 saves, last "Work in progress: the party has a place for four, the strike follows the blade, light only for real hits", 142 lines new
  - touch: 7 saves, last "Test: the map can be pulled away, but not while the camp sets out", 107 lines new
- 05:51 Looked at the creator (hair, face): good. To polish after joining: beard and extras pictures closer on the face with the label under the picture instead of over it; the companion's tail is cut at the right edge at 390 wide; the style called Mohawk looks like a quiff (narrow it, or call it Quiff).
- 05:51 Work so far saved:
  - head: 9 saves, last "Test helpers for the head get names of their own", 80 lines new
  - body: 14 saves, last "Work in progress: the front foot stays planted", 77 lines new
  - creator: 10 saves, last "The companion keeps its name in the creator", 202 lines new
  - fixes: 5 saves, last "Work in progress: tests for changes that must not cost anything", 218 lines new
  - camp: 6 saves, last "Camp: tables for the light", 127 lines new
  - fight: 1 saves, last "Work in progress: the party has a place for four, the strike follows the blade, light only for real hits", 157 lines new
  - touch: 8 saves, last "A new swipe takes over from one that is still sliding", 107 lines new
- 05:58 Work so far saved:
  - head: 10 saves, last "The hero's head: an unused colour removed", 82 lines new
  - body: 17 saves, last "Work in progress: broad shoulders over a narrower waist", 81 lines new
  - fixes: 7 saves, last "The Quests page shows a past day as it was, and says what counts or changes from tomorrow", 229 lines new
  - camp: 9 saves, last "Camp: tests at the real widths", 153 lines new
  - fight: 2 saves, last "Light for one figure costs about half, the lit scene is kept between two steps", 174 lines new
  - touch: 9 saves, last "Neither a pull nor a tap outside cuts short the camp setting out", 109 lines new
- 06:08 Work so far saved:
  - head: 14 saves, last "Grey brows under white hair", 86 lines new
  - body: 20 saves, last "The hero's body: a still shield, planted feet, stronger shoulders, true moments in the strike", 84 lines new
  - creator: 11 saves, last "Work in progress: closer pictures of beards and extras, a way back from a random look, the companion in full", 211 lines new
  - fixes: 10 saves, last "Test: random changes, also on a slow computer", 245 lines new
  - camp: 11 saves, last "Camp: no old arrangement at night, and tests for it", 162 lines new
  - fight: 3 saves, last "A flash is worked out once and fades; tests for the battle", 177 lines new
- 06:18 Work so far saved:
  - creator: 13 saves, last "Tests for the way back, the close pictures, an older backup and the room beside your hero", 218 lines new
  - fight: 3 saves, last "A flash is worked out once and fades; tests for the battle", 180 lines new
  - touch: 10 saves, last "The page keeps its place after a tick on a short day; a zoomed page and a pinch are left to the fingers", 111 lines new
- 11:45 Going on after a pause. All seven parts are joined on this branch (three small clashes solved: viewToday in 40, two lines in 80, the light in 54 where the fight's faster code now sits inside the camp's `work()`). The patches in `prototypes/parts/` are no longer needed. The owner looked at the characters: "The characters look great". Said to go on to the next thing after merging.
  Next: all tests, a second pair of eyes on camp, fight, creator, progress fixes and touch, then docs, pull request, merge.
- 11:53 Work so far saved:
  - r-fight: 0 saves, last "Joined: the camp's pauses and a new player in the tests", 2 lines new
  - r-creator: 1 saves, last "Creator: whole figures in the small pictures, random looks that go together", 8 lines new
  - r-walk: 0 saves, last "Joined: the camp's pauses and a new player in the tests", 6 lines new
  - r-safe: 0 saves, last "Joined: the camp's pauses and a new player in the tests", 2 lines new
- 12:03 Work so far saved:
  - r-fight: 1 saves, last "The fight has a clear place for everyone beside the biggest hero, and the leap's trail follows the leap", 5 lines new
  - r-fixes: 0 saves, last "Joined: the camp's pauses and a new player in the tests", 32 lines new
  - r-creator: 2 saves, last "Creator: signs clear of every helm, the same photo twice", 17 lines new
  - r-touch: 1 saves, last "A swipe never ends on an empty screen, and a quick finger counts on a busy page", 18 lines new
  - r-walk: 2 saves, last "Mustache, spelled the American way, and an unused line of the old stand removed", 8 lines new
  - r-safe: 1 saves, last "Late frames of your hero keep their own look; a hostile backup can't reach into every list", 6 lines new
  - towns: 10 saves, last "Towns: no mark in the button", 193 lines new
- 12:11 The check of the joined version is nearly over: all seven reviewers have saved mends, and everything saved by 12:09 is joined, built and pushed (`fc0b7e0`). One report is in (creator: ready to go online). Next: join what still comes, run all tests, open the pull request, merge.
  - The towns wait in their own copy, joined with the mended version. Each town now has a street plan and small things of its own.
- 12:13 Work so far saved:
  - r-camp: 1 saves, last "Camp: the fox stands beside the lantern, and no tall companion hides a decoration", 12 lines new
  - r-fixes: 2 saves, last "First day: what you add after the first tick is a bonus; deleting a quest that never earned anything keeps you", 51 lines new
  - r-touch: 2 saves, last "A tap beside a form with typed text leaves it open, as a pull does", 24 lines new
  - r-walk: 4 saves, last "The hero stands clear of the Edit sign on the Hero tab", 12 lines new
  - towns: 32 saves, last "Towns: the mended version joined", 298 lines new
- 12:23 Work so far saved:
  - r-fight: 3 saves, last "Battle tests: one helper for who can be seen, and a test for small parties", 9 lines new
  - r-touch: 3 saves, last "A list in a pop-up doesn't bounce while the pop-up is pulled", 25 lines new
  - r-safe: 2 saves, last "Tests: a hostile look or old name does no harm", 9 lines new
  - towns: 33 saves, last "Your hero goes along: travel, recaps, and in the tent while away", 322 lines new
